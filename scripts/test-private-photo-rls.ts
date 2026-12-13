import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Client } from "pg";

// Use ONLY the ephemeral PostgreSQL service of the dedicated CI runner.
// Never read SUPABASE_URL, DATABASE_URL, a connection string or production credentials.
async function main() {
  assert.equal(process.env.CI, "true", "CI-only SQL fixture");
  assert.equal(process.env.PGHOST, "127.0.0.1", "loopback-only SQL fixture");
  assert.equal(process.env.GITHUB_ACTIONS, "true", "ephemeral CI service only");
  const db = new Client({ host: "127.0.0.1", port: 5432, database: "postgres", user: "postgres", password: "postgres", ssl: false, connectionTimeoutMillis: 5000 });
  await db.connect();
  const bucket = "work-order-private-photos";
  try {
    await db.query("begin");
    const guard = await db.query("select current_database() as db, exists(select 1 from pg_namespace where nspname='storage') as storage, exists(select 1 from pg_roles where rolname in ('anon','authenticated','service_role')) as roles");
    assert.equal(guard.rows[0].db, "postgres");
    assert.equal(guard.rows[0].storage, false, "refusing existing storage schema");
    assert.equal(guard.rows[0].roles, false, "refusing existing Storage roles");
    await db.query(`
      create role anon nologin;
      create role authenticated nologin;
      create role service_role nologin bypassrls;
      create schema storage;
      create table storage.buckets(id text primary key, name text, public boolean not null, file_size_limit bigint, allowed_mime_types text[]);
      create table storage.objects(id text primary key,bucket_id text not null references storage.buckets(id),name text not null);
      grant usage on schema storage to anon,authenticated,service_role;
      grant select,insert,update,delete on storage.objects to anon,authenticated,service_role;
      insert into storage.buckets(id,name,public) values ('other-test-bucket','other-test-bucket',false);
      alter table storage.objects enable row level security;
      create policy fixture_broad_policy on storage.objects for all to anon,authenticated using (true) with check (true);
    `);
    const draft = readFileSync("supabase/drafts/private-work-order-photos.sql","utf8");
    // Run the real draft inside our rollback-only transaction, stripping ONLY its outer BEGIN/COMMIT.
    assert.match(draft,/^--[^]*?\nbegin;\n/i);
    assert.match(draft,/\ncommit;\s*$/i);
    const sql = draft.replace(/^[\s\S]*?\nbegin;\n/i,"").replace(/\ncommit;\s*$/i,"");
    await db.query(sql);
    const meta=await db.query("select public,file_size_limit,allowed_mime_types from storage.buckets where id=$1",[bucket]);
    assert.deepEqual(meta.rows,[{public:false,file_size_limit:"4194304",allowed_mime_types:["image/jpeg"]}]);
    await db.query("insert into storage.objects values ('private-fixture',$1,'private.jpg'),('other-fixture','other-test-bucket','other.jpg')",[bucket]);
    for (const role of ["anon","authenticated"] as const) {
      // Static role names only; there is no user-controlled SQL identifier.
      await db.query(role === "anon" ? "set local role anon" : "set local role authenticated");
      const visible=await db.query("select id from storage.objects order by id");
      assert.deepEqual(visible.rows,[{id:"other-fixture"}]);
      assert.equal((await db.query("update storage.objects set name='forbidden' where id='private-fixture'")).rowCount,0);
      assert.equal((await db.query("delete from storage.objects where id='private-fixture'")).rowCount,0);
      await db.query("savepoint deny_insert");
      await assert.rejects(db.query("insert into storage.objects values ('direct-upload',$1,'no.jpg')",[bucket]),(e:unknown)=>Boolean(e&&typeof e==="object"&&"code" in e&&e.code==="42501"));
      await db.query("rollback to savepoint deny_insert");
      await db.query("release savepoint deny_insert");
      await db.query("savepoint deny_move");
      await assert.rejects(db.query("update storage.objects set bucket_id=$1 where id='other-fixture'",[bucket]),(e:unknown)=>Boolean(e&&typeof e==="object"&&"code" in e&&e.code==="42501"));
      await db.query("rollback to savepoint deny_move");
      await db.query("release savepoint deny_move");
      assert.equal((await db.query("update storage.objects set name='still-allowed' where id='other-fixture'")).rowCount,1);
      await db.query("reset role");
    }
    await db.query("set local role service_role");
    assert.equal((await db.query("select id from storage.objects where bucket_id=$1",[bucket])).rowCount,1);
    assert.equal((await db.query("insert into storage.objects values ('server-fixture',$1,'server.jpg')",[bucket])).rowCount,1);
    assert.equal((await db.query("delete from storage.objects where id='server-fixture'")).rowCount,1);
    await db.query("reset role");
    // Verify that repeating the draft or running with RLS disabled fails closed.
    await db.query("savepoint duplicate_bucket");
    await assert.rejects(db.query(sql),/private photo bucket already exists/);
    await db.query("rollback to savepoint duplicate_bucket");
    await db.query("release savepoint duplicate_bucket");
    await db.query("savepoint disabled_rls");
    await db.query("delete from storage.objects where bucket_id=$1",[bucket]);
    await db.query("delete from storage.buckets where id=$1",[bucket]);
    await db.query("alter table storage.objects disable row level security");
    await assert.rejects(db.query(sql),/Storage object RLS must already be enabled/);
    await db.query("rollback to savepoint disabled_rls");
    await db.query("release savepoint disabled_rls");
    console.log("Private photo RLS: SQL draft, broad-policy isolation, direct read/write/move denial, server access, fail-closed checks passed on synthetic PostgreSQL");
  } finally {
    await db.query("rollback").catch(()=>{});
    await db.end();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});

// Database-level race test for arrival-time double booking.
// Real PostgreSQL + the real commit_crm_snapshot() from supabase/migrations, real cloudMutateCrmStore()
// and real findArrivalSlotConflict(). Website, Telegram bot and the AI receptionist (which books through
// POST /api/appointments) all write through this compare-and-swap path.
// Needs a local throwaway PostgreSQL: BOOKING_RACE_DATABASE_URL (default postgresql://postgres@127.0.0.1:5432/postgres).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client, Pool } from "pg";
import { findArrivalSlotConflict } from "../src/lib/booking-slot-conflict";
import { installCrmCloudForTests } from "../src/lib/server/crm-cloud";
import { cloudMutateCrmStore } from "../src/lib/server/crm-cloud-mutate";
import { mergeStoredDb, type Appointment, type Database } from "../src/lib/store";

const ADMIN_URL = process.env.BOOKING_RACE_DATABASE_URL || "postgresql://postgres@127.0.0.1:5432/postgres";
const DB = "bess_booking_race_test";
const migration = (name: string) => readFileSync(join(process.cwd(), "supabase", name), "utf8");

async function resetDatabase(): Promise<string> {
  const admin = new Client({ connectionString: ADMIN_URL });
  await admin.connect();
  await admin.query(`drop database if exists ${DB} with (force)`);
  await admin.query(`create database ${DB}`);
  await admin.end();
  const url = new URL(ADMIN_URL);
  url.pathname = `/${DB}`;
  return url.toString();
}

async function setupSchema(url: string): Promise<void> {
  const c = new Client({ connectionString: url });
  await c.connect();
  // Supabase roles and the two pre-existing CRM tables (created outside migrations on the live project).
  await c.query(`do $$ begin
    if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
    if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin; end if;
  end $$;`);
  await c.query(`create table public.crm_store (id text primary key, doc jsonb not null, updated_at timestamptz not null default now())`);
  await c.query(`create table public.appointments (id text primary key, client_phone text not null default '', user_id text not null default '', doc jsonb not null, created_at timestamptz not null default now())`);
  await c.query(migration("migrations/20261122033000_commit_crm_snapshot_updates.sql"));
  // The two new migrations must apply cleanly, twice (idempotent), and roll back without touching CRM tables.
  for (let i = 0; i < 2; i++) {
    await c.query(migration("migrations/20261218120000_whatsapp_inbound_dedup.sql"));
    await c.query(migration("migrations/20261218130000_whatsapp_inbox_relay.sql"));
  }
  const rls = await c.query(`select relname, relrowsecurity from pg_class where relname in ('whatsapp_inbox','whatsapp_inbound_messages') order by relname`);
  assert.deepEqual(rls.rows.map((r) => [r.relname, r.relrowsecurity]), [["whatsapp_inbound_messages", true], ["whatsapp_inbox", true]]);
  await c.query(`insert into public.whatsapp_inbox(id, kind, payload) values ('wamid.1','message','{}') on conflict (id) do nothing`);
  const dup = await c.query(`insert into public.whatsapp_inbox(id, kind, payload) values ('wamid.1','message','{}') on conflict (id) do nothing returning id`);
  assert.equal(dup.rowCount, 0, "a repeated Meta message id is stored once");
  await c.query(`insert into public.crm_store(id, doc, updated_at) values ('main', $1, now())`, [JSON.stringify(mergeStoredDb({ appointments: [] }))]);
  await c.query(migration("rollback/20261218_whatsapp_relay_rollback.sql"));
  const left = await c.query(`select count(*)::int n from pg_class where relname in ('whatsapp_inbox','whatsapp_inbound_messages')`);
  assert.equal(left.rows[0].n, 0, "rollback removes only the new tables");
  const crm = await c.query(`select count(*)::int n from public.crm_store`);
  assert.equal(crm.rows[0].n, 1, "rollback keeps crm_store");
  await c.query(migration("migrations/20261218120000_whatsapp_inbound_dedup.sql"));
  await c.query(migration("migrations/20261218130000_whatsapp_inbox_relay.sql"));
  await c.end();
}

function installPostgresCas(pool: Pool): void {
  installCrmCloudForTests({
    async get() {
      const r = await pool.query(`select doc, updated_at::text as updated_at from public.crm_store where id = 'main'`);
      return r.rows[0] ? { doc: r.rows[0].doc as Database, updatedAt: r.rows[0].updated_at as string } : null;
    },
    async patch(doc, expected) {
      try {
        const r = await pool.query(`select public.commit_crm_snapshot($1::timestamptz, $2::jsonb)::text as stamp`, [expected, JSON.stringify(doc)]);
        return r.rows[0]?.stamp ? "ok" : "stale";
      } catch {
        return "error";
      }
    },
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function booking(id: string, date: string, time: string, phone: string, source: Appointment["source"]): Appointment {
  return {
    id, userId: "", vehicleId: "", serviceIds: ["oil_filter"], date, time, mechanicId: "", repairStatus: "received",
    appointmentStatus: "scheduled", comment: "", clientPhone: phone, clientName: "Test", source, createdAt: new Date().toISOString(),
  } as Appointment;
}

/** Same mutator shape as POST /api/appointments and createTelegramBooking: re-check inside the read-modify-write. */
async function book(apt: Appointment, guard: boolean): Promise<string> {
  const res = await cloudMutateCrmStore(async (db) => {
    await sleep(Math.random() * 25); // widen the race window
    if (guard && findArrivalSlotConflict(db.appointments, apt)) return "slot_taken";
    db.appointments.push(apt);
    return "booked";
  }, { skipAutomation: true });
  return res.ok ? (res.result ?? "booked") : `error:${res.error}`;
}

async function main(): Promise<void> {
  const url = await resetDatabase();
  await setupSchema(url);
  const pool = new Pool({ connectionString: url, max: 12 });
  installPostgresCas(pool);
  try {
    let rounds = 0;
    for (let i = 0; i < 25; i++) {
      const date = `2027-01-${String((i % 28) + 1).padStart(2, "0")}`;
      const time = i % 2 ? "10:00" : "14:30";
      const racers = [
        booking(`site-${i}`, date, time, `+4850010${String(i).padStart(4, "0")}`, "website"),
        booking(`tg-${i}`, date, time, `+4860010${String(i).padStart(4, "0")}`, "telegram"),
        booking(`wa-${i}`, date, time, `+4870010${String(i).padStart(4, "0")}`, "website"),
      ];
      if (i >= 20) racers.push(booking(`extra-${i}`, date, time, `+4880010${String(i).padStart(4, "0")}`, "website"));
      const results = await Promise.all(racers.map((a) => book(a, true)));
      const booked = results.filter((r) => r === "booked").length;
      assert.equal(booked, 1, `round ${i}: exactly one booking wins (${results.join(",")})`);
      assert.ok(results.every((r) => r === "booked" || r === "slot_taken" || r === "error:conflict"), results.join(","));
      rounds++;
    }
    const rows = await pool.query(`select doc->>'date' d, doc->>'time' t, count(*)::int n from public.appointments group by 1, 2 having count(*) > 1`);
    assert.equal(rows.rowCount, 0, "appointments table has no two bookings at one arrival time");
    const store = await pool.query(`select jsonb_array_length(doc->'appointments')::int n from public.crm_store where id='main'`);
    assert.equal(store.rows[0].n, rounds, "crm_store holds one appointment per contested slot");

    // Control: without the re-check the same race does produce double bookings, so the test can fail.
    let doubles = 0;
    for (let i = 0; i < 5 && doubles === 0; i++) {
      const same = await Promise.all([1, 2, 3].map((k) => book(booking(`ctl2-${i}-${k}`, "2027-02-02", "09:00", `+48910${i}${k}0000`, "website"), false)));
      doubles = same.filter((r) => r === "booked").length > 1 ? 1 : 0;
    }
    assert.equal(doubles, 1, "control race without the guard double-books (test is sensitive)");
    console.log(`booking race on PostgreSQL: OK (${rounds} contested slots, 3-4 parallel writers each, migrations + rollback checked)`);
  } finally {
    installCrmCloudForTests(null);
    await pool.end();
    // Leave nothing behind: other SQL tests drop the shared Supabase roles.
    const admin = new Client({ connectionString: ADMIN_URL });
    await admin.connect();
    await admin.query(`drop database if exists ${DB} with (force)`);
    await admin.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

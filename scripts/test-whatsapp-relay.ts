// WhatsApp relay (WHATSAPP_INBOUND_MODE=relay) and the receptionist inbox API, with a fake Supabase REST.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { POST as webhookPOST } from "../src/app/api/whatsapp/webhook/route";
import { GET as rxGET, POST as rxPOST } from "../src/app/api/internal/receptionist/route";
import { extractInboxRows } from "../src/lib/server/whatsapp-relay";

const ENV = ["WHATSAPP_INBOUND_MODE", "WHATSAPP_APP_SECRET", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RECEPTIONIST_API_SECRET"] as const;
const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]));
const realFetch = globalThis.fetch;

// Fake PostgREST for public.whatsapp_inbox: primary key on id, ignore-duplicates, done_at filter, PATCH ack.
const inbox = new Map<string, { id: string; kind: string; phone_number_id: string | null; payload: unknown; received_at: string; done_at: string | null }>();
let failStore = false;
let handledBySiteBot = 0;
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (url.hostname === "graph.facebook.com") { handledBySiteBot++; return new Response("{}"); }
  if (!url.pathname.endsWith("/rest/v1/whatsapp_inbox")) return new Response("[]", { status: 404 });
  const method = init?.method ?? "GET";
  if (method === "POST") {
    if (failStore) return new Response("db down", { status: 503 });
    const rows = JSON.parse(String(init?.body)) as { id: string; kind: string; phone_number_id: string | null; payload: unknown }[];
    const inserted = rows.filter((r) => !inbox.has(r.id));
    for (const r of inserted) inbox.set(r.id, { ...r, received_at: new Date(Date.now() + inbox.size).toISOString(), done_at: null });
    return new Response(JSON.stringify(inserted), { status: 201 });
  }
  if (method === "GET") {
    const items = [...inbox.values()].filter((r) => !r.done_at).sort((a, b) => a.received_at.localeCompare(b.received_at));
    return new Response(JSON.stringify(items.slice(0, Number(url.searchParams.get("limit")) || 50)));
  }
  if (method === "PATCH") {
    const list = decodeURIComponent(url.searchParams.get("id") ?? "").replace(/^in\.\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, ""));
    const done = list.filter((id) => inbox.get(id) && !inbox.get(id)!.done_at);
    for (const id of done) inbox.get(id)!.done_at = new Date().toISOString();
    return new Response(JSON.stringify(done.map((id) => ({ id }))));
  }
  return new Response("[]", { status: 405 });
}) as typeof fetch;

const APP_SECRET = "a".repeat(32);
const API_SECRET = "r".repeat(64);
process.env.WHATSAPP_INBOUND_MODE = "relay";
process.env.SUPABASE_URL = "https://example-test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_" + "x".repeat(40);
process.env.RECEPTIONIST_API_SECRET = API_SECRET;

const body = (id: string, text = "Dzień dobry") => JSON.stringify({
  object: "whatsapp_business_account",
  entry: [{ changes: [{ field: "messages", value: {
    metadata: { phone_number_id: "1111", display_phone_number: "48 000" },
    contacts: [{ wa_id: "48500100200", profile: { name: "Test" } }],
    messages: [{ from: "48500100200", id, timestamp: "1766000000", type: "text", text: { body: text } }],
  } }] }],
});
const sign = (raw: string, secret = APP_SECRET) => "sha256=" + createHmac("sha256", secret).update(raw).digest("hex");
const hook = (raw: string, sig: string | null) =>
  webhookPOST(new Request("https://x/api/whatsapp/webhook", { method: "POST", body: raw, headers: sig ? { "x-hub-signature-256": sig } : {} }));
const rx = (method: "GET" | "POST", query: string, payload?: unknown, auth = `Bearer ${API_SECRET}`) => {
  const req = new Request(`https://x/api/internal/receptionist?${query}`, { method, headers: { authorization: auth, "content-type": "application/json" }, body: payload ? JSON.stringify(payload) : undefined });
  return method === "GET" ? rxGET(req) : rxPOST(req);
};

async function main(): Promise<void> {
  // Pure extraction: messages and Coexistence echoes, statuses ignored.
  const rows = extractInboxRows({
    object: "whatsapp_business_account",
    entry: [{ changes: [
      { field: "messages", value: { metadata: { phone_number_id: "1" }, contacts: [{ wa_id: "1", profile: { name: "A" } }], messages: [{ id: "w1", from: "1" }] } },
      { field: "smb_message_echoes", value: { message_echoes: [{ id: "e1", to: "1" }] } },
      { field: "messages", value: { statuses: [{ id: "s1" }] } as never },
    ] }],
  });
  assert.deepEqual(rows.map((r) => [r.id, r.kind]), [["w1", "message"], ["echo:e1", "echo"]]);

  // No app secret in relay mode -> refuse (fail closed), even with no signature check possible.
  delete process.env.WHATSAPP_APP_SECRET;
  assert.equal((await hook(body("wamid.A"), null)).status, 503);
  process.env.WHATSAPP_APP_SECRET = APP_SECRET;

  // Bad or missing signature -> 403, nothing stored.
  assert.equal((await hook(body("wamid.A"), null)).status, 403);
  assert.equal((await hook(body("wamid.A"), sign(body("wamid.A"), "b".repeat(32)))).status, 403);
  assert.equal(inbox.size, 0);

  // Valid -> stored once; Meta redelivery of the same id is dropped by the primary key.
  for (let i = 0; i < 3; i++) assert.equal((await hook(body("wamid.A"), sign(body("wamid.A")))).status, 200);
  assert.equal(inbox.size, 1);

  // Database down -> 500 so Meta retries; after recovery the retry is stored.
  failStore = true;
  assert.equal((await hook(body("wamid.B"), sign(body("wamid.B")))).status, 500);
  failStore = false;
  assert.equal((await hook(body("wamid.B"), sign(body("wamid.B")))).status, 200);
  assert.equal(inbox.size, 2);
  assert.equal(handledBySiteBot, 0, "relay mode never answers from the site");

  // Receptionist API: auth required; inbox oldest first; ack is idempotent; acked rows are not returned again.
  assert.equal((await rx("GET", "op=wa_inbox", undefined, "Bearer wrong")).status, 401);
  const list = await (await rx("GET", "op=wa_inbox&limit=10")).json();
  assert.deepEqual(list.items.map((r: { id: string }) => r.id), ["wamid.A", "wamid.B"]);
  assert.equal(list.items[0].payload.message.text.body, "Dzień dobry");
  assert.equal((await (await rx("POST", "op=wa_ack", { ids: ["wamid.A"] })).json()).acknowledged, 1);
  assert.equal((await (await rx("POST", "op=wa_ack", { ids: ["wamid.A"] })).json()).acknowledged, 0);
  const after = await (await rx("GET", "op=wa_inbox")).json();
  assert.deepEqual(after.items.map((r: { id: string }) => r.id), ["wamid.B"]);
  assert.equal((await rx("POST", "op=wa_ack", { ids: ["bad id with spaces"] })).status, 200);

  console.log("whatsapp relay + receptionist inbox API: OK");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => {
    globalThis.fetch = realFetch;
    for (const k of ENV) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; }
  });

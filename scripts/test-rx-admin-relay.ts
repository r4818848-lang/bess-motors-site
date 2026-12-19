// "🤖 AI-администратор" bridge: command queue (fake Supabase REST), owner_notify to admin chats only (fake Telegram).
import assert from "node:assert/strict";
import { GET as rxGET, POST as rxPOST } from "../src/app/api/internal/receptionist/route";
import { AI_AWAIT_TTL_MS, aiMissionControlData, decideAiAwait, enqueueAdminCommand, receptionistLooksOffline, sanitizeKeyboard } from "../src/lib/server/rx-admin-relay";

const realFetch = globalThis.fetch;
const rows: { id: number; chat_id: number; message_id: number | null; data: string | null; text: string | null; await: unknown; created_at: string; done_at: string | null }[] = [];
const tg: { method: string; body: Record<string, unknown> }[] = [];
let sessions: Record<string, unknown> = {};
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = init?.method ?? "GET";
  if (url.hostname === "api.telegram.org") {
    const m = url.pathname.split("/").pop()!;
    tg.push({ method: m, body: JSON.parse(String(init?.body ?? "{}")) });
    return new Response(JSON.stringify({ ok: true, result: { message_id: 500 + tg.length } }));
  }
  if (url.pathname.endsWith("/rest/v1/rx_admin_commands")) {
    if (method === "POST") {
      const b = JSON.parse(String(init?.body));
      rows.push({ id: rows.length + 1, created_at: new Date(Date.now() - (b.text === "old" ? 120000 : 0)).toISOString(), done_at: null, ...b });
      return new Response(null, { status: 201 });
    }
    if (method === "GET") {
      let items = rows.filter((r) => !r.done_at);
      const lt = url.searchParams.get("created_at");
      if (lt?.startsWith("lt.")) items = items.filter((r) => r.created_at < lt.slice(3));
      return new Response(JSON.stringify(items.slice(0, Number(url.searchParams.get("limit")) || 50)));
    }
    if (method === "PATCH") {
      const ids = (url.searchParams.get("id") ?? "").replace(/^in\.\(|\)$/g, "").split(",").map(Number);
      const done = rows.filter((r) => ids.includes(r.id) && !r.done_at);
      for (const r of done) r.done_at = new Date().toISOString();
      return new Response(JSON.stringify(done.map((r) => ({ id: r.id }))));
    }
  }
  if (url.pathname.includes("/rest/v1/")) {
    // telegram sessions document (crm_store-like): accept writes, echo them back
    if (method === "GET") return new Response(JSON.stringify([{ id: "telegram_sessions", doc: { sessions } }]));
    const b = JSON.parse(String(init?.body ?? "{}"));
    const doc = Array.isArray(b) ? b[0]?.doc : b?.doc;
    if (doc?.sessions) sessions = doc.sessions;
    return new Response(JSON.stringify([{ id: "telegram_sessions", doc: { sessions } }]), { status: 200 });
  }
  return new Response("[]", { status: 404 });
}) as typeof fetch;

const API_SECRET = "r".repeat(64);
process.env.SUPABASE_URL = "https://example-test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "sb_secret_" + "x".repeat(40);
process.env.RECEPTIONIST_API_SECRET = API_SECRET;
process.env.TELEGRAM_BOT_TOKEN = "123456:" + "T".repeat(35);
process.env.TELEGRAM_CHAT_ID = "111";
process.env.TELEGRAM_ADMIN_CHAT_IDS = "222";

const rx = (method: "GET" | "POST", query: string, payload?: unknown, auth = `Bearer ${API_SECRET}`) => {
  const req = new Request(`https://x/api/internal/receptionist?${query}`, { method, headers: { authorization: auth, "content-type": "application/json" }, body: payload ? JSON.stringify(payload) : undefined });
  return method === "GET" ? rxGET(req) : rxPOST(req);
};

async function main(): Promise<void> {
  // Keyboard from the receptionist: only ai:* callbacks survive (no URLs / web apps / foreign callbacks).
  assert.deepEqual(sanitizeKeyboard([[{ text: "A", callback_data: "ai:menu" }, { text: "B", url: "https://evil" }, { text: "C", callback_data: "wo:p:0" }]]), [[{ text: "A", callback_data: "ai:menu" }]]);
  assert.equal(sanitizeKeyboard([[{ text: "x", callback_data: "ai:" + "z".repeat(80) }]]), undefined);

  // Queue -> list -> ack
  assert.equal(await enqueueAdminCommand({ chat_id: 111, data: "ai:menu" }), true);
  assert.equal(await receptionistLooksOffline(), false, "fresh command: not offline");
  const list = await (await rx("GET", "op=ai_cmds&limit=10")).json();
  assert.equal(list.ok, true); assert.equal(list.items.length, 1); assert.equal(list.items[0].data, "ai:menu");
  assert.equal((await rx("GET", "op=ai_cmds", undefined, "Bearer wrong")).status, 401);
  const ack = await (await rx("POST", "op=ai_ack", { ids: [1, "x"] })).json();
  assert.equal(ack.acknowledged, 1);
  assert.equal((await (await rx("GET", "op=ai_cmds")).json()).items.length, 0);
  await enqueueAdminCommand({ chat_id: 111, text: "old" });
  assert.equal(await receptionistLooksOffline(45), true, "old pending command -> receptionist offline");

  // owner_notify: admin chat only, HTML escaped, keyboard sanitized; edit when messageId given
  const forbidden = await rx("POST", "op=owner_notify", { chatId: 999, text: "hi" });
  assert.equal(forbidden.status, 403, "never to a non-admin (client) chat");
  const ok = await (await rx("POST", "op=owner_notify", { chatId: 111, text: "Итого <b>470</b> zł", keyboard: [[{ text: "✅", callback_data: "ai:a:estok:L1" }]] })).json();
  assert.equal(ok.ok, true);
  const sent = tg.find((x) => x.method === "sendMessage")!;
  assert.equal(sent.body.text, "Итого &lt;b&gt;470&lt;/b&gt; zł");
  assert.deepEqual(sent.body.reply_markup, { inline_keyboard: [[{ text: "✅", callback_data: "ai:a:estok:L1" }]] });
  await rx("POST", "op=owner_notify", { chatId: 111, messageId: 42, text: "edited" });
  assert.ok(tg.some((x) => x.method === "editMessageText" && x.body.message_id === 42));
  const all = await (await rx("POST", "op=owner_notify", { text: "📊 отчёт" })).json();
  assert.equal(all.sent, 2, "without chatId: every admin chat");
  assert.equal((await rx("POST", "op=owner_notify", { chatId: 111, text: "" })).status, 400);
  // CRM leads for the AI admin: since is required, response is a list
  assert.equal((await rx("GET", "op=leads")).status, 400);
  const leads = await (await rx("GET", "op=leads&since=2026-12-18T00:00:00Z")).json();
  assert.equal(leads.ok, true); assert.ok(Array.isArray(leads.items));
  // Typed-answer wait ("Исправить ответ"): stored with a timestamp; cancel / timeout / menu buttons / commands never get captured
  await rx("POST", "op=owner_notify", { chatId: 111, text: "Напишите исправленный ответ", await: { kind: "fix", leadId: "L1" } });
  const sess = (sessions as Record<string, { step?: string; data?: Record<string, string> }>)["111"];
  assert.equal(sess?.step, "ai_await"); assert.ok(Number(sess?.data?.at) > 0, "await carries its start time");
  const t0 = Number(sess!.data!.at);
  const menu = ["📅 Календарь", "📥 Заявки"];
  assert.equal(decideAiAwait(sess, "Добрый день, приезжайте в 10:00", t0 + 1000, menu), "forward");
  assert.equal(decideAiAwait(sess, "отмена", t0 + 1000, menu), "cancel");
  assert.equal(decideAiAwait(sess, "Anuluj", t0 + 1000, menu), "cancel");
  assert.equal(decideAiAwait(sess, "📥 Заявки", t0 + 1000, menu), "release", "bottom-menu button is not an answer");
  assert.equal(decideAiAwait(sess, "/today", t0 + 1000, menu), "release");
  assert.equal(decideAiAwait(sess, "🤖 AI-администратор", t0 + 1000, menu), "release");
  assert.equal(decideAiAwait(sess, "текст", t0 + AI_AWAIT_TTL_MS + 1, menu), "expired", "stale wait after 15 min");
  assert.equal(decideAiAwait(sess, "📅 Календарь", t0 + AI_AWAIT_TTL_MS + 1, menu), "release", "menu button after expiry is handled, not swallowed");
  assert.equal(decideAiAwait({ step: "ai_await", data: { kind: "fix", leadId: "L1" } }, "текст", t0, menu), "expired", "wait from an older build (no timestamp) is dropped");
  assert.equal(decideAiAwait({ step: "client_name", data: {} }, "текст", t0, menu), "none");
  assert.equal(decideAiAwait(null, "текст", t0, menu), "none");
  assert.equal(aiMissionControlData("/tasks"), "ai:mc:tasks");
  assert.equal(aiMissionControlData("/resources@BessMotors_bot"), "ai:mc:resources");
  assert.equal(aiMissionControlData("/pause"), "ai:pause");
  assert.equal(aiMissionControlData("/resume"), "ai:resume");
  assert.equal(aiMissionControlData("/tasks rm -rf"), null, "no arguments accepted");
  assert.equal(aiMissionControlData("tasks"), null);
  console.log("rx-admin-relay: ok");
}

main().finally(() => { globalThis.fetch = realFetch; }).catch((e) => { console.error(e); process.exit(1); });

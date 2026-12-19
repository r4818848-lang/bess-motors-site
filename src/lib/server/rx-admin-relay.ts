import { getSupabaseConfig } from "@/lib/server/supabase-config";

/**
 * Bridge between the main bot and the local AI receptionist ("🤖 AI-администратор").
 * The webhook never runs AI logic itself: it queues the owner's button press or typed answer in
 * public.rx_admin_commands; the receptionist (owner's PC) polls, renders the answer and sends it back
 * through POST /api/internal/receptionist?op=owner_notify. If the PC is off, the owner is told so.
 */

type FetchLike = typeof fetch;
export type AdminCommand = { chat_id: number; message_id?: number | null; data?: string | null; text?: string | null; await?: unknown };
export type AdminCommandRow = AdminCommand & { id: number; created_at: string };

function rest(path: string): { url: string; headers: Record<string, string> } | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  return { url: `${cfg.url}/rest/v1/${path}`, headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" } };
}

export const AI_PREFIX = "ai:";
export const AI_MENU_LABEL = "🤖 AI-администратор";
export const AI_AWAIT_STEP = "ai_await";
/** A typed-answer wait ("Исправить ответ", "Ввести расчёт", settings) expires after 15 minutes. */
export const AI_AWAIT_TTL_MS = 15 * 60 * 1000;
const CANCEL_WORDS = /^(отмена|отменить|cancel|anuluj|стоп|stop|\/cancel)$/i;

const MC = /^\/(agents|tasks|progress|audit|tests|system|errors|resources|report|pause|resume)(?:@\w+)?$/;
/** Owner Mission Control commands -> AI-admin callback data (pause/resume reuse the existing menu actions). */
export function aiMissionControlData(text: string): string | null {
  const m = MC.exec(text.trim());
  if (!m) return null;
  return m[1] === "pause" ? "ai:pause" : m[1] === "resume" ? "ai:resume" : `ai:mc:${m[1]}`;
}

export type AwaitDecision = "forward" | "cancel" | "expired" | "release" | "none";

/**
 * What to do with an owner's text while an AI typed-answer wait may be active.
 * forward: send the text to the receptionist as the answer; cancel: owner typed "отмена";
 * expired: the wait is older than the TTL (or has no timestamp from an older build) - drop it, handle text normally;
 * release: a slash command or a bottom-menu button - drop the wait, handle the text normally (never capture it).
 */
export function decideAiAwait(
  session: { step?: string; data?: Record<string, string> } | null | undefined,
  text: string,
  nowMs: number,
  menuLabels: readonly string[] = []
): AwaitDecision {
  if (!session || session.step !== AI_AWAIT_STEP || !session.data?.kind || !session.data?.leadId) return "none";
  const t = text.trim();
  // Commands and menu buttons always pass through (also after expiry: no notice swallows them).
  if (t.startsWith("/") || menuLabels.includes(t) || t === AI_MENU_LABEL) return "release";
  const at = Number(session.data.at || 0);
  if (!at || nowMs - at > AI_AWAIT_TTL_MS) return "expired";
  if (!t) return "none";
  if (CANCEL_WORDS.test(t)) return "cancel";
  return "forward";
}

/** Queue one owner action. Returns false when the CRM database is unavailable. */
export async function enqueueAdminCommand(cmd: AdminCommand, fetchImpl: FetchLike = fetch): Promise<boolean> {
  const r = rest("rx_admin_commands");
  if (!r) return false;
  const body = { chat_id: cmd.chat_id, message_id: cmd.message_id ?? null, data: cmd.data ? String(cmd.data).slice(0, 64) : null, text: cmd.text ? String(cmd.text).slice(0, 4000) : null, await: cmd.await ?? null };
  const res = await fetchImpl(r.url, { method: "POST", headers: { ...r.headers, Prefer: "return=minimal" }, body: JSON.stringify(body) });
  return res.ok;
}

/** True when an older command is still waiting: the receptionist is not polling (PC off or service stopped). */
export async function receptionistLooksOffline(olderThanSec = 45, fetchImpl: FetchLike = fetch): Promise<boolean> {
  const cutoff = new Date(Date.now() - olderThanSec * 1000).toISOString();
  const r = rest(`rx_admin_commands?select=id&done_at=is.null&created_at=lt.${encodeURIComponent(cutoff)}&limit=1`);
  if (!r) return true;
  const res = await fetchImpl(r.url, { headers: r.headers, cache: "no-store" });
  if (!res.ok) return false;
  const rows = (await res.json().catch(() => [])) as unknown[];
  return Array.isArray(rows) && rows.length > 0;
}

export async function listAdminCommands(limit: number, fetchImpl: FetchLike = fetch): Promise<AdminCommandRow[]> {
  const r = rest(`rx_admin_commands?select=id,chat_id,message_id,data,text,await,created_at&done_at=is.null&order=id.asc&limit=${Math.min(Math.max(limit, 1), 50)}`);
  if (!r) throw new Error("crm_unavailable");
  const res = await fetchImpl(r.url, { headers: r.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`ai_cmds_${res.status}`);
  return (await res.json()) as AdminCommandRow[];
}

export async function ackAdminCommands(ids: number[], fetchImpl: FetchLike = fetch): Promise<number> {
  const clean = [...new Set(ids)].filter((n) => Number.isSafeInteger(n) && n > 0).slice(0, 100);
  if (!clean.length) return 0;
  const r = rest(`rx_admin_commands?id=in.(${clean.join(",")})&done_at=is.null`);
  if (!r) throw new Error("crm_unavailable");
  const res = await fetchImpl(r.url, { method: "PATCH", headers: { ...r.headers, Prefer: "return=representation" }, body: JSON.stringify({ done_at: new Date().toISOString() }) });
  if (!res.ok) throw new Error(`ai_ack_${res.status}`);
  const rows = (await res.json().catch(() => [])) as unknown[];
  return Array.isArray(rows) ? rows.length : 0;
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Button = { text: string; callback_data: string };
/** Only ai:* callback buttons are accepted from the receptionist (no URLs, no web apps). */
export function sanitizeKeyboard(rows: unknown): Button[][] | undefined {
  if (!Array.isArray(rows)) return undefined;
  const out: Button[][] = [];
  for (const row of rows.slice(0, 12)) {
    if (!Array.isArray(row)) continue;
    const r = row
      .filter((b): b is Button => !!b && typeof b === "object" && typeof (b as Button).text === "string" && typeof (b as Button).callback_data === "string")
      .filter((b) => b.callback_data.startsWith(AI_PREFIX) && Buffer.byteLength(b.callback_data) <= 64)
      .slice(0, 4)
      .map((b) => ({ text: b.text.slice(0, 64), callback_data: b.callback_data }));
    if (r.length) out.push(r);
  }
  return out.length ? out : undefined;
}

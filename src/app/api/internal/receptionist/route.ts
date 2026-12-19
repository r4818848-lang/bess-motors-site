import { NextResponse } from "next/server";
import { cleanEnvValue, getSupabaseConfig } from "@/lib/server/supabase-config";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { cloudListAppointmentsByPhone, cloudListAppointmentsForAdmin } from "@/lib/server/appointments-cloud";
import { busyIntervals, clientSummary, receptionistAuthorized } from "@/lib/server/receptionist-api";
import { addDays } from "date-fns";
import { formatLocalDateKey, formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import type { Appointment, Database } from "@/lib/store";
import { ackInbox, listInbox } from "@/lib/server/whatsapp-relay";
import { ackAdminCommands, AI_AWAIT_STEP, escapeHtml, listAdminCommands, sanitizeKeyboard } from "@/lib/server/rx-admin-relay";
import { editTelegramMessage, getTelegramConfig, isAuthorizedChat, sendTelegramMessage } from "@/lib/server/telegram-api";
import { setTelegramSession } from "@/lib/server/telegram-sessions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * GET /api/internal/receptionist?op=busy&days=14
 * GET /api/internal/receptionist?op=client&phone=+48...
 * GET /api/internal/receptionist?op=wa_inbox&limit=20     (WhatsApp relay inbox, unacknowledged rows)
 * POST /api/internal/receptionist?op=wa_ack  {"ids":[...]}  (mark relay rows processed)
 * GET /api/internal/receptionist?op=leads&since=ISO       (site service leads created/updated since, newest 100; for the AI admin)
 * GET /api/internal/receptionist?op=ai_cmds&limit=20     (owner actions from "🤖 AI-администратор" in the main bot)
 * POST /api/internal/receptionist?op=ai_ack  {"ids":[1,2]}
 * POST /api/internal/receptionist?op=owner_notify {"chatId"?, "messageId"?, "text", "keyboard"?, "await"?}
 *   Sends (or edits) a message of the main bot to an ADMIN chat only; without chatId, to every admin chat.
 * Authorization: Bearer RECEPTIONIST_API_SECRET (Vercel env, at least 32 characters). Unset secret = endpoint off.
 */
function guard(req: Request): NextResponse | null {
  const secret = cleanEnvValue(process.env.RECEPTIONIST_API_SECRET);
  if (!secret) return json({ ok: false, error: "disabled" }, 503);
  if (!receptionistAuthorized(req.headers.get("authorization"), secret)) return json({ ok: false, error: "unauthorized" }, 401);
  if (!getSupabaseConfig()) return json({ ok: false, error: "crm_unavailable" }, 503);
  return null;
}

export async function POST(req: Request) {
  const denied = guard(req);
  if (denied) return denied;
  const op = new URL(req.url).searchParams.get("op");
  if (op === "ai_ack") {
    const b = (await req.json().catch(() => null)) as { ids?: unknown } | null;
    const ids = Array.isArray(b?.ids) ? b.ids.filter((x): x is number => typeof x === "number") : [];
    try { return json({ ok: true, acknowledged: await ackAdminCommands(ids) }); }
    catch (e) { return json({ ok: false, error: e instanceof Error ? e.message : "ack_failed" }, 502); }
  }
  if (op === "owner_notify") return ownerNotify(req);
  if (op !== "wa_ack") return json({ ok: false, error: "unknown_op" }, 400);
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x): x is string => typeof x === "string") : [];
  try {
    return json({ ok: true, acknowledged: await ackInbox(ids) });
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : "ack_failed" }, 502);
  }
}

async function ownerNotify(req: Request): Promise<NextResponse> {
  const b = (await req.json().catch(() => null)) as { chatId?: unknown; messageId?: unknown; text?: unknown; keyboard?: unknown; await?: unknown } | null;
  const text = typeof b?.text === "string" ? b.text.trim().slice(0, 3900) : "";
  if (!text) return json({ ok: false, error: "text_required" }, 400);
  const cfg = getTelegramConfig();
  if (!cfg) return json({ ok: false, error: "bot_unconfigured" }, 503);
  const targets = b?.chatId != null ? [String(b.chatId)] : [...cfg.adminChatIds];
  if (!targets.length || targets.some((c) => !isAuthorizedChat(c))) return json({ ok: false, error: "not_admin_chat" }, 403);
  const keyboard = sanitizeKeyboard(b?.keyboard);
  const markup = keyboard ? { inline_keyboard: keyboard } : undefined;
  const html = escapeHtml(text);
  const results: { chatId: string; messageId: number | null }[] = [];
  for (const chatId of targets) {
    let messageId: number | null = null;
    if (typeof b?.messageId === "number" && targets.length === 1) {
      messageId = (await editTelegramMessage(chatId, b.messageId, html, markup)) ? b.messageId : null;
    }
    if (messageId === null) messageId = await sendTelegramMessage(chatId, html, markup);
    const aw = b?.await as { kind?: unknown; leadId?: unknown } | null | undefined;
    if (aw && typeof aw.kind === "string" && typeof aw.leadId === "string") {
      await setTelegramSession(chatId, { step: AI_AWAIT_STEP, data: { kind: aw.kind.slice(0, 20), leadId: aw.leadId.slice(0, 40), at: String(Date.now()) } });
    }
    results.push({ chatId: chatId.replace(/\d(?=\d{3})/g, "*"), messageId });
  }
  const sent = results.filter((r) => r.messageId !== null).length;
  return json({ ok: sent > 0, sent, results }, sent > 0 ? 200 : 502);
}

export async function GET(req: Request) {
  const denied = guard(req);
  if (denied) return denied;

  const url = new URL(req.url);
  const op = url.searchParams.get("op");
  const today = formatWarsawDateKey(new Date());

  if (op === "busy") {
    const days = Math.min(Math.max(Number(url.searchParams.get("days")) || 14, 1), 60);
    const end = formatLocalDateKey(addDays(parseDateKey(today), days));
    const crm = await cloudGetCrmStore();
    const doc = crm?.doc as Database | undefined;
    const byId = new Map<string, Appointment>();
    for (const a of await cloudListAppointmentsForAdmin()) byId.set(a.id, a);
    for (const a of doc?.appointments ?? []) byId.set(a.id, a);
    const blocked = doc?.settings?.blockedBookingSlots ?? [];
    return json({ ok: true, from: today, to: end, busy: busyIntervals([...byId.values()], blocked, today, end) });
  }

  if (op === "client") {
    const phone = url.searchParams.get("phone") ?? "";
    if (phone.replace(/\D/g, "").length < 9) return json({ ok: false, error: "phone_required" }, 400);
    return json({ ok: true, client: clientSummary(await cloudListAppointmentsByPhone(phone), today) });
  }

  if (op === "wa_inbox") {
    try {
      return json({ ok: true, items: await listInbox(Number(url.searchParams.get("limit")) || 20) });
    } catch (e) {
      return json({ ok: false, error: e instanceof Error ? e.message : "inbox_failed" }, 502);
    }
  }

  if (op === "leads") {
    const since = url.searchParams.get("since") ?? "";
    if (!/^\d{4}-\d{2}-\d{2}T/.test(since)) return json({ ok: false, error: "since_required" }, 400);
    const crm = await cloudGetCrmStore();
    const doc = crm?.doc as Database | undefined;
    const items = (doc?.leads ?? [])
      .filter((l) => (l.updatedAt || l.createdAt) >= since)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(-100)
      .map((l) => ({
        id: l.id, createdAt: l.createdAt, updatedAt: l.updatedAt, name: [l.firstName, l.lastName].filter(Boolean).join(" "), phone: l.phone,
        car: [l.make, l.model].filter(Boolean).join(" "), vin: l.vin, services: l.services.map((s) => s.label), totalText: l.totalText,
        comment: l.comment ?? "", desired: [l.desiredDate, l.desiredTime].filter(Boolean).join(" "), locale: l.siteLocale, source: l.source,
        utmSource: l.marketing?.utmSource ?? "", status: l.status,
      }));
    return json({ ok: true, items });
  }

  if (op === "ai_cmds") {
    try {
      return json({ ok: true, items: await listAdminCommands(Number(url.searchParams.get("limit")) || 20) });
    } catch (e) {
      return json({ ok: false, error: e instanceof Error ? e.message : "ai_cmds_failed" }, 502);
    }
  }

  return json({ ok: false, error: "unknown_op" }, 400);
}

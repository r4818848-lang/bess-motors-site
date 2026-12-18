import { NextResponse } from "next/server";
import { cleanEnvValue, getSupabaseConfig } from "@/lib/server/supabase-config";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { cloudListAppointmentsByPhone, cloudListAppointmentsForAdmin } from "@/lib/server/appointments-cloud";
import { busyIntervals, clientSummary, receptionistAuthorized } from "@/lib/server/receptionist-api";
import { addDays } from "date-fns";
import { formatLocalDateKey, formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import type { Appointment, Database } from "@/lib/store";
import { ackInbox, listInbox } from "@/lib/server/whatsapp-relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * GET /api/internal/receptionist?op=busy&days=14
 * GET /api/internal/receptionist?op=client&phone=+48...
 * GET /api/internal/receptionist?op=wa_inbox&limit=20     (WhatsApp relay inbox, unacknowledged rows)
 * POST /api/internal/receptionist?op=wa_ack  {"ids":[...]}  (mark relay rows processed)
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
  if (new URL(req.url).searchParams.get("op") !== "wa_ack") return json({ ok: false, error: "unknown_op" }, 400);
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x): x is string => typeof x === "string") : [];
  try {
    return json({ ok: true, acknowledged: await ackInbox(ids) });
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : "ack_failed" }, 502);
  }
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

  return json({ ok: false, error: "unknown_op" }, 400);
}

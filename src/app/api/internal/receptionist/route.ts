import { NextResponse } from "next/server";
import { cleanEnvValue, getSupabaseConfig } from "@/lib/server/supabase-config";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { cloudListAppointmentsByPhone, cloudListAppointmentsForAdmin } from "@/lib/server/appointments-cloud";
import { busyIntervals, clientSummary, receptionistAuthorized } from "@/lib/server/receptionist-api";
import { addDays } from "date-fns";
import { formatLocalDateKey, formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import type { Appointment, Database } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * GET /api/internal/receptionist?op=busy&days=14
 * GET /api/internal/receptionist?op=client&phone=+48...
 * Authorization: Bearer RECEPTIONIST_API_SECRET (Vercel env, at least 32 characters). Unset secret = endpoint off.
 */
export async function GET(req: Request) {
  const secret = cleanEnvValue(process.env.RECEPTIONIST_API_SECRET);
  if (!secret) return json({ ok: false, error: "disabled" }, 503);
  if (!receptionistAuthorized(req.headers.get("authorization"), secret)) return json({ ok: false, error: "unauthorized" }, 401);
  if (!getSupabaseConfig()) return json({ ok: false, error: "crm_unavailable" }, 503);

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

  return json({ ok: false, error: "unknown_op" }, 400);
}

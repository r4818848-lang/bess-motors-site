import { NextResponse } from "next/server";
import { addDays } from "date-fns";
import { formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import { isCloudAppointmentsEnabled } from "@/lib/server/appointments-cloud";
import { arrivalTimes } from "@/lib/arrival-window";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { BOOKING_HORIZON_DAYS } from "@/lib/booking-horizon";
import { collectBusyBookingSlots } from "@/lib/server/booking-slot-validation";
import type { AppSettings, Database } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Public: busy slots only (no client data). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const requestedDays = Number(url.searchParams.get("days") || 14);
  if (!Number.isInteger(requestedDays) || requestedDays < 1) {
    return NextResponse.json({ error: "invalid_days" }, { status: 400 });
  }
  const days = Math.min(BOOKING_HORIZON_DAYS, requestedDays);
  const now = new Date();

  const preferences: { date: string; time: string }[] = [];

  let settings: AppSettings = {
    defaultLaborPercent: 50,
    defaultPartsPercent: 50,
    vatRate: 23,
    vatEnabledByDefault: true,
    lunchBreakStart: "13:00",
    lunchBreakEnd: "14:00",
  };
  const crmSnap = await cloudGetCrmStore();
  if (!crmSnap?.doc) {
    return NextResponse.json({ verified: false, slots: [], available: [], preferences: [] },
      { headers: { "Cache-Control": "no-store" } });
  }
  settings = { ...settings, ...(crmSnap.doc as Database).settings };

  const today = parseDateKey(formatWarsawDateKey(now));
  const blocked = new Set(settings.blockedBookingSlots ?? []);
  // Arrival times already held by an active appointment are not offered again (no client data leaves the server).
  for (const key of await collectBusyBookingSlots()) blocked.add(key);
  for (let d = 0; d < days; d++) {
    const day = addDays(today, d);
    const dateStr = formatWarsawDateKey(day);
    for (const time of arrivalTimes(dateStr, now)) {
      if (!blocked.has(`${dateStr}|${time}`)) preferences.push({ date: dateStr, time });
    }
  }

  // CRM and opening hours can narrow a customer's preferences only. This
  // endpoint has no verified view of both iCloud calendars or job duration.
  return NextResponse.json({
    slots: [], available: [], verified: false,
    preferences,
    cloud: isCloudAppointmentsEnabled(),
    kind: "arrival_preference",
  }, { headers: { "Cache-Control": "no-store" } });
}

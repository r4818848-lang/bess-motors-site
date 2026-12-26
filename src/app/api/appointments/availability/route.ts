import { NextResponse } from "next/server";
import { isCloudAppointmentsEnabled } from "@/lib/server/appointments-cloud";
import { arrivalPreferences } from "@/lib/arrival-preferences";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { BOOKING_HORIZON_DAYS } from "@/lib/booking-horizon";
import { collectBusyBookingSlots } from "@/lib/server/booking-slot-validation";
import type { Database } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Only arrival preferences. Never expose customer details or infer free slots from opening hours. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const requestedDays = Number(url.searchParams.get("days") || 14);
  if (!Number.isInteger(requestedDays) || requestedDays < 1) {
    return NextResponse.json({ error: "invalid_days" }, { status: 400 });
  }
  const days = Math.min(BOOKING_HORIZON_DAYS, requestedDays);
  const now = new Date();

  const crmSnap = await cloudGetCrmStore();
  if (!crmSnap?.doc) {
    return NextResponse.json({ verified: false, slots: [], available: [], preferences: [] },
      { headers: { "Cache-Control": "no-store" } });
  }
  const settings = (crmSnap.doc as Database).settings;
  const blocked = new Set(settings?.blockedBookingSlots ?? []);
  for (const key of await collectBusyBookingSlots()) blocked.add(key);
  const preferences = arrivalPreferences(now, days, blocked);

  // CRM and opening hours can narrow a customer's preferences only. This
  // endpoint has no verified view of both iCloud calendars or job duration.
  return NextResponse.json({
    slots: [], available: [], verified: false,
    preferences,
    cloud: isCloudAppointmentsEnabled(),
    kind: "arrival_preference",
  }, { headers: { "Cache-Control": "no-store" } });
}

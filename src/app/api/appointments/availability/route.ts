import { NextResponse } from "next/server";
import { isCloudAppointmentsEnabled } from "@/lib/server/appointments-cloud";
import { loadPublicArrivalSlots } from "@/lib/server/public-arrival-slots";
import { BOOKING_HORIZON_DAYS } from "@/lib/booking-horizon";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Public availability: date, time and availability only; no customer or staff data. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const requestedDays = Number(url.searchParams.get("days") || 14);
  if (!Number.isInteger(requestedDays) || requestedDays < 1) {
    return NextResponse.json({ error: "invalid_days" }, { status: 400 });
  }
  const { verified, capacityChecked, slots } = await loadPublicArrivalSlots(Math.min(BOOKING_HORIZON_DAYS, requestedDays));
  return NextResponse.json({
    slots,
    available: slots.filter(s => s.available).slice(0, 12),
    cloud: isCloudAppointmentsEnabled(),
    verified,
    capacityChecked,
    kind: "arrival_preference",
  }, { headers: { "Cache-Control": "no-store" } });
}

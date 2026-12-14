import { addDays } from "date-fns";
import { formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import { arrivalTimes } from "@/lib/arrival-window";
import { BOOKING_HORIZON_DAYS } from "@/lib/booking-horizon";

export type PublicArrivalSlot = { date: string; time: string; available: boolean };

/** A conservative arrival calendar: not a reservation of a mechanic or lift. */
export function buildPublicArrivalSlots(days: number, now: Date, unavailable: ReadonlySet<string>): PublicArrivalSlot[] {
  const today = parseDateKey(formatWarsawDateKey(now));
  const result: PublicArrivalSlot[] = [];
  for (let d = 0; d < Math.min(BOOKING_HORIZON_DAYS, days); d++) {
    const date = formatWarsawDateKey(addDays(today, d));
    for (const time of arrivalTimes(date, now)) {
      result.push({ date, time, available: !unavailable.has(date + "|" + time) });
    }
  }
  return result;
}

export function freeArrivalDates(slots: readonly PublicArrivalSlot[]): string[] {
  return [...new Set(slots.filter(slot => slot.available).map(slot => slot.date))];
}

export function freeArrivalTimes(slots: readonly PublicArrivalSlot[], date: string): string[] {
  return [...new Set(slots.filter(slot => slot.available && slot.date === date).map(slot => slot.time))];
}

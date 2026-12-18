import type { Appointment } from "@/lib/store";

/** Digits only, so "+48 512 345 678" and "48512345678" compare equal. */
function phoneKey(phone: string | undefined): string {
  return String(phone ?? "").replace(/\D/g, "").replace(/^48(?=\d{9}$)/, "");
}

/** An appointment that still holds its arrival time on the calendar. */
export function holdsArrivalSlot(item: Appointment): boolean {
  return item.appointmentStatus !== "cancelled" && !item.calendarHidden && Boolean(item.date && item.time);
}

/**
 * Another client's active appointment at the same arrival date and time.
 * Same rule as Telegram reschedule (client-apt-reschedule.ts). The same client's
 * repeated submit is not a conflict: applyWebsiteBooking merges it by phone.
 */
export function findArrivalSlotConflict(
  appointments: readonly Appointment[],
  apt: Pick<Appointment, "id" | "date" | "time" | "clientPhone">
): Appointment | undefined {
  const phone = phoneKey(apt.clientPhone);
  return appointments.find(
    (item) =>
      item.id !== apt.id &&
      item.date === apt.date &&
      item.time === apt.time &&
      holdsArrivalSlot(item) &&
      (!phone || phoneKey(item.clientPhone) !== phone)
  );
}

/** "date|time" keys taken by active appointments (no client data). */
export function takenArrivalSlotKeys(appointments: readonly Appointment[]): Set<string> {
  const out = new Set<string>();
  for (const item of appointments) if (holdsArrivalSlot(item)) out.add(`${item.date}|${item.time}`);
  return out;
}

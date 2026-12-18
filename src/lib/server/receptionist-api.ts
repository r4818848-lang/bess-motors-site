import { timingSafeEqual } from "crypto";
import { holdsArrivalSlot } from "@/lib/booking-slot-conflict";
import type { Appointment } from "@/lib/store";

/**
 * Narrow server API for the BESS AI receptionist (local Node service).
 * Read-only: busy time without client data, and a minimal history for the phone the client gave.
 * Bookings still go through POST /api/appointments, which rejects taken arrival times.
 */

export function receptionistAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < 32 || !header?.startsWith("Bearer ")) return false;
  const got = Buffer.from(header.slice("Bearer ".length));
  const expected = Buffer.from(secret);
  return got.length === expected.length && timingSafeEqual(got, expected);
}

export type BusyInterval = { date: string; time: string; minutes: number | null; source: "appointment" | "blocked" };

/** Active appointments from `fromDate` (inclusive) to `toDate` (exclusive) as bare time ranges. */
export function busyIntervals(appointments: Appointment[], blocked: string[], fromDate: string, toDate: string): BusyInterval[] {
  const out: BusyInterval[] = [];
  const seen = new Set<string>();
  const inRange = (d: string) => d >= fromDate && d < toDate;
  for (const a of appointments) {
    if (!holdsArrivalSlot(a) || !inRange(a.date)) continue;
    const minutes = a.workMinutes ?? a.durationMinutes ?? null;
    const key = `${a.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ date: a.date, time: a.workStart || a.time, minutes, source: "appointment" });
  }
  for (const k of blocked) {
    const [date, time] = k.split("|");
    if (date && time && inRange(date)) out.push({ date, time, minutes: null, source: "blocked" });
  }
  return out.sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
}

export type ClientSummary = {
  known: boolean;
  visits: number;
  lastVisitDate: string | null;
  upcoming: { id: string; date: string; time: string; status: string; serviceIds: string[] }[];
  recentServiceIds: string[];
};

/** What the receptionist may know about the caller: no names of others, no notes, no prices. */
export function clientSummary(appointments: Appointment[], todayKey: string): ClientSummary {
  const active = appointments.filter((a) => a.appointmentStatus !== "cancelled");
  const past = active.filter((a) => a.date < todayKey).sort((a, b) => b.date.localeCompare(a.date));
  const upcoming = active
    .filter((a) => a.date >= todayKey && !a.calendarHidden)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 5)
    .map((a) => ({ id: a.id, date: a.date, time: a.time, status: a.appointmentStatus, serviceIds: a.serviceIds ?? [] }));
  const recentServiceIds = [...new Set(past.slice(0, 5).flatMap((a) => a.serviceIds ?? []))].slice(0, 10);
  return { known: active.length > 0, visits: past.length, lastVisitDate: past[0]?.date ?? null, upcoming, recentServiceIds };
}

import { addDays } from "date-fns";
import { workshopHours } from "@/lib/businessConfig";
import { formatWarsawDateKey, parseDateKey } from "@/lib/date-key";
import { BOOKING_HORIZON_DAYS } from "@/lib/booking-horizon";
import { evaluateArrivalTime } from "@/lib/arrival-window";
import { findMechanicConflict } from "@/lib/staff-calendar";
import { resolveBookingDurationMinutes } from "@/lib/workshop-schedule";
import type { Appointment, AppSettings, Database } from "@/lib/store";
import { cloudListAppointmentsForAdmin } from "./appointments-cloud";
import { cloudGetCrmStore } from "./crm-cloud";
import { findArrivalSlotConflict } from "@/lib/booking-slot-conflict";

const DEFAULT_SETTINGS: AppSettings = {
  defaultLaborPercent: 50,
  defaultPartsPercent: 50,
  vatRate: 23,
  vatEnabledByDefault: true,
  lunchBreakStart: "13:00",
  lunchBreakEnd: "14:00",
};

function isValidDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(parseDateKey(key).getTime());
}

function addBusySlot(busy: Set<string>, apt: Appointment, excludeAptId?: string): void {
  if (apt.appointmentStatus === "cancelled" || apt.calendarHidden) return;
  if (excludeAptId && apt.id === excludeAptId) return;
  if (!apt.date || !apt.time) return;
  busy.add(`${apt.date}|${apt.time}`);
}

export async function collectBusyBookingSlots(excludeAptId?: string): Promise<Set<string>> {
  const busy = new Set<string>();

  try {
    const appointments = await cloudListAppointmentsForAdmin();
    for (const apt of appointments) addBusySlot(busy, apt, excludeAptId);
  } catch {
    /* appointments table optional */
  }

  const crm = await cloudGetCrmStore();
  if (crm?.doc) {
    for (const apt of (crm.doc as Database).appointments ?? []) {
      addBusySlot(busy, apt, excludeAptId);
    }
  }

  return busy;
}

export async function appointmentKeepsExistingSlot(
  id: string,
  date: string,
  time: string
): Promise<boolean> {
  if (!id) return false;
  try {
    const appointments = await cloudListAppointmentsForAdmin();
    const found = appointments.find((apt) => apt.id === id);
    if (found && found.date === date && found.time === time) return true;
  } catch {
    /* appointments table optional */
  }
  const crm = await cloudGetCrmStore();
  const stored = crm?.doc?.appointments?.find((apt) => apt.id === id);
  return Boolean(stored && stored.date === date && stored.time === time);
}

async function loadMergedAppointments(): Promise<Appointment[]> {
  const map = new Map<string, Appointment>();
  try {
    for (const apt of await cloudListAppointmentsForAdmin()) map.set(apt.id, apt);
  } catch {
    /* appointments table optional */
  }
  const crm = await cloudGetCrmStore();
  for (const apt of crm?.doc?.appointments ?? []) map.set(apt.id, apt);
  return [...map.values()];
}

export async function assertBookingSlotAvailable(params: {
  date: string;
  time: string;
  excludeAptId?: string;
  durationMinutes?: number;
  serviceIds?: string[];
  mechanicId?: string;
  holdUntil?: string;
  workStart?: string;
  workMinutes?: number;
  now?: Date;
  /** Client-facing bookings (site, Telegram, receptionist): reject an arrival time another client holds. Staff tools leave it off. */
  rejectTakenArrival?: boolean;
  /** Same client re-submitting the same arrival is not a conflict. */
  clientPhone?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { date, time, excludeAptId } = params;
  const schedule = evaluateArrivalTime({ date, time, now: params.now });
  if (!schedule.ok) return { ok: false, error: schedule.error };

  if (!isValidDateKey(date)) return { ok: false, error: "invalid_date" };

  const day = parseDateKey(date);
  const today = parseDateKey(formatWarsawDateKey(params.now ?? new Date()));
  const maxDay = addDays(today, BOOKING_HORIZON_DAYS);
  if (day < today || day > maxDay) return { ok: false, error: "date_out_of_range" };

  let settings = DEFAULT_SETTINGS;
  const crm = await cloudGetCrmStore();
  if (crm?.doc) {
    settings = { ...settings, ...(crm.doc as Database).settings };
  }
  if (settings.blockedBookingSlots?.includes(`${date}|${time}`)) {
    return { ok: false, error: "slot_blocked" };
  }

  const merged = await loadMergedAppointments();
  if (params.rejectTakenArrival && findArrivalSlotConflict(merged, { id: excludeAptId || "incoming", date, time, clientPhone: params.clientPhone })) {
    return { ok: false, error: "slot_taken" };
  }

  const workMinutes = params.workMinutes && params.workMinutes > 0 ? params.workMinutes : 0;
  if (params.mechanicId && params.workStart && workMinutes) {
    const conflict = findMechanicConflict(
      merged,
      {
        id: excludeAptId || "incoming",
        date,
        time,
        mechanicId: params.mechanicId,
        durationMinutes: resolveBookingDurationMinutes({
          durationMinutes: params.durationMinutes,
          serviceIds: params.serviceIds,
        }),
        workStart: params.workStart,
        workMinutes,
        serviceIds: params.serviceIds ?? [],
        holdUntil: params.holdUntil,
        appointmentStatus: "scheduled",
      },
      workshopHours(),
      {
        start: settings.lunchBreakStart ?? "13:00",
        end: settings.lunchBreakEnd ?? "14:00",
      }
    );
    if (conflict) return { ok: false, error: "mechanic_conflict" };
  }

  return { ok: true };
}

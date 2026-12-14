import { ARRIVAL_STEP_MINUTES } from "./arrival-window";
import { workshopHours } from "./businessConfig";
import { clampStaffDuration, occupationChunks } from "./staff-calendar";
import { resourceReady, type SchedulerSettings } from "./smart-scheduler/settings";
import { resourceIdsForOccupancy } from "./smart-scheduler/resource-fields";
import { clockToMinutes, warsawCivilToUtc } from "./workshop-schedule";
import type { Appointment } from "./store";
import type { PublicArrivalSlot } from "./public-arrival-slots";

type ArrivalCapacity = Pick<SchedulerSettings, "resources" | "schedules">;

declare module "./store" {
  interface AppSettings {
    arrivalCapacity?: ArrivalCapacity;
  }
}

type Visit = Pick<Appointment, "date" | "time" | "appointmentStatus" | "mechanicId" |
  "durationMinutes" | "serviceIds" | "workStart" | "workMinutes" | "leavesCar" |
  "holdUntil" | "visitState" | "calendarHidden"> & { resourceId?: string; resourceIds?: string[] };

// Check the arrival interval only. Repair duration is unknown for a free-text request.
export function applyArrivalCapacity(slots: PublicArrivalSlot[], visits: Iterable<Visit>, settings?: ArrivalCapacity) {
  const lifts = settings?.resources.filter(r => r.kind === "lift" && resourceReady(settings.resources, r.id));
  const shifts = settings?.schedules.filter(s => s.shiftStart && s.shiftEnd);
  if (settings && (!lifts?.length || !shifts?.length)) return { verified: false, capacityChecked: false, slots: [] };

  const hours = workshopHours();
  const busy = new Map<string, { startMs: number; endMs: number; mechanic: string; resources: string[] }[]>();
  for (const visit of visits) {
    if (visit.calendarHidden || visit.visitState === "no_show" ||
        visit.appointmentStatus === "cancelled" || (visit.leavesCar && !visit.workStart)) continue;
    const time = visit.workStart || visit.time;
    if (!visit.date || !time) continue;
    const chunks = occupationChunks({
      date: visit.date, time, hours, holdUntil: visit.holdUntil,
      durationMinutes: visit.workMinutes || clampStaffDuration(visit.durationMinutes, visit.serviceIds),
      lunch: { start: "", end: "" },
    });
    for (const chunk of chunks) {
      const rows = busy.get(chunk.dateKey) ?? [];
      rows.push({ ...chunk, mechanic: visit.mechanicId, resources: resourceIdsForOccupancy(visit) });
      busy.set(chunk.dateKey, rows);
    }
  }

  function hasCapacity({ date, time }: PublicArrivalSlot) {
    const start = clockToMinutes(time);
    const instant = warsawCivilToUtc(date, time)?.getTime();
    if (start == null || instant == null) return false;
    const end = start + ARRIVAL_STEP_MINUTES;
    const overlaps = (busy.get(date) ?? []).filter(row =>
      row.startMs < instant + ARRIVAL_STEP_MINUTES * 60000 && row.endMs > instant);
    // With no roster only suggest arrival preferences outside all known work.
    if (!lifts || !shifts) return overlaps.length === 0;
    // Legacy assignments can lack resource IDs. Avoid guessing which lift is free.
    if (!lifts.some(lift => overlaps.every(row => row.resources.length && !row.resources.includes(lift.id)))) return false;
    return shifts.some(shift =>
      start >= (clockToMinutes(shift.shiftStart!) ?? Infinity) &&
      end <= (clockToMinutes(shift.shiftEnd!) ?? -1) &&
      !shift.absent.includes(date) &&
      !shift.vacation.some(v => v.from <= date && date <= v.to) &&
      !shift.breaks.some(b => start < (clockToMinutes(b.end) ?? Infinity) && end > (clockToMinutes(b.start) ?? -1)) &&
      overlaps.every(row => row.mechanic && row.mechanic !== "auto" && row.mechanic !== shift.mechanicId));
  }
  return { verified: true, capacityChecked: Boolean(settings), slots: slots.map(slot => ({ ...slot, available: slot.available && hasCapacity(slot) })) };
}

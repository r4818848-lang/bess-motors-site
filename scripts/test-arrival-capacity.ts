import assert from "node:assert/strict";
import { applyArrivalCapacity } from "../src/lib/arrival-capacity";
import { buildPublicArrivalSlots } from "../src/lib/public-arrival-slots";
import type { MechanicSchedule, ResourceSetting } from "../src/lib/smart-scheduler/settings";

const date = "2026-12-15";
const slots = buildPublicArrivalSlots(7, new Date("2026-12-14T06:00:00Z"), new Set([date + "|12:00"]));
const shift: MechanicSchedule = {
  mechanicId: "m", shiftStart: "10:00", shiftEnd: "15:00",
  breaks: [{ start: "13:00", end: "13:30" }], absent: ["2026-12-16"], vacation: [],
};
const lift: ResourceSetting = {
  id: "lift-1", kind: "lift", label: "Test", confirmed: true, udtPermitConfirmed: true, status: "available",
};
const visit = { date, time: "10:00", durationMinutes: 90, mechanicId: "m",
  serviceIds: [], resourceId: lift.id, appointmentStatus: "confirmed" as const };
const settings = { schedules: [shift], resources: [lift] };
const result = applyArrivalCapacity(slots, [visit], settings);
assert.equal(result.capacityChecked, true);
assert.equal(applyArrivalCapacity(slots, [visit]).capacityChecked, false);
assert.equal(applyArrivalCapacity(slots, [], { ...settings, resources: [] }).capacityChecked, false);
const times = result.slots.filter(s => s.date === date && s.available).map(s => s.time);
assert.deepEqual(times, ["11:30", "12:30", "13:30", "14:00", "14:30"]);
assert(!result.slots.some(s => s.date === "2026-12-16" && s.available));
assert(!slots.some(s => s.date === "2026-12-20"));
assert(!applyArrivalCapacity(slots, [visit]).slots.some(s => s.date === date && s.time === "11:00" && s.available));
assert(!applyArrivalCapacity(slots, [], { ...settings, resources: [] }).verified);
assert(applyArrivalCapacity(slots, [{ ...visit, appointmentStatus: "cancelled" }], settings)
  .slots.some(s => s.date === date && s.time === "10:30" && s.available));
console.log("Arrival capacity checks passed");

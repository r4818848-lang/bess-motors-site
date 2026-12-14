import { applyArrivalCapacity } from "@/lib/arrival-capacity";
import { cloudGetCrmStore } from "./crm-cloud";
import { cloudListAppointmentsForAdmin } from "./appointments-cloud";
import { buildPublicArrivalSlots, type PublicArrivalSlot } from "@/lib/public-arrival-slots";
import type { Appointment } from "@/lib/store";

/** Shared server-side source for website and bot. Fail closed if CRM cannot be read. */
export async function loadPublicArrivalSlots(days: number, now = new Date()): Promise<{ verified: boolean; capacityChecked: boolean; slots: PublicArrivalSlot[] }> {
  try {
    const snap = await cloudGetCrmStore();
    if (!snap?.doc || !Array.isArray(snap.doc.appointments)) return { verified: false, capacityChecked: false, slots: [] };
    const merged = new Map<string, Appointment>();
    // CRM is authoritative; include any additional appointments in the mirror.
    try {
      for (const apt of await cloudListAppointmentsForAdmin()) merged.set(apt.id, apt);
    } catch { /* the appointments table is an optional mirror */ }
    for (const apt of snap.doc.appointments) merged.set(apt.id, apt);
    const unavailable = new Set(snap.doc.settings?.blockedBookingSlots ?? []);
    for (const apt of merged.values()) {
      if (apt.appointmentStatus !== "cancelled" && apt.date && apt.time) {
        unavailable.add(apt.date + "|" + apt.time);
      }
    }
    return applyArrivalCapacity(
      buildPublicArrivalSlots(days, now, unavailable),
      merged.values(),
      snap.doc.settings?.arrivalCapacity
    );
  } catch {
    return { verified: false, capacityChecked: false, slots: [] };
  }
}

import assert from "node:assert/strict";
import { findArrivalSlotConflict, takenArrivalSlotKeys } from "../src/lib/booking-slot-conflict";
import { handleWhatsAppWebhook } from "../src/lib/server/whatsapp-bot/handler";
import type { Appointment } from "../src/lib/store";

const base = (over: Partial<Appointment>): Appointment => ({
  id: "apt-1", userId: "u1", vehicleId: "v1", serviceIds: ["oil_filter"], date: "2026-12-22", time: "10:00",
  mechanicId: "mech-1", repairStatus: "received", appointmentStatus: "scheduled", comment: "", createdAt: "2026-12-18T10:00:00Z",
  clientPhone: "+48512345678", ...over,
});

const existing = [base({}), base({ id: "apt-c", time: "11:00", appointmentStatus: "cancelled" }), base({ id: "apt-h", time: "12:00", calendarHidden: true })];

// Another client at the same arrival time -> conflict
assert.equal(findArrivalSlotConflict(existing, { id: "new", date: "2026-12-22", time: "10:00", clientPhone: "+48 600 000 000" })?.id, "apt-1");
// Same client re-submitting (different id, phone written differently) -> not a conflict (merged by phone)
assert.equal(findArrivalSlotConflict(existing, { id: "new", date: "2026-12-22", time: "10:00", clientPhone: "512 345 678" }), undefined);
// Same appointment id (retry / edit keeping its slot) -> not a conflict
assert.equal(findArrivalSlotConflict(existing, { id: "apt-1", date: "2026-12-22", time: "10:00", clientPhone: "+48600000000" }), undefined);
// Cancelled and hidden appointments free their time
assert.equal(findArrivalSlotConflict(existing, { id: "n", date: "2026-12-22", time: "11:00", clientPhone: "+48600000000" }), undefined);
assert.equal(findArrivalSlotConflict(existing, { id: "n", date: "2026-12-22", time: "12:00", clientPhone: "+48600000000" }), undefined);
// Other time or day -> free
assert.equal(findArrivalSlotConflict(existing, { id: "n", date: "2026-12-22", time: "10:30", clientPhone: "+48600000000" }), undefined);
assert.equal(findArrivalSlotConflict(existing, { id: "n", date: "2026-12-23", time: "10:00", clientPhone: "+48600000000" }), undefined);
// Unknown phone is never treated as "same client"
assert.equal(findArrivalSlotConflict(existing, { id: "n", date: "2026-12-22", time: "10:00", clientPhone: "" })?.id, "apt-1");
assert.deepEqual([...takenArrivalSlotKeys(existing)], ["2026-12-22|10:00"]);

async function whatsappDedup(): Promise<void> {
  // WhatsApp: a retried webhook with the same wamid is handled once; a failed handling releases the claim.
  const body = (id: string) => ({
    object: "whatsapp_business_account",
    entry: [{ changes: [{ field: "messages", value: { contacts: [{ profile: { name: "P" } }], messages: [{ from: "48500100200", id, type: "text", text: { body: "Dzień dobry" } }] } }] }],
  });
  const claimed = new Set<string>();
  const released: string[] = [];
  const handled: string[] = [];
  const deps = {
    claim: async (id: string) => (claimed.has(id) ? "duplicate" as const : (claimed.add(id), "new" as const)),
    release: async (id: string) => { released.push(id); claimed.delete(id); },
    handle: async (msg: { id: string }) => { handled.push(msg.id); },
  };
  await handleWhatsAppWebhook(body("wamid.A"), deps as never);
  await handleWhatsAppWebhook(body("wamid.A"), deps as never);
  await handleWhatsAppWebhook(body("wamid.B"), deps as never);
  assert.deepEqual(handled, ["wamid.A", "wamid.B"]);

  let fail = true;
  const failing = { ...deps, handle: async (msg: { id: string }) => { if (fail) { fail = false; throw new Error("send failed"); } handled.push(msg.id); } };
  await assert.rejects(handleWhatsAppWebhook(body("wamid.C"), failing as never), /send failed/);
  assert.deepEqual(released, ["wamid.C"]);
  await handleWhatsAppWebhook(body("wamid.C"), failing as never);
  assert.ok(handled.includes("wamid.C"), "Meta retry after a failure is processed");

  // Dedup unavailable (table not migrated yet) -> previous behaviour, message still handled
  const before = handled.length;
  await handleWhatsAppWebhook(body("wamid.D"), { ...deps, claim: async () => "unavailable" as const } as never);
  assert.equal(handled.length, before + 1);

}

whatsappDedup().then(() => console.log("booking slot conflict + WhatsApp dedup: OK"), (e) => { console.error(e); process.exit(1); });

// Receptionist API: auth, busy intervals without client data, minimal client summary.
import("../src/lib/server/receptionist-api").then(({ receptionistAuthorized, busyIntervals, clientSummary }) => {
  const s = "x".repeat(40);
  assert.equal(receptionistAuthorized(`Bearer ${s}`, s), true);
  assert.equal(receptionistAuthorized(`Bearer ${s}y`, s), false);
  assert.equal(receptionistAuthorized(null, s), false);
  assert.equal(receptionistAuthorized("Bearer short", "short"), false, "short secrets are refused");
  const busy = busyIntervals([...existing, base({ id: "apt-w", time: "15:00", workMinutes: 180 }), base({ id: "old", date: "2026-12-01" })], ["2026-12-23|09:00", "2027-03-01|09:00"], "2026-12-18", "2027-01-01");
  assert.deepEqual(busy, [
    { date: "2026-12-22", time: "10:00", minutes: null, source: "appointment" },
    { date: "2026-12-22", time: "15:00", minutes: 180, source: "appointment" },
    { date: "2026-12-23", time: "09:00", minutes: null, source: "blocked" },
  ]);
  assert.ok(!JSON.stringify(busy).includes("+48"), "no phone numbers in busy data");
  const sum = clientSummary([base({ id: "p1", date: "2026-11-02" }), base({ id: "p2", date: "2026-12-22" }), base({ id: "c", date: "2026-12-10", appointmentStatus: "cancelled" })], "2026-12-18");
  assert.equal(sum.known, true); assert.equal(sum.visits, 1); assert.equal(sum.lastVisitDate, "2026-11-02");
  assert.deepEqual(sum.upcoming.map((u) => u.id), ["p2"]);
  assert.ok(!JSON.stringify(sum).includes("+48"), "summary has no phone/name");
  console.log("receptionist API helpers: OK");
}).catch((e) => { console.error(e); process.exit(1); });

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildPaidMarketingFunnel, UNKNOWN_MARKETING_SOURCE } from "../src/lib/paid-marketing-funnel";
import { mergeStoredDb, type Appointment, type ServiceLead, type WorkOrder } from "../src/lib/store";
import { computeCrmAnalytics, exportReportsCsv } from "../src/lib/crm-analytics";

const makeLead = (id: string, source: string, appointmentId?: string, channel?: string): ServiceLead => ({
  id,
  createdAt: "2026-11-18T09:00:00Z",
  updatedAt: "2026-11-18T09:00:00Z",
  firstName: "Test",
  lastName: "Client",
  phone: "+48111000000",
  make: "",
  model: "",
  plate: "",
  vin: "",
  services: [],
  totalText: "",
  desiredDate: "",
  desiredTime: "",
  siteLocale: "pl",
  source,
  sourceUrl: "/booking",
  status: appointmentId ? "booked" : "new",
  managerId: "",
  contacts: [],
  appointmentId,
  marketing: channel ? { utmSource: channel, utmMedium: "organic" } : undefined,
  notifyStatus: "pending",
  notifyAttempts: 0,
});
const makeAppointment = (id: string, workOrderId?: string, channel?: string): Appointment => ({
  id,
  userId: "customer-1",
  vehicleId: "car-1",
  serviceIds: ["brakes"],
  date: "2026-11-20",
  time: "10:00",
  mechanicId: "mech-1",
  repairStatus: "delivered",
  appointmentStatus: "confirmed",
  comment: "",
  source: "website",
  createdAt: "2026-11-18T09:02:00Z",
  workOrderId,
  marketing: channel ? { utmSource: channel, utmMedium: "organic" } : undefined,
});
const makeOrder = (id: string, paymentStatus: "paid" | "unpaid" = "paid"): WorkOrder => ({
  id,
  number: "BESS/2026/TEST",
  userId: "customer-1",
  vehicleId: "car-1",
  status: "delivered",
  services: [{ id: "s", name: "Brakes", price: 300, qty: 1, discount: 0 }],
  parts: [{ id: "p", name: "Part", qty: 1, purchasePrice: 20, sellPrice: 50, discount: 0 }],
  orderDiscount: 0,
  vatEnabled: false,
  paymentStatus,
  createdAt: "2026-11-20T14:00:00Z",
  updatedAt: "2026-11-20T15:00:00Z",
} as WorkOrder);
const inPeriod = (createdAt: string) => createdAt.startsWith("2026-11-18");

const a1 = makeAppointment("apt-1", "order-1");
a1.visitState = "arrived";
const db = mergeStoredDb({
  leads: [makeLead("lead-1", "contacts_form", "apt-1", "google-gmb")],
  appointments: [a1, makeAppointment("apt-2", "order-unpaid", "chatgpt")],
  workOrders: [makeOrder("order-1"), makeOrder("order-unpaid", "unpaid"), makeOrder("orphan-paid")],
  // One call request is automatically mirrored from a lead; do not double count.
  callRequests: [{ id: "call-lead-1", source: "website", phone: "+48111000000", userId: "guest", serviceId: "", serviceLabel: "Brakes", comment: "", status: "needs_call", createdAt: "2026-11-18T09:00:00Z" }],
});
const rows = buildPaidMarketingFunnel(db, inPeriod);
const google = rows.find((r) => r.source === "google-gmb / organic");
const ai = rows.find((r) => r.source === "chatgpt / organic");
assert.deepEqual(google, {
  source: "google-gmb / organic",
  inquiries: 1,
  bookings: 1,
  confirmedBookings: 1,
  arrivals: 1,
  paidOrders: 1,
  paidRevenue: 350,
});
assert.equal(ai?.bookings, 1);
assert.equal(ai?.arrivals, 0, "confirmed does not imply car arrival");
assert.equal(ai?.paidOrders, 0, "linked but unpaid order is not revenue");
assert.equal(rows.reduce((v, row) => v + row.paidOrders, 0), 1, "unlinked order cannot inflate results");
assert.equal(rows.reduce((v, row) => v + row.inquiries, 0), 1, "callRequest duplicate is ignored");

const corrected = mergeStoredDb({
  leads: [
    makeLead("request", "website", undefined, "google-gmb"),
    { ...makeLead("update", "website", "apt-1", "google-gmb"), revisionOf: "request" },
  ],
  appointments: [a1],
  workOrders: [makeOrder("order-1")],
});
assert.deepEqual(buildPaidMarketingFunnel(corrected, inPeriod), [google],
  "a correction still links the confirmed appointment but is not a second acquisition");
corrected.leads.find(row => row.id === "request")!.createdAt = "2026-11-17T22:00:00Z";
const correctedNextDay = buildPaidMarketingFunnel(corrected, inPeriod);
assert.equal(correctedNextDay[0].inquiries, 0, "editing yesterday's request does not move it to today");
assert.equal(correctedNextDay[0].confirmedBookings, 1);

const ambiguous = mergeStoredDb({
  leads: [makeLead("lead-a", "website", "apt-a", "chatgpt"), makeLead("lead-b", "website", "apt-b", "perplexity")],
  appointments: [makeAppointment("apt-a", "same-order"), makeAppointment("apt-b", "same-order")],
  workOrders: [makeOrder("same-order")],
});
const conflict = buildPaidMarketingFunnel(ambiguous, inPeriod);
assert.equal(conflict.reduce((n, r) => n + r.paidOrders, 0), 1);
assert.equal(conflict.find((r) => r.source === UNKNOWN_MARKETING_SOURCE)?.paidOrders, 1, "conflicting channels must not be guessed");

const fallback = mergeStoredDb({
  leads: [makeLead("lead-c", "website", "apt-c")],
  appointments: [makeAppointment("apt-c")],
  workOrders: [],
});
const missing = buildPaidMarketingFunnel(fallback, inPeriod).find((r) => r.source === UNKNOWN_MARKETING_SOURCE);
assert.equal(missing?.inquiries, 1);
assert.equal(missing?.bookings, 1);
const nonWeb = mergeStoredDb({ leads: [makeLead("lead-telegram", "telegram")], appointments: [], workOrders: [] });
assert.equal(buildPaidMarketingFunnel(nonWeb, inPeriod).length, 0);

// Cohort dates use Warsaw time. A later appointment linked to a correction
// counts once against the original request, even with multiple visits.
const initial = makeLead("original", "website", undefined, "google-gmb");
initial.createdAt = "2026-11-17T23:15:00Z";
const cohort = mergeStoredDb({
  leads: [
    initial,
    { ...makeLead("change", "website", "later"), revisionOf: "original" },
    makeLead("cancelled-request", "website", "cancelled", "google-gmb"),
    { ...makeLead("next-day", "website"), createdAt: "2026-11-18T23:00:00Z" },
  ],
  appointments: [
    { ...makeAppointment("later", "paid"), createdAt: "2026-12-01T10:00:00Z", visitState: "arrived" },
    { ...makeAppointment("repeat", "paid"), leadId: "original", createdAt: "2026-12-03T10:00:00Z" },
    { ...makeAppointment("cancelled"), appointmentStatus: "cancelled" },
  ],
  workOrders: [makeOrder("paid")],
});
const results = computeCrmAnalytics(cohort, "custom", "2026-11-18", "2026-11-18");
assert.deepEqual(results.inquiryOutcomes, [
  { source: "google-gmb / organic", inquiries: 2, linked: 1, confirmed: 1, arrived: 1, paid: 1 },
]);
assert.match(exportReportsCsv(cohort, results, "test"), /google-gmb \/ organic;2;1;1;1;1;50\.0/);
const shared = computeCrmAnalytics(ambiguous, "custom", "2026-11-18", "2026-11-18");
assert.equal(shared.inquiryOutcomes.reduce((n, item) => n + item.paid, 0), 0);
assert.equal(shared.inquiryOutcomes.reduce((n, item) => n + item.arrived, 0), 0);

const stats = computeCrmAnalytics(db, "custom", "2026-11-18", "2026-11-18");
assert.equal(stats.paidMarketingFunnel.find((r) => r.source === "google-gmb / organic")?.paidRevenue, 350);
const csv = exportReportsCsv(db, stats, "test");
assert.match(csv, /Marketing – kohorta/);
assert.match(csv, /google-gmb \/ organic;1;1;1;1;1;350\.00/);
const originalRow = results.journeys.filter(row => row.lead === "original");
assert.equal(originalRow.length, 2, "one row per visit even on the same initial request");
assert.equal(originalRow.filter(row => row.amount !== null).length, 1, "same order credited once");
assert.equal(originalRow.find(row => row.amount !== null)?.amount, 350);
assert.equal(originalRow.find(row => row.visit === "arrived")?.observed, "google-gmb / organic");
assert.equal(results.journeys.find(row => row.lead === "cancelled-request")?.booking, "cancelled");
assert.equal(results.journeys.find(row => row.lead === "cancelled-request")?.amount, null);
assert.ok(shared.journeys.filter(row => row.appointment).every(row => row.review && row.amount === null));
assert.equal(stats.journeys.find(row => row.order === "order-unpaid")?.amount, null);
assert.equal(stats.journeys.find(row => row.appointment === "apt-2")?.visit, undefined);
assert.doesNotMatch(JSON.stringify(stats.journeys), /111000000|Test Client|firstName|clientPhone|sourceUrl/);

const settled = mergeStoredDb({
  appointments: [makeAppointment("visit-1", "split"), makeAppointment("visit-2", "vat"), makeAppointment("visit-3", "partial")],
  workOrders: [
    { ...makeOrder("split"), paymentMethod: "card_cash", paidCashAmount: 110, paidCardAmount: 240,
      verifiedAcquisition: {channel:"google_maps", nature:"organic", evidence:"conversation", confirmedAt:"2026-11-20T13:00:00Z", confirmedBy:"admin"} },
    { ...makeOrder("vat"), vatEnabled:true },
    { ...makeOrder("partial"), paymentMethod: "card_cash", paidCashAmount: 90 },
  ],
  leads: []
});
settled.settings.vatRate = 23;
const detail = computeCrmAnalytics(settled, "custom", "2026-11-18", "2026-11-18").journeys;
assert.equal(detail.find(row => row.order === "split")?.verified, "google_maps / organic");
assert.equal(detail.find(row => row.order === "split")?.amount, 350);
assert.equal(detail.find(row => row.order === "vat")?.amount, 430.5);
assert.equal(detail.find(row => row.order === "partial")?.amount, null);
assert.equal(detail.find(row => row.order === "partial")?.review, true);
const ui = readFileSync("src/components/crm/CrmExtendedReports.tsx", "utf8");
assert.match(ui, /stats\.paidMarketingFunnel\.map/);
console.log("CRM paid marketing funnel: explicit links, paid status, arrival, no double credit, multilingual UI and CSV OK");

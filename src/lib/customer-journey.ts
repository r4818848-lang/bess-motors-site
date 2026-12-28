import type { Appointment, Database, ServiceLead, WorkOrder } from "./store";
import { calcClientTotalWithVat } from "./workorder-calc";
import { normalizeMarketingAttribution, formatAttributionLabel } from "./utm";

export type JourneyRow = {
  lead?: string;
  appointment?: string;
  order?: string;
  createdAt: string;
  observed: string;
  verified?: string;
  entry: string;
  booking?: Appointment["appointmentStatus"];
  visit?: Appointment["visitState"];
  scheduled?: string;
  payment: "none" | "unpaid" | "split" | "order" | "check";
  amount: number | null;
  review: boolean;
};

function payment(order: WorkOrder | undefined, vat: number): Pick<JourneyRow, "payment" | "amount"> {
  if (!order) return { payment: "none", amount: null };
  if (order.paymentStatus !== "paid") return { payment: order.paymentStatus === "unpaid" ? "unpaid" : "none", amount: null };
  const unknown = { payment: "check" as const, amount: null };
  if (order.paymentMethod === "card_cash") {
    const cash = order.paidCashAmount, card = order.paidCardAmount;
    if (cash == null || card == null || !Number.isFinite(cash) || !Number.isFinite(card) || cash < 0 || card < 0) return unknown;
    return { payment: "split", amount: Math.round((cash + card) * 100) / 100 };
  }
  if (order.vatEnabled && (!Number.isFinite(vat) || vat < 0)) return unknown;
  if (!Array.isArray(order.services) || !Array.isArray(order.parts) || !(order.services.length + order.parts.length)) return unknown;
  const amount = calcClientTotalWithVat(order, vat);
  if (!Number.isFinite(amount) || amount < 0) return unknown;
  return { payment: "order", amount: Math.round(amount * 100) / 100 };
}

/** Staff view only. Never send these references to the public measurement layer.
 * All relationships are by stored IDs. Resolve conflicts before filtering dates.
 * Record each appointment once, each order amount once, including later visits.
 */
export function customerJourneys(db: Database, inPeriod: (timestamp: string) => boolean): JourneyRow[] {
  const leads = new Map((db.leads ?? []).map(l => [l.id, l]));
  const visits = new Map(db.appointments.map(a => [a.id, a]));
  const jobs = new Map(db.workOrders.map(o => [o.id, o]));
  const roots = new Map<string, Set<string>>();
  const orders = new Map<string, Appointment[]>();
  const rows: JourneyRow[] = [];
  const represented = new Set<string>();
  const counted = new Set<string>();
  function original(id: string) {
    const seen = new Set<string>();
    let l = leads.get(id);
    while (l?.revisionOf && !seen.has(l.id)) {
      seen.add(l.id);
      l = leads.get(l.revisionOf);
    }
    return l && !l.revisionOf ? l.id : "";
  }
  function link(id: string, lead: string) {
    const set = roots.get(id) ?? new Set<string>();
    set.add(original(lead));
    roots.set(id, set);
  }
  for (const l of leads.values()) if (l.appointmentId) link(l.appointmentId, l.id);
  for (const a of visits.values()) {
    if (a.leadId) link(a.id, a.leadId);
    if (a.workOrderId && a.appointmentStatus !== "cancelled") {
      const group = orders.get(a.workOrderId) ?? [];
      group.push(a);
      orders.set(a.workOrderId, group);
    }
  }
  // An operator-confirmed order can also be linked to the original request.
  for (const job of jobs.values()) {
    const id = job.verifiedAcquisition?.leadId;
    if (id) for (const a of orders.get(job.id) ?? []) link(a.id, id);
  }
  function emit(l?: ServiceLead, a?: Appointment, job?: WorkOrder, review = false) {
    const createdAt = l?.createdAt ?? a?.createdAt ?? job?.createdAt;
    if (l) represented.add(l.id);
    if (!createdAt || !inPeriod(createdAt)) return;
    const auto = normalizeMarketingAttribution(l?.marketing) ?? normalizeMarketingAttribution(a?.marketing);
    const verified = job?.verifiedAcquisition;
    const settlement = payment(job, db.settings.vatRate);
    rows.push({
      lead: l?.id, appointment: a?.id, order: job?.id, createdAt,
      observed: formatAttributionLabel(auto),
      verified: verified ? [verified.channel, verified.nature].join(" / ") : undefined,
      entry: l?.source ?? a?.source ?? "—",
      booking: a?.appointmentStatus,
      visit: a?.appointmentStatus === "cancelled" ? undefined : a?.visitState,
      scheduled: a ? [a.date, a.time].join(" ") : undefined,
      ...settlement, review: review || settlement.payment === "check",
    });
  }
  for (const a of visits.values()) {
    const ids = roots.get(a.id);
    const l = ids?.size === 1 ? leads.get([...ids][0]) : undefined;
    const job = a.appointmentStatus !== "cancelled" && a.workOrderId ? jobs.get(a.workOrderId) : undefined;
    const linked = job ? orders.get(job.id) ?? [] : [];
    const conflict = !!ids && !l;
    const shared = linked.length > 1 && (!l || linked.some(v => {
      const set = roots.get(v.id);
      return set?.size !== 1 || !set.has(l.id);
    }));
    const already = job && counted.has(job.id);
    if (job) counted.add(job.id);
    emit(l, a, conflict || shared || already ? undefined : job,
      conflict || shared || !!already || (!!a.workOrderId && !job && a.appointmentStatus !== "cancelled"));
  }
  for (const job of jobs.values()) {
    if (counted.has(job.id)) continue;
    const id = job.verifiedAcquisition?.leadId;
    const l = id ? leads.get(original(id)) : undefined;
    emit(l, undefined, job, !!id && !l);
  }
  for (const l of leads.values()) {
    if (!l.revisionOf && !represented.has(l.id)) emit(l, undefined, undefined, !!l.appointmentId);
  }
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

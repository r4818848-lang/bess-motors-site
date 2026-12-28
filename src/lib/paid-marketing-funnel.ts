import type { Appointment, Database, MarketingAttributionFields, ServiceLead } from "./store";
import { calcClientTotal } from "./workorder-calc";

/**
 * Activity report with separate creation dates for inquiries and bookings. It never guesses that two customers are the same
 * from their phone, name or vehicle. Bookings and paid orders must be connected
 * via an explicit CRM id. Paid work orders are counted once.
 */
export interface PaidMarketingFunnelRow {
  source: string;
  inquiries: number;
  bookings: number;
  confirmedBookings: number;
  arrivals: number;
  paidOrders: number;
  /** CRM line totals before any VAT applied separately by the invoice module. */
  paidRevenue: number;
}

export const UNKNOWN_MARKETING_SOURCE = "unknown";

function channel(row: MarketingAttributionFields | null | undefined): string {
  const m = row?.marketing;
  if (!m?.utmSource) return UNKNOWN_MARKETING_SOURCE;
  return [m.utmSource, m.utmMedium, m.utmCampaign].filter(Boolean).join(" / ");
}

function eligibleWebsiteLead(lead: ServiceLead): boolean {
  // Manual and messaging channels must not inflate untagged website requests.
  const nonWeb = new Set(["telegram", "manual", "crm", "admin", "staff", "office"]);
  return Boolean(lead.marketing?.utmSource) || !nonWeb.has((lead.source || "").toLowerCase());
}

function acquisitionSourceForAppointment(
  appointment: Appointment,
  linkedLeads: ServiceLead[]
): string {
  const first = channel(appointment);
  if (first !== UNKNOWN_MARKETING_SOURCE) return first;
  const linkedSources = new Set(
    linkedLeads.map((lead) => channel(lead)).filter((src) => src !== UNKNOWN_MARKETING_SOURCE)
  );
  // Conflicting campaigns do not get credited to one arbitrary source.
  return linkedSources.size === 1 ? [...linkedSources][0] : UNKNOWN_MARKETING_SOURCE;
}

export function buildPaidMarketingFunnel(
  db: Database,
  createdInPeriod: (createdAt: string) => boolean
): PaidMarketingFunnelRow[] {
  const map = new Map<string, PaidMarketingFunnelRow>();
  const ensure = (source: string): PaidMarketingFunnelRow => {
    const existing = map.get(source);
    if (existing) return existing;
    const row: PaidMarketingFunnelRow = {
      source,
      inquiries: 0,
      bookings: 0,
      confirmedBookings: 0,
      arrivals: 0,
      paidOrders: 0,
      paidRevenue: 0,
    };
    map.set(source, row);
    return row;
  };

  const uniqueLeads = new Map((db.leads ?? []).map((lead) => [lead.id, lead]));
  const appointmentIndex = new Map(db.appointments.map((apt) => [apt.id, apt]));
  const leadsByAppointment = new Map<string, ServiceLead[]>();
  for (const lead of uniqueLeads.values()) {
    if (lead.appointmentId && appointmentIndex.has(lead.appointmentId)) {
      const rows = leadsByAppointment.get(lead.appointmentId) ?? [];
      rows.push(lead);
      leadsByAppointment.set(lead.appointmentId, rows);
    }
  }
  for (const appointment of db.appointments) {
    if (!appointment.leadId) continue;
    const lead = uniqueLeads.get(appointment.leadId);
    if (!lead) continue;
    const rows = leadsByAppointment.get(appointment.id) ?? [];
    if (!rows.some((row) => row.id === lead.id)) rows.push(lead);
    leadsByAppointment.set(appointment.id, rows);
  }

  // Keep the full index above for bookings linked to a correction. Count
  // only original inquiries here, in their own creation period. A mirrored
  // call request or a correction must not create another acquisition.
  for (const lead of uniqueLeads.values()) {
    if (lead.revisionOf || !eligibleWebsiteLead(lead) || !createdInPeriod(lead.createdAt)) continue;
    let source = channel(lead);
    if (source === UNKNOWN_MARKETING_SOURCE && lead.appointmentId) {
      source = channel(appointmentIndex.get(lead.appointmentId));
    }
    ensure(source).inquiries += 1;
  }

  const eligible = new Map<string, { apt: Appointment; source: string }>();
  for (const apt of db.appointments) {
    const linkedLeads = leadsByAppointment.get(apt.id) ?? [];
    if (apt.source !== "website" && !apt.marketing?.utmSource && !linkedLeads.some(eligibleWebsiteLead)) continue;
    if (!createdInPeriod(apt.createdAt) || apt.appointmentStatus === "cancelled") continue;
    const source = acquisitionSourceForAppointment(apt, linkedLeads);
    eligible.set(apt.id, { apt, source });
    const row = ensure(source);
    row.bookings += 1;
    if (["confirmed", "in_progress", "completed"].includes(apt.appointmentStatus)) {
      row.confirmedBookings += 1;
    }
    // Only the explicit CRM arrival marker proves the car actually arrived.
    if (apt.visitState === "arrived") row.arrivals += 1;
  }

  const orders = new Map(db.workOrders.map((order) => [order.id, order]));
  const ordersWithSources = new Map<string, Set<string>>();
  for (const { apt, source } of eligible.values()) {
    if (!apt.workOrderId || orders.get(apt.workOrderId)?.paymentStatus !== "paid") continue;
    const sourceSet = ordersWithSources.get(apt.workOrderId) ?? new Set<string>();
    sourceSet.add(source);
    ordersWithSources.set(apt.workOrderId, sourceSet);
  }
  for (const [orderId, sources] of ordersWithSources) {
    const order = orders.get(orderId);
    if (!order) continue;
    const source = sources.size === 1 ? [...sources][0] : UNKNOWN_MARKETING_SOURCE;
    const row = ensure(source);
    row.paidOrders += 1;
    row.paidRevenue += calcClientTotal(order);
  }

  return [...map.values()].sort(
    (a, b) =>
      b.paidRevenue - a.paidRevenue ||
      b.inquiries + b.bookings - a.inquiries - a.bookings ||
      a.source.localeCompare(b.source)
  );
}

export interface InquiryOutcomes {
  source: string;
  inquiries: number;
  linked: number;
  confirmed: number;
  arrived: number;
  paid: number;
}

/**
 * Each column counts original inquiries, not bookings or customers. Outcomes
 * may happen later. Never attribute a shared booking or order to two leads.
 */
export function inquiryOutcomes(db: Database, inPeriod: (createdAt: string) => boolean): InquiryOutcomes[] {
  const leads = new Map((db.leads ?? []).map(lead => [lead.id, lead]));
  const appointments = new Map(db.appointments.map(apt => [apt.id, apt]));
  const paidOrders = new Set(db.workOrders.filter(o => o.paymentStatus === "paid").map(o => o.id));
  const owners = new Map<string, Set<string>>();
  const orders = new Map<string, Set<string>>();
  const groups = new Map<string, InquiryOutcomes>();
  const byLead = new Map<string, InquiryOutcomes>();
  function link(aptId: string, leadId: string) {
    if (!appointments.has(aptId)) return;
    let lead = leads.get(leadId);
    const seen = new Set<string>();
    while (lead?.revisionOf && !seen.has(lead.id)) {
      seen.add(lead.id);
      lead = leads.get(lead.revisionOf);
    }
    const ids = owners.get(aptId) ?? new Set<string>();
    ids.add(lead && !lead.revisionOf ? lead.id : "");
    owners.set(aptId, ids);
  }
  for (const lead of leads.values()) {
    if (lead.appointmentId) link(lead.appointmentId, lead.id);
    if (!lead.id || lead.revisionOf || !eligibleWebsiteLead(lead) || !inPeriod(lead.createdAt)) continue;
    const source = channel(lead);
    const row = groups.get(source) ?? { source, inquiries: 0, linked: 0, confirmed: 0, arrived: 0, paid: 0 };
    row.inquiries++;
    groups.set(source, row);
    byLead.set(lead.id, row);
  }
  for (const apt of appointments.values()) if (apt.leadId) link(apt.id, apt.leadId);

  const linked = new Set<string>(), confirmed = new Set<string>(), arrived = new Set<string>(), paid = new Set<string>();
  for (const [id, ids] of owners) {
    const apt = appointments.get(id)!;
    if (apt.appointmentStatus === "cancelled") continue;
    if (apt.workOrderId && paidOrders.has(apt.workOrderId)) {
      const set = orders.get(apt.workOrderId) ?? new Set<string>();
      for (const key of ids) set.add(key);
      orders.set(apt.workOrderId, set);
    }
    if (ids.size !== 1) continue;
    const [key] = ids;
    linked.add(key);
    if (["confirmed", "in_progress", "completed"].includes(apt.appointmentStatus)) confirmed.add(key);
    if (apt.visitState === "arrived") arrived.add(key);
  }
  for (const ids of orders.values()) if (ids.size === 1) paid.add([...ids][0]);
  for (const [key, row] of byLead) {
    if (linked.has(key)) row.linked++;
    if (confirmed.has(key)) row.confirmed++;
    if (arrived.has(key)) row.arrived++;
    if (paid.has(key)) row.paid++;
  }
  return [...groups.values()].sort((a,b) => b.inquiries - a.inquiries || a.source.localeCompare(b.source));
}

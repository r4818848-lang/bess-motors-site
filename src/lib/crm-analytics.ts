import type { Database, RepairStatus, WorkOrder } from "./store";
import {
  calcClientTotal,
  calcMechanicEarnings,
  calcPartsProfit,
  calcPartsPurchaseCost,
  calcServiceLine,
  calcPartLine,
} from "./workorder-calc";
import { formatAttributionLabel, type MarketingAttribution } from "./utm";
import { buildPaidMarketingFunnel, inquiryOutcomes, type InquiryOutcomes, type PaidMarketingFunnelRow } from "./paid-marketing-funnel";

import { customerJourneys, type JourneyRow } from "./customer-journey";

export type ReportPeriod = "day" | "week" | "month" | "year" | "2years" | "custom";

export function filterByPeriod(
  dateStr: string,
  period: ReportPeriod,
  from: string,
  to: string
): boolean {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  if (period === "custom") return dateStr >= from && dateStr <= to;
  const days: Record<Exclude<ReportPeriod, "custom">, number> = {
    day: 1,
    week: 7,
    month: 30,
    year: 365,
    "2years": 730,
  };
  const diff = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
  return diff <= days[period];
}

export interface RevenueMonth {
  key: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface NamedAmount {
  name: string;
  amount: number;
  count: number;
}

export interface MechanicStat {
  mechanicId: string;
  name: string;
  revenue: number;
  orders: number;
  earnings: number;
}

export interface MarketingRow {
  source: string;
  bookings: number;
  calls: number;
  ordersLinked: number;
}

export interface CrmAnalytics {
  revenue: number;
  partsProfit: number;
  expenseTotal: number;
  salaries: number;
  profit: number;
  avgCheck: number;
  orderCount: number;
  unpaidTotal: number;
  unpaidCount: number;
  topClient: [string, number] | null;
  revenueByMonth: RevenueMonth[];
  topServices: NamedAmount[];
  topParts: NamedAmount[];
  statusCounts: Record<RepairStatus, number>;
  unpaidOrders: { order: WorkOrder; total: number }[];
  mechanicStats: MechanicStat[];
  marketing: MarketingRow[];
  paidMarketingFunnel: PaidMarketingFunnelRow[];
  inquiryOutcomes: InquiryOutcomes[];
  journeys: JourneyRow[];
  websiteBookings: number;
  websiteCalls: number;
  bookingsWithWorkOrder: number;
}

function last12MonthKeys(): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ key, label: key.slice(5) + "/" + String(d.getFullYear()).slice(2) });
  }
  return out;
}

function attrSource(a?: MarketingAttribution): string {
  return formatAttributionLabel(a) === "—" ? "direct" : (a?.utmSource ?? "direct");
}

export function computeCrmAnalytics(
  db: Database,
  period: ReportPeriod,
  dateFrom: string,
  dateTo: string
): CrmAnalytics {
  const orders = db.workOrders.filter((o) =>
    filterByPeriod(o.createdAt, period, dateFrom, dateTo)
  );
  const expenses = db.expenses.filter((e) =>
    filterByPeriod(e.date, period, dateFrom, dateTo)
  );
  const appointments = db.appointments.filter((a) =>
    filterByPeriod(a.createdAt.slice(0, 10), period, dateFrom, dateTo)
  );
  const calls = db.callRequests.filter((c) =>
    filterByPeriod(c.createdAt.slice(0, 10), period, dateFrom, dateTo)
  );

  const revenue = orders.reduce((s, o) => s + calcClientTotal(o), 0);
  const partsProfit = orders.reduce((s, o) => s + calcPartsProfit(o), 0);
  const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0);

  let salaries = 0;
  orders.forEach((o) => {
    const m = db.mechanics.find((x) => x.id === o.mechanicId);
    salaries += calcMechanicEarnings(o, db.settings, m).total;
  });

  const partsCost = orders.reduce((sum, order) => sum + calcPartsPurchaseCost(order), 0);
  const operatingExpenses = expenses.filter(e => e.category !== "purchase" && e.category !== "salary")
    .reduce((sum, e) => sum + e.amount, 0);
  const profit = revenue - partsCost - salaries - operatingExpenses;
  const avgCheck = orders.length ? revenue / orders.length : 0;

  const clientTotals = new Map<string, number>();
  orders.forEach((o) => {
    clientTotals.set(o.userId, (clientTotals.get(o.userId) ?? 0) + calcClientTotal(o));
  });
  const topClient = [...clientTotals.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;

  const monthMap = new Map<string, { revenue: number; orders: number }>();
  last12MonthKeys().forEach(({ key }) => monthMap.set(key, { revenue: 0, orders: 0 }));
  db.workOrders.forEach((o) => {
    const key = o.createdAt.slice(0, 7);
    if (!monthMap.has(key)) monthMap.set(key, { revenue: 0, orders: 0 });
    const row = monthMap.get(key)!;
    row.revenue += calcClientTotal(o);
    row.orders += 1;
  });
  const revenueByMonth = last12MonthKeys().map(({ key, label }) => ({
    key,
    label,
    revenue: monthMap.get(key)?.revenue ?? 0,
    orders: monthMap.get(key)?.orders ?? 0,
  }));

  const serviceMap = new Map<string, NamedAmount>();
  orders.forEach((o) => {
    o.services.forEach((s) => {
      const name = s.name?.trim() || "—";
      const cur = serviceMap.get(name) ?? { name, amount: 0, count: 0 };
      cur.amount += calcServiceLine(s);
      cur.count += 1;
      serviceMap.set(name, cur);
    });
  });
  const topServices = [...serviceMap.values()]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  const partMap = new Map<string, NamedAmount>();
  orders.forEach((o) => {
    o.parts.forEach((p) => {
      const name = p.name?.trim() || "—";
      const cur = partMap.get(name) ?? { name, amount: 0, count: 0 };
      cur.amount += calcPartLine(p);
      cur.count += 1;
      partMap.set(name, cur);
    });
  });
  const topParts = [...partMap.values()].sort((a, b) => b.amount - a.amount).slice(0, 8);

  const statusCounts: Record<RepairStatus, number> = {
    received: 0,
    diagnostic: 0,
    repair: 0,
    waitingParts: 0,
    ready: 0,
    delivered: 0,
  };
  orders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
  });

  const unpaidOrders = orders
    .filter((o) => o.paymentStatus !== "paid")
    .map((o) => ({ order: o, total: calcClientTotal(o) }))
    .sort((a, b) => b.total - a.total);

  const unpaidTotal = unpaidOrders.reduce((s, u) => s + u.total, 0);

  const mechMap = new Map<string, MechanicStat>();
  orders.forEach((o) => {
    const m = db.mechanics.find((x) => x.id === o.mechanicId);
    const name = m?.name ?? o.mechanicId;
    const cur = mechMap.get(o.mechanicId) ?? {
      mechanicId: o.mechanicId,
      name,
      revenue: 0,
      orders: 0,
      earnings: 0,
    };
    cur.revenue += calcClientTotal(o);
    cur.orders += 1;
    cur.earnings += calcMechanicEarnings(o, db.settings, m).total;
    mechMap.set(o.mechanicId, cur);
  });
  const mechanicStats = [...mechMap.values()].sort((a, b) => b.revenue - a.revenue);

  const marketingMap = new Map<string, MarketingRow>();
  const ensure = (src: string) => {
    if (!marketingMap.has(src)) {
      marketingMap.set(src, { source: src, bookings: 0, calls: 0, ordersLinked: 0 });
    }
    return marketingMap.get(src)!;
  };

  appointments
    .filter((a) => a.source === "website")
    .forEach((a) => {
      const src = attrSource(a.marketing);
      ensure(src).bookings += 1;
      if (a.workOrderId) ensure(src).ordersLinked += 1;
    });

  calls
    .filter((c) => c.source === "website")
    .forEach((c) => {
      ensure(attrSource(c.marketing)).calls += 1;
    });

  const marketing = [...marketingMap.values()].sort(
    (a, b) => b.bookings + b.calls - (a.bookings + a.calls)
  );
  // A 23:30 UTC submission belongs to the next business day in Warsaw.
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit" });
  const today = Date.parse(day.format(new Date()));
  const marketingPeriod = (createdAt: string) => {
    const ts = Date.parse(createdAt);
    if (!Number.isFinite(ts)) return false;
    const date = day.format(ts);
    if (period === "custom") return date >= dateFrom && date <= dateTo;
    const elapsed = (today - Date.parse(date)) / 86400000;
    return elapsed >= 0 && elapsed < { day: 1, week: 7, month: 30, year: 365, "2years": 730 }[period];
  };
  const paidMarketingFunnel = buildPaidMarketingFunnel(db, marketingPeriod);

  const websiteBookings = appointments.filter((a) => a.source === "website").length;
  const websiteCalls = calls.filter((c) => c.source === "website").length;
  const bookingsWithWorkOrder = appointments.filter(
    (a) => a.source === "website" && a.workOrderId
  ).length;

  return {
    revenue,
    partsProfit,
    expenseTotal,
    salaries,
    profit,
    avgCheck,
    orderCount: orders.length,
    unpaidTotal,
    unpaidCount: unpaidOrders.length,
    topClient,
    revenueByMonth,
    topServices,
    topParts,
    statusCounts,
    unpaidOrders,
    mechanicStats,
    marketing,
    paidMarketingFunnel,
    inquiryOutcomes: inquiryOutcomes(db, marketingPeriod),
    journeys: customerJourneys(db, marketingPeriod),
    websiteBookings,
    websiteCalls,
    bookingsWithWorkOrder,
  };
}

export function exportReportsCsv(
  db: Database,
  stats: CrmAnalytics,
  periodLabel: string
): string {
  const lines: string[] = [
    `BESS MOTORS — Raport; ${periodLabel}`,
    "",
    "Podsumowanie",
    `Przychód;${stats.revenue.toFixed(2)}`,
    `Koszty;${stats.expenseTotal.toFixed(2)}`,
    `Wynagrodzenia;${stats.salaries.toFixed(2)}`,
    `Zysk;${stats.profit.toFixed(2)}`,
    `Zlecenia;${stats.orderCount}`,
    `Średni paragon;${stats.avgCheck.toFixed(2)}`,
    `Nieopłacone;${stats.unpaidTotal.toFixed(2)} (${stats.unpaidCount})`,
    "",
    "Przychód wg miesięcy",
    "Miesiąc;Przychód;Zlecenia",
    ...stats.revenueByMonth.map(
      (m) => `${m.key};${m.revenue.toFixed(2)};${m.orders}`
    ),
    "",
    "Top usługi",
    "Nazwa;Kwota;Pozycji",
    ...stats.topServices.map((s) => `${s.name};${s.amount.toFixed(2)};${s.count}`),
    "",
    "Marketing (stary raport, linki bez weryfikacji zapłaty)",
    "Źródło;Rezerwacje;Telefony;Zlecenia powiązane",
    ...stats.marketing.map(
      (m) => `${m.source};${m.bookings};${m.calls};${m.ordersLinked}`
    ),
    "",
    "Wyniki zgłoszeń według daty pierwszego zgłoszenia (Warszawa), także po końcu okresu. Każda kolumna liczy zgłoszenia.",
    "Źródło;Pierwotne;Z rezerwacją;Z potwierdzeniem;Z przyjazdem;Z opłatą;% z potwierdzeniem",
    ...stats.inquiryOutcomes.map(
      (m) => `${m.source};${m.inquiries};${m.linked};${m.confirmed};${m.arrived};${m.paid};${(100 * m.confirmed / m.inquiries).toFixed(1)}`
    ),
    "",
    "Marketing – kohorta utworzonych zgłoszeń i wizyt; rozliczone zlecenia tylko z powiązanym ID",
    "Źródło;Zgłoszenia;Rezerwacje;Potwierdzone;Przyjazdy potwierdzone;Opłacone zlecenia;Wartość wg CRM bez doliczonego VAT (zł)",
    ...stats.paidMarketingFunnel.map(
      (m) => `${m.source};${m.inquiries};${m.bookings};${m.confirmedBookings};${m.arrivals};${m.paidOrders};${m.paidRevenue.toFixed(2)}`
    ),
    "UWAGA;Nie obliczamy ROI bez kosztu reklamy. Płatności po dacie utworzenia zgłoszenia są przypisane do kohorty, nie do okresu księgowania.",
  ];
  return lines.join("\n");
}

/** Per-order revenue lines for accounting export */
export function exportOrdersDetailCsv(
  db: Database,
  period: ReportPeriod,
  from: string,
  to: string
): string {
  const rows = db.workOrders
    .filter((o) => filterByPeriod(o.updatedAt, period, from, to))
    .filter((o) => o.paymentStatus === "paid")
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));

  const header =
    "Numer;Data;Klient;Pojazd;Status;Przychód klienta;Zysk części;Metoda płatności";
  const lines = rows.map((o) => {
    const user = db.users.find((u) => u.id === o.userId);
    const vehicle = db.vehicles.find((v) => v.id === o.vehicleId);
    const client = user?.name ?? "—";
    const veh = vehicle ? `${vehicle.make} ${vehicle.model} ${vehicle.plate}` : "—";
    const total = calcClientTotal(o);
    const profit = calcPartsProfit(o);
    return [
      o.number,
      o.updatedAt,
      client,
      veh,
      o.status,
      total.toFixed(2),
      profit.toFixed(2),
      o.paymentMethod ?? "",
    ].join(";");
  });
  return ["\uFEFF" + header, ...lines].join("\n");
}

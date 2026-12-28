"use client";

import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { loadDb } from "@/lib/store";
import type { CrmAnalytics } from "@/lib/crm-analytics";
import { exportReportsCsv, exportOrdersDetailCsv } from "@/lib/crm-analytics";
import type { RepairStatus } from "@/lib/store";
import { Card } from "@/components/ui/Card";
import { MetaAdsCostPanel } from "./MetaAdsCostPanel";
import { CustomerJourneys } from "./CustomerJourneys";
import { VerifiedAcquisitionPanel } from "./VerifiedAcquisitionPanel";

interface Props {
  stats: CrmAnalytics;
  periodLabel: string;
}

const statusOrder: RepairStatus[] = [
  "received",
  "diagnostic",
  "repair",
  "waitingParts",
  "ready",
  "delivered",
];

const outcomeLabels = {
  pl: ["Ile zgłoszeń zakończyło się wizytą?", "Z opłaconym zleceniem", "Każda kolumna liczy pierwotne zgłoszenia z wybranego okresu według czasu w Warszawie. Wyniki obejmują także późniejsze wizyty. Powtórne edycje, odwołane i niejednoznaczne powiązania nie zwiększają wyniku. Procent oznacza udział zgłoszeń z potwierdzoną rezerwacją."],
  ru: ["Сколько заявок привело к визиту?", "С оплатой", "В каждом столбце считаются первичные заявки за период по времени Варшавы. Учитываются и более поздние визиты. Правки, отмены и неоднозначные связи не увеличивают результат. Процент показывает долю заявок с подтверждённой записью."],
  uk: ["Скільки заявок привело до візиту?", "З оплатою", "Кожен стовпець рахує первинні заявки за період за часом Варшави. Враховано й пізніші візити. Зміни, скасування та неоднозначні зв’язки не збільшують результат. Відсоток показує частку заявок із підтвердженим записом."],
  en: ["How many enquiries led to visits?", "With payment", "Each column counts original enquiries in the selected Warsaw dates, including outcomes recorded later. Edits, cancellations and ambiguous links add no conversions. The percentage is the share of enquiries with a confirmed booking."],
};

const paidFunnelLabels = {
  pl: {
    title: "Marketing: od zgłoszenia do opłaconego zlecenia",
    source: "Źródło / kampania",
    inquiries: "Zgłoszenia",
    bookings: "Rezerwacje",
    confirmed: "Potwierdzone",
    arrived: "Przyjazdy",
    paid: "Opłacone zlecenia",
    revenue: "Wartość opłacona (zł)",
    unknown: "Nieustalone",
    empty: "Brak zapisanych zgłoszeń z wybranego okresu.",
    note: "Kohorta według daty utworzenia zgłoszenia lub rezerwacji. Przyjazd liczymy tylko po oznaczeniu w CRM. Opłacone zlecenie musi mieć jawny link do rezerwacji; wartość bazowa CRM bez osobno naliczonego VAT. Przychód nie oznacza zysku ani ROAS — koszty reklam nie są tu dostępne. Brak UTM nie oznacza automatycznie wejścia bezpośredniego.",
    old: "Poprzednia tabela pokazuje powiązane zlecenia, także nieopłacone; do oceny przychodów użyj zestawienia poniżej.",
  },
  ru: {
    title: "Маркетинг: от заявки до оплаченного заказ-наряда",
    source: "Источник / кампания",
    inquiries: "Заявки",
    bookings: "Записи",
    confirmed: "Подтверждены",
    arrived: "Приехали",
    paid: "Оплаченных заказов",
    revenue: "Стоимость оплаченных (zł)",
    unknown: "Источник неизвестен",
    empty: "Нет заявок за выбранный период.",
    note: "Группировка по дате создания заявки или записи. Приезд учитывается только при отметке в CRM. Заказ засчитывается лишь по явной связи с записью и статусу «оплачен». Сумма — базовая стоимость CRM без отдельно начисляемого VAT; это не прибыль и не ROAS, расходы на рекламу здесь не учтены. Отсутствие UTM не означает прямой переход.",
    old: "Предыдущая таблица включает связанные, в том числе ещё неоплаченные заказы; для выручки используйте отчёт ниже.",
  },
  en: {
    title: "Marketing: from enquiry to paid work order",
    source: "Source / campaign",
    inquiries: "Enquiries",
    bookings: "Bookings",
    confirmed: "Confirmed",
    arrived: "Arrivals",
    paid: "Paid work orders",
    revenue: "Paid order value (zł)",
    unknown: "Unknown",
    empty: "No enquiries in the selected period.",
    note: "Acquisition cohorts use enquiry or booking creation date. Arrival requires an explicit CRM marker. Paid orders require a direct booking-to-order link and paid status. Base CRM value excludes separately added VAT; it is not profit or ROAS, and advertising costs are unavailable. Missing UTM is not proof of direct traffic.",
    old: "The prior table includes linked orders even if unpaid; use the report below for paid amounts.",
  },
  uk: {
    title: "Маркетинг: від заявки до оплаченого замовлення",
    source: "Джерело / кампанія",
    inquiries: "Заявки",
    bookings: "Записи",
    confirmed: "Підтверджено",
    arrived: "Приїзди",
    paid: "Оплачені замовлення",
    revenue: "Сума оплачених (zł)",
    unknown: "Невідоме джерело",
    empty: "За вибраний період немає заявок.",
    note: "Когорта за датою створення заявки або запису. Приїзд рахуємо лише за позначкою в CRM. Оплачене замовлення потребує прямого зв’язку із записом та статусу оплати. Базова вартість CRM без окремо нарахованого VAT — це не прибуток чи ROAS, витрати на рекламу тут не враховані. Відсутність UTM не означає прямий трафік.",
    old: "Попередня таблиця включає також неоплачені пов’язані замовлення; для виручки використовуйте звіт нижче.",
  },
} as const;

export function CrmExtendedReports({ stats, periodLabel }: Props) {
  const { t, locale } = useI18n();
  const rx = t.reportsExt;
  const [outcomes, withPayment, outcomeNote] = outcomeLabels[locale] ?? outcomeLabels.pl;
  const fm = paidFunnelLabels[locale as keyof typeof paidFunnelLabels] ?? paidFunnelLabels.pl;
  const rs = t.repairStatus;
  const db = loadDb();

  const downloadDetailCsv = () => {
    const csv = exportOrdersDetailCsv(db, "month", "", "");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `zlecenia-szczegoly-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = () => {
    const csv = exportReportsCsv(db, stats, periodLabel);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bess-motors-raport-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary text-xs py-2" onClick={downloadCsv}>
          <Download size={16} /> {rx.exportCsv}
        </button>
        <button type="button" className="btn-outline text-xs py-2" onClick={downloadDetailCsv}>
          <Download size={16} /> CSV zleceń
        </button>
        <button type="button" className="btn-outline text-xs py-2" onClick={() => window.print()}>
          <Printer size={16} /> {rx.printReport}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card glow className="py-4 text-center">
          <p className="text-[10px] uppercase text-bm-muted">{rx.websiteBookings}</p>
          <p className="font-display text-2xl text-bm-red mt-1">{stats.websiteBookings}</p>
        </Card>
        <Card glow className="py-4 text-center">
          <p className="text-[10px] uppercase text-bm-muted">{rx.websiteCalls}</p>
          <p className="font-display text-2xl text-amber-400 mt-1">{stats.websiteCalls}</p>
        </Card>
        <Card glow className="py-4 text-center">
          <p className="text-[10px] uppercase text-bm-muted">{rx.bookingToOrder}</p>
          <p className="font-display text-2xl text-green-400 mt-1">
            {stats.bookingsWithWorkOrder}
          </p>
        </Card>
        <Card glow className="py-4 text-center">
          <p className="text-[10px] uppercase text-bm-muted">{rx.unpaidOrders}</p>
          <p className="font-display text-2xl text-red-400 mt-1">
            {stats.unpaidCount}{" "}
            <span className="text-sm">({stats.unpaidTotal.toFixed(0)} zł)</span>
          </p>
        </Card>
      </div>

      <div className="glass-red rounded-xl p-6 neon-border">
        <h3 className="font-display text-sm uppercase text-bm-red font-bold mb-4">
          {rx.statusPipeline}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {statusOrder.map((st) => (
            <div key={st} className="glass rounded-lg p-3 text-center">
              <p className="text-[9px] uppercase text-bm-muted leading-tight">{rs[st]}</p>
              <p className="font-mono text-xl font-bold text-white mt-1">
                {stats.statusCounts[st]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {stats.unpaidOrders.length > 0 && (
        <div className="glass-red rounded-xl p-6 neon-border overflow-x-auto">
          <h3 className="font-display text-sm uppercase text-amber-400 font-bold mb-4">
            {rx.unpaidList}
          </h3>
          <table className="dashboard-table min-w-[400px]">
            <thead>
              <tr>
                <th>№</th>
                <th>{rx.client}</th>
                <th>{rx.amount}</th>
              </tr>
            </thead>
            <tbody>
              {stats.unpaidOrders.slice(0, 15).map(({ order, total }) => (
                <tr key={order.id}>
                  <td>
                    <Link
                      href={`/crm/work-orders?edit=${order.id}`}
                      className="text-bm-red hover:underline font-mono"
                    >
                      {order.number}
                    </Link>
                  </td>
                  <td>{db.users.find((u) => u.id === order.userId)?.name ?? "—"}</td>
                  <td className="font-mono text-amber-300">{total.toFixed(2)} zł</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-red rounded-xl p-6 neon-border">
          <h3 className="font-display text-sm uppercase text-bm-red font-bold mb-4">
            {rx.topParts}
          </h3>
          <ul className="space-y-2 text-sm">
            {stats.topParts.length === 0 ? (
              <li className="text-bm-muted">—</li>
            ) : (
              stats.topParts.map((p) => (
                <li key={p.name} className="flex justify-between gap-2">
                  <span className="truncate">{p.name}</span>
                  <span className="text-bm-red font-mono shrink-0">
                    {p.amount.toFixed(2)} zł
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="glass-red rounded-xl p-6 neon-border">
          <h3 className="font-display text-sm uppercase text-bm-red font-bold mb-4">
            {rx.mechanicReport}
          </h3>
          <ul className="space-y-2 text-sm">
            {stats.mechanicStats.length === 0 ? (
              <li className="text-bm-muted">—</li>
            ) : (
              stats.mechanicStats.map((m) => (
                <li key={m.mechanicId} className="border-b border-bm-border/30 pb-2">
                  <div className="flex justify-between font-semibold">
                    <span>{m.name}</span>
                    <span className="text-bm-red font-mono">{m.revenue.toFixed(0)} zł</span>
                  </div>
                  <p className="text-[10px] text-bm-muted mt-0.5">
                    {m.orders} {rx.ordersShort} · {rx.mechanicEarn}: {m.earnings.toFixed(0)} zł
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <CustomerJourneys rows={stats.journeys} db={db} />
      <VerifiedAcquisitionPanel />
      <MetaAdsCostPanel />

      <div className="glass-red rounded-xl p-6 neon-border overflow-x-auto">
        <h3 className="font-display text-sm uppercase text-bm-red font-bold mb-4">
          {rx.marketingTitle}
        </h3>
        {stats.marketing.length === 0 ? (
          <p className="text-sm text-bm-muted">{rx.marketingEmpty}</p>
        ) : (
          <table className="dashboard-table min-w-[480px]">
            <thead>
              <tr>
                <th>{rx.source}</th>
                <th>{rx.websiteBookings}</th>
                <th>{rx.websiteCalls}</th>
                <th>{rx.bookingToOrder}</th>
              </tr>
            </thead>
            <tbody>
              {stats.marketing.map((row) => (
                <tr key={row.source}>
                  <td className="font-mono text-xs">{row.source}</td>
                  <td>{row.bookings}</td>
                  <td>{row.calls}</td>
                  <td>{row.ordersLinked}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-[10px] text-bm-muted mt-3">{rx.marketingHint} {fm.old}</p>
      </div>

      <section className="glass-red rounded-xl p-6 neon-border overflow-x-auto" aria-labelledby="inquiry-outcomes">
        <h3 id="inquiry-outcomes" className="font-display text-base text-white font-bold">{outcomes}</h3>
        <p className="my-3 text-xs leading-5 text-bm-muted">{outcomeNote}</p>
        {stats.inquiryOutcomes.length ? (
          <table className="dashboard-table min-w-[720px]">
            <thead><tr>
              <th>{fm.source}</th><th>{fm.inquiries}</th><th>{fm.bookings}</th>
              <th>{fm.confirmed} (%)</th><th>{fm.arrived}</th><th>{withPayment}</th>
            </tr></thead>
            <tbody>{stats.inquiryOutcomes.map(row => (
              <tr key={row.source}>
                <th scope="row" className="text-left">{row.source === "unknown" ? fm.unknown : row.source}</th>
                <td>{row.inquiries}</td><td>{row.linked}</td>
                <td>{row.confirmed} ({(100 * row.confirmed / row.inquiries).toFixed(1)}%)</td>
                <td>{row.arrived}</td><td>{row.paid}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <p className="text-sm text-bm-muted">{fm.empty}</p>}
      </section>

      <section className="glass-red rounded-xl p-6 neon-border overflow-x-auto" aria-labelledby="paid-funnel-heading">
        <h3 id="paid-funnel-heading" className="font-display text-base uppercase text-bm-red font-bold mb-4">
          {fm.title}
        </h3>
        {stats.paidMarketingFunnel.length === 0 ? (
          <p className="text-sm text-bm-muted">{fm.empty}</p>
        ) : (
          <table className="dashboard-table min-w-[900px]">
            <thead>
              <tr>
                <th>{fm.source}</th>
                <th>{fm.inquiries}</th>
                <th>{fm.bookings}</th>
                <th>{fm.confirmed}</th>
                <th>{fm.arrived}</th>
                <th>{fm.paid}</th>
                <th>{fm.revenue}</th>
              </tr>
            </thead>
            <tbody>
              {stats.paidMarketingFunnel.map((row) => (
                <tr key={row.source}>
                  <td className="font-mono text-xs">{row.source === "unknown" ? fm.unknown : row.source}</td>
                  <td>{row.inquiries}</td>
                  <td>{row.bookings}</td>
                  <td>{row.confirmedBookings}</td>
                  <td>{row.arrivals}</td>
                  <td>{row.paidOrders}</td>
                  <td className="font-mono">{row.paidRevenue.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="mt-4 text-xs leading-5 text-bm-muted">{fm.note}</p>
      </section>
    </div>
  );
}

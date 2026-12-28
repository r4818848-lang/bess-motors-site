"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/context";
import type { Database } from "@/lib/store";
import type { JourneyRow } from "@/lib/customer-journey";

const copy = {
  pl: ["Od zgłoszenia do płatności", "Klient, źródło lub numer zlecenia", "Klient", "Kanał przyjęcia", "Źródło z linku", "Źródło potwierdzone", "Rezerwacja", "Przyjazd", "Zlecenie", "Płatność", "Brak danych", "Do sprawdzenia", "Zaplanowano", "Potwierdzono", "W toku", "Zakończono", "Anulowano", "Przyjechał", "Nie przyjechał", "Oczekiwany", "Nieopłacone", "Wpłata dzielona", "Wartość opłaconego zlecenia", "Wszystkie", "Tylko do sprawdzenia", "Tylko z płatnością", "Najpierw data zgłoszenia, a przy braku powiązania data utworzenia rezerwacji lub zlecenia. Każda wizyta ma osobny wiersz. Kwoty wynikają z danych CRM. Brak wpisu nie przesądza o przyjeździe ani płatności.", "Brak wyników", "Bez źródła"],
  ru: ["От обращения до оплаты", "Клиент, источник или номер заказа", "Клиент", "Как оформлено", "Метка перехода", "Подтверждённый источник", "Запись", "Приезд", "Заказ", "Оплата", "Нет данных", "Сверить", "Запланировано", "Подтверждено", "В работе", "Завершено", "Отменено", "Приехал", "Не приехал", "Ожидается", "Не оплачен", "Внесено двумя способами", "Сумма оплаченного заказа", "Все", "Только для сверки", "С суммой оплаты", "Период по дате обращения. Если связи нет, по дате создания записи или заказа. Каждому визиту соответствует отдельная строка. Суммы берутся из CRM. Без отметки нельзя судить о приезде или оплате.", "Нет подходящих строк", "Без источника"],
  uk: ["Від звернення до оплати", "Клієнт, джерело чи номер замовлення", "Клієнт", "Як оформлено", "Мітка переходу", "Підтверджене джерело", "Запис", "Приїзд", "Замовлення", "Оплата", "Немає даних", "Перевірити", "Заплановано", "Підтверджено", "У роботі", "Завершено", "Скасовано", "Приїхав", "Не приїхав", "Очікується", "Не оплачено", "Внесено двома способами", "Сума оплаченого замовлення", "Усі", "Лише для перевірки", "З сумою оплати", "Період за датою звернення або за датою створення запису чи замовлення за відсутності зв’язку. Кожен візит показано окремо. Суми взято з CRM. Без позначки приїзд та оплата невідомі.", "Немає результатів", "Без джерела"],
  en: ["Enquiry to payment", "Customer, source or order number", "Customer", "Entry channel", "Link attribution", "Verified source", "Booking", "Arrival", "Work order", "Payment", "No record", "Review", "Scheduled", "Confirmed", "In progress", "Completed", "Cancelled", "Arrived", "No-show", "Expected", "Unpaid", "Split payment received", "Paid order total", "All", "Needs review", "With paid amount", "Filtered by enquiry date, or booking or order creation date if unlinked. Each visit has a separate row. Amounts come from the CRM. Missing entries cannot establish arrival or payment.", "No matching records", "No source"],
};

const dates = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "short" });

export function CustomerJourneys({ rows, db }: { rows: JourneyRow[]; db: Database }) {
  const { locale } = useI18n();
  const t = copy[locale] ?? copy.pl;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const leads = new Map((db.leads ?? []).map(l => [l.id, l]));
  const orders = new Map(db.workOrders.map(o => [o.id, o]));
  const appointments = new Map(db.appointments.map(a => [a.id, a]));
  const users = new Map(db.users.map(u => [u.id, u]));
  const booking = { scheduled: t[12], confirmed: t[13], in_progress: t[14], completed: t[15], cancelled: t[16] };
  const arrival = { arrived: t[17], no_show: t[18], expected: t[19] };
  const payment = { unpaid: t[20], split: t[21], order: t[22], none: t[10], check: t[11] };
  const selected = rows.map((r, i) => {
    const l = r.lead && leads.get(r.lead);
    const a = appointments.get(r.appointment ?? "");
    const o = orders.get(r.order ?? "");
    const person = (l && [l.firstName, l.lastName].filter(Boolean).join(" ")) ||
      a?.clientName || users.get(a?.userId ?? o?.userId ?? "")?.name || "—";
    const number = o?.number ?? "—";
    const unknown = !r.verified && r.observed === "—";
    const review = r.review || unknown || (r.booking === "completed" && (!r.visit || r.amount === null));
    return { r, i, person, number, unknown, review };
  }).filter(({ r, person, number, unknown, review }) =>
    (filter === "all" || (filter === "review" && review) || (filter === "paid" && r.amount !== null) || (filter === "unknown" && unknown)) &&
    [person, number, r.entry, r.verified, r.observed, r.scheduled].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <section className="glass-red rounded-xl p-4 sm:p-6 neon-border min-w-0 print:hidden" aria-labelledby="journey-title">
      <h3 id="journey-title" className="font-display font-bold text-white">{t[0]}</h3>
      <p className="my-3 max-w-3xl text-sm text-bm-muted">{t[26]}</p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="search" autoComplete="off" className="min-w-0 w-full sm:max-w-sm rounded-lg bg-black/50 border border-white/20 p-3 text-white" aria-label={t[1]} placeholder={t[1]} value={query} onChange={e => setQuery(e.target.value)} />
        <select className="max-w-full rounded-lg bg-black border border-white/20 p-3 text-white" value={filter} onChange={e => setFilter(e.target.value)} aria-label={t[0]}>
          <option value="all">{t[23]}</option><option value="review">{t[24]}</option><option value="paid">{t[25]}</option><option value="unknown">{t[28]}</option>
        </select>
        <span aria-live="polite" className="text-sm text-bm-muted">{selected.length} / {rows.length}</span>
      </div>
      {selected.length ? <div className="max-h-[34rem] overflow-auto">
        <table className="dashboard-table min-w-[970px]">
          <thead className="sticky top-0 bg-black"><tr>{t.slice(2, 10).map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{selected.map(({ r, i, person, number, review }) => (
            <tr key={i}>
              <th scope="row" className="text-left">{person}<small className="block text-bm-muted">{dates.format(new Date(r.createdAt))}</small>
                {review && <small className="block text-amber-300">{t[11]}</small>}
              </th>
              <td>{r.entry}</td><td>{r.observed}</td><td>{r.verified ?? "—"}</td>
              <td>{r.booking ? booking[r.booking] : "—"}<small className="block">{r.scheduled}</small></td>
              <td>{r.visit ? arrival[r.visit] : t[10]}</td><td>{number}</td>
              <td>{r.amount !== null && <strong className="block text-emerald-300">{r.amount.toFixed(2)} zł</strong>}{payment[r.payment]}</td>
            </tr>
          ))}</tbody>
        </table>
      </div> : <p>{t[27]}</p>}
    </section>
  );
}

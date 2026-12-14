"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { format } from "date-fns";
import { BookingCalendar } from "./BookingCalendar";
import { freeArrivalDates, freeArrivalTimes, type PublicArrivalSlot } from "@/lib/public-arrival-slots";
import { useI18n } from "@/lib/i18n/context";

const copy = {
  pl: { title:"Wybierz dzień i godzinę przyjazdu", note:"Zielone dni mają wolne godziny przyjazdu. Termin potwierdzimy telefonicznie.", fallback:"Nie możemy teraz sprawdzić kalendarza. Ustalimy termin telefonicznie.", any:"Ustalimy telefonicznie", empty:"Brak wolnych terminów w najbliższym czasie.", time:"Wybierz godzinę", chosen:"Wybrany termin", zone:"Czas warszawski", optional:"Możesz również uzgodnić termin przez telefon." },
  ru: { title:"Выберите день и время приезда", note:"Зелёные дни — есть свободное время для приезда. Подтвердим визит по телефону.", fallback:"Сейчас не удалось проверить календарь. Согласуем время по телефону.", any:"Согласуем по телефону", empty:"Нет свободного времени на ближайший период.", time:"Выберите время", chosen:"Выбранный срок", zone:"Время Варшавы", optional:"Можно также согласовать время по телефону." },
  uk: { title:"Оберіть день і час приїзду", note:"Зелені дні — є вільний час для приїзду. Підтвердимо візит телефоном.", fallback:"Зараз не вдалося перевірити календар. Узгодимо час телефоном.", any:"Узгодимо телефоном", empty:"Немає вільних термінів найближчим часом.", time:"Оберіть час", chosen:"Обраний час", zone:"Час Варшави", optional:"Можна також узгодити час телефоном." },
  en: { title:"Choose an arrival date and time", note:"Green days have available arrival times. We will confirm your visit by phone.", fallback:"We cannot verify the calendar right now. We will arrange a time by phone.", any:"Arrange by phone", empty:"No available times in the upcoming period.", time:"Choose a time", chosen:"Selected arrival", zone:"Warsaw time", optional:"You can also arrange a time by phone." },
} as const;

export function BookingAvailability({ onPick, selected }: {
  onPick?: (date: string, time: string) => void;
  selected?: { date: string; time: string } | null;
}) {
  const { t, locale } = useI18n();
  const w = copy[locale];
  const [slots, setSlots] = useState<PublicArrivalSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [date, setDate] = useState(selected?.date ?? "");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/appointments/availability?days=60", { signal: controller.signal, cache:"no-store" })
      .then(r => { if (!r.ok) throw new Error("unavailable"); return r.json(); })
      .then((data: { slots?: PublicArrivalSlot[]; verified?: boolean }) => {
        if (controller.signal.aborted) return;
        setVerified(data.verified === true);
        setSlots(data.verified === true && Array.isArray(data.slots) ? data.slots.filter(s => s.available === true && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && /^\d{2}:\d{2}$/.test(s.time)) : []);
      }).catch(() => { if (!controller.signal.aborted) { setVerified(false); setSlots([]); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const dates = freeArrivalDates(slots);
  const times = freeArrivalTimes(slots, date);
  const dateLabel = (value: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(value + "T12:00:00Z"));
  return <section className="rounded-xl border border-bm-border/50 bg-bm-card/40 p-3 sm:p-4" data-testid="preferred-arrival">
    <h3 className="flex items-center gap-2 text-base font-bold text-white"><CalendarCheck size={18} className="shrink-0 text-bm-red" />{w.title}</h3>
    {loading ? <p className="mt-2 text-sm text-bm-muted" role="status">{t.bookingAvailability.loading}</p> :
      !verified ? <p className="mt-2 text-sm text-bm-muted">{w.fallback}</p> :
      <>
        <p className="mt-2 text-sm text-bm-muted">{w.note}</p>
        {dates.length ? <div className="mt-3">
          <BookingCalendar selected={date ? new Date(date + "T12:00:00") : null} availableDates={dates} locale={locale}
            onSelect={day => { setDate(format(day, "yyyy-MM-dd")); onPick?.("", ""); }} />
          {date && <div className="mt-4">
            <p className="text-sm font-bold text-white">{w.time} — {dateLabel(date)}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {times.map(time => {
                const active = selected?.date === date && selected?.time === time;
                return <button key={time} type="button" aria-pressed={active} data-testid={"arrival-" + date + "-" + time}
                  onClick={() => onPick?.(date, time)}
                  className={"min-h-11 rounded-lg border px-1 text-sm " + (active ? "border-bm-red bg-bm-red/25 text-white" : "border-bm-border text-white")}>{time}</button>;
              })}
            </div>
          </div>}
          {selected && <p className="mt-3 text-sm font-bold text-emerald-300" aria-live="polite">{w.chosen}: {dateLabel(selected.date)} · {selected.time} ({w.zone})</p>}
        </div> : <p className="mt-2 text-sm">{w.empty}</p>}
        <p className="mt-3 text-xs text-bm-muted">{w.optional}</p>
        {date || selected ? <button type="button" className="min-h-11 text-sm underline" onClick={() => {setDate(""); onPick?.("", "");}}>{w.any}</button> : null}
      </>}
  </section>;
}

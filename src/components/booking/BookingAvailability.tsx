"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

type Slot = { date: string; time: string; available: boolean };
const copy = {
  pl: { title:"Preferowany termin przyjazdu (opcjonalnie)", note:"To propozycja terminu. Warsztat potwierdzi przyjazd telefonicznie; nie jest to rezerwacja stanowiska.", fallback:"Nie możemy teraz sprawdzić kalendarza. Zostaw numer — ustalimy termin telefonicznie.", any:"Ustalimy telefonicznie", empty:"Brak propozycji w najbliższym czasie." },
  ru: { title:"Желаемое время приезда (необязательно)", note:"Это пожелание, а не бронь подъёмника. Подтвердим время по телефону.", fallback:"Сейчас не удалось проверить календарь. Оставьте номер — согласуем время по телефону.", any:"Согласуем по телефону", empty:"Нет ближайших вариантов." },
  uk: { title:"Бажаний час приїзду (необов’язково)", note:"Це побажання, а не бронювання підйомника. Підтвердимо час телефоном.", fallback:"Зараз не вдалося перевірити календар. Залиште номер — узгодимо час телефоном.", any:"Узгодимо телефоном", empty:"Немає найближчих варіантів." },
  en: { title:"Preferred arrival time (optional)", note:"This is a preferred arrival, not a reserved work bay. We will confirm by phone.", fallback:"We cannot verify the calendar right now. Leave a number and we will arrange a time by phone.", any:"Arrange by phone", empty:"No upcoming suggestions." },
} as const;

export function BookingAvailability({ onPick, selected }: {
  onPick?: (date: string, time: string) => void;
  selected?: { date: string; time: string } | null;
}) {
  const { t, locale } = useI18n();
  const w = copy[locale];
  const [available, setAvailable] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [preferences, setPreferences] = useState<Pick<Slot, "date" | "time">[]>([]);
  const [day, setDay] = useState(selected?.date ?? "");
  const days = [...new Set(preferences.map(row => row.date))];
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/appointments/availability?days=14", { signal: controller.signal, cache:"no-store" })
      .then(r => { if (!r.ok) throw new Error("unavailable"); return r.json(); })
      .then((data: { available?: Slot[]; verified?: boolean; kind?: string; preferences?: Pick<Slot, "date" | "time">[] }) => {
        if (controller.signal.aborted) return;
        setVerified(data.verified === true);
        if (data.kind === "arrival_preference" && Array.isArray(data.preferences)) {
          setPreferences(data.preferences.filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s.date) && /^\d{2}:\d{2}$/.test(s.time)));
        }
        setAvailable(data.verified === true && Array.isArray(data.available) ? data.available.filter(s => s.available === true && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && /^\d{2}:\d{2}$/.test(s.time)).slice(0, 12) : []);
      }).catch(() => { if (!controller.signal.aborted) { setVerified(false); setAvailable([]); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  return <section className="rounded-xl border border-bm-border/50 bg-bm-card/40 p-3" data-testid="preferred-arrival">
    <h3 className="flex items-center gap-2 text-sm font-bold text-white"><CalendarCheck size={18} className="shrink-0 text-bm-red" />{w.title}</h3>
    {loading ? <p className="mt-2 text-xs text-bm-muted" role="status">{t.bookingAvailability.loading}</p> :
      !verified && days.length > 0 ? (
        <>
          <p className="mt-2 text-xs text-bm-muted">{w.note}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label className="text-sm">
              {{pl:"Preferowany dzień", ru:"Желаемый день", uk:"Бажаний день", en:"Preferred day"}[locale]}
              <select className="input-premium mt-1 min-h-11 w-full text-base" value={day}
                onChange={event => { setDay(event.target.value); onPick?.(event.target.value, ""); }}>
                <option value="">{w.any}</option>
                {days.map(date => <option key={date} value={date}>{date.split("-").reverse().join(".")}</option>)}
              </select>
            </label>
            <label className="text-sm">
              {{pl:"Preferowana godzina", ru:"Желаемое время", uk:"Бажаний час", en:"Preferred time"}[locale]}
              <select className="input-premium mt-1 min-h-11 w-full text-base" disabled={!day} value={selected?.time ?? ""}
                onChange={event => onPick?.(day, event.target.value)}>
                <option value="">{w.any}</option>
                {preferences.filter(row => row.date === day).map(row => <option key={row.time} value={row.time}>{row.time}</option>)}
              </select>
            </label>
          </div>
        </>
      ) : !verified ? <p className="mt-2 text-xs text-bm-muted">{w.fallback}</p> :
      <>
        <p className="mt-2 text-xs text-bm-muted">{w.note}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {available.map(s => {
            const active = selected?.date === s.date && selected?.time === s.time;
            return <button key={s.date + "|" + s.time} type="button" aria-pressed={active} data-testid={"arrival-" + s.date + "-" + s.time} onClick={() => onPick?.(s.date, s.time)}
              className={"min-h-11 rounded-lg border px-2 text-xs " + (active ? "border-bm-red bg-bm-red/20 text-white" : "border-bm-border text-white")}>{s.date.slice(8)}.{s.date.slice(5,7)} · {s.time}</button>;
          })}
        </div>
        {!available.length ? <p className="mt-2 text-xs">{w.empty}</p> : null}
        {selected ? <button type="button" className="min-h-11 text-xs underline" onClick={() => onPick?.("", "")}>{w.any}</button> : null}
      </>}
  </section>;
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { useAuth } from "@/lib/auth/session-context";
import { createCallRequest } from "@/lib/booking-actions";
import { BookingAvailability } from "./BookingAvailability";
import { Button } from "@/components/ui/Button";
import { saveSubmissionSnapshot, THANK_YOU_PATH } from "@/lib/submission-thank-you";
import { trackBookingStep } from "@/lib/gtag";

const copy = {
  pl: { heading:"Umów wizytę", need:"Co mamy zrobić?", hint:"Opisz potrzebną usługę lub problem z samochodem.", example:"Np. stuki przy hamowaniu, wymiana oleju, auto nie odpala…", name:"Imię", phone:"Numer telefonu", car:"Samochód (opcjonalnie)", carHint:"Np. BMW 320d, 2017", details:"VIN lub numer rejestracyjny (opcjonalnie)", vin:"VIN (17 znaków)", plate:"Numer rejestracyjny", send:"Wyślij zgłoszenie", sending:"Wysyłanie…", fail:"Nie udało się zapisać zgłoszenia. Spróbuj ponownie lub zadzwoń.", note:"Oddzwonimy i potwierdzimy termin oraz zakres prac. Bez konta i logowania.", prices:"Sprawdź cennik usług" },
  ru: { heading:"Запись в автосервис", need:"Что нужно сделать?", hint:"Опишите нужную работу или проблему с автомобилем.", example:"Например, стук при торможении, замена масла, машина не заводится…", name:"Имя", phone:"Номер телефона", car:"Автомобиль (необязательно)", carHint:"Например, BMW 320d, 2017", details:"VIN или госномер (необязательно)", vin:"VIN (17 символов)", plate:"Госномер", send:"Отправить заявку", sending:"Отправляем…", fail:"Не удалось сохранить заявку. Повторите попытку или позвоните.", note:"Перезвоним, подтвердим время и объём работ. Без регистрации.", prices:"Посмотреть цены на услуги" },
  uk: { heading:"Запис до автосервісу", need:"Що потрібно зробити?", hint:"Опишіть потрібну роботу або проблему з автомобілем.", example:"Наприклад, стук при гальмуванні, заміна оливи, авто не заводиться…", name:"Ім'я", phone:"Номер телефону", car:"Автомобіль (необов'язково)", carHint:"Наприклад, BMW 320d, 2017", details:"VIN або номерний знак (необов'язково)", vin:"VIN (17 символів)", plate:"Номерний знак", send:"Надіслати заявку", sending:"Надсилаємо…", fail:"Не вдалося зберегти заявку. Спробуйте ще раз або зателефонуйте.", note:"Зателефонуємо та підтвердимо час і обсяг робіт. Без реєстрації.", prices:"Переглянути ціни на послуги" },
  en: { heading:"Book a workshop visit", need:"What do you need?", hint:"Describe the work or the problem with your car.", example:"E.g. knocking when braking, oil change, car won't start…", name:"Name", phone:"Phone number", car:"Car (optional)", carHint:"E.g. BMW 320d, 2017", details:"VIN or registration (optional)", vin:"VIN (17 characters)", plate:"Registration number", send:"Send request", sending:"Sending…", fail:"We could not save your request. Try again or call us.", note:"We will call to confirm the time and work needed. No account required.", prices:"View service prices" },
} as const;

export function SimpleBookingForm() {
  const { locale } = useI18n();
  const w = copy[locale];
  const router = useRouter();
  const { clientUser, sessionReady } = useAuth();
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [car, setCar] = useState("");
  const [vin, setVin] = useState("");
  const [plate, setPlate] = useState("");
  const [arrival, setArrival] = useState<{ date: string; time: string } | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    if (!sessionReady || !clientUser) return;
    setName(current => current || clientUser.name);
    setPhone(current => current || clientUser.phone);
  }, [sessionReady, clientUser]);
  const digits = phone.replace(/\D/g, "").length;
  const valid = description.trim().length >= 3 && name.trim().length >= 2 && digits >= 9 && digits <= 15;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid || lock.current) return;
    lock.current = true;
    setSending(true);
    setError("");
    trackBookingStep("submit_attempt", "booking_page");
    try {
      const result = await createCallRequest({
        phone: phone.trim(), clientName: name.trim(), serviceId: "otherReason",
        serviceLabel: description.trim(), comment: description.trim(),
        vehicleLabel: car.trim() || undefined, vin: vin.trim().toUpperCase() || undefined,
        plate: plate.trim() || undefined, desiredDate: arrival?.date, desiredTime: arrival?.time,
        source: "booking_page",
      });
      if (!result.ok) {
        trackBookingStep("submit_failed", "booking_page");
        setError(w.fail);
        return;
      }
      // This remains a request, not a confirmed appointment.
      saveSubmissionSnapshot({ kind:"booking", submittedAt:new Date().toISOString(),
        clientPhone:phone.trim(), clientFirstName:name.trim(), serviceLabels:description.trim(),
        comment:[description.trim(), arrival ? arrival.date + " " + arrival.time : ""].filter(Boolean).join(" · ") });
      router.push(THANK_YOU_PATH);
    } catch { setError(w.fail); }
    finally { lock.current = false; setSending(false); }
  };
  return <form id="wybor-uslug" data-testid="simple-booking-form" onSubmit={submit}
    className="mx-auto max-w-xl scroll-mt-24 space-y-5 rounded-2xl border border-white/15 bg-[#181c24] p-4 sm:p-7">
    <h2 className="text-xl font-bold text-white">{w.heading}</h2>
    <div>
      <label htmlFor="booking-problem" className="block font-semibold text-white">{w.need}</label>
      <p className="mt-1 text-sm text-bm-muted">{w.hint}</p>
      <textarea id="booking-problem" data-testid="booking-problem" required minLength={3} maxLength={500}
        value={description} onChange={e => setDescription(e.target.value)} placeholder={w.example}
        className="input-premium mt-2 min-h-[112px] w-full resize-y text-base" />
      <Link href="/cennik" className="mt-1 inline-block text-sm text-bm-label underline">{w.prices}</Link>
    </div>
    <div>
      <label htmlFor="booking-car" className="block text-sm font-semibold text-white">{w.car}</label>
      <input id="booking-car" maxLength={180} value={car} onChange={e => setCar(e.target.value)}
        placeholder={w.carHint} className="input-premium mt-1 w-full text-base" />
    </div>
    <BookingAvailability selected={arrival} onPick={(date,time) => setArrival(date && time ? {date,time} : null)} />
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor="booking-name" className="block text-sm font-semibold text-white">{w.name}</label>
        <input id="booking-name" data-testid="booking-name" required minLength={2} maxLength={160} autoComplete="given-name"
          value={name} onChange={e => setName(e.target.value)} className="input-premium mt-1 w-full text-base" />
      </div>
      <div>
        <label htmlFor="booking-phone" className="block text-sm font-semibold text-white">{w.phone}</label>
        <input id="booking-phone" data-testid="booking-phone" required type="tel" inputMode="tel" autoComplete="tel" maxLength={40}
          placeholder="+48 …" value={phone} onChange={e => setPhone(e.target.value)} className="input-premium mt-1 w-full text-base" />
      </div>
    </div>
    <details className="rounded-lg border border-white/10 p-3">
      <summary className="cursor-pointer text-sm font-medium text-bm-label">{w.details}</summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-white">{w.vin}<input value={vin} onChange={e => setVin(e.target.value.toUpperCase())}
          maxLength={17} pattern="[A-HJ-NPR-Z0-9]{17}" className="input-premium mt-1 w-full text-base uppercase" /></label>
        <label className="text-sm text-white">{w.plate}<input value={plate} onChange={e => setPlate(e.target.value.toUpperCase())}
          maxLength={30} className="input-premium mt-1 w-full text-base uppercase" /></label>
      </div>
    </details>
    {error && <p role="alert" data-testid="booking-submit-error" className="text-sm text-red-400">{error}</p>}
    <Button type="submit" data-testid="booking-submit" className="w-full min-h-12" disabled={!valid || sending}>{sending ? w.sending : w.send}</Button>
    <p className="text-center text-xs text-bm-muted">{w.note}</p>
  </form>;
}

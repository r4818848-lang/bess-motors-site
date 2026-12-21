"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { createCallRequest } from "@/lib/booking-actions";

const fieldClass = "w-full rounded-xl border border-white/15 bg-[#111318] px-4 py-3.5 text-base text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30";

export default function SmsCampaignPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || sent) return;
    setError("");
    const trimmedName = name.trim();
    const trimmedService = service.trim();
    const digits = phone.replace(/\D/g, "");
    if (!trimmedName || !trimmedService) {
      setError("Wpisz imię oraz potrzebną usługę.");
      return;
    }
    if (!/^\+?[\d\s().-]+$/.test(phone.trim()) || digits.length < 9 || digits.length > 15) {
      setError("Wpisz poprawny numer telefonu.");
      return;
    }
    const normalized = digits.length === 9 ? "+48" + digits
      : phone.trim().startsWith("+") ? "+" + digits
      : digits.startsWith("00") ? "+" + digits.slice(2)
      : "+" + digits;
    inFlight.current = true;
    setPending(true);
    try {
      const result = await createCallRequest({
        clientName: trimmedName,
        phone: normalized,
        serviceId: "",
        serviceLabel: trimmedService,
        comment: "Zgłoszenie z kampanii SMS BESS MOTORS",
        source: "sms_campaign",
      });
      if (result.ok && result.cloudOk) {
        setSent(true);
        setName("");
        setPhone("");
        setService("");
      } else {
        setError("Nie udało się wysłać zgłoszenia. Spróbuj ponownie.");
      }
    } catch {
      setError("Nie udało się wysłać zgłoszenia. Spróbuj ponownie.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <section lang="pl" className="min-h-[70vh] bg-[#090b0e] px-4 pb-20 pt-24 text-white sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-lg">
        <p className="mb-3 text-sm font-bold tracking-widest text-red-500">BESS MOTORS · WARSZAWA</p>
        <h1 className="mb-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Umów wizytę w serwisie</h1>
        <p className="mb-7 text-base leading-relaxed text-zinc-300">Zostaw swoje dane i napisz, jakiej usługi potrzebujesz. Oddzwonimy, aby ustalić cenę i termin wizyty.</p>
        <div className="rounded-2xl border border-white/10 bg-[#181a20] p-5 shadow-xl sm:p-7">
          {sent ? (
            <div role="status" aria-live="polite" className="py-6 text-center">
              <div aria-hidden="true" className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 text-3xl text-green-400">✓</div>
              <h2 className="mb-2 text-2xl font-bold">Dziękujemy za zgłoszenie!</h2>
              <p className="leading-relaxed text-zinc-300">Otrzymaliśmy Twoje zgłoszenie. Skontaktujemy się z Tobą telefonicznie, aby ustalić szczegóły wizyty.</p>
              <Link href="/" className="mt-6 inline-block text-sm font-semibold text-white underline underline-offset-4">Przejdź do strony głównej</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label htmlFor="sms-name" className="mb-2 block text-sm font-semibold">Imię</label>
                <input id="sms-name" name="name" autoComplete="given-name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Twoje imię" className={fieldClass} disabled={pending} />
              </div>
              <div>
                <label htmlFor="sms-phone" className="mb-2 block text-sm font-semibold">Numer telefonu</label>
                <input id="sms-phone" name="tel" type="tel" inputMode="tel" autoComplete="tel" required maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+48 123 456 789" className={fieldClass} disabled={pending} />
              </div>
              <div>
                <label htmlFor="sms-service" className="mb-2 block text-sm font-semibold">Jakiej usługi potrzebujesz?</label>
                <textarea id="sms-service" name="service" rows={3} required maxLength={500} value={service} onChange={(e) => setService(e.target.value)} placeholder="Np. wymiana oleju, hamulców, opon..." className={fieldClass + " resize-y"} disabled={pending} />
              </div>
              {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
              <button type="submit" disabled={pending} className="w-full rounded-xl bg-[#e10600] px-5 py-4 text-base font-bold text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-wait disabled:opacity-60">
                {pending ? "Wysyłanie..." : "Wyślij zgłoszenie"}
              </button>
              <p className="text-sm leading-relaxed text-zinc-400">Dane wykorzystamy w celu kontaktu w sprawie Twojego zgłoszenia. <Link href="/privacy" className="underline underline-offset-2">Polityka prywatności</Link>.</p>
            </form>
          )}
        </div>
        <p className="mt-5 text-center text-sm text-zinc-400">BESS MOTORS · Aleja Krakowska 48/52, Warszawa</p>
      </div>
    </section>
  );
}

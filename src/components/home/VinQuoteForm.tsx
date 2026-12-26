"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FileSearch, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { createCallRequest } from "@/lib/booking-actions";
import { normalizePhone } from "@/lib/auth";
import { fireFbq } from "@/lib/meta-pixel";
import { claimAcceptedLead } from "@/lib/conversion-count";
import { trackLead } from "@/lib/gtag";
import { siteConfig } from "@/lib/site";
import { SocialContactLink } from "@/components/analytics/SocialContactLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { workshopWhatsAppChatUrl } from "@/lib/chat-cta";

/**
 * Lead form: wycena po VIN.
 * Photo estimates use the existing workshop WhatsApp conversation.
 * Never display a local file picker as if it were an upload.
 */
export function VinQuoteForm() {
  const { t, locale } = useI18n();
  const v = t.vinQuote;
  const [phone, setPhone] = useState("");
  const [vin, setVin] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [problem, setProblem] = useState("");
  const [mileage, setMileage] = useState("");
  const [preferred, setPreferred] = useState<"phone" | "whatsapp">("phone");
  const [sendPhotos, setSendPhotos] = useState(false);
  const photoCopy = {
    pl: { label: "Chcę przesłać zdjęcia samochodu przez WhatsApp", hint: "Zdjęcia dodasz w rozmowie WhatsApp po zapisaniu zgłoszenia. Formularz nie przesyła plików.", next: "Otwórz WhatsApp i dodaj zdjęcia", missing: "Podaj VIN lub markę, model i opis problemu." },
    ru: { label: "Хочу отправить фотографии автомобиля через WhatsApp", hint: "После сохранения заявки откроется ссылка на WhatsApp, где можно прикрепить фото. Эта форма не загружает файлы.", next: "Открыть WhatsApp и прикрепить фото", missing: "Укажи VIN либо марку, модель и описание проблемы." },
    uk: { label: "Хочу надіслати фото автомобіля через WhatsApp", hint: "Після збереження заявки відкрий WhatsApp і додай фото. Форма не завантажує файли.", next: "Відкрити WhatsApp і додати фото", missing: "Вкажи VIN або марку, модель та опис проблеми." },
    en: { label: "I want to send car photos via WhatsApp", hint: "Attach photos in the WhatsApp conversation after the inquiry is saved. This form does not upload files.", next: "Open WhatsApp and attach photos", missing: "Enter the VIN or the make, model and problem description." },
  }[locale];
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const inFlight = useRef(false);
  useEffect(() => { setHydrated(true); }, []);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!hydrated || inFlight.current) return;
    const p = normalizePhone(phone);
    if (p.length < 9) {
      setError(v.errorPhone);
      return;
    }
    const vinCode = vin.replace(/\s/g, "").toUpperCase();
    if (vinCode && vinCode.length !== 17) {
      setError(v.errorVin);
      return;
    }
    if (!vinCode && !(brand.trim() && model.trim() && problem.trim())) {
      setError(photoCopy.missing);
      return;
    }
    inFlight.current = true;
    setSending(true);
    setError("");

    const vehicle = [brand.trim(), model.trim(), year.trim()].filter(Boolean).join(" ");
    const parts = [
      "Wyceń po VIN",
      vinCode ? `VIN: ${vinCode}` : null,
      vehicle ? `Pojazd: ${vehicle}` : null,
      mileage.trim() ? `Przebieg: ${mileage.trim()}` : null,
      `Kontakt: ${preferred === "whatsapp" ? "WhatsApp" : "Telefon"}`,
      sendPhotos ? "Zdjęcia: klient chce wysłać przez WhatsApp (nie są załączone do formularza)" : null,
      problem.trim() ? `Opis: ${problem.trim()}` : null,
    ].filter(Boolean);

    const result = await createCallRequest({
      phone: p,
      clientName: vehicle || "Klient",
      serviceId: "diagnostic",
      serviceLabel: "Wyceń po VIN",
      comment: parts.join("\n"),
      vin: vinCode || undefined,
      vehicleLabel: vehicle || undefined,
      make: brand.trim(),
      model: model.trim(),
      source: "vin_quote",
    });
    inFlight.current = false;
    setSending(false);
    if (!result.ok) {
      setError(v.error);
      return;
    }

    if (claimAcceptedLead(result.conversionReceipt, "call")) {
      trackLead("call_request", { lead_source: "vin_quote" });
      fireFbq("Lead", { content_name: "vin_quote" });
    }
    setDone(true);
  };

  if (done) {
    return (
      <section
        id="wyceń-po-vin"
        className="py-12 sm:py-16 border-t border-bm-border/40 scroll-mt-24"
        aria-labelledby="vin-quote-heading"
      >
        <div className="mx-auto max-w-2xl px-4 lg:px-8 text-center">
          <CheckCircle2 className="mx-auto text-emerald-400 mb-4" size={40} />
          <h2 id="vin-quote-heading" className="font-display text-2xl font-bold uppercase text-white">
            {v.successTitle}
          </h2>
          <p className="mt-3 text-bm-silver/90">{v.successBody}</p>
          <SocialContactLink
            kind="whatsapp"
            href={workshopWhatsAppChatUrl(locale)}
            trackSource="vin_quote_photos_wa"
            data-testid="vin-photo-send-link"
            className="btn-primary mt-6 inline-flex min-h-[44px]"
          >
            {sendPhotos ? photoCopy.next : v.photosWhatsapp}
          </SocialContactLink>
        </div>
      </section>
    );
  }

  return (
    <section
      id="wyceń-po-vin"
      className="py-12 sm:py-16 border-t border-bm-border/40 bg-bm-graphite/40 scroll-mt-24"
      aria-labelledby="vin-quote-heading"
    >
      <div className="mx-auto max-w-2xl px-4 lg:px-8">
        <div className="flex items-center gap-2 text-bm-red mb-3">
          <FileSearch size={20} />
          <p className="text-xs font-bold uppercase tracking-widest">{v.badge}</p>
        </div>
        <h2
          id="vin-quote-heading"
          className="font-display text-2xl sm:text-3xl font-bold uppercase text-white"
        >
          {v.title}
        </h2>
        <p className="mt-2 text-sm text-bm-muted">{v.subtitle}</p>

        <form onSubmit={onSubmit} className="mt-8" data-testid="vin-inquiry-form">
          <fieldset disabled={!hydrated || sending} className="min-w-0 space-y-4">
          <div>
            <label htmlFor="vin-phone" className="block text-xs font-semibold text-bm-silver mb-1.5">
              {v.phone} *
            </label>
            <input
              id="vin-phone"
                maxLength={40}
              type="tel"
              required
              autoComplete="tel"
              className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent"
              placeholder={v.phonePlaceholder}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="vin-code" className="block text-xs font-semibold text-bm-silver mb-1.5">
              {v.vin}
            </label>
            <input
              id="vin-code"
              className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent uppercase tracking-wider font-mono"
              placeholder={v.vinPlaceholder}
              value={vin}
              maxLength={17}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) =>
                setVin(e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, "").slice(0, 17))
              }
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="vin-brand" className="block text-xs font-semibold text-bm-silver mb-1.5">
                {v.brand}
              </label>
              <input
                id="vin-brand"
                maxLength={70}
                className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent"
                placeholder={v.brandPlaceholder}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="vin-model" className="block text-xs font-semibold text-bm-silver mb-1.5">
                {v.model}
              </label>
              <input
                id="vin-model"
                maxLength={70}
                className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent"
                placeholder={v.modelPlaceholder}
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="vin-year" className="block text-xs font-semibold text-bm-silver mb-1.5">
                {v.year}
              </label>
              <input
                id="vin-year"
                maxLength={10}
                inputMode="numeric"
                className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent"
                placeholder={v.yearPlaceholder}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="vin-mileage" className="block text-xs font-semibold text-bm-silver mb-1.5">
              {v.mileage}
            </label>
            <input
              id="vin-mileage"
                maxLength={30}
              className="w-full rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 min-h-[44px] text-white placeholder:text-bm-muted outline-none focus:border-bm-accent"
              placeholder={v.mileagePlaceholder}
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="vin-problem" className="block text-xs font-semibold text-bm-silver mb-1.5">
              {v.problem}
            </label>
            <textarea
              id="vin-problem"
              maxLength={1000}
              className="w-full min-h-[100px] rounded-xl border border-white/25 bg-[#0d1117] px-4 py-3 text-white placeholder:text-bm-muted outline-none focus:border-bm-accent resize-y"
              placeholder={v.problemPlaceholder}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
            />
          </div>

          <div className="rounded-xl border border-white/15 p-3">
            <label className="flex min-h-11 items-center gap-3 text-sm text-white">
              <input type="checkbox" className="h-5 w-5 shrink-0 accent-bm-red" checked={sendPhotos} onChange={event => setSendPhotos(event.target.checked)} data-testid="vin-photo-whatsapp" />
              {photoCopy.label}
            </label>
            <p className="mt-1 text-xs text-bm-muted">{photoCopy.hint}</p>
          </div>

          <fieldset>
            <legend className="text-xs font-semibold text-bm-silver mb-2">{v.preferredContact}</legend>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-white min-h-[44px]">
                <input
                  type="radio"
                  name="preferred"
                  checked={preferred === "phone"}
                  onChange={() => setPreferred("phone")}
                />
                {v.contactPhone}
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-white min-h-[44px]">
                <input
                  type="radio"
                  name="preferred"
                  checked={preferred === "whatsapp"}
                  onChange={() => setPreferred("whatsapp")}
                />
                {v.contactWhatsapp}
              </label>
            </div>
          </fieldset>

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={!hydrated || sending}
            data-testid="vin-inquiry-submit"
            className="btn-primary w-full sm:w-auto min-h-[48px] px-8"
          >
            {sending ? "…" : v.submit}
          </button>

          <p className="text-xs text-bm-muted">
            {v.privacyNote}{" "}
            <Link href="/privacy" className="underline hover:text-white">
              {t.common.privacy}
            </Link>
            {" · "}
            <PhoneLink trackSource="vin_quote_help" href={siteConfig.phoneHref} className="underline hover:text-white">
              {siteConfig.phone}
            </PhoneLink>
          </p>
          </fieldset>
        </form>
      </div>
    </section>
  );
}

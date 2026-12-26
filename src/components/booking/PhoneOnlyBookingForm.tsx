"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { createCallRequest } from "@/lib/booking-actions";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/session-context";
import { saveSubmissionSnapshot, THANK_YOU_PATH } from "@/lib/submission-thank-you";
import { isPhoneContactValid, resolveBookingClientName } from "@/lib/booking-form-mode";
import { oilBrakePromoBookingNote, OIL_BRAKE_PROMO_CODE, isOilBrakePromoItem } from "@/lib/oil-brake-promo";
import { formatPln, type CartLine } from "@/lib/booking-cart";

const WORKSHOP_PHONE = "+48 791 257 229";

function withPhone(template: string): string {
  return template.replace("{phone}", WORKSHOP_PHONE);
}

import { BookingAvailability } from "@/components/booking/BookingAvailability";
import { trackBookingStep } from "@/lib/gtag";

type Props = {
  serviceId: string;
  serviceLabel: string;
  cartLines?: CartLine[];
  estimatedTotal?: number;
  /** 17-char VIN from booking form — must reach workshop Telegram/CRM */
  clientVin?: string;
  /** Decoded vehicle label (make/model/year) */
  vehicleLabel?: string;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  trackSource?: string;
  onDone?: () => void;
  className?: string;
  offerPreferredArrival?: boolean;
  autoFocus?: boolean;
};

/** Service already chosen — client enters phone only; workshop calls to confirm time. */
export function PhoneOnlyBookingForm({
  serviceId,
  serviceLabel,
  cartLines = [],
  estimatedTotal,
  clientVin = "",
  vehicleLabel = "",
  title,
  subtitle,
  submitLabel,
  trackSource = "phone_only_booking",
  onDone,
  className = "",
  offerPreferredArrival = false,
  autoFocus = true,
}: Props) {
  const router = useRouter();
  const { t } = useI18n();
  const bq = t.bookingQuote;
  const q = t.bookingQuick;
  const { clientUser, sessionReady } = useAuth();
  const [clientPhone, setClientPhone] = useState("");
  const [preferredArrival, setPreferredArrival] = useState<{ date: string; time: string } | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    if (!sessionReady || !clientUser) return;
    setClientPhone(clientUser.phone);
  }, [sessionReady, clientUser]);

  const contactValid = isPhoneContactValid(clientPhone);
  const clientName = resolveBookingClientName(clientPhone, clientUser?.name);
  const hasOilBrakePromo = cartLines.some((l) => isOilBrakePromoItem(l.itemId));

  const submit = async () => {
    if (!contactValid || submitting || submitLock.current) return;
    const breakdown = cartLines
      .map((l) => `${l.label}: ${l.isFree ? bq.free : formatPln(l.lineTotal)}`)
      .join("; ");
    const promoNote = oilBrakePromoBookingNote(cartLines.map((l) => l.itemId));
    const vin = clientVin.trim().toUpperCase();
    const vehicle = vehicleLabel.trim();
    const comment = [
      q.phoneOnlyNote,
      preferredArrival?.date && !preferredArrival.time ? `Preferowany dzień: ${preferredArrival.date}, godzina do uzgodnienia` : null,
      vin.length === 17 ? `VIN: ${vin}` : null,
      vehicle ? `Auto: ${vehicle}` : null,
      promoNote,
      cartLines.length ? `[${bq.grandTotal}: ${formatPln(estimatedTotal ?? 0)}]` : "",
      breakdown,
    ]
      .filter(Boolean)
      .join(" | ");

    setSubmitting(true);
    setSubmitError("");
    submitLock.current = true;
    trackBookingStep("submit_attempt", trackSource === "booking_page" ? "booking_page" : "quick_booking");
    try {
      const result = await createCallRequest({
        phone: clientPhone.trim(),
        clientName,
        serviceId,
        serviceLabel,
        comment,
        vin: vin.length === 17 ? vin : undefined,
        vehicleLabel: vehicle || undefined,
        desiredDate: preferredArrival?.time ? preferredArrival.date : undefined,
        desiredTime: preferredArrival?.time || undefined,
        services: cartLines.map((line) => ({
          id: line.itemId,
          label: line.label,
          quantity: line.quantity,
        })),
        source: trackSource,
      });
      if (!result.ok) {
        trackBookingStep("submit_failed", trackSource === "booking_page" ? "booking_page" : "quick_booking");
        setSubmitError(withPhone(bq.callFailed));
        return;
      }
      saveSubmissionSnapshot({
        kind: "booking",
        submittedAt: new Date().toISOString(), conversionReceipt: result.conversionReceipt,
        clientPhone: clientPhone.trim(),
        serviceLabels:
          cartLines.length > 0
            ? cartLines.map((l) => l.label).join(", ")
            : serviceLabel,
        cartLines: cartLines.map((l) => ({
          label: l.label,
          lineTotal: l.lineTotal,
          priceFrom: l.priceFrom,
          isFree: l.isFree,
        })),
        estimatedTotal,
      });
      onDone?.();
      router.push(THANK_YOU_PATH);
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  };

  return (
    <div className={`space-y-5 ${className}`} data-track-source={trackSource}>
      <div className="text-center">
        <h2 className="font-display text-xl sm:text-2xl font-bold uppercase text-glow">
          {title ?? q.phoneOnlyTitle}
        </h2>
        <p className="text-sm text-bm-muted mt-2 max-w-md mx-auto">
          {subtitle ?? q.phoneOnlySubtitle}
        </p>
        <p className="mt-3 text-sm font-semibold text-bm-silver">{serviceLabel}</p>
        {clientVin.trim().length === 17 ? (
          <p className="mt-2 text-xs font-mono text-bm-muted">
            VIN: <span className="text-white">{clientVin.trim().toUpperCase()}</span>
            {vehicleLabel.trim() ? (
              <span className="text-bm-silver"> · {vehicleLabel.trim()}</span>
            ) : null}
          </p>
        ) : null}
        {cartLines.length > 0 && estimatedTotal != null ? (
          <p className="text-xs text-bm-muted mt-1">
            {bq.total}:{" "}
            <span className="font-mono font-bold text-bm-red">{formatPln(estimatedTotal)}</span>
          </p>
        ) : null}
        {hasOilBrakePromo ? (
          <p className="mt-3 text-xs sm:text-sm rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-300">
            {t.oilBrakePromo.note}{" "}
            <strong className="text-white">{OIL_BRAKE_PROMO_CODE}</strong>
          </p>
        ) : null}
      </div>

      <div>
        <label className="text-[10px] uppercase text-bm-muted tracking-wide">{bq.yourPhone}</label>
        <input
          type="tel"
          data-testid="booking-phone"
          maxLength={40}
          className="input-premium w-full mt-1 text-lg"
          value={clientPhone}
          onChange={(e) => setClientPhone(e.target.value)}
          autoComplete="tel"
          inputMode="tel"
          placeholder="+48 …"
          autoFocus={autoFocus}
          aria-label={bq.yourPhone}
        />
        <p className="text-[10px] text-bm-muted mt-1">{q.phoneHint}</p>
      </div>

      {offerPreferredArrival ? <BookingAvailability selected={preferredArrival} onPick={(date, time) => setPreferredArrival(date ? { date, time } : null)} /> : null}

      {submitError ? <p role="alert" data-testid="booking-submit-error" className="text-sm text-red-400 text-center">{submitError}</p> : null}

      <Button
        data-testid="booking-submit"
        className="w-full"
        disabled={!contactValid || submitting}
        onClick={submit}
      >
        {submitting ? bq.submitting : submitLabel ?? bq.submit}
        <ChevronRight className="w-4 h-4 ml-1" />
      </Button>
      <p className="text-[10px] text-center text-bm-muted">{bq.successHint}</p>
    </div>
  );
}

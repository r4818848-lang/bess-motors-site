"use client";

import { useI18n } from "@/lib/i18n/context";
import { useBookingAvailability } from "@/hooks/useBookingAvailability";

/** Count arrival preferences only; never guess repair duration or mechanic availability. */
export function WaitTimeEstimator(_props: { serviceId?: string }) {
  const { locale } = useI18n();
  const { freeSlotCount, loading } = useBookingAvailability(7);
  const copy = {
    pl: { slots:"Proponowane godziny przyjazdu w ciągu 7 dni:", unavailable:"Termin i czas naprawy potwierdzimy telefonicznie." },
    ru: { slots:"Варианты времени приезда на 7 дней:", unavailable:"Время приезда и срок ремонта подтвердим по телефону." },
    uk: { slots:"Варіанти часу приїзду на 7 днів:", unavailable:"Час приїзду та термін ремонту підтвердимо телефоном." },
    en: { slots:"Suggested arrival times over 7 days:", unavailable:"Arrival and repair duration are confirmed by phone." },
  }[locale];
  if (loading) return null;
  return <p className="text-xs text-bm-muted border border-bm-border/40 rounded-lg px-3 py-2">{freeSlotCount !== null ? copy.slots + " " + freeSlotCount + ". " : ""}{copy.unavailable}</p>;
}

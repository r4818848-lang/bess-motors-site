"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n/context";
import { BookingQuoteFlow } from "@/components/booking/BookingQuoteFlow";
import { SimpleBookingForm } from "@/components/booking/SimpleBookingForm";
import { parseBookingParamsFromSearch } from "@/lib/booking-url";
import { useMetaViewContent } from "@/hooks/useMetaViewContent";

function BookingContent() {
  const search = useSearchParams();
  const { locale } = useI18n();
  // Preserve explicit price-list / campaign deep links. The main entry is now free text.
  if (!parseBookingParamsFromSearch(search.toString()).items.length) return <SimpleBookingForm />;
  const label = {pl:"Inna usługa lub problem? Opisz go tutaj",ru:"Другая услуга или проблема? Опишите её здесь",uk:"Інша послуга або проблема? Опишіть її тут",en:"Another service or problem? Describe it here"}[locale];
  return <><Link href="/booking#wybor-uslug" className="mb-4 block rounded-xl border border-white/15 p-3 text-center text-sm font-semibold text-white underline">{label}</Link><BookingQuoteFlow /></>;
}

export function BookingPageClient() {
  const { t } = useI18n();
  useMetaViewContent("Booking Page");
  return <Suspense fallback={<p className="text-center text-bm-muted py-20 animate-pulse">{t.common.loading}</p>}>
    <BookingContent />
  </Suspense>;
}

"use client";

import { useState } from "react";
import { PhoneOnlyBookingForm } from "@/components/booking/PhoneOnlyBookingForm";
import {
  TIRE_PUBLIC_RIM_SIZES,
  TIRE_QUICK_FORM_ID,
  TIRE_QUICK_SERVICES,
  tireQuickAnswerPl,
  type TireQuickServiceId,
} from "@/lib/tire-quick-book";

type Props = {
  source: string;
};

export function TireQuickBookForm({ source }: Props) {
  const [serviceId, setServiceId] = useState<TireQuickServiceId>("change");
  const [rim, setRim] = useState<string>("R16");
  const service = TIRE_QUICK_SERVICES.find(item => item.id === serviceId)!;

  return (
    <section data-landing={source} id={TIRE_QUICK_FORM_ID} className="mt-8 scroll-mt-28 rounded-2xl border border-bm-red/40 bg-bm-card/60 p-4 sm:p-6 text-left">
      <h2 className="font-display text-xl uppercase text-white">Zgłoś serwis opon</h2>
      <p className="mt-2 text-sm text-bm-muted leading-relaxed">{tireQuickAnswerPl()}</p>
      <p className="mt-2 text-xs text-bm-muted">Podaj rozmiar i rodzaj usługi. Termin potwierdzimy telefonicznie.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-bm-muted">Usługa</span>
          <select className="input-premium mt-1" value={serviceId} onChange={(event) => setServiceId(event.target.value as TireQuickServiceId)}>
            {TIRE_QUICK_SERVICES.map((item) => (
              <option key={item.id} value={item.id}>{item.labelPl}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-bm-muted">Rozmiar R</span>
          <select className="input-premium mt-1" value={rim} onChange={(event) => setRim(event.target.value)}>
            {TIRE_PUBLIC_RIM_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
      </div>
      <PhoneOnlyBookingForm
        serviceId="tire_preference"
        serviceLabel={`${service.labelPl}, ${rim}`}
        trackSource="tire_preference"
        className="mt-5"
        autoFocus={false}
        offerPreferredArrival
      />
    </section>
  );
}

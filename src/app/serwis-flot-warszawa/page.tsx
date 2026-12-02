"use client";

import Link from "next/link";
import { Building2, ChevronRight, Phone } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { fireGtag } from "@/lib/gtag";
import { BookingLink } from "@/components/analytics/BookingLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { SITE_NAP } from "@/lib/site-nap";
import { ServiceMotion } from "@/components/motion/ServiceMotion";

const rental = {
  pl: { title: "Serwis aut dla wypożyczalni w Warszawie", body: "Planujesz przeglądy lub sezonową wymianę opon w kilku autach? Podaj liczbę pojazdów, modele, przebiegi i terminy między wynajmami. Przy wymianie opon przydadzą się rozmiary kół, a przy naprawie konkretnego auta – VIN i opis usterki. Na tej podstawie ustalimy zakres i zaproponujemy terminy.", email: "Wyślij zapytanie o flotę", subject: "Zapytanie o obsługę floty" },
  ru: { title: "Обслуживание автомобилей проката в Варшаве", body: "Планируешь ТО или сезонный шиномонтаж для нескольких машин? Укажи количество автомобилей, модели, пробеги и свободные даты между арендами. Для шиномонтажа пригодятся размеры колёс, для ремонта конкретной машины — VIN и описание проблемы. По этим данным согласуем объём работ и предложим даты.", email: "Написать по поводу автопарка", subject: "Запрос на обслуживание автопарка" },
  uk: { title: "Обслуговування прокатних автомобілів у Варшаві", body: "Плануєш ТО чи сезонний шиномонтаж для кількох авто? Вкажи кількість машин, моделі, пробіги й вільні дати між орендами. Для шиномонтажу додай розміри коліс, а для ремонту конкретної машини — VIN та опис проблеми. За цими даними узгодимо обсяг робіт і запропонуємо дати.", email: "Написати щодо автопарку", subject: "Запит на обслуговування автопарку" },
  en: { title: "Servicing rental cars in Warsaw", body: "Planning maintenance or seasonal tyre changes for several cars? Send the number of vehicles, models, mileages and available dates between rentals. Include wheel sizes for tyre changes, or the VIN and symptoms for a specific repair. We can then agree the scope and suggest appointment dates.", email: "Email a fleet enquiry", subject: "Fleet service enquiry" },
};

export default function FleetServicePage() {
  const { t, locale } = useI18n();
  const copy = rental[locale];
  const f = t.fleetPage;

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <ServiceMotion slug="serwis-flot-warszawa" className="mb-6" />
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bm-red mb-4">
          <Building2 size={14} />
          BESS MOTORS
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-white leading-tight">
          {f.h1}
        </h1>
        <p className="mt-4 text-bm-silver/90 leading-relaxed">{f.intro}</p>

        <h2 className="mt-10 font-display text-xl font-bold uppercase text-white">
          {f.servicesTitle}
        </h2>
        <ul className="mt-4 grid sm:grid-cols-2 gap-2">
          {f.services.map((item) => (
            <li
              key={item}
              className="border border-bm-border/50 bg-bm-black/40 px-4 py-3 text-sm text-white"
            >
              {item}
            </li>
          ))}
        </ul>

        <section className="mt-10" aria-labelledby="rental-fleet">
          <h2 id="rental-fleet" className="font-display text-xl font-bold text-white">{copy.title}</h2>
          <p className="mt-3 text-bm-silver/90 leading-relaxed">{copy.body}</p>
          <a
            href={`mailto:${SITE_NAP.email}?subject=${encodeURIComponent(copy.subject)}`}
            onClick={() => fireGtag("click_email", { content_name: "fleet_page_email" })}
            className="mt-2 inline-flex min-h-11 items-center text-bm-red underline"
          >
            {copy.email}
          </a>
        </section>

        <p className="mt-8 text-sm text-bm-muted">{f.contactHint}</p>

        <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-3">
          <Link
            href="/#wyceń-po-vin"
            onClick={() => fireGtag("vin_quote_open", { content_name: "fleet_page_quote" })}
            className="btn-primary inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            {f.cta}
            <ChevronRight size={16} />
          </Link>
          <BookingLink
            trackSource="fleet_page_book"
            className="btn-outline inline-flex items-center justify-center min-h-[44px]"
          >
            {f.ctaBook}
          </BookingLink>
          <PhoneLink
            trackSource="fleet_page_call"
            className="btn-outline inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Phone size={16} />
            {SITE_NAP.phoneDisplay}
          </PhoneLink>
        </div>

        <p className="mt-10 text-sm text-bm-muted">
          {SITE_NAP.addressLine} · {SITE_NAP.workingHoursLabel}
          {" · "}
          <Link href="/contacts" className="text-bm-red hover:underline">
            {t.nav.contacts}
          </Link>
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ServiceLandingPhotos } from "@/components/seo/landing/ServiceLandingPhotos";
import { RepairGuide } from "@/components/seo/RepairGuide";
import { BookingLink } from "@/components/analytics/BookingLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { StructuredData } from "@/components/seo/StructuredData";
import { buildPageMetadata, pageCanonical } from "@/lib/seo-metadata";
import { siteConfig } from "@/lib/site";

import { PublicMaintenanceEstimate } from "@/components/pricing/PublicServiceEstimates";

const path = "/serwis-okresowy-warszawa";
const description = "Serwis okresowy auta w Warszawie Włochach. Sprawdź koszt robocizny w kalkulatorze, dobierz olej i filtry po VIN i umów wizytę w BESS MOTORS.";

export const metadata: Metadata = buildPageMetadata({
  path,
  title: "Serwis okresowy samochodu Warszawa Włochy | BESS MOTORS",
  description,
});

const topics = [
  ["Olej i filtr oleju", "/wymiana-oleju", "Podaj wersję silnika i przebieg. Dobieramy olej według wymaganej normy oraz filtr do konkretnego auta."],
  ["Filtry powietrza, kabinowy i paliwa", "/wymiana-filtrow-warszawa", "Sprawdzamy, które filtry przewiduje harmonogram obsługi. Nie każdy filtr trzeba wymieniać przy każdej wizycie."],
  ["Świece zapłonowe", "/wymiana-swiec-zaplonowych-warszawa", "W silniku benzynowym znaczenie mają typ świec, przebieg i termin poprzedniej wymiany."],
  ["Płyn hamulcowy", "/wymiana-plynu-hamulcowego-warszawa", "Jeżeli nie znasz daty ostatniej wymiany, zaznacz to przy zapisie. Wymianę płynu wyceniamy oddzielnie."],
  ["Płyn chłodniczy", "/wymiana-plynu-chlodniczego-warszawa", "Ustalamy właściwą specyfikację płynu. Jeżeli poziom spada, zgłoś to przed wizytą, aby ustalić zakres diagnostyki."],
  ["Rozrząd", "/wymiana-rozrzadu-warszawa", "Podaj kod silnika lub VIN oraz historię wymiany paska lub łańcucha. Koszt i termin ustalamy osobno."],
] as const;

export default function ScheduledMaintenancePage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Serwis okresowy samochodu",
    serviceType: "Obsługa okresowa samochodu",
    url: pageCanonical(path),
    description,
    areaServed: { "@type": "City", name: "Warszawa" },
    provider: {
      "@type": "AutoRepair",
      name: "BESS MOTORS",
      telephone: siteConfig.phone,
      url: pageCanonical("/"),
      address: {
        "@type": "PostalAddress",
        streetAddress: "Aleja Krakowska 48/52",
        postalCode: "02-284",
        addressLocality: "Warszawa",
        addressCountry: "PL",
      },
    },
  };
  return (
    <main lang="pl" className="min-h-screen bg-[#0c0e13] pb-24 pt-28 text-white">
      <StructuredData data={schema} />
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <nav aria-label="Ścieżka nawigacji" className="mb-8 text-sm text-white/70">
          <Link href="/">BESS MOTORS</Link> / <Link href="/services">Usługi</Link> / Serwis okresowy
        </nav>
        <h1 className="max-w-4xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Serwis okresowy samochodu w Warszawie
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-bm-copy">
          Co wymienić przy tym przebiegu? Podaj VIN, aktualny przebieg oraz datę ostatniego serwisu.
          W BESS MOTORS przy Alei Krakowskiej 48/52 we Włochach sprawdzimy zakres obsługi dla Twojego silnika.
          Przed wizytą możesz policzyć koszt pracy przy wymianie oleju i filtrów. Materiały wyceniamy osobno.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a className="btn-primary min-h-12" href="#kalkulator-to">Oblicz koszt robocizny</a>
          <PhoneLink trackSource="periodic_service" className="btn-outline min-h-12">Zadzwoń {siteConfig.phone}</PhoneLink>
        </div>
        <PublicMaintenanceEstimate />
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Co obejmuje serwis okresowy?</h2>
          <p className="mt-3 text-bm-copy">Zakres zależy od czasu, przebiegu i historii auta. Poniżej sprawdzisz poszczególne prace.</p>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {topics.map(([title, href, detail]) => (
              <li key={href} className="border-t border-white/15 py-5">
                <Link className="font-semibold underline underline-offset-4 hover:text-bm-red" href={href}>{title}</Link>
                <p className="mt-2 leading-7 text-bm-copy">{detail}</p>
              </li>
            ))}
          </ul>
        </section>
        <ServiceLandingPhotos serviceId="otherReason" slug="serwis-okresowy-warszawa" placement="under-motion" showAll />
        <RepairGuide slug="serwis-okresowy-warszawa" />
        <section className="mt-8 max-w-3xl space-y-4 leading-7 text-bm-copy">
          <h2 className="font-display text-2xl font-bold text-white">Pierwszy serwis po zakupie auta</h2>
          <p>Masz faktury albo historię serwisu? Pokaż je przy wycenie. Oddzielimy prace już wykonane od tych, których termin przypada teraz. Brak dokumentacji warto zgłosić przy rezerwacji.</p>
          <p>Gdy silnik pracuje nierówno lub pojawia się kontrolka, opisz objawy, zanim wybierzesz zakres obsługi. Możemy wtedy zaplanować <Link className="underline" href="/diagnostyka-silnika-warszawa">diagnostykę silnika</Link> lub <Link className="underline" href="/silnik">naprawę silnika</Link>.</p>
          <h2 className="pt-4 font-display text-2xl font-bold text-white">Czy to obowiązkowe badanie techniczne?</h2>
          <p>Nie. Serwis okresowy to czynności obsługowe zgodne z harmonogramem producenta. Jeśli potrzebujesz przygotowania samochodu do badania, sprawdź <Link className="underline" href="/przeglad">kontrolę przed przeglądem technicznym</Link>.</p>
          <BookingLink trackSource="periodic_service" className="btn-primary min-h-12">Umów serwis okresowy</BookingLink>
          <Link className="block underline" href="/contacts">Dojazd do BESS MOTORS i godziny pracy</Link>
        </section>
      </div>
    </main>
  );
}

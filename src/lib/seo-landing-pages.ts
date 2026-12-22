import type { ServiceId } from "@/lib/services-catalog";
import { getSiteUrl } from "@/lib/seo";
import {
  acPromoHeroLinePl,
  acPromoAccentLinePl,
  acPromoMetaDescriptionPl,
  acPromoMetaTitlePl,
  acRepairMetaDescriptionPl,
  acRepairMetaTitlePl,
} from "@/lib/ac-recharge-promo-seo";
import {
  oilBrakePromoActive,
  oilPromoMetaTitlePl,
  oilPromoMetaDescriptionPl,
  brakesPromoMetaTitlePl,
  brakesPromoMetaDescriptionPl,
} from "@/lib/oil-brake-promo";
import { EXTRA_SEO_SERVICE_PAGES } from "@/lib/seo-extra-service-pages";

export type SeoLandingPage = {
  slug: string;
  title: string;
  line1: string;
  line2: string;
  metaTitle: string;
  metaDescription: string;
  /** Opens smart booking modal for this service */
  serviceId?: ServiceId;
  icon: string;
  /** Pending equipment / content — noindex + out of sitemap */
  noIndex?: boolean;
};

export const seoLandingPages: SeoLandingPage[] = [
  {
    slug: "diagnostyka",
    title: "Diagnostyka Komputerowa",
    line1: "Szybka diagnostyka auta",
    line2: "Dokładne wykrywanie usterek",
    metaTitle: "Diagnostyka komputerowa Warszawa Włochy",
    metaDescription:
      "Diagnostyka komputerowa w BESS MOTORS Warszawa Włochy — Check Engine, błędy silnika, elektryka. Aleja Krakowska 48/52, zapis online.",
    serviceId: "diagnostic",
    icon: "ScanLine",
  },
  {
    slug: "zawieszenie",
    title: "Naprawa Zawieszenia",
    line1: "Stuki i luz w zawieszeniu?",
    line2: "Profesjonalny serwis Warszawa",
    metaTitle: "Zawieszenie i diagnostyka Warszawa Włochy",
    metaDescription:
      "Naprawa zawieszenia Warszawa Włochy: stuki, wahacze, tuleje, amortyzatory. Diagnoza i wycena przed naprawą. BESS MOTORS, Aleja Krakowska 48/52.",
    serviceId: "suspension",
    icon: "Settings",
  },
  {
    slug: "wymiana-oleju",
    title: "Wymiana Oleju",
    line1: oilBrakePromoActive() ? "Wymiana oleju i filtra — 80 zł za robociznę z kodem BessMotors" : "Wymiana oleju i filtra w Warszawie",
    line2: oilBrakePromoActive() ? "Olej i filtr dobieramy po VIN · kontrola zawieszenia w cenie usługi" : "Dobór oleju i filtra po VIN",
    metaTitle: oilPromoMetaTitlePl(),
    metaDescription: oilPromoMetaDescriptionPl(),
    serviceId: "oil",
    icon: "Droplets",
  },
  {
    slug: "hamulce",
    title: "Serwis Hamulców",
    line1: oilBrakePromoActive() ? "Klocki od 100 zł — kod BessMotors" : "Wymiana klocków hamulcowych",
    line2: oilBrakePromoActive() ? "Tarcze + klocki od 180 zł" : "Wycena tarcz i klocków po VIN",
    metaTitle: brakesPromoMetaTitlePl(),
    metaDescription: brakesPromoMetaDescriptionPl(),
    serviceId: "brakePads",
    icon: "Disc",
  },
  {
    slug: "klimatyzacja",
    title: "Nabijanie klimatyzacji",
    line1: acPromoHeroLinePl(),
    line2: acPromoAccentLinePl(),
    metaTitle: acPromoMetaTitlePl(),
    metaDescription: acPromoMetaDescriptionPl(),
    serviceId: "acRefill",
    icon: "Wind",
  },
  {
    slug: "naprawa-klimatyzacji",
    title: "Naprawa klimatyzacji samochodowej",
    line1: "Nieszczelności, sprężarka, chłodnica, przewody",
    line2: "Diagnostyka, spawanie i wymiana elementów układu",
    metaTitle: acRepairMetaTitlePl(),
    metaDescription: acRepairMetaDescriptionPl(),
    serviceId: "acRepair",
    icon: "Wind",
  },
  {
    slug: "geometria",
    title: "Geometria kół — nie wykonujemy",
    line1: "Rozwał-zbieżności nie robimy",
    line2: "Zawieszenie i opony — tak, kąty kół — w innym warsztacie",
    metaTitle: "Geometria kół — nie wykonujemy | BESS MOTORS",
    metaDescription:
      "BESS MOTORS nie wykonuje geometrii ani zbieżności kół. Robimy zawieszenie i opony. Aleja Krakowska 48/52, Warszawa Włochy.",
    serviceId: "alignment",
    icon: "Crosshair",
    noIndex: true,
  },
  {
    slug: "silnik",
    title: "Naprawa Silnika",
    line1: "Diagnostyka i naprawa silnika",
    line2: "Doświadczeni mechanicy",
    metaTitle: "Naprawa silnika Warszawa Włochy – diagnostyka i wycena",
    metaDescription:
      "Silnik pracuje nierówno, traci moc lub gubi olej? Ustalimy zakres diagnostyki i koszt naprawy. BESS MOTORS, Warszawa Włochy, Aleja Krakowska 48/52.",
    serviceId: "engine",
    icon: "Cog",
  },
  {
    slug: "elektryka",
    title: "Elektryk Samochodowy",
    line1: "Błędy, czujniki, instalacja",
    line2: "Nowoczesna diagnostyka auta",
    metaTitle: "Elektryk samochodowy Warszawa Włochy",
    metaDescription:
      "Elektryk samochodowy Warszawa — Check Engine, czujniki, instalacja, rozrusznik, alternator. BESS MOTORS Aleja Krakowska 48/52.",
    serviceId: "electric",
    icon: "Zap",
  },
  {
    slug: "przeglad",
    title: "Przegląd Auta",
    line1: "Przygotowanie do przeglądu",
    line2: "Zwiększ szansę na pozytywny wynik",
    metaTitle: "Przegląd auta Warszawa",
    metaDescription:
      "Przygotowanie auta do przeglądu technicznego — zwiększ szansę na pozytywny wynik. BESS MOTORS Warszawa.",
    serviceId: "otherReason",
    icon: "Filter",
  },
  {
    slug: "opony",
    title: "Wulkanizacja Warszawa",
    line1: "Wymiana, sezon, wyważanie i naprawa przebicia",
    line2: "Jeden warsztat — Aleja Krakowska 48/52",
    metaTitle: "Wulkanizacja Warszawa — wymiana opon",
    metaDescription:
      "Wulkanizacja Warszawa: wymiana opon, sezonowa zmiana, wyważanie i naprawa przebicia. Jeden warsztat, Aleja Krakowska 48/52. Cennik na stronie.",
    serviceId: "tires",
    icon: "Circle",
  },
  {
    slug: "bmw",
    title: "Serwis BMW",
    line1: "Niezależny serwis BMW — Warszawa",
    line2: "Doświadczenie z marką · części OEM/OES",
    metaTitle: "Niezależny serwis BMW Warszawa – diagnostyka i naprawy",
    metaDescription:
      "Niezależny warsztat BMW w Warszawie Włochach: diagnostyka, rozrząd, hamulce, olej i zawieszenie. Wycena po VIN, Aleja Krakowska 48/52. Umów wizytę.",
    serviceId: "diagnostic",
    icon: "Gauge",
  },
  {
    slug: "mercedes",
    title: "Serwis Mercedes",
    line1: "Niezależny serwis Mercedes — Warszawa",
    line2: "Diagnostyka i naprawy aut premium",
    metaTitle: "Niezależny serwis Mercedes Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Mercedes — diagnostyka, naprawa, serwis olejowy. Nie jesteśmy autoryzowanym salonem Mercedes. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Gauge",
  },
  {
    slug: "vag",
    title: "Serwis Audi / VW",
    line1: "Niezależny serwis grupy VAG",
    line2: "Audi, VW, Skoda, Seat — Warszawa",
    metaTitle: "Serwis VAG Warszawa — niezależny warsztat",
    metaDescription:
      "Niezależny serwis VAG (Audi, VW, Skoda, Seat) — diagnostyka i naprawy. Nie jesteśmy dealerem żadnej marki z grupy. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "kontakt",
    title: "Umów Wizytę Online",
    line1: "Wygodna rezerwacja terminu",
    line2: "Wybierz dogodny dzień i godzinę",
    metaTitle: "Umów wizytę online — BESS MOTORS",
    metaDescription:
      "Umów wizytę online w BESS MOTORS — wybierz dogodny dzień i godzinę. Warszawa, Aleja Krakowska 48/52.",
    serviceId: "diagnostic",
    icon: "Calendar",
  },
  {
    slug: "warszawa-wlochy",
    title: "Serwis samochodowy Włochy / Okęcie",
    line1: "Blisko Alei Krakowskiej",
    line2: "Diagnostyka, naprawy, serwis",
    metaTitle: "Mechanik Włochy Warszawa — BESS MOTORS",
    metaDescription:
      "Serwis samochodowy Warszawa Włochy, blisko Okęcia. Diagnostyka, hamulce, olej i klimatyzacja. BESS MOTORS, Aleja Krakowska 48/52.",
    serviceId: "diagnostic",
    icon: "MapPin",
  },
  {
    slug: "warszawa-ursynow",
    title: "Serwis dla Ursynowa",
    line1: "Dojazd z Ursynowa i Mokotowa",
    line2: "Umów wizytę online",
    metaTitle: "Serwis dla Ursynowa — warsztat Warszawa Włochy",
    metaDescription:
      "Serwis dla klientów z Ursynowa, Kabat i Natolina. BESS MOTORS Warszawa Włochy, Aleja Krakowska 48/52. Naprawy, diagnostyka, opony.",
    serviceId: "diagnostic",
    icon: "MapPin",
  },
  {
    slug: "warszawa-mokotow",
    title: "Serwis dla Mokotowa",
    line1: "Obsługujemy klientów z Mokotowa i Służewca",
    line2: "Warsztat we Włochach — Aleja Krakowska 48/52",
    metaTitle: "Mechanik dla Mokotowa — warsztat Warszawa Włochy",
    metaDescription:
      "Szukasz mechanika dla Mokotowa? BESS MOTORS we Włochach, Aleja Krakowska 48/52. Opony, olej, hamulce i diagnostyka. Umów wizytę.",
    serviceId: "diagnostic",
    icon: "MapPin",
  },
  {
    slug: "warszawa-ochota",
    title: "Serwis dla Ochoty",
    line1: "Obsługujemy klientów z Rakowca i Szczęśliwic",
    line2: "Zapytaj o najbliższy termin online",
    metaTitle: "Mechanik dla Ochoty — BESS MOTORS Warszawa Włochy",
    metaDescription:
      "Serwis dla klientów z Ochoty i Rakowca. Warsztat we Włochach, Aleja Krakowska 48/52. Hamulce, opony, diagnostyka i wymiana oleju.",
    serviceId: "diagnostic",
    icon: "MapPin",
  },
  {
    slug: "serwis-audi",
    title: "Serwis Audi",
    line1: "Niezależny serwis Audi",
    line2: "Diagnostyka VAG · części OEM/OES",
    metaTitle: "Niezależny serwis Audi Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Audi — diagnostyka, hamulce, olej, DSG. Nie jesteśmy salonem Audi. BESS MOTORS Warszawa.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-toyota",
    title: "Serwis Toyota / Lexus",
    line1: "Niezależny serwis Toyota / Lexus",
    line2: "Hybrydy i silniki benzynowe",
    metaTitle: "Niezależny serwis Toyota Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Toyota i Lexus — diagnostyka, hamulce, olej. Nie jesteśmy dealerem Toyota. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-opel",
    title: "Serwis Opel",
    line1: "Niezależny serwis Opel / Chevrolet",
    line2: "Diagnostyka i części OEM/OES",
    metaTitle: "Niezależny serwis Opel Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Opel — naprawy, diagnostyka, serwis okresowy. Nie jesteśmy dealerem Opel. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-ford",
    title: "Serwis Ford",
    line1: "Niezależny serwis Ford",
    line2: "Focus, Kuga, Mondeo — diagnostyka",
    metaTitle: "Niezależny serwis Ford Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Ford — naprawy, diagnostyka, olej. Nie jesteśmy dealerem Ford. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-renault",
    title: "Serwis Renault / Dacia",
    line1: "Niezależny serwis Renault / Dacia",
    line2: "Warszawa Włochy",
    metaTitle: "Niezależny serwis Renault Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Renault i Dacia. Nie jesteśmy dealerem Renault. BESS MOTORS Aleja Krakowska.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-peugeot",
    title: "Serwis Peugeot / Citroën",
    line1: "Niezależny serwis Peugeot / Citroën",
    line2: "Hamulce, zawieszenie, olej",
    metaTitle: "Niezależny serwis Peugeot Warszawa",
    metaDescription:
      "Niezależny warsztat obsługujący Peugeot i Citroën. Nie jesteśmy autoryzowanym serwisem PSA. BESS MOTORS.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-volvo",
    title: "Serwis Volvo",
    line1: "Niezależny serwis Volvo — Warszawa",
    line2: "XC60, V60, S60 — diagnostyka i olej",
    metaTitle: "Niezależny serwis Volvo Warszawa — BESS MOTORS",
    metaDescription:
      "Niezależny warsztat obsługujący Volvo — diagnostyka, olej, hamulce, klima. Nie jesteśmy dealerem Volvo. BESS MOTORS, Aleja Krakowska 48/52.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-hyundai",
    title: "Serwis Hyundai",
    line1: "Niezależny serwis Hyundai — Warszawa",
    line2: "i30, Tucson, Kona — serwis okresowy",
    metaTitle: "Niezależny serwis Hyundai Warszawa — BESS MOTORS",
    metaDescription:
      "Niezależny warsztat obsługujący Hyundai — olej, hamulce, klimatyzacja, diagnostyka. Nie jesteśmy dealerem Hyundai. BESS MOTORS Włochy.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "serwis-kia",
    title: "Serwis Kia",
    line1: "Niezależny serwis Kia — Warszawa",
    line2: "Ceed, Sportage, Stonic — hamulce i olej",
    metaTitle: "Niezależny serwis Kia Warszawa — BESS MOTORS",
    metaDescription:
      "Niezależny warsztat obsługujący Kia — diagnostyka, hamulce, olej, klima. Nie jesteśmy dealerem Kia. BESS MOTORS Aleja Krakowska.",
    serviceId: "diagnostic",
    icon: "Settings",
  },
  {
    slug: "check-engine",
    title: "Check Engine — diagnostyka",
    line1: "Świeci się kontrolka silnika?",
    line2: "Komputerowa diagnostyka",
    metaTitle: "Check Engine Warszawa — diagnostyka błędów",
    metaDescription:
      "Świeci Check Engine? Odczyt błędów OBD i naprawa w BESS MOTORS Warszawa Włochy. Aleja Krakowska 48/52 — zapis online.",
    serviceId: "diagnostic",
    icon: "ScanLine",
  },
  {
    slug: "klocki-hamulcowe",
    title: "Wymiana klocków hamulcowych",
    line1: "Pisk, tarcie, dłuższa droga hamowania?",
    line2: "Hamulce w BESS MOTORS",
    metaTitle: "Klocki hamulcowe Warszawa — BESS MOTORS",
    metaDescription: "Wymiana klocków i tarcz hamulcowych. Szybka wizyta, gwarancja na pracę.",
    serviceId: "brakePads",
    icon: "Settings",
  },
  {
    slug: "serwis-klimatyzacji",
    title: "Serwis klimatyzacji",
    line1: acPromoHeroLinePl(),
    line2: "Napełnianie R134a, R1234yf i odgrzybianie",
    metaTitle: "Serwis klimatyzacji Warszawa — od 130 zł | BESS MOTORS",
    metaDescription: acPromoMetaDescriptionPl(),
    serviceId: "acRefill",
    icon: "Settings",
  },
  {
    slug: "chip-tuning-warszawa",
    title: "Chip tuning — nie ma w ofercie",
    line1: "Chip tuningu nie wykonujemy",
    line2: "Usługi nie ma w cenniku ani w katalogu",
    metaTitle: "Chip tuning — nie ma w ofercie",
    metaDescription:
      "BESS MOTORS nie ma chip tuningu w cenniku ani w katalogu usług. Warszawa Włochy, Aleja Krakowska 48/52.",
    serviceId: "chip",
    icon: "Cpu",
    noIndex: true,
  },
  {
    slug: "promocje",
    title: "Promocje i Rabaty",
    line1: "Aktualne promocje serwisu",
    line2: "Oszczędzaj na naprawach auta",
    metaTitle: "Promocje BESS MOTORS — olej 80 zł + zawieszenie gratis",
    metaDescription:
      "Kod BessMotors: wymiana oleju 80 zł (było 150) + zawieszenie gratis przy oleju, klocki od 100 zł. Warszawa Włochy.",
    serviceId: "otherReason",
    icon: "Tag",
  },
  ...EXTRA_SEO_SERVICE_PAGES,
];

/** Public landing URLs (for docs / QA) */
export const seoLandingUrlTable = seoLandingPages.map((p) => ({
  slug: p.slug,
  url: `${getSiteUrl()}/${p.slug}`,
  serviceId: p.serviceId ?? "—",
  title: p.title,
}));

export const seoLandingSlugs = seoLandingPages.map((p) => p.slug);

export function getSeoLandingPage(slug: string): SeoLandingPage | undefined {
  return seoLandingPages.find((p) => p.slug === slug);
}

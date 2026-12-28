import { SITE_PROMO_DISPLAY } from "@/lib/promo-codes";

/** Fixed labour promo — code BessMotors. Oil & brakes. */
export const OIL_BRAKE_PROMO_CODE = SITE_PROMO_DISPLAY;
export const OIL_BRAKE_PROMO_VALID_UNTIL = "2027-01-31";
export const OIL_BRAKE_PROMO_DATE = OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".");

const warsawDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit", day: "2-digit",
});

export function warsawBusinessDate(now = new Date()): string {
  return warsawDate.format(now);
}

export function oilBrakePromoActive(now = new Date()): boolean {
  return warsawBusinessDate(now) <= OIL_BRAKE_PROMO_VALID_UNTIL;
}


export type OilBrakePromoId =
  | "oil_filter"
  | "brake_pads_front"
  | "brake_disc_front"
  | "brake_pads_rear"
  | "brake_disc_rear";

export type OilBrakePromoOffer = {
  id: OilBrakePromoId;
  /** Regular / previous labour price (crossed out) */
  wasZl: number;
  /** Promo labour price now */
  nowZl: number;
  bookingItems: string;
};

export const OIL_BRAKE_PROMO_OFFERS: OilBrakePromoOffer[] = [
  {
    id: "oil_filter",
    wasZl: 150,
    nowZl: 80,
    bookingItems: "oil_filter",
  },
  {
    id: "brake_pads_front",
    wasZl: 120,
    nowZl: 100,
    bookingItems: "brake_pads_front",
  },
  {
    id: "brake_disc_front",
    wasZl: 250,
    nowZl: 180,
    bookingItems: "brake_disc_front",
  },
  {
    id: "brake_pads_rear",
    wasZl: 160,
    nowZl: 140,
    bookingItems: "brake_pads_rear",
  },
  {
    id: "brake_disc_rear",
    wasZl: 280,
    nowZl: 230,
    bookingItems: "brake_disc_rear",
  },
];

const BY_ID = Object.fromEntries(
  OIL_BRAKE_PROMO_OFFERS.map((o) => [o.id, o])
) as Record<OilBrakePromoId, OilBrakePromoOffer>;

export function isOilBrakePromoItem(id: string): id is OilBrakePromoId {
  return Object.prototype.hasOwnProperty.call(BY_ID, id);
}

export function getOilBrakePromoOffer(id: string): OilBrakePromoOffer | undefined {
  return isOilBrakePromoItem(id) ? BY_ID[id] : undefined;
}

/** Free suspension diagnostics only together with oil-change promo booking */
export const FREE_SUSPENSION_DIAG = {
  id: "suspension_diag" as const,
  wasZl: 150,
  nowZl: 0,
  bookingItems: "suspension_diag",
};

/** Package: oil labour promo + free suspension check */
export const OIL_CHANGE_PROMO_BOOKING_ITEMS = [
  "oil_filter",
  FREE_SUSPENSION_DIAG.id,
] as const;

/** Comment line for CRM / Telegram when client books promo services */
export function oilBrakePromoBookingNote(itemIds: string[]): string | null {
  if (!oilBrakePromoActive()) return null;
  const hasOil = itemIds.includes("oil_filter");
  const hit = itemIds.some((id) => isOilBrakePromoItem(id));
  if (!hit && !hasOil) return null;
  if (hasOil) {
    return `PROMO ${OIL_BRAKE_PROMO_CODE}: wymiana oleju 80 zł robocizna + diagnostyka zawieszenia BEZPŁATNIE (w pakiecie z olejem). Hamulce: klocki przód 100 / tarcze+klocki 180 / klocki tył 140 / tarcze+klocki tył 230 zł.`;
  }
  return `PROMO ${OIL_BRAKE_PROMO_CODE}: olej/hamulce — klient prosi o ceny promocji (olej 80 / klocki przód 100 / tarcze+klocki przód 180 / klocki tył 140 / tarcze+klocki tył 230 zł robocizna)`;
}

export function oilBrakePromoMetaTitlePl(): string {
  if (!oilBrakePromoActive()) return "Wymiana oleju i serwis hamulców w Warszawie";
  return `Wymiana oleju 80 zł · zawieszenie gratis przy oleju — kod ${OIL_BRAKE_PROMO_CODE} Warszawa`;
}

export function oilBrakePromoMetaDescriptionPl(): string {
  if (!oilBrakePromoActive()) return "Sprawdź koszt wymiany oleju i serwisu hamulców w BESS MOTORS Warszawa Włochy.";
  return `Promocja kod ${OIL_BRAKE_PROMO_CODE}: wymiana oleju i filtra 80 zł (było 150) + bezpłatna diagnostyka zawieszenia przy wymianie oleju. Klocki od 100 zł. BESS MOTORS Warszawa Włochy.`;
}

export function brakesPromoMetaTitlePl(): string {
  return oilBrakePromoActive() ? "Hamulce Warszawa — klocki od 100 zł" : "Wymiana klocków i tarcz hamulcowych Warszawa";
}

export function brakesPromoMetaDescriptionPl(): string {
  if (!oilBrakePromoActive()) return "Wymiana klocków i tarcz w Warszawie, al. Krakowska 48/52. Sprawdź ceny robocizny i umów wizytę.";
  return `Hamulce Warszawa Włochy: wymiana klocków i tarcz. Robocizna klocków od 100 zł z kodem ${OIL_BRAKE_PROMO_CODE} do ${OIL_BRAKE_PROMO_DATE}. Al. Krakowska 48/52.`;
}

export function oilPromoMetaTitlePl(): string {
  if (!oilBrakePromoActive()) return "Wymiana oleju i filtra Warszawa Włochy";
  return `Wymiana oleju i filtra Warszawa — ${BY_ID.oil_filter.nowZl} zł robocizna`;
}

export function oilPromoMetaDescriptionPl(): string {
  if (!oilBrakePromoActive()) return "Wymiana oleju i filtra w BESS MOTORS Warszawa Włochy. Materiały dobieramy po VIN i wyceniamy osobno.";
  return `Wymiana oleju – Warszawa Włochy: ${BY_ID.oil_filter.nowZl} zł robocizna z kodem ${OIL_BRAKE_PROMO_CODE} do ${OIL_BRAKE_PROMO_DATE}. Materiały osobno po VIN. Oblicz koszt w kalkulatorze TO.`;
}



const OFFER_NAMES_PL: Record<OilBrakePromoId, string> = {
  oil_filter: "Wymiana oleju i filtra oleju",
  brake_pads_front: "Wymiana klocków przednich",
  brake_disc_front: "Wymiana tarcz i klocków przednich",
  brake_pads_rear: "Wymiana klocków tylnych",
  brake_disc_rear: "Wymiana tarcz i klocków tylnych",
};

export function oilBrakePromoOfferSchema(siteUrl: string, offer: OilBrakePromoOffer) {
  return {
    "@type": "Offer" as const,
    name: OFFER_NAMES_PL[offer.id],
    description: `Robocizna z kodem ${OIL_BRAKE_PROMO_CODE} do ${OIL_BRAKE_PROMO_DATE} za ${offer.nowZl} zł. ${offer.id === "oil_filter" ? "Kontrola zawieszenia w cenie. Olej i filtr płatne osobno." : "Części płatne osobno."}`,
    price: offer.nowZl,
    priceCurrency: "PLN",
    url: `${siteUrl}/booking?items=${offer.bookingItems}`,
    priceValidUntil: OIL_BRAKE_PROMO_VALID_UNTIL,
  };
}

export function oilBrakePromoCatalogSchema(siteUrl: string) {
  return {
    "@type": "OfferCatalog" as const,
    name: `Promocja olej i hamulce — kod ${OIL_BRAKE_PROMO_CODE}`,
    itemListElement: OIL_BRAKE_PROMO_OFFERS.map((offer, i) => ({
      "@type": "ListItem" as const,
      position: i + 1,
      item: oilBrakePromoOfferSchema(siteUrl, offer),
    })),
  };
}

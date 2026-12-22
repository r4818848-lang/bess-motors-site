"use client";

import Link from "next/link";
import { OIL_BRAKE_PROMO_DATE, oilBrakePromoActive } from "@/lib/oil-brake-promo";
import { OilBrakePromoBanner } from "@/components/home/OilBrakePromoBanner";
import { FreeSuspensionPromoBanner } from "@/components/home/FreeSuspensionPromoBanner";
import { TirePromoBanner } from "@/components/home/TirePromoBanner";
import { useI18n } from "@/lib/i18n/context";
import { BookingLink } from "@/components/analytics/BookingLink";
import { TIRE_AD_LANDING_PATH } from "@/lib/tire-media";

export default function PromocjePage() {
  const { t, locale } = useI18n();
  const title =
    locale === "ru"
      ? "Акции BESS MOTORS"
      : locale === "en"
        ? "BESS MOTORS promotions"
        : locale === "uk"
          ? "Акції BESS MOTORS"
          : "Promocje BESS MOTORS";
  const intro = {
    pl: `Z kodem BessMotors do ${OIL_BRAKE_PROMO_DATE} wymiana oleju i filtra kosztuje 80 zł za robociznę. Kontrola zawieszenia jest w cenie tej usługi. Olej i filtr płatne osobno. Kod obejmuje też wymianę klocków i tarcz.`,
    ru: `До ${OIL_BRAKE_PROMO_DATE} по коду BessMotors работа по замене масла и фильтра стоит 80 zł. Проверка подвески включена. Масло и фильтр оплачиваются отдельно. Код также действует на замену колодок и дисков.`,
    en: `Use code BessMotors through ${OIL_BRAKE_PROMO_DATE} for oil and filter change labour at 80 zł, including a suspension check. Oil and filter cost extra. The code also covers brake pads and discs.`,
    uk: `До ${OIL_BRAKE_PROMO_DATE} за кодом BessMotors робота із заміни оливи та фільтра коштує 80 zł. Перевірка підвіски входить у вартість. Олива та фільтр оплачуються окремо. Код також діє на заміну колодок і дисків.`,
  }[locale];

  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bm-red">BESS MOTORS</p>
        <h1 className="mt-3 font-display text-4xl font-bold uppercase text-white">{title}</h1>
        <div className="mt-4 h-1 w-16 bg-bm-red" />
        {oilBrakePromoActive() && <p className="mt-4 max-w-2xl text-bm-muted">{intro}</p>}
        <BookingLink trackSource="promocje_page" className="btn-primary mt-6 inline-flex">
          {t.nav.booking}
        </BookingLink>
      </div>
      <OilBrakePromoBanner />
      <div className="my-4" />
      <FreeSuspensionPromoBanner />
      <div className="my-4" />
      <TirePromoBanner />
      <div className="mx-auto max-w-7xl px-4 lg:px-8 mt-10 flex flex-wrap justify-center gap-4 text-sm">
        <Link href="/wymiana-oleju" className="text-bm-red hover:underline">
          /wymiana-oleju
        </Link>
        <Link href="/hamulce" className="text-bm-red hover:underline">
          /hamulce
        </Link>
        <Link href="/klimatyzacja" className="text-bm-red hover:underline">
          /klimatyzacja
        </Link>
        <Link href={TIRE_AD_LANDING_PATH} className="text-bm-red hover:underline">
          {TIRE_AD_LANDING_PATH}
        </Link>
      </div>
    </div>
  );
}

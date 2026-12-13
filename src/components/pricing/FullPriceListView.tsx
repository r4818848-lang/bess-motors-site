"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Phone, Download } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import {
  itemsByCategory,
  publicPriceCategories,
  priceListFooterNotes,
  type PriceCategoryId,
  type PriceListItem,
} from "@/lib/price-list";
import { contentLocale, pickName } from "@/lib/i18n/locale-utils";
import { PromoPriceDisplay } from "@/components/pricing/PromoPriceDisplay";
import { BookingLink } from "@/components/analytics/BookingLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { siteConfig } from "@/lib/site";
import { PriceListCalculator } from "@/components/pricing/PriceListCalculator";
import { downloadPriceListPdf } from "@/lib/price-list-pdf";
import { buildBookingUrl } from "@/lib/booking-url";
import { PriceListCallbackCta } from "@/components/pricing/PriceListCallbackCta";
import { ServicePackagesSection } from "@/components/pricing/ServicePackagesSection";

function itemLabel(item: PriceListItem, locale: Parameters<typeof pickName>[1]) {
  return pickName(item, locale);
}

const servicePhotos: Record<string, string> = {
  oil_filter: "wymiana-oleju",
  air_filter: "wymiana-filtrow-warszawa",
  cabin_filter: "wymiana-filtrow-warszawa",
  fuel_filter: "wymiana-filtrow-warszawa",
  brake_pads_front: "hamulce",
  brake_pads_rear: "hamulce",
  brake_disc_front: "wymiana-tarcz-hamulcowych-warszawa",
  brake_disc_rear: "wymiana-tarcz-hamulcowych-warszawa",
};

function PriceRow({
  item,
  locale,
  bookLabel,
}: {
  item: PriceListItem;
  locale: Parameters<typeof pickName>[1];
  bookLabel: string;
}) {
  const gallerySlug = item.id.startsWith("tire_change_r") ? "wymiana-opon-warszawa" : servicePhotos[item.id];
  return (
    <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3.5 hover:bg-bm-red/5 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 flex-1 min-w-0">
        <span className="text-sm text-white/95 pr-4">{gallerySlug ? (
          <Link className="underline decoration-white/30 underline-offset-4" href={"/" + gallerySlug + "#realizacje-serwisowe"}>
            {itemLabel(item, locale)}
          </Link>
        ) : itemLabel(item, locale)}</span>
        <PromoPriceDisplay item={item} size="sm" className="shrink-0" />
      </div>
      <BookingLink
        href={buildBookingUrl([item.id])}
        className="btn-primary text-xs shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 self-start sm:self-center"
        trackSource={`cennik_${item.id}`}
      >
        <Calendar size={14} />
        {bookLabel}
      </BookingLink>
    </li>
  );
}

export function FullPriceListView() {
  const { locale, t } = useI18n();
  const contentLoc = contentLocale(locale);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visibleCategories = publicPriceCategories
    .map((cat) => {
      const items = itemsByCategory(cat.id);
      if (!needle) return { cat, items };
      const catName = pickName(cat, locale).toLowerCase();
      if (catName.includes(needle)) return { cat, items };
      return {
        cat,
        items: items.filter((item) => itemLabel(item, locale).toLowerCase().includes(needle)),
      };
    })
    .filter((row) => row.items.length > 0);

  const categoryLabel = locale === "ru" ? "Выберите категорию" : locale === "uk" ? "Оберіть категорію" : locale === "en" ? "Choose a category" : "Wybierz kategorię";
  const scrollToCategory = (id: PriceCategoryId) => {
    document.getElementById(`price-cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      <div className="rounded-2xl border border-bm-red/40 bg-gradient-to-br from-bm-red/15 via-bm-card to-bm-black p-6 md:p-8 mb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-bm-red font-bold mb-2">
          BESS MOTORS · PREMIUM SERVICE
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-bold uppercase text-glow">
          {t.priceList.title}
        </h1>
        <p className="mt-3 text-bm-muted max-w-2xl">{t.priceList.subtitle}</p>
        <p className="mt-2 text-sm text-emerald-400/90 max-w-2xl">
          {t.promoPrice.legend}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
          <PhoneLink className="inline-flex items-center gap-2 text-white hover:text-bm-red transition-colors">
            <Phone size={16} />
            {siteConfig.phone}
          </PhoneLink>
        </div>
        <button
          type="button"
          onClick={() => void downloadPriceListPdf(contentLoc)}
          className="mt-4 inline-flex items-center gap-2 text-sm text-bm-red hover:underline"
        >
          <Download size={16} />
          {t.priceList.downloadPdf}
        </button>
      </div>

      <label className="mb-4 block max-w-xl">
        <span className="text-xs font-semibold uppercase tracking-wide text-bm-muted">Szukaj w cenniku</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Na przykład: olej, opony, klocki"
          className="input-premium mt-2 min-h-[44px] w-full"
        />
      </label>
      <p className="text-xs text-bm-muted mb-4">{t.priceList.jumpHint}</p>
      <div>
        {visibleCategories.length > 0 && (
          <nav
            aria-label={categoryLabel}
            data-testid="price-category-navigation"
            className="sticky top-[calc(3.5rem+env(safe-area-inset-top)+1px)] sm:top-[calc(4rem+env(safe-area-inset-top)+1px)] z-30 mb-6 bg-bm-black/95 py-2 backdrop-blur-sm"
          >
            <select
              aria-label={categoryLabel}
              data-testid="mobile-price-category"
              className="block min-h-11 w-full min-w-0 rounded-xl border border-bm-border bg-bm-card px-3 py-2 text-base font-semibold text-white md:hidden"
              defaultValue=""
              onChange={(event) => {
                const id = event.currentTarget.value as PriceCategoryId;
                event.currentTarget.value = "";
                if (id) scrollToCategory(id);
              }}
            >
              <option value="" disabled>{categoryLabel}</option>
              {visibleCategories.map(({ cat }) => (
                <option key={cat.id} value={cat.id}>{pickName(cat, locale)}</option>
              ))}
            </select>
            <div className="hidden min-w-0 gap-2 overflow-x-auto overscroll-x-contain md:flex">
              {visibleCategories.map(({ cat }) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => scrollToCategory(cat.id)}
                  className="min-h-[44px] shrink-0 whitespace-nowrap rounded-full border border-bm-border px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-bm-muted transition-all hover:border-bm-red/40 hover:text-white"
                >
                  {pickName(cat, locale)}
                </button>
              ))}
            </div>
          </nav>
        )}

      <div className="space-y-10 mb-10">
        {visibleCategories.length === 0 ? (
          <p className="text-sm text-bm-muted">
            Brak pozycji o tej nazwie. Cena diagnostyki zależy od samochodu — umów wizytę, nie podajemy zgadywanej kwoty.
          </p>
        ) : null}
        {visibleCategories.map(({ cat, items }) => {
          return (
            <motion.section
              key={cat.id}
              id={`price-cat-${cat.id}`}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              className="rounded-2xl border border-bm-border/60 overflow-hidden scroll-mt-[calc(8.5rem+env(safe-area-inset-top))] sm:scroll-mt-[calc(10rem+env(safe-area-inset-top))]"
            >
              <div className="bg-bm-card/80 px-4 py-3 border-b border-bm-border/60">
                <h2 className="font-display text-lg uppercase text-bm-red">
                  {pickName(cat, locale)}
                </h2>
              </div>
              <ul className="divide-y divide-bm-border/40">
                {items.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    locale={locale}
                    bookLabel={t.priceList.bookItem}
                  />
                ))}
              </ul>
            </motion.section>
          );
        })}
      </div>
      </div>

      <PriceListCallbackCta />

      <PriceListCalculator />

      <ServicePackagesSection />

      <div className="mt-10 rounded-xl border border-bm-border/50 bg-bm-card/40 p-5 md:p-6">
        <h3 className="font-display text-sm uppercase text-bm-muted mb-4 tracking-wide">
          {t.priceList.notesTitle}
        </h3>
        <ul className="space-y-2 text-sm text-bm-muted">
          {priceListFooterNotes.map((note) => (
            <li key={note.pl} className="flex gap-2">
              <span className="text-bm-red shrink-0">•</span>
              <span>
                {locale === "en"
                  ? note.en || note.pl
                  : locale === "uk"
                    ? note.uk || note.ru
                    : locale === "ru"
                      ? note.ru
                      : note.pl}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 mb-8 flex flex-col sm:flex-row gap-4 justify-center">
        <BookingLink className="btn-primary text-center justify-center">
          {t.priceList.bookCta}
        </BookingLink>
        <Link
          href="/services"
          className="inline-flex items-center justify-center rounded-xl border border-bm-border px-6 py-3 text-sm font-semibold uppercase tracking-wide text-bm-muted hover:text-white hover:border-bm-red/50 transition-colors"
        >
          {t.sections.viewAll}
        </Link>
      </div>
    </div>
  );
}

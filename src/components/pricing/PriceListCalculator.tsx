"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { pickName } from "@/lib/i18n/locale-utils";
import { getPriceItem, isPublicPriceItem, priceListItems, publicPriceCategories, type PriceListItem } from "@/lib/price-list";
import { coveredBrakePads, priceOilBundle, buildCartLine, cartSubtotal, cartHasFromPrices, defaultQuantity, formatPln, quantityLabel } from "@/lib/booking-cart";
import { PromoPriceDisplay } from "@/components/pricing/PromoPriceDisplay";
import { BookingLink } from "@/components/analytics/BookingLink";
import { buildBookingEstimateUrl, normalizedEstimateQuantity } from "@/lib/booking-url";

const words = {
  pl: { all:"Popularne", search:"Szukaj usługi", category:"Kategoria", qty:"Ilość", from:"od", note:"Orientacyjna wycena robocizny z aktualnego cennika. Części i ostateczna cena wymagają potwierdzenia po VIN.", empty:"Wybierz usługę", picked:"Wybrane usługi", remove:"Usuń" },
  ru: { all:"Популярные", search:"Найти услугу", category:"Категория", qty:"Количество", from:"от", note:"Предварительная стоимость работ по действующему прайсу. Запчасти и итоговая цена уточняются по VIN.", empty:"Выберите услугу", picked:"Выбранные услуги", remove:"Удалить" },
  uk: { all:"Популярні", search:"Знайти послугу", category:"Категорія", qty:"Кількість", from:"від", note:"Орієнтовна вартість робіт за чинним прайсом. Запчастини й остаточну ціну уточнюємо за VIN.", empty:"Оберіть послугу", picked:"Обрані послуги", remove:"Видалити" },
  en: { all:"Popular", search:"Find a service", category:"Category", qty:"Quantity", from:"from", note:"Indicative labour estimate using the current price list. Parts and the final price need VIN-based confirmation.", empty:"Select a service", picked:"Selected services", remove:"Remove" },
} as const;
const popularIds = ["oil_filter", "computer_diag", "brake_pads_front", "ac_r134a", "tire_change_r15", "puncture_repair"];
const variable = (item: PriceListItem) => ["per_cylinder", "per_wheel", "per_100g"].includes(item.unit);

export function PriceListCalculator() {
  const { t, locale } = useI18n();
  const c = t.priceCalculator;
  const w = words[locale];
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const visible = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase();
    const items = category || needle
      ? priceListItems.filter(item => isPublicPriceItem(item) && (!category || item.categoryId === category) && (!needle || pickName(item, locale).toLocaleLowerCase().includes(needle)))
      : popularIds.map(getPriceItem).filter((item): item is PriceListItem => !!item && isPublicPriceItem(item));
    return items;
  }, [category, search, locale]);
  const selectedLines = useMemo(() => Object.entries(selected).flatMap(([id, quantity]) => {
    const item = getPriceItem(id);
    return item && isPublicPriceItem(item) ? [buildCartLine(item, pickName(item, locale), normalizedEstimateQuantity(item, quantity))] : [];
  }), [selected, locale]);
  const lines = priceOilBundle(selectedLines);
  const total = cartSubtotal(lines);
  const bookingHref = buildBookingEstimateUrl(lines);
  const toggle = (item: PriceListItem) => setSelected(previous => {
    const next = { ...previous };
    if (item.id in next) delete next[item.id];
    else {
      const included = coveredBrakePads(item.id);
      if (included) delete next[included];
      if (Object.keys(next).length < 30) next[item.id] = normalizedEstimateQuantity(item, defaultQuantity(item));
    }
    return next;
  });

  return (
    <section className="rounded-2xl border border-bm-red/30 bg-bm-card/60 p-4 sm:p-5 mb-10" data-testid="full-service-calculator" aria-labelledby="full-calculator-title">
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="text-bm-red" size={20} />
        <h2 id="full-calculator-title" className="font-display text-sm uppercase text-bm-red">{c.title}</h2>
      </div>
      <p className="text-sm text-bm-muted mb-4">{c.subtitle}</p>
      <p className="text-xs text-emerald-400/90 mb-4">{t.promoPrice.legend}</p>
      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        <label className="text-sm">
          <span className="block mb-1">{w.category}</span>
          <select className="w-full min-h-11 rounded-xl border border-bm-border bg-bm-card p-2 text-base" value={category} onChange={event => setCategory(event.target.value)} data-testid="calculator-category">
            <option value="">{w.all}</option>
            {publicPriceCategories.map(cat => <option key={cat.id} value={cat.id}>{pickName(cat, locale)}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="block mb-1">{w.search}</span>
          <input type="search" className="w-full min-h-11 rounded-xl border border-bm-border bg-bm-card p-2 text-base" value={search} onChange={event => setSearch(event.target.value)} data-testid="calculator-search" />
        </label>
      </div>
      <div className="grid sm:grid-cols-2 gap-2 mb-4 max-h-80 overflow-y-auto overscroll-contain pr-1">
        {visible.map(item => {
          const on = item.id in selected;
          const included = Object.keys(selected).some(id => coveredBrakePads(id) === item.id);
          return <div key={item.id} className={"rounded-lg border p-3 " + (on ? "border-bm-red bg-bm-red/15" : "border-bm-border/60")}>
            <button type="button" className="w-full min-h-11 text-left" disabled={included} aria-pressed={on || included} data-testid={"calculator-item-" + item.id} onClick={() => toggle(item)}>
              <p className="text-sm font-medium text-white">{pickName(item, locale)}</p>
              <PromoPriceDisplay item={item} size="xs" />
            </button>
            {on && variable(item) ? <label className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span>{w.qty} ({quantityLabel(item, selected[item.id], locale)})</span>
              <input type="number" inputMode="numeric" min={item.minQty ?? 1} max={item.maxQty ?? 99} step={1} value={selected[item.id]} data-testid={"calculator-qty-" + item.id} className="min-h-11 w-20 rounded-lg border border-bm-border bg-bm-card p-2 text-base"
                onChange={event => setSelected(previous => ({ ...previous, [item.id]: normalizedEstimateQuantity(item, Number(event.target.value)) }))} />
            </label> : null}
          </div>;
        })}
      </div>
      {lines.length > 0 && <div className="mb-4 border-t border-bm-border/40 pt-3">
        <p className="mb-2 text-xs font-semibold">{w.picked}</p>
        <ul className="space-y-2">{lines.map(line => <li key={line.itemId} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 break-words">{line.label} ×{line.quantity}</span><button type="button" className="min-h-11 shrink-0 underline text-bm-muted" onClick={() => { const item = getPriceItem(line.itemId); if (item) toggle(item); }} aria-label={w.remove + " " + line.label}>{w.remove}</button></li>)}</ul>
      </div>}
      <p className="text-xs text-bm-muted mb-3">{w.note}</p>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-bm-border/40">
        <div aria-live="polite">
          <p className="text-xs uppercase text-bm-muted">{c.total}</p>
          <p data-testid="calculator-total" className="font-display text-2xl font-bold text-bm-red">{cartHasFromPrices(lines) ? w.from + " " : ""}{formatPln(total)}</p>
        </div>
        {lines.length ? <BookingLink href={bookingHref} trackSource="full_service_calculator" className="btn-primary min-h-11 text-sm" data-testid="calculator-book">{c.book}</BookingLink> : <p className="text-xs text-bm-muted">{w.empty}</p>}
      </div>
    </section>
  );
}

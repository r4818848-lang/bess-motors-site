"use client";

import { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { pickName } from "@/lib/i18n/locale-utils";
import { BookingLink } from "@/components/analytics/BookingLink";
import { SocialContactLink } from "@/components/analytics/SocialContactLink";
import { siteConfig } from "@/lib/site";
import { buildBookingUrl } from "@/lib/booking-url";
import { TIRE_PUBLIC_RIM_SIZES } from "@/lib/tire-quick-book";
import { TIRE_PROMO_EXTRAS } from "@/lib/tire-promo-prices";
import { OIL_BRAKE_PROMO_CODE, OIL_BRAKE_PROMO_VALID_UNTIL } from "@/lib/oil-brake-promo";
import { MAINTENANCE_ESTIMATE_IDS, maintenanceEstimate, tyreEstimate, type StorageChoice, type MaintenanceEstimateId } from "@/lib/public-estimates";

const copy = {
  pl: {
    tyre: "Kalkulator ceny wymiany opon", tyreIntro: "Wybierz rozmiar i dodatki do wymiany kompletu czterech opon z wyważaniem.", rim: "Rozmiar felgi", base: "Komplet 4 opon", runFlat: "RunFlat (liczba kół)", tpms: "Obsługa czujników TPMS (liczba kół)", disposal: "Utylizacja (liczba opon)", storage: "Przechowanie kompletu na sezon", none: "Bez przechowania", loose: "Opony bez felg", rims: "Koła na felgach", total: "Orientacyjna suma według cennika", tyreNote: "Dotyczy kompletu o tym samym rozmiarze. Nie dzielimy ceny kompletu przez 4. Inne rozmiary na osiach, pojedyncze koła, nietypowe, pilne i premium zlecenia wymagają potwierdzenia ceny. TPMS wybierz tylko, jeśli potrzebujesz obsługi czujnika.", confirm: "Potwierdź wycenę przez WhatsApp", bookTyre: "Przejdź do zapisu (wybierz zakres ponownie)", maintenance: "Kalkulator kosztu obsługi technicznej", maintenanceIntro: "Zaznacz potrzebne prace. Filtr oleju jest już w pozycji wymiany oleju.", labour: "Orientacyjna robocizna od", maintenanceNote: "Olej, filtry i inne części osobno, po doborze według VIN. Ceny promocyjne wg cennika; ostateczną kwotę potwierdzamy przed pracą.", oilPromo: "Promocja wymiany oleju: kod", until: "ważna do", book: "Umów wybrane prace", empty: "Wybierz przynajmniej jedną usługę", full: "Pełny cennik", unavailable: "Zapytaj o wycenę indywidualną",
  },
  ru: {
    tyre: "Калькулятор стоимости шиномонтажа", tyreIntro: "Выберите диаметр и дополнения к замене комплекта из четырёх шин с балансировкой.", rim: "Диаметр диска", base: "Комплект 4 шин", runFlat: "RunFlat (количество колёс)", tpms: "Обслуживание датчиков TPMS (количество колёс)", disposal: "Утилизация (количество шин)", storage: "Хранение комплекта на сезон", none: "Без хранения", loose: "Шины без дисков", rims: "Колёса в сборе", total: "Предварительная сумма по прайсу", tyreNote: "Для комплекта одного диаметра. Не делим цену комплекта на четыре. Разные размеры на осях, отдельные колёса, нестандартные, срочные и премиальные работы требуют подтверждения цены. TPMS выбирайте только при необходимости обслуживания датчика.", confirm: "Подтвердить расчёт в WhatsApp", bookTyre: "Перейти к записи (выбрать услуги заново)", maintenance: "Калькулятор стоимости ТО", maintenanceIntro: "Выберите работы. Масляный фильтр уже входит в работу по замене масла.", labour: "Предварительная стоимость работ от", maintenanceNote: "Масло, фильтры и другие детали отдельно, по VIN. Акционные цены согласно прайсу; окончательную сумму согласуем до ремонта.", oilPromo: "Акция на замену масла: код", until: "до", book: "Записаться на выбранные работы", empty: "Выберите хотя бы одну услугу", full: "Полный прайс", unavailable: "Запросить индивидуальную смету",
  },
  en: {
    tyre: "Tyre fitting price calculator", tyreIntro: "Choose the rim size and extras for fitting and balancing a set of four tyres.", rim: "Rim size", base: "Set of four tyres", runFlat: "RunFlat (wheel count)", tpms: "TPMS sensor service (wheel count)", disposal: "Disposal (tyre count)", storage: "Seasonal set storage", none: "No storage", loose: "Tyres off rims", rims: "Wheels on rims", total: "Indicative price-list total", tyreNote: "For four tyres of the same size. A set price is not divided by four. Mixed axle sizes, individual wheels, unusual, urgent and premium jobs need a confirmed quote. Select TPMS only if sensor service is needed.", confirm: "Confirm the estimate via WhatsApp", bookTyre: "Open booking (select services again)", maintenance: "Maintenance labour calculator", maintenanceIntro: "Select the work. Oil-filter labour is included in the oil-change item.", labour: "Indicative labour from", maintenanceNote: "Oil, filters and other parts are separate and selected by VIN. Promotional prices follow the price list; we confirm the final quote before work.", oilPromo: "Oil change offer: code", until: "valid until", book: "Book selected work", empty: "Select at least one service", full: "Full price list", unavailable: "Request an individual quote",
  },
  uk: {
    tyre: "Калькулятор вартості шиномонтажу", tyreIntro: "Виберіть діаметр та додаткові послуги для заміни комплекту з чотирьох шин із балансуванням.", rim: "Діаметр диска", base: "Комплект 4 шин", runFlat: "RunFlat (кількість коліс)", tpms: "Обслуговування датчиків TPMS (кількість коліс)", disposal: "Утилізація (кількість шин)", storage: "Зберігання комплекту на сезон", none: "Без зберігання", loose: "Шини без дисків", rims: "Колеса в зборі", total: "Орієнтовна сума за прайсом", tyreNote: "Для комплекту одного діаметра. Не ділимо ціну комплекту на чотири. Різні розміри на осях, окремі колеса, нестандартні, термінові та преміальні роботи потребують підтвердження ціни. TPMS обирайте лише за потреби обслуговування датчика.", confirm: "Підтвердити розрахунок у WhatsApp", bookTyre: "Перейти до запису (обрати послуги заново)", maintenance: "Калькулятор вартості ТО", maintenanceIntro: "Оберіть роботи. Оливний фільтр уже входить у роботу із заміни оливи.", labour: "Орієнтовна вартість робіт від", maintenanceNote: "Олива, фільтри й інші запчастини окремо, за VIN. Акційні ціни за прайсом; остаточну суму погодимо до ремонту.", oilPromo: "Акція на заміну оливи: код", until: "до", book: "Записатися на обрані роботи", empty: "Оберіть щонайменше одну послугу", full: "Повний прайс", unavailable: "Запитати індивідуальну оцінку",
  },
};

function money(price: number) {
  return price.toFixed(2).replace(/\.00$/, "") + " zł";
}

function WheelCount({ label, value, price, onChange, testId }: { label: string; value: number; price: number; onChange: (value: number) => void; testId: string }) {
  return <label className="block text-sm text-bm-copy">
    <span className="block mb-2">{label} · {money(price)}/1</span>
    <select className="input w-full min-h-11" value={value} onChange={e => onChange(Number(e.target.value))} data-testid={testId}>
      {[0,1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
    </select>
  </label>;
}

export function PublicTyreEstimate() {
  const { locale } = useI18n();
  const c = copy[locale];
  const [rim, setRim] = useState("R18");
  const [runFlat, setRunFlat] = useState(0);
  const [tpms, setTpms] = useState(0);
  const [disposal, setDisposal] = useState(0);
  const [storage, setStorage] = useState<StorageChoice>("none");
  const estimate = tyreEstimate({ rim, wheels: 4, runFlat, tpms, disposal, storage });
  const message = estimate
    ? ["Dzień dobry! Proszę potwierdzić wycenę wymiany kompletu 4 opon.", "Rozmiar: " + rim, "RunFlat: " + runFlat, "Obsługa TPMS: " + tpms, "Utylizacja: " + disposal, "Przechowanie: " + copy.pl[storage], "Orientacyjna suma z kalkulatora: " + money(estimate.total), "Proszę o potwierdzenie ceny i terminu."].join("\n")
    : "Dzień dobry! Proszę o wycenę wymiany opon.";
  return <section id="kalkulator-opon" aria-labelledby="tyre-estimate-heading" className="mt-10 scroll-mt-24 rounded-2xl border border-white/15 bg-bm-card/60 p-5 sm:p-7" data-testid="public-tyre-estimate">
    <h2 id="tyre-estimate-heading" className="font-display text-xl font-bold text-white sm:text-2xl">{c.tyre}</h2>
    <p className="mt-2 text-sm text-bm-copy">{c.tyreIntro}</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="block text-sm text-bm-copy"><span className="mb-2 block">{c.rim}</span><select className="input w-full min-h-11" data-testid="tyre-estimate-rim" value={rim} onChange={e => setRim(e.target.value)}>{TIRE_PUBLIC_RIM_SIZES.map(size => <option key={size}>{size}</option>)}</select></label>
      <WheelCount label={c.runFlat} value={runFlat} price={TIRE_PROMO_EXTRAS.runFlatPerWheelZl} onChange={setRunFlat} testId="tyre-estimate-runflat" />
      <WheelCount label={c.tpms} value={tpms} price={TIRE_PROMO_EXTRAS.tpmsPerWheelZl} onChange={setTpms} testId="tyre-estimate-tpms" />
      <WheelCount label={c.disposal} value={disposal} price={TIRE_PROMO_EXTRAS.disposalPerWheelZl} onChange={setDisposal} testId="tyre-estimate-disposal" />
      <label className="block text-sm text-bm-copy sm:col-span-2"><span className="block mb-2">{c.storage}</span><select className="input w-full min-h-11" value={storage} onChange={e => setStorage(e.target.value as StorageChoice)} data-testid="tyre-estimate-storage">
        <option value="none">{c.none}</option>
        <option value="loose">{c.loose} — {money(TIRE_PROMO_EXTRAS.storageLooseSeasonZl)}</option>
        <option value="rims">{c.rims} — {money(TIRE_PROMO_EXTRAS.storageRimsSeasonZl)}</option>
      </select></label>
    </div>
    {estimate ? <div className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4" aria-live="polite">
      <dl className="grid gap-2 text-sm text-bm-copy">
        {[[c.base, estimate.base], [c.runFlat, estimate.runFlat], [c.tpms, estimate.tpms], [c.disposal, estimate.disposal], [c.storage, estimate.storage]].map(([label, price]) => <div key={String(label)} className="flex justify-between gap-3"><dt>{label}</dt><dd className="shrink-0">{money(Number(price))}</dd></div>)}
      </dl>
      <div className="mt-4 border-t border-white/10 pt-3"><p className="text-sm">{c.total}</p><p data-testid="tyre-estimate-total" className="mt-1 text-3xl font-bold text-white">{money(estimate.total)}</p></div>
    </div> : <p className="mt-5">{c.unavailable}</p>}
    <p className="mt-4 text-xs leading-relaxed text-bm-copy">{c.tyreNote}</p>
    <div className="mt-4 flex flex-wrap gap-3">
      <SocialContactLink kind="whatsapp" trackSource="tyre_estimate_quote" href={siteConfig.whatsapp + "?text=" + encodeURIComponent(message)} className="btn-primary min-h-11" data-testid="tyre-estimate-quote">{c.confirm}</SocialContactLink>
      <Link href="/wymiana-opon-warszawa#zapis-opony" className="btn-outline min-h-11">{c.bookTyre}</Link>
    </div>
  </section>;
}

export function PublicMaintenanceEstimate() {
  const { locale } = useI18n();
  const c = copy[locale];
  const [selected, setSelected] = useState<MaintenanceEstimateId[]>(["oil_filter"]);
  const all = maintenanceEstimate(MAINTENANCE_ESTIMATE_IDS);
  const result = maintenanceEstimate(selected);
  return <section id="kalkulator-to" aria-labelledby="maintenance-estimate-heading" className="mt-10 scroll-mt-24 rounded-2xl border border-white/15 bg-bm-card/60 p-5 sm:p-7" data-testid="public-maintenance-estimate">
    <h2 id="maintenance-estimate-heading" className="font-display text-xl font-bold text-white sm:text-2xl">{c.maintenance}</h2>
    <p className="mt-2 text-sm text-bm-copy">{c.maintenanceIntro}</p>
    <div className="mt-5 space-y-3">
      {all.lines.map(line => <label key={line.id} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 p-3 text-sm">
        <span className="flex min-w-0 items-center gap-3"><input type="checkbox" className="h-5 w-5 shrink-0 accent-bm-red" data-testid={"maintenance-estimate-" + line.id} checked={selected.includes(line.id as MaintenanceEstimateId)} onChange={e => setSelected(previous => e.target.checked ? [...previous, line.id as MaintenanceEstimateId] : previous.filter(id => id !== line.id))} /><span>{pickName(line.item, locale)}</span></span>
        <span className="shrink-0">{money(line.price)}</span>
      </label>)}
    </div>
    <div aria-live="polite" className="mt-5 rounded-xl border border-white/10 bg-black/20 p-4"><p className="text-sm">{c.labour}</p><p className="text-3xl font-bold" data-testid="maintenance-estimate-total">{money(result.total)}</p></div>
    <p className="mt-4 text-xs leading-relaxed text-bm-copy">{c.maintenanceNote} {c.oilPromo} {OIL_BRAKE_PROMO_CODE}, {c.until} {OIL_BRAKE_PROMO_VALID_UNTIL}.</p>
    <div className="mt-4 flex flex-wrap items-center gap-3">
      {result.lines.length ? <BookingLink href={buildBookingUrl(result.lines.map(line => line.id))} trackSource="maintenance_estimate" className="btn-primary min-h-11" data-testid="maintenance-estimate-book">{c.book}</BookingLink> : <p className="text-sm">{c.empty}</p>}
      <Link className="btn-outline min-h-11" href="/cennik#price-cat-maintenance">{c.full}</Link>
    </div>
  </section>;
}

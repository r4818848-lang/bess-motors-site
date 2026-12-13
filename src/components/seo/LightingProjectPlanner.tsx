"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/types";
import { businessConfig } from "@/lib/businessConfig";
import { SocialContactLink } from "@/components/analytics/SocialContactLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { AmbientCabinPreview } from "./AmbientCabinPreview";

type Mode = "ambient" | "stars";
const zones = ["dash", "doors", "console", "feet"] as const;
const colors = [
  { id: "white", hex: "#e5f4ff" },
  { id: "blue", hex: "#438aff" },
  { id: "purple", hex: "#bb7aff" },
  { id: "red", hex: "#ff625c" },
  { id: "amber", hex: "#ffbb5c" },
] as const;
const copy = {
  pl: { ambient: "Zaplanuj oświetlenie ambientowe", stars: "Zaplanuj gwiezdne niebo", color: "Przykładowy kolor", zones: ["Deska", "Drzwi", "Konsola", "Nogi"], colors: ["Biały", "Niebieski", "Fioletowy", "Czerwony", "Bursztynowy"], density: "Gęstość punktów (wizualizacja)", densities: ["Delikatna", "Średnia", "Gęsta"], comet: "Efekt komety", twinkle: "Migotanie", roof: "Konstrukcja dachu", roofs: ["Pełny", "Panoramiczny / szyberdach", "Do ustalenia"], notice: "Schemat poglądowy, nie zdjęcie realizacji. Kolory, liczba punktów, efekty, zgodność i cena zależą od auta oraz zestawu. Uzgodnimy je przed montażem.", quote: "Wyślij preferencje do wyceny", empty: "Wybierz przynajmniej jedną strefę" },
  ru: { ambient: "Настройте ambient-подсветку", stars: "Спланируйте звёздное небо", color: "Пример цвета", zones: ["Панель", "Двери", "Консоль", "Ноги"], colors: ["Белый", "Синий", "Фиолетовый", "Красный", "Янтарный"], density: "Плотность точек (визуализация)", densities: ["Редкая", "Средняя", "Густая"], comet: "Эффект кометы", twinkle: "Мерцание", roof: "Конструкция крыши", roofs: ["Сплошная", "Панорама / люк", "Уточнить"], notice: "Условная схема, не фотография работы. Цвета, число точек, эффекты, совместимость и стоимость зависят от автомобиля и комплекта. Согласуем перед монтажом.", quote: "Отправить пожелания для расчёта", empty: "Выберите хотя бы одну зону" },
  en: { ambient: "Plan ambient lighting", stars: "Plan a starlight headliner", color: "Example colour", zones: ["Dashboard", "Doors", "Console", "Footwells"], colors: ["White", "Blue", "Purple", "Red", "Amber"], density: "Point density (preview)", densities: ["Subtle", "Medium", "Dense"], comet: "Comet effect", twinkle: "Twinkle", roof: "Roof construction", roofs: ["Solid", "Panoramic / sunroof", "To be confirmed"], notice: "Concept diagram, not a photograph of completed work. Colours, point count, effects, compatibility and price depend on the car and kit. We confirm them before installation.", quote: "Send preferences for a quote", empty: "Select at least one zone" },
  uk: { ambient: "Сплануйте ambient-підсвітку", stars: "Сплануйте зоряне небо", color: "Приклад кольору", zones: ["Панель", "Двері", "Консоль", "Ноги"], colors: ["Білий", "Синій", "Фіолетовий", "Червоний", "Бурштиновий"], density: "Щільність точок (візуалізація)", densities: ["Рідка", "Середня", "Густа"], comet: "Ефект комети", twinkle: "Мерехтіння", roof: "Конструкція даху", roofs: ["Суцільна", "Панорама / люк", "Уточнити"], notice: "Умовна схема, не фото виконаної роботи. Кольори, кількість точок, ефекти, сумісність і ціна залежать від авто й комплекту. Узгодимо їх до монтажу.", quote: "Надіслати побажання для оцінки", empty: "Оберіть хоча б одну зону" },
};
const ambientCopy = {
  pl: { intro: "Wybierz kolor i strefy. Zobacz, które miejsca w kabinie będą podświetlone.", preview: "Przykładowy widok wnętrza samochodu z czterema strefami oświetlenia", choose: "Wybierz strefy podświetlenia", zones: ["Deska rozdzielcza", "Panele drzwi", "Konsola środkowa", "Przestrzeń na nogi"], quote: "Zapytaj o cenę", call: "Zadzwoń", hint: "Cena zależy od auta i zakresu montażu. Podaj markę, model i rocznik." },
  ru: { intro: "Выберите цвет и зоны. Посмотрите, какие части салона будут подсвечены.", preview: "Пример салона автомобиля с четырьмя зонами подсветки", choose: "Выберите зоны подсветки", zones: ["Приборная панель", "Панели дверей", "Центральная консоль", "Зона ног"], quote: "Узнать цену", call: "Позвонить", hint: "Цена зависит от автомобиля и объёма монтажа. Укажите марку, модель и год." },
  en: { intro: "Choose a colour and zones to see which areas of the cabin will light up.", preview: "Example car interior with four lighting zones", choose: "Select lighting zones", zones: ["Dashboard", "Door panels", "Centre console", "Footwells"], quote: "Ask for a price", call: "Call us", hint: "Price depends on the car and installation scope. Tell us the make, model and year." },
  uk: { intro: "Оберіть колір і зони. Подивіться, які частини салону будуть підсвічені.", preview: "Приклад салону автомобіля з чотирма зонами підсвітки", choose: "Оберіть зони підсвітки", zones: ["Панель приладів", "Панелі дверей", "Центральна консоль", "Зона ніг"], quote: "Дізнатися ціну", call: "Зателефонувати", hint: "Ціна залежить від автомобіля та обсягу монтажу. Вкажіть марку, модель і рік." },
};

const dots = Array.from({ length: 96 }, (_, i) => ({ x: 40 + (i * 73 % 280), y: 30 + (i * 43 % 124), r: i % 7 === 0 ? 1.8 : 0.9 }));

export function LightingProjectPlanner({ mode, locale }: { mode: Mode; locale: Locale }) {
  const c = copy[locale];
  const a = ambientCopy[locale];
  const [colorIndex, setColorIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>(["dash", "doors"]);
  const [density, setDensity] = useState(1);
  const [roof, setRoof] = useState(2);
  const [comet, setComet] = useState(false);
  const [twinkle, setTwinkle] = useState(false);
  const color = colors[colorIndex].hex;
  const message = mode === "ambient" ? [
    "Dzień dobry! Ile kosztuje montaż oświetlenia ambientowego w moim samochodzie?",
    "Kolor: " + copy.pl.colors[colorIndex],
    "Strefy: " + zones.filter(z => selected.includes(z)).map(z => ambientCopy.pl.zones[zones.indexOf(z)]).join(", "),
    "Marka, model i rocznik: ",
  ].join("\n") : [
    "Dzień dobry! Proszę o wycenę: " + copy.pl[mode],
    "Kolor: " + copy.pl.colors[colorIndex],
    "Gęstość: " + copy.pl.densities[density], "Dach: " + copy.pl.roofs[roof], "Kometa: " + (comet ? "tak" : "nie"), "Migotanie: " + (twinkle ? "tak" : "nie"),
    "Proszę potwierdzić możliwość montażu, zakres, cenę i termin dla mojego auta.",
  ].join("\n");
  return <section id="konfigurator" className="mt-12 scroll-mt-24 rounded-2xl border border-white/15 bg-[#171b23] p-5 sm:p-7" aria-labelledby="planner-heading" data-testid={"lighting-planner-" + mode}>
    <h2 id="planner-heading" className="font-display text-2xl font-bold text-white">{c[mode]}</h2>
    {mode === "ambient" && <p className="mt-2 text-sm text-bm-copy">{a.intro}</p>}
    <div className="mt-5 grid items-start gap-6 lg:grid-cols-2">
      {mode === "ambient" ? <AmbientCabinPreview color={color} selected={selected} label={a.preview}/> :
      <svg viewBox="0 0 360 184" role="img" aria-label={c.notice} data-testid="planner-preview" className="w-full rounded-xl border border-white/10 bg-[#080b11]">
          <rect x="20" y="15" width="320" height="154" rx="28" fill="#101620" stroke="#64748b" strokeWidth="2"/>
          {dots.slice(0, [32,64,96][density]).filter(p => roof !== 1 || p.x < 112 || p.x > 248 || p.y < 53 || p.y > 125).map((p,i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={color} className={twinkle && i % 3 === 0 ? "motion-safe:animate-pulse" : undefined} opacity={twinkle && i % 3 === 0 ? 0.55 : 0.95}/>)}
          {roof === 1 ? <rect x="112" y="53" width="136" height="72" rx="12" fill="#080b11" stroke="#64748b" strokeDasharray="4 4"/> : null}
          {comet ? Array.from({length: 9}, (_, i) => <circle key={i} cx={46+i*6} cy={146-i*3} r={0.8+i*0.12} fill={color} opacity={0.2+i*0.09}/>) : null}
      </svg>}
      <div className="min-w-0 space-y-4">
        <fieldset><legend className="mb-2 text-sm font-medium">{c.color}</legend><div className="flex flex-wrap gap-2">
          {colors.map((option,i) => <button key={option.id} type="button" aria-pressed={i === colorIndex} aria-label={c.colors[i]} title={c.colors[i]} data-testid={"planner-color-" + option.id} className={"flex h-11 w-11 items-center justify-center rounded-full border-2 " + (i === colorIndex ? "border-white" : "border-white/20")} onClick={() => setColorIndex(i)}><span className="h-7 w-7 rounded-full" style={{ backgroundColor: option.hex }}/></button>)}
        </div></fieldset>
        {mode === "ambient" ? <fieldset><legend className="mb-2 text-sm font-medium">{a.choose}</legend><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {zones.map((z,i) => <label key={z} className={"flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm " + (selected.includes(z) ? "border-white/30 bg-white/5 text-white" : "border-white/10 bg-black/15 text-bm-copy")}>
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: selected.includes(z) ? color : "#222d3b", color: selected.includes(z) ? "#101620" : "#f2f5f9" }}>{i + 1}</span>
            <span className="min-w-0 flex-1">{a.zones[i]}</span>
            <input type="checkbox" data-testid={"ambient-select-" + z} className="h-5 w-5 shrink-0 accent-bm-red" checked={selected.includes(z)} onChange={event => setSelected(prev => event.target.checked ? [...prev,z] : prev.filter(v => v !== z))}/>
          </label>)}
        </div></fieldset> : <>
          <label className="block text-sm">{c.density}<select className="input mt-2 w-full" data-testid="planner-density" value={density} onChange={e => setDensity(Number(e.target.value))}>{c.densities.map((label,i) => <option key={i} value={i}>{label}</option>)}</select></label>
          <label className="block text-sm">{c.roof}<select className="input mt-2 w-full" value={roof} onChange={e => setRoof(Number(e.target.value))}>{c.roofs.map((label,i) => <option key={i} value={i}>{label}</option>)}</select></label>
          <div className="flex flex-wrap gap-4"><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={comet} onChange={e => setComet(e.target.checked)} className="h-5 w-5 accent-bm-red"/>{c.comet}</label><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={twinkle} onChange={e => setTwinkle(e.target.checked)} className="h-5 w-5 accent-bm-red"/>{c.twinkle}</label></div>
        </>}
      </div>
    </div>
    <p className="mt-4 text-xs leading-relaxed text-bm-copy">{c.notice}</p>
    {mode === "ambient" ? <div className="mt-5 border-t border-white/10 pt-4">
      <p className="text-sm text-bm-copy">{a.hint}</p>
      {selected.length === 0 && <p className="mt-2 text-sm">{c.empty}</p>}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {selected.length > 0 && <SocialContactLink kind="whatsapp" trackSource="lighting_planner_ambient" data-testid="planner-quote" href={businessConfig.whatsappUrl + "?text=" + encodeURIComponent(message)} className="bm-btn-primary inline-flex min-h-12 w-full items-center justify-center gap-2 px-4 text-center text-sm">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11.5a8 8 0 0 1-8 8 8 8 0 0 1-3.5-.8L4 20l1.3-4.5A8 8 0 1 1 20 11.5Z"/><path d="M8.5 9.5h7m-7 3.5h5"/></svg>
          {a.quote}
        </SocialContactLink>}
        <PhoneLink href={businessConfig.phoneHref} trackSource="lighting_planner_ambient_call" data-testid="planner-call" className="bm-btn-secondary inline-flex min-h-12 w-full items-center justify-center gap-2 px-4 text-center text-sm">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-7.9A2 2 0 0 1 5.6 3.5h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2l-1.3 1.3a14 14 0 0 0 5.3 5.3l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.2 1.5Z"/></svg>
          {a.call}
        </PhoneLink>
      </div>
    </div> : <SocialContactLink kind="whatsapp" trackSource={"lighting_planner_" + mode} data-testid="planner-quote" href={businessConfig.whatsappUrl + "?text=" + encodeURIComponent(message)} className="bm-btn-primary mt-5 inline-flex min-h-12 items-center px-5 text-sm">{c.quote}</SocialContactLink>}
  </section>;
}

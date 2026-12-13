"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/types";
import { businessConfig } from "@/lib/businessConfig";
import { SocialContactLink } from "@/components/analytics/SocialContactLink";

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
const dots = Array.from({ length: 96 }, (_, i) => ({ x: 40 + (i * 73 % 280), y: 30 + (i * 43 % 124), r: i % 7 === 0 ? 1.8 : 0.9 }));

export function LightingProjectPlanner({ mode, locale }: { mode: Mode; locale: Locale }) {
  const c = copy[locale];
  const [colorIndex, setColorIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>(["dash", "doors"]);
  const [density, setDensity] = useState(1);
  const [roof, setRoof] = useState(2);
  const [comet, setComet] = useState(false);
  const [twinkle, setTwinkle] = useState(false);
  const color = colors[colorIndex].hex;
  const message = [
    "Dzień dobry! Proszę o wycenę: " + copy.pl[mode],
    "Kolor: " + copy.pl.colors[colorIndex],
    ...(mode === "ambient" ? ["Strefy: " + zones.filter(z => selected.includes(z)).map(z => copy.pl.zones[zones.indexOf(z)]).join(", ")] :
      ["Gęstość: " + copy.pl.densities[density], "Dach: " + copy.pl.roofs[roof], "Kometa: " + (comet ? "tak" : "nie"), "Migotanie: " + (twinkle ? "tak" : "nie")]),
    "Proszę potwierdzić możliwość montażu, zakres, cenę i termin dla mojego auta.",
  ].join("\n");
  return <section id="konfigurator" className="mt-12 scroll-mt-24 rounded-2xl border border-white/15 bg-[#171b23] p-5 sm:p-7" aria-labelledby="planner-heading" data-testid={"lighting-planner-" + mode}>
    <h2 id="planner-heading" className="font-display text-2xl font-bold text-white">{c[mode]}</h2>
    <div className="mt-5 grid gap-6 lg:grid-cols-2">
      <svg viewBox="0 0 360 184" role="img" aria-label={c.notice} data-testid="planner-preview" className="w-full" rounded-xl border border-white/10 bg-[#080b11]">
        {mode === "ambient" ? <>
          <path d="M22 48 Q180 -2 338 48 L322 150 Q180 174 38 150Z" fill="#222936" stroke="#64748b" strokeWidth="2"/>
          <path d="M54 68 Q180 38 306 68 L296 101 Q180 85 64 101Z" fill="#101620" stroke="#596578"/>
          <path d="M149 93 L211 93 L236 165 L124 165Z" fill="#161c27" stroke="#526074"/>
          <circle cx="102" cy="93" r="24" fill="none" stroke="#8a94a5" strokeWidth="4"/>
          <g strokeWidth="4" fill="none" strokeLinecap="round">
            <path d="M64 72 Q180 44 296 72" stroke={selected.includes("dash") ? color : "#394351"}/>
            <path d="M33 59 L48 137 M327 59 L312 137" stroke={selected.includes("doors") ? color : "#394351"}/>
            <path d="M153 99 L135 159 M207 99 L225 159" stroke={selected.includes("console") ? color : "#394351"}/>
            <path d="M65 138 Q94 149 120 138 M240 138 Q270 149 295 138" stroke={selected.includes("feet") ? color : "#394351"}/>
          </g>
        </> : <>
          <rect x="20" y="15" width="320" height="154" rx="28" fill="#101620" stroke="#64748b" strokeWidth="2"/>
          {dots.slice(0, [32,64,96][density]).filter(p => roof !== 1 || p.x < 112 || p.x > 248 || p.y < 53 || p.y > 125).map((p,i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={color} className={twinkle && i % 3 === 0 ? "motion-safe:animate-pulse" : undefined} opacity={twinkle && i % 3 === 0 ? 0.55 : 0.95}/>)}
          {roof === 1 ? <rect x="112" y="53" width="136" height="72" rx="12" fill="#080b11" stroke="#64748b" strokeDasharray="4 4"/> : null}
          {comet ? Array.from({length: 9}, (_, i) => <circle key={i} cx={46+i*6} cy={146-i*3} r={0.8+i*0.12} fill={color} opacity={0.2+i*0.09}/>) : null}
        </>}
      </svg>
      <div className="space-y-4">
        <fieldset><legend className="mb-2 text-sm font-medium">{c.color}</legend><div className="flex flex-wrap gap-2">
          {colors.map((option,i) => <button key={option.id} type="button" aria-pressed={i === colorIndex} aria-label={c.colors[i]} title={c.colors[i]} data-testid={"planner-color-" + option.id} className={"flex h-11 w-11 items-center justify-center rounded-full border-2 " + (i === colorIndex ? "border-white" : "border-white/20")} onClick={() => setColorIndex(i)}><span className="h-7 w-7 rounded-full" style={{ backgroundColor: option.hex }}/></button>)}
        </div></fieldset>
        {mode === "ambient" ? <fieldset><legend className="mb-2 text-sm">{c.ambient}</legend><div className="grid grid-cols-2 gap-3">
          {zones.map((z,i) => <label key={z} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-bm-red" checked={selected.includes(z)} onChange={e => setSelected(prev => e.target.checked ? [...prev,z] : prev.filter(v => v !== z))}/>{c.zones[i]}</label>)}
        </div></fieldset> : <>
          <label className="block text-sm">{c.density}<select className="input mt-2 w-full" data-testid="planner-density" value={density} onChange={e => setDensity(Number(e.target.value))}>{c.densities.map((label,i) => <option key={i} value={i}>{label}</option>)}</select></label>
          <label className="block text-sm">{c.roof}<select className="input mt-2 w-full" value={roof} onChange={e => setRoof(Number(e.target.value))}>{c.roofs.map((label,i) => <option key={i} value={i}>{label}</option>)}</select></label>
          <div className="flex flex-wrap gap-4"><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={comet} onChange={e => setComet(e.target.checked)} className="h-5 w-5 accent-bm-red"/>{c.comet}</label><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={twinkle} onChange={e => setTwinkle(e.target.checked)} className="h-5 w-5 accent-bm-red"/>{c.twinkle}</label></div>
        </>}
      </div>
    </div>
    <p className="mt-4 text-xs leading-relaxed text-bm-copy">{c.notice}</p>
    {mode === "stars" || selected.length > 0 ? <SocialContactLink kind="whatsapp" trackSource={"lighting_planner_" + mode} data-testid="planner-quote" href={businessConfig.whatsappUrl + "?text=" + encodeURIComponent(message)} className="bm-btn-primary mt-5 inline-flex min-h-12 items-center px-5 text-sm">{c.quote}</SocialContactLink> : <p className="mt-4 text-sm">{c.empty}</p>}
  </section>;
}

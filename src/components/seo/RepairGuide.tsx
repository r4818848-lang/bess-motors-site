"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";

const guides = {
  "services": {
    heading: {"pl":"Którą usługę wybrać?","ru":"Какую услугу выбрать?","en":"Which service do I need?","uk":"Яку послугу обрати?"},
    links: [
      { href: "/serwis-okresowy-warszawa", label: {"pl":"Termin przeglądu okresowego","ru":"Плановое ТО","en":"Scheduled maintenance","uk":"Планове ТО"} },
      { href: "/hamulce", label: {"pl":"Drgania przy hamowaniu","ru":"Вибрация при торможении","en":"Vibration when braking","uk":"Вібрація під час гальмування"} },
      { href: "/naprawa-zawieszenia-warszawa", label: {"pl":"Stuki na nierównościach","ru":"Стук на неровностях","en":"Knocking over bumps","uk":"Стукіт на нерівностях"} },
      { href: "/mechanik-warszawa-wlochy", label: {"pl":"Warsztat we Włochach","ru":"Сервис в районе Włochy","en":"Workshop in Włochy","uk":"Сервіс у районі Włochy"} },
      { href: "/mechanik-warszawa-okecie", label: {"pl":"Dojazd od Okęcia","ru":"Как доехать из Okęcie","en":"Directions from Okęcie","uk":"Як доїхати з Okęcie"} },
    ],
  },
  "cennik": {
    heading: {"pl":"Jak zaplanować koszt naprawy?","ru":"Как рассчитать стоимость ремонта?","en":"How to plan repair costs","uk":"Як розрахувати вартість ремонту?"},
    links: [
      { href: "/serwis-okresowy-warszawa", label: {"pl":"Policz koszt robocizny za olej i filtry","ru":"Рассчитать работу по замене масла и фильтров","en":"Calculate oil and filter labour","uk":"Розрахувати роботу із заміни оливи та фільтрів"} },
      { href: "/hamulce", label: {"pl":"Porównaj klocki i komplet z tarczami","ru":"Сравнить колодки и комплект с дисками","en":"Compare pads with a disc and pad set","uk":"Порівняти колодки й комплект із дисками"} },
      { href: "/diagnostyka-zawieszenia-warszawa", label: {"pl":"Sprawdź zakres kontroli zawieszenia","ru":"Что входит в проверку подвески","en":"What a suspension check covers","uk":"Що входить у перевірку підвіски"} },
      { href: "/services", label: {"pl":"Wszystkie usługi według marki","ru":"Все услуги по маркам","en":"Services by make","uk":"Послуги за маркою"} },
    ],
  },
  "naprawa-zawieszenia-warszawa": {
    heading: {"pl":"Co sprawdzić przed wymianą części?","ru":"Что проверить перед заменой деталей?","en":"What to check before replacing parts","uk":"Що перевірити перед заміною деталей?"},
    links: [
      { href: "/wymiana-wahaczy-warszawa", label: {"pl":"Stuk na progu zwalniającym – wahacze i tuleje","ru":"Стук на лежачем полицейском — рычаги и сайлентблоки","en":"Knocks over speed bumps – arms and bushes","uk":"Стукіт на штучній нерівності — важелі й сайлентблоки"} },
      { href: "/wymiana-lozyska-kola-warszawa", label: {"pl":"Szum narastający z prędkością – łożysko koła","ru":"Гул на скорости — подшипник ступицы","en":"Speed-related hum – wheel bearing","uk":"Гул на швидкості — підшипник маточини"} },
      { href: "/naprawa-ukladu-kierowniczego-warszawa", label: {"pl":"Luz przy skręcaniu – układ kierowniczy","ru":"Люфт при повороте — рулевое управление","en":"Play when turning – steering system","uk":"Люфт під час повороту — кермове керування"} },
    ],
  },
  "hamulce": {
    heading: {"pl":"Co zgłosić podczas umawiania wizyty?","ru":"Что сообщить при записи?","en":"What to mention when booking","uk":"Що вказати під час запису?"},
    links: [
      { href: "/wymiana-klockow-hamulcowych-warszawa", label: {"pl":"Pisk lub komunikat o zużyciu klocków","ru":"Скрип или индикатор износа колодок","en":"Squealing or a pad wear warning","uk":"Скрип або індикатор зносу колодок"} },
      { href: "/wymiana-tarcz-hamulcowych-warszawa", label: {"pl":"Drgania kierownicy lub pedału przy hamowaniu","ru":"Вибрация руля или педали при торможении","en":"Steering wheel or pedal vibration when braking","uk":"Вібрація керма чи педалі під час гальмування"} },
      { href: "/wymiana-plynu-hamulcowego-warszawa", label: {"pl":"Nieznana data wymiany płynu hamulcowego","ru":"Неизвестна дата замены тормозной жидкости","en":"Unknown brake fluid replacement date","uk":"Невідома дата заміни гальмівної рідини"} },
    ],
  },
  "local": {
    heading: {"pl":"Zaplanuj wizytę przy Alei Krakowskiej 48/52","ru":"Визит на Aleja Krakowska 48/52","en":"Plan a visit to Aleja Krakowska 48/52","uk":"Візит на Aleja Krakowska 48/52"},
    links: [
      { href: "/serwis-okresowy-warszawa", label: {"pl":"Olej, filtry i kalkulator robocizny","ru":"Масло, фильтры и расчёт работ","en":"Oil, filters and labour calculator","uk":"Олива, фільтри й розрахунок робіт"} },
      { href: "/hamulce", label: {"pl":"Klocki i tarcze według osi","ru":"Колодки и диски по осям","en":"Pads and discs by axle","uk":"Колодки та диски за осями"} },
      { href: "/naprawa-zawieszenia-warszawa", label: {"pl":"Diagnostyka stuków w zawieszeniu","ru":"Диагностика стука в подвеске","en":"Suspension noise diagnosis","uk":"Діагностика стукоту в підвісці"} },
      { href: "/cennik", label: {"pl":"Cennik robocizny","ru":"Цены на работы","en":"Labour rates","uk":"Ціни на роботи"} },
      { href: "/contacts", label: {"pl":"Mapa i godziny otwarcia","ru":"Карта и часы работы","en":"Map and opening hours","uk":"Карта й години роботи"} },
    ],
  },
};

export function RepairGuide({ slug }: { slug: string }) {
  const { locale } = useI18n();
  const key = slug === "mechanik-warszawa-wlochy" || slug === "mechanik-warszawa-okecie" ? "local" : slug;
  if (!Object.prototype.hasOwnProperty.call(guides, key)) return null;
  const guide = guides[key as keyof typeof guides];
  return (
    <nav aria-labelledby="repair-guide-heading" className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 id="repair-guide-heading" className="text-xl font-bold tracking-tight text-white">{guide.heading[locale]}</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {guide.links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-black/25 px-3 py-2 text-sm text-white hover:bg-white/10 focus-visible:outline">
              {label[locale]}<span aria-hidden className="text-bm-red">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

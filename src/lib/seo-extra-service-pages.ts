/**
 * Extra SEO service landings (Warszawa-focused URLs).
 * Merged into seoLandingPages + SEO_LANDING_SLUG_PROFILES.
 */
import type { SeoLandingPage } from "@/lib/seo-landing-pages";
import type { SlugLandingProfile } from "@/lib/seo-landing-slug-profiles";
import type { LocalizedText } from "@/lib/service-landing-content";
import { getPriceItem } from "@/lib/price-list";
import { isPromoActive, OIL_BRAKE_PROMO_VALID_UNTIL, oilLabourPromoZl, oilLabourWasZl } from "@/lib/service-prices";
import { acRechargeFromPln } from "@/lib/ac-recharge-prices";
import {
  EXTRA_SEO_SERVICE_PAGES_BATCH2,
  EXTRA_SEO_SERVICE_PROFILES_BATCH2,
  EXTRA_SEO_RELATED_BATCH2,
  EXTRA_SEO_RELATED_PARENT_UPDATES,
} from "@/lib/seo-extra-service-pages-batch2";
import {
  EXTRA_SEO_SERVICE_PAGES_BATCH3,
  EXTRA_SEO_SERVICE_PROFILES_BATCH3,
  EXTRA_SEO_RELATED_BATCH3,
} from "@/lib/seo-extra-service-pages-batch3";
import {
  EXTRA_SEO_SERVICE_PAGES_BATCH4,
  EXTRA_SEO_SERVICE_PROFILES_BATCH4,
  EXTRA_SEO_RELATED_BATCH4,
} from "@/lib/seo-extra-service-pages-batch4";
import {
  EXTRA_SEO_SERVICE_PAGES_BATCH5,
  EXTRA_SEO_SERVICE_PROFILES_BATCH5,
  EXTRA_SEO_RELATED_BATCH5,
  EXTRA_SEO_RELATED_PARENT_UPDATES_BATCH5,
} from "@/lib/seo-extra-service-pages-batch5";

const L = (pl: string, ru: string, en?: string, uk?: string): LocalizedText => ({
  pl,
  ru,
  en,
  uk,
});

const WHY_BESS_EDU = {
  title: L("Dlaczego BESS MOTORS", "Почему BESS MOTORS", "Why BESS MOTORS", "Чому BESS MOTORS"),
  body: L("Wycena przed naprawą, części dobierane po VIN, kontakt podczas prac i przejrzyste rozliczenie. Warsztat przy Alei Krakowskiej 48/52 (Warszawa Włochy) — blisko Okęcia.", "Смета до ремонта, детали по VIN, связь во время работ и прозрачный расчёт. Сервис на Aleja Krakowska 48/52 (Warszawa Włochy).", "Quote before repair, parts matched by VIN, updates during the job and clear billing. Workshop at Aleja Krakowska 48/52 (Warsaw Włochy) — near Okęcie.", "Кошторис до ремонту, деталі за VIN, зв’язок під час робіт і прозорий розрахунок. Сервіс на Aleja Krakowska 48/52 (Warszawa Włochy) — поруч з Okęcie."),
};

const timingBeltLabour = getPriceItem("timing_belt");
const timingChainLabour = getPriceItem("timing_chain");

const EXTRA_SEO_SERVICE_PAGES_BATCH1: SeoLandingPage[] = [
  {
    slug: "wymiana-rozrzadu-warszawa",
    title: "Wymiana rozrządu Warszawa – BESS MOTORS",
    line1: "Pasek lub łańcuch rozrządu",
    line2: "Wycena robocizny i części po VIN · Warszawa Włochy",
    metaTitle: "Wymiana rozrządu Warszawa | Pasek i łańcuch",
    metaDescription:
      "Wymiana paska i łańcucha rozrządu w Warszawie Włochach. Dobór części po VIN, cena robocizny i termin przed naprawą. Zadzwoń do BESS MOTORS.",
    serviceId: "timingBelt",
    icon: "Clock",
  },
  {
    slug: "wymiana-sprzegla-warszawa",
    title: "Wymiana sprzęgła Warszawa – BESS MOTORS",
    line1: "Komplet sprzęgła i diagnostyka",
    line2: "Ślizganie, szarpanie, trudna zmiana biegów",
    metaTitle: "Wymiana sprzęgła Warszawa – wycena sprzęgła i dwumasy",
    metaDescription:
      "Sprzęgło się ślizga lub auto szarpie przy ruszaniu? Sprawdzimy sprzęgło i stan koła dwumasowego. Zapytaj o koszt części i robocizny. Warszawa Włochy.",
    serviceId: "clutch",
    icon: "Cog",
  },
  {
    slug: "mechanik-warszawa-wlochy",
    title: "Mechanik samochodowy Warszawa Włochy",
    line1: "Serwis przy Alei Krakowskiej 48/52",
    line2: "Olej, hamulce, diagnostyka, klima, zawieszenie",
    metaTitle: "Mechanik przy Alei Krakowskiej 48/52 – Warszawa Włochy",
    metaDescription:
      "BESS MOTORS: warsztat przy Alei Krakowskiej 48/52, Warszawa Włochy. Sprawdź dojazd, usługi i sposób umówienia wizyty. Wycena przed naprawą.",
    serviceId: "diagnostic",
    icon: "Gauge",
  },
  {
    slug: "diagnostyka-komputerowa-warszawa",
    title: "Diagnostyka komputerowa samochodu Warszawa",
    line1: "Check Engine i błędy OBD",
    line2: "Raport z kodami i wyceną napraw",
    metaTitle: "Diagnostyka komputerowa samochodu – Warszawa Włochy",
    metaDescription:
      "Świeci Check Engine? Odczytamy błędy i sprawdzimy parametry pracy silnika. Omówimy wynik i dalsze kroki. BESS MOTORS, Warszawa Włochy, al. Krakowska 48/52.",
    serviceId: "diagnostic",
    icon: "ScanLine",
  },
  {
    slug: "wymiana-oleju-warszawa",
    title: "Wymiana oleju Warszawa",
    line1: `Robocizna ${oilLabourPromoZl()} zł${isPromoActive(undefined, OIL_BRAKE_PROMO_VALID_UNTIL) ? " z kodem BessMotors" : ""}`,
    line2: "Dobór po VIN · olej i filtr płatne osobno",
    metaTitle: "Wymiana oleju Warszawa Włochy – koszt i dobór po VIN | BESS MOTORS",
    metaDescription:
      `Wymiana oleju i filtra przy al. Krakowskiej 48/52. Robocizna ${oilLabourPromoZl()} zł${isPromoActive(undefined, OIL_BRAKE_PROMO_VALID_UNTIL) ? " z kodem BessMotors" : ""}. Olej i filtr dobieramy po VIN i wyceniamy osobno.`,
    serviceId: "oil",
    icon: "Droplets",
  },
  {
    slug: "serwis-klimatyzacji-warszawa",
    title: "Serwis klimatyzacji samochodowej Warszawa",
    line1: `Nabijanie od ${acRechargeFromPln()} zł`,
    line2: "R134a i R1234yf · próżnia i kontrola szczelności",
    metaTitle: "Serwis klimatyzacji Warszawa",
    metaDescription:
      "Serwis klimatyzacji samochodowej Warszawa — nabijanie R134a/R1234yf, diagnostyka, odgrzybianie. BESS MOTORS Włochy, Aleja Krakowska 48/52.",
    serviceId: "acRefill",
    icon: "Wind",
  },
  {
    slug: "hamulce-warszawa",
    title: "Wymiana klocków i tarcz hamulcowych Warszawa",
    line1: "Klocki od 100 zł robocizna — kod BessMotors",
    line2: "Przód i tył · tarcze + klocki",
    metaTitle: "Hamulce Warszawa — klocki i tarcze",
    metaDescription:
      "Wymiana klocków i tarcz hamulcowych Warszawa — robocizna od 100 zł (kod BessMotors). BESS MOTORS Włochy. Umów wizytę lub zadzwoń +48 791 257 229.",
    serviceId: "brakePads",
    icon: "Disc",
  },
  {
    slug: "naprawa-zawieszenia-warszawa",
    title: "Naprawa zawieszenia Warszawa",
    line1: "Amortyzatory, wahacze, sworznie",
    line2: "Stuki, luz, nierówne zużycie opon",
    metaTitle: "Naprawa zawieszenia Warszawa – wahacze i amortyzatory",
    metaDescription:
      "Stuki na nierównościach? Sprawdzimy luzy, wahacze i amortyzatory. Koszt części i robocizny uzgodnimy przed naprawą. Warszawa Włochy, al. Krakowska 48/52.",
    serviceId: "suspension",
    icon: "Settings",
  },
  {
    slug: "wymiana-oleju-skrzynia-automatyczna-warszawa",
    title: "Wymiana oleju w automatycznej skrzyni biegów Warszawa",
    line1: "Statyczna wymiana oleju ATF i oleju w wybranych skrzyniach DSG",
    line2: "Wycena robocizny, oleju i filtra po VIN oraz kodzie skrzyni",
    metaTitle: "Wymiana oleju w skrzyni automatycznej Warszawa | ATF i DSG",
    metaDescription:
      "Statyczna wymiana oleju w skrzyni automatycznej i wybranych DSG w Warszawie Włochach. Olej, filtr i robocizna wyceniane po VIN. Zapytaj o termin.",
    serviceId: "transmission",
    icon: "Settings2",
  },
];

export const EXTRA_SEO_SERVICE_PAGES: SeoLandingPage[] = [
  ...EXTRA_SEO_SERVICE_PAGES_BATCH1,
  ...EXTRA_SEO_SERVICE_PAGES_BATCH2,
  ...EXTRA_SEO_SERVICE_PAGES_BATCH3,
  ...EXTRA_SEO_SERVICE_PAGES_BATCH4,
  ...EXTRA_SEO_SERVICE_PAGES_BATCH5,
];

const EXTRA_SEO_SERVICE_PROFILES_BATCH1: Record<string, SlugLandingProfile> = {
  "wymiana-rozrzadu-warszawa": {
    bookServiceId: "timingBelt",
    contentServiceId: "timingBelt",
    faqDuration: L("Wymiana rozrządu zwykle 1–2 dni robocze — zależnie od modelu i dostępności części.", "Замена ГРМ обычно 1–2 рабочих дня — зависит от модели и запчастей.", "Replacement of the timing usually 1–2 working days — depending on the model and the availability of parts.", "Заміна ГРМ зазвичай 1–2 рабочих дня — зависит от модели і запчастей."),
    price: timingBeltLabour && timingChainLabour ? {
      fromZl: timingBeltLabour.basePrice,
      priceFrom: true,
      note: L(
        `Powyższa cena dotyczy robocizny przy wymianie paska. Wymiana łańcucha — robocizna od ${timingChainLabour.basePrice} zł. Części wyceniamy osobno po VIN.`,
        `Выше указана стоимость работы по замене ремня. Замена цепи — работа от ${timingChainLabour.basePrice} zł. Стоимость деталей рассчитываем отдельно по VIN.`,
        `The price above is for timing belt labour. Timing chain labour starts at ${timingChainLabour.basePrice} zł. Parts are quoted separately by VIN.`,
        `Вище вказана вартість роботи із заміни ременя. Заміна ланцюга — робота від ${timingChainLabour.basePrice} zł. Вартість деталей розраховуємо окремо за VIN.`,
      ),
      includes: [
        L("Diagnostyka stanu rozrządu", "Диагностика ГРМ", "Diagnosis of timing condition", "Діагностика ГРМ"),
        L("Wymiana paska lub łańcucha według zaleceń", "Замена ремня/цепи по регламенту", "Replacing the belt or chain as recommended", "Заміна ремня/цепи по регламенту"),
        L("Kontrola pomp i napinaczy", "Проверка помпы и натяжителей", "Inspection of pumps and tensioners", "Перевірка насоса та натягувачів"),
        L("Wycena przed rozpoczęciem prac", "Смета до начала работ", "Pricing before the start of work", "Кошторис до начала работ"),
      ],
    } : null,
    education: [
      {
        title: L("Kiedy wymieniać rozrząd?", "Когда менять ГРМ?", "When to change the timing?", "Коли міняти ГРМ?"),
        body: L("Według przebiegu lub wieku z instrukcji, przy hałasie łańcucha, wycieku z okładzin albo po zakupie używanego auta bez historii serwisowej. Nie czekaj na zerwanie — skutki bywają kosztowne.", "По регламенту пробега/срока, при шуме цепи или без истории обслуживания.", "According to the mileage or age from the manual, with the noise of the chain, leakage from the cladding or after the purchase of a used car without a service history. Don't wait to break up — the consequences can be costly.", "По регламенту пробега/срока, при шуме цепи або без истории обслуживания."),
      },
      {
        title: L("Objawy problemów z rozrządem", "Симптомы проблем с ГРМ", "Symptoms of timing problems", "Симптоми проблем з ГРМ"),
        body: L("Metaliczny hałas z przodu silnika, nierówna praca, Check Engine związany z pozycją wałków, wyciek oleju w okolicy pokrywy rozrządu.", "Металлический шум спереди двигателя, нестабильная работа, Check Engine.", "Metallic noise at the front of the engine, uneven operation, Check Engine related to the position of the rollers, oil leakage in the vicinity of the camshaft cover.", "Металлический шум спереди двигуня, нестабильная робота, Check Engine."),
      },
      {
        title: L("Co wchodzi w usługę", "Что входит", "What's included in the service", "Що входит"),
        body: L("Ocena stanu, dobór kompletu (pasek/łańcuch, rolki, napinacz, często pompa wody), wymiana według procedury producenta i kontrola po montażu.", "Оценка, подбор комплекта, замена по процедуре и контроль.", "Condition assessment, selection of the set (belt/chain, rollers, tensioner, often water pump), replacement according to the manufacturer's procedure and inspection after assembly.", "Оценка, подбор комплекта, заміна по процедуре і контроль."),
      },
      {
        title: L("Czas i koszt", "Срок и стоимость", "Time and cost", "Срок і вартість"),
        body: L("Zwykle 1–2 dni robocze, zależnie od silnika, zakresu prac i dostępności części. Po VIN potwierdzamy termin i przedstawiamy koszt robocizny oraz części przed rozpoczęciem naprawy.", "Обычно 1–2 рабочих дня. По VIN уточняем срок и отдельно рассчитываем работу и детали.", "Usually 1–2 working days. We use the VIN to confirm timing and quote labour and parts separately before repair.", "Зазвичай 1–2 робочі дні. За VIN уточнюємо термін і окремо розраховуємо роботу та деталі."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy wymieniacie też pompę wody przy rozrządzie?", "Меняете ли помпу вместе с ГРМ?", "Do you also replace the timing water pump?", "Меняете ли помпу вместе с ГРМ?"),
        a: L("Często tak — gdy jest w napędzie rozrządu lub blisko końca resursu. Proponujemy to w wycenie, decyzja należy do Ciebie.", "Часто да — предлагаем в смете, решение за вами.", "Often yes — when it is in the timing drive or near the end of the service life. We offer it in the valuation, the decision is yours.", "Часто да — пропонуємо в смете, решение за вами."),
      },
      {
        q: L("Pasek czy łańcuch — jak sprawdzić u mnie?", "Ремень или цепь?", "Belt or chain — how to check with me?", "Ремень або цепь?"),
        a: L("Zależy od silnika. Po VIN lub modelu sprawdzamy konstrukcję i zalecany interwał. Zadzwoń lub wyślij VIN do wyceny.", "Зависит от двигателя — проверим по VIN.", "It depends on the engine. After the Vin or model, we check the design and the recommended interval. Call or send a Vin for a quote.", "Зависит от двигуня — проверим по VIN."),
      },
    ],
  },

  "wymiana-sprzegla-warszawa": {
    bookServiceId: "clutch",
    contentServiceId: "clutch",
    faqDuration: L("Wymiana sprzęgła zwykle 1–2 dni — zależnie od napędu i dostępności kompletu.", "Замена сцепления обычно 1–2 дня.", "Replacement of the clutch usually 1–2 days — depending on the drive and the availability of the set.", "Заміна сцепления зазвичай 1–2 дня."),
    price: {
      fromZl: getPriceItem("clutch")?.basePrice ?? 1200,
      priceFrom: true,
      materialsExtra: true,
      note: L("Wycena indywidualna: robocizna + komplet sprzęgła (i dwumasa, jeśli wymagana). Potwierdzamy przed demontażem.", "Индивидуальная смета: работа + комплект.", "Individual quote: labor + clutch set (and dual mass if required). Confirm before disassembly.", "Індивідуальний кошторис: робота + комплект."),
      includes: [
        L("Diagnostyka objawów sprzęgła", "Диагностика сцепления", "Diagnosis of clutch symptoms", "Діагностика сцепления"),
        L("Wymiana kompletu według wyceny", "Замена комплекта по смете", "Replacement of the set according to the valuation", "Заміна комплекта по смете"),
        L("Kontrola łożyska i dwumasy gdy potrzeba", "Проверка подшипника и маховика", "Bearing and bimetallic inspection when needed", "Проверка подшипника і маховика"),
        L("Jazda próbna po montażu", "Тест после сборки", "Test drive after assembly", "Тест після сборки"),
      ],
    },
    education: [
      {
        title: L("Kiedy potrzebna wymiana sprzęgła?", "Когда менять сцепление?", "When do I need to change the clutch?", "Коли міняти зчеплення?"),
        body: L("Gdy pedał pracuje nietypowo, biegi wchodzą ciężko, auto szarpie przy ruszaniu albo obroty rosną bez przyspieszenia (ślizganie).", "Тяжёлое включение передач, рывки, пробуксовка.", "When the pedal works atypically, the gears enter heavily, the car jerks when starting or the rpm increases without acceleration (sliding).", "Зачеплення важкої передачі, ривки, прослизання."),
      },
      {
        title: L("Typowe objawy", "Типичные симптомы", "Typical Symptoms", "Типові симптоми"),
        body: L("Ślizganie pod obciążeniem, wibracje przy ruszaniu, hałas łożyska wyciskowego, zapach spalenizny po jeździe miejskiej.", "Пробуксовка, вибрации, запах гари.", "Sliding under load, vibration when starting off, noise of the release bearing, smell of burning after urban driving.", "Пробуксовка, вибрации, запах гари."),
      },
      {
        title: L("Zakres usługi", "Объём услуги", "Scope of services  ", "Обсяг послуг"),
        body: L("Diagnostyka, demontaż skrzyni, wymiana tarczy/docisku/łożyska (komplet), ocena koła zamachowego, montaż i regulacja.", "Диагностика, снятие КПП, замена комплекта, сборка.", "Diagnostics, box disassembly, disc/clamp/bearing replacement (set), flywheel evaluation, assembly and adjustment.", "Діагностика, снятие КПП, заміна комплекта, сборка."),
      },
      {
        title: L("Czas i cena", "Срок и цена", "Time and price", "Срок і ціна"),
        body: L("Orientacyjnie 1–2 dni. Cena: wycena indywidualna (robocizna + części). Uszkodzone koło dwumasowe wyceniamy osobno.", "1–2 дня. Индивидуальная смета.", "Approximately 1–2 days. Price: individual valuation (labor + parts). A damaged dual-mass flywheel is quoted separately.", "1–2 дня. Індивідуальний кошторис."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy zawsze trzeba wymieniać dwumasę?", "Всегда ли менять двухмассовый маховик?", "Is it always necessary to replace the double mass?", "Ви завжди міняєте двомасний маховик?"),
        a: L("Nie. Oceniamy stan przy demontażu i proponujemy wymianę tylko gdy jest luz, hałas lub zużycie poza normą.", "Нет — только при износе или люфте.", "No. We assess the condition during disassembly and propose replacement only when there is play, noise or wear outside the norm.", "Ні — только при износе або люфте."),
      },
    ],
  },

  "mechanik-warszawa-wlochy": {
    bookServiceId: "diagnostic",
    contentServiceId: "diagnostic",
    price: {
      fromZl: 0,
      priceFrom: false,
      materialsExtra: false,
      note: L("Koszt wizyty zależy od zgłoszonej usługi i samochodu. Wyceniamy diagnostykę, robociznę i części odpowiednio do zakresu; cenę uzgadniamy przed rozpoczęciem naprawy.", "Стоимость визита зависит от услуги и автомобиля. Диагностику, работы и детали рассчитываем по объёму; цену согласуем до ремонта.", "Visit costs depend on the requested service and vehicle. We quote diagnostics, labour and parts according to the scope and agree costs before repair.", "Вартість візиту залежить від послуги й автомобіля. Діагностику, роботи та деталі оцінюємо за обсягом і погоджуємо ціну до ремонту."),
      includes: [L("Ustalenie zakresu zgłoszenia", "Уточнение услуги", "Clarify the requested work", "Уточнення послуги"), L("Dobór części po VIN", "Подбор деталей по VIN", "Parts selected by VIN", "Підбір деталей за VIN"), L("Wycena przed naprawą", "Смета до ремонта", "Estimate before repair", "Кошторис до ремонту")],
    },
    faqDuration: L("Przy zgłoszeniu opisz usterkę lub zakres przeglądu. Termin i czas potrzebny na naprawę ustalamy po sprawdzeniu grafiku i dostępności części.", "Опишите неисправность или объём ТО. Время визита и срок ремонта согласуем после проверки графика и наличия деталей.", "Describe the fault or the maintenance you need. We agree on timing after checking our schedule and parts availability.", "Опишіть несправність або обсяг ТО. Час візиту та строк ремонту погодимо після перевірки графіка й наявності деталей."),
    education: [
      {
        title: L("Mechanik przy Alei Krakowskiej", "Механик на Aleja Krakowska", "Mechanic at Aleja Krakowska", "Механік на Aleja Krakowska"),
        body: L("BESS MOTORS to warsztat na Alei Krakowskiej 48/52 w dzielnicy Włochy — dogodnie z Okęcia, Ochoty i południowej Warszawy. To ten sam warsztat, niezależnie od dzielnicy, z której przyjeżdżasz. Przed wizytą potwierdź termin.", "Сервис на Aleja Krakowska 48/52, Włochy — удобно от Okęcie и юга Варшавы.", "BESS MOTORS is a single workshop at Aleja Krakowska 48/52 in Włochy, near Okęcie and Ochota. Confirm your appointment before visiting.", "Сервіс на Aleja Krakowska 48/52, Włochy — зручний з Окенце та півдня Варшави."),
      },
      {
        title: L("Jakie naprawy wykonujemy", "Какие работы делаем", "What repairs we do", "Яку роботу ми виконуємо"),
        body: L("Diagnostyka komputerowa, wymiana oleju i filtrów, hamulce, klimatyzacja, zawieszenie, rozrząd, sprzęgło, opony i naprawy bieżące. Zakres ustalamy po oględzinach.", "Диагностика, масло, тормоза, кондиционер, подвеска, ГРМ, сцепление, шины.", "Computer diagnostics, oil and filter replacement, brakes, air conditioning, suspension, timing, clutch, tires and ongoing repairs. The scope is determined after visual inspection.", "Діагностика, масло, гальма, кондиціонер, підвіска, ГРМ, зчеплення, шини."),
      },
      {
        title: L("Kiedy warto przyjechać", "Когда стоит приехать", "When to arrive", "Коли стоит приехать"),
        body: L("Check Engine, stuki, słabe hamowanie, wycieki, problemy z klimą albo zbliżający się przegląd — lepiej sprawdzić wcześniej niż ryzykować awarię w trasie.", "Check Engine, стуки, слабые тормоза, утечки, проблемы с кондиционером.", "Check Engine, knocks, poor braking, leaks, climate problems or an upcoming overhaul — it's better to check sooner than risk a breakdown on the road.", "Перевірте двигун, стуки, слабкі гальма, витоки, проблеми з кондиціонером."),
      },
      {
        title: L("Jak zgłosić auto do naprawy?", "Как оставить заявку?", "How to request a visit", "Як залишити заявку?"),
        body: L("W formularzu wybierz usługę i zaproponuj termin. Przy hamulcach wskaż oś, jeśli ją znasz. Przy stukach opisz, czy słychać je przy skręcie czy na nierównościach. Poczekaj na potwierdzenie warsztatu. Telefon +48 791 257 229.", "Укажите услугу и удобное время в форме. Для тормозов уточните ось, если знаете её. При стуке укажите, слышен ли он в поворотах или на неровностях. Дождитесь подтверждения сервиса. Телефон +48 791 257 229.", "Select a service and request a time online. For brakes, specify the axle if known. For knocks, tell us whether they occur on turns or over bumps. Wait for workshop confirmation. Phone +48 791 257 229.", "Оберіть послугу й запропонуйте час у формі. Для гальм уточніть вісь, якщо знаєте її. Вкажіть, чи чути стукіт на поворотах або нерівностях. Дочекайтеся підтвердження майстерні. Телефон +48 791 257 229."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Gdzie dokładnie znajduje się warsztat BESS MOTORS?", "Где находится автосервис BESS MOTORS?", "Where exactly is BESS MOTORS?", "Де знаходиться автосервіс BESS MOTORS?"),
        a: L("Nasz warsztat mieści się przy Alei Krakowskiej 48/52, 02-284 Warszawa, w dzielnicy Włochy. Prowadzimy jeden serwis pod tym adresem.", "Наш единственный автосервис: Aleja Krakowska 48/52, 02-284 Warszawa, район Włochy.", "Our single workshop is at Aleja Krakowska 48/52, 02-284 Warsaw, Włochy district.", "Наша єдина майстерня: Aleja Krakowska 48/52, 02-284 Warszawa, район Włochy."),
      },
      {
        q: L("Co przygotować przed wizytą u mechanika?", "Что подготовить до визита к механику?", "What should I prepare before visiting the mechanic?", "Що підготувати перед візитом до механіка?"),
        a: L("Podaj markę, model i rocznik lub VIN, opisz objawy i kiedy występują. Jeśli potrzebujesz wyceny konkretnej usługi, podaj jej zakres. Termin i zakres naprawy uzgodnimy przed pracą.", "Укажите марку, модель, год или VIN, опишите симптомы и когда они возникают. Если нужна смета конкретной услуги, уточните объём. Согласуем дату и объём до начала работ.", "Send the make, model, year or VIN and describe the symptoms and when they occur. Specify the requested work if you need a quote. We agree the visit and scope before work.", "Вкажіть марку, модель, рік або VIN, опишіть симптоми й коли вони виникають. Для кошторису уточніть потрібні роботи. Узгодимо дату й обсяг до початку."),
      },
      {
        q: L("Czy przyjmujecie auta z innych dzielnic?", "Принимаете авто из других районов?", "Do you accept cars from other neighborhoods?", "Принимаете авто из других районов?"),
        a: L("Tak — lokalizacja we Włochach jest wygodna także z Ursynowa, Mokotowa, Ochoty i z kierunku lotniska.", "Да — удобно с юга Варшавы и от аэропорта.", "Yes — our Włochy workshop also welcomes drivers from Ursynów, Mokotów, Ochota and the airport area.", "Так — зручно з півдня Варшави та від аеропорту."),
      },
    ],
  },

  "diagnostyka-komputerowa-warszawa": {
    bookServiceId: "diagnostic",
    contentServiceId: "diagnostic",
    faqDuration: L("Pełna diagnostyka komputerowa zwykle 30–60 minut.", "Полная диагностика обычно 30–60 минут.", "Full computer diagnostics usually 30–60 minutes.", "Полная діагностика зазвичай 30–60 минут."),
    price: {
      fromZl: getPriceItem("computer_diag")?.basePrice ?? 150,
      priceFrom: true,
      materialsExtra: false,
      note: L("Orientacyjnie od 150 zł — zakres zależy od objawów i systemów do sprawdzenia.", "Ориентировочно от 150 zł.", "Approximately from PLN 150 — the range depends on the symptoms and systems to be checked.", "Ориентировочно от 150 zł."),
      includes: [
        L("Odczyt kodów OBD / producenta", "Считывание кодов OBD", "Reading OBD / Manufacturer Codes", "Зчитування кодів OBD"),
        L("Analiza parametrów live", "Анализ live-параметров", "Analysis of live parameters", "Анализ live-параметров"),
        L("Wskazanie przyczyn i priorytetów", "Причины и приоритеты", "Indication of causes and priorities", "Причини та пріоритети"),
        L("Orientacyjna wycena napraw", "Ориентировочная смета", "Indicative valuation of repairs", "Ориентировочная кошторис"),
      ],
    },
    education: [
      {
        title: L("Co sprawdzamy przy kontrolce Check Engine?", "Что проверяем, если загорелся Check Engine?", "What do we check when the engine light comes on?", "Що перевіряємо, якщо загорівся Check Engine?"),
        body: L("Odczytujemy zapisane kody usterek i sprawdzamy parametry pracy auta związane ze zgłoszonym objawem. Ten sam kod może mieć kilka przyczyn, dlatego porównujemy odczyty z tym, co dzieje się podczas jazdy.", "Считываем коды ошибок и проверяем параметры, связанные с жалобой. У одного кода может быть несколько причин, поэтому сопоставляем показания с тем, как ведёт себя машина.", "We read stored fault codes and check the operating data related to your symptoms. A code can have several causes, so we compare the readings with what you experience while driving.", "Зчитуємо коди помилок і перевіряємо параметри, пов’язані з вашою скаргою. Один код може мати кілька причин, тому зіставляємо показники з поведінкою авто."),
      },
      {
        title: L("Co podać przy rezerwacji?", "Что прислать при записи?", "What should I send when booking?", "Що надіслати під час запису?"),
        body: L("Podaj model, rocznik i silnik lub VIN. Opisz, kiedy pojawia się objaw: przy zimnym rozruchu, po rozgrzaniu czy podczas przyspieszania. Jeśli masz zdjęcie komunikatu na desce lub kody z wcześniejszego odczytu, dołącz je do zgłoszenia.", "Укажи модель, год и двигатель или VIN. Напиши, когда проявляется проблема: при холодном запуске, после прогрева или при разгоне. Если есть фото сообщения на панели или коды предыдущей диагностики, приложи их.", "Send the model, year and engine, or the VIN. Tell us when the symptom appears: on a cold start, after warm-up or under acceleration. Attach a dashboard photo or previous fault codes if you have them.", "Вкажи модель, рік і двигун або VIN. Напиши, коли проявляється проблема: під час холодного запуску, після прогрівання чи при розгоні. Якщо є фото повідомлення на панелі або коди попередньої діагностики, додай їх."),
      },
      {
        title: L("Co otrzymasz po sprawdzeniu auta?", "Что получишь после проверки?", "What will I get after the check?", "Що отримаєш після перевірки?"),
        body: L("Otrzymasz listę odczytanych kodów z wyjaśnieniem. Omówimy, co udało się ustalić i czy potrzebny jest dodatkowy test. Jeśli możemy już określić zakres naprawy, podamy orientacyjny koszt.", "Получишь список считанных кодов с пояснениями. Расскажем, что удалось установить и нужна ли дополнительная проверка. Если объём ремонта уже понятен, назовём ориентировочную стоимость.", "You receive the fault codes with an explanation. We discuss what the readings show and whether another test is needed. When the repair scope is clear, we give you an estimate.", "Отримаєш список зчитаних кодів із поясненнями. Розповімо, що вдалося встановити й чи потрібна додаткова перевірка. Якщо обсяг ремонту вже зрозумілий, назвемо орієнтовну вартість."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy kasujecie błędy bez naprawy?", "Сбрасываете ошибки без ремонта?", "Do you delete errors without repair?", "Скидання помилок без виправлення?"),
        a: L("Kasowanie bez usunięcia przyczyny nic nie daje — lampka wraca. Najpierw diagnoza i wycena, potem naprawa.", "Сброс без устранения причины бесполезен.", "Deleting without removing the cause does not result in anything — the lamp returns. First diagnosis and valuation, then repair.", "Скидання без усунення причини марно."),
      },
    ],
  },

  "wymiana-oleju-warszawa": {
    bookServiceId: "oil",
    contentServiceId: "oil",
    faqDuration: L("Wymiana oleju + filtr zwykle ok. 45–60 minut.", "Замена масла ~45–60 минут.", "Oil change + filter usually approx. 45–60 minutes.", "Заміна оливи ~45–60 минут."),
    price: {
      fromZl: oilLabourPromoZl(),
      compareAtZl: oilLabourWasZl(),
      priceFrom: false,
      materialsExtra: true,
      note: L(
        `${oilLabourPromoZl()} zł robocizna (było ${oilLabourWasZl()} zł). Olej i filtr płatne osobno — dobór pod VIN. Kontrola zawieszenia w pakiecie z kodem BessMotors do ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}.`,
        `${oilLabourPromoZl()} zł работа. Масло и фильтр отдельно. Проверка подвески включена при замене масла по акции BessMotors до ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}.`,
        `${oilLabourPromoZl()} zł labour (was ${oilLabourWasZl()} zł). Oil and filter charged separately — matched by VIN. Suspension check included with code BessMotors through ${OIL_BRAKE_PROMO_VALID_UNTIL}.`,
        `${oilLabourPromoZl()} zł робота (було ${oilLabourWasZl()} zł). Олива та фільтр окремо — підбір за VIN. Перевірка підвіски входить у пакет з кодом BessMotors до ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}.`
      ),
      includes: [
        L("Wymiana oleju silnikowego", "Замена моторного масла", "Replacement of engine oil", "Заміна моторної оливи"),
        L("Wymiana filtra oleju", "Замена масляного фильтра", "Oil filter replacement", "Заміна масляного фільтра"),
        L("Kontrola zawieszenia w promocyjnym pakiecie z wymianą oleju", "Проверка подвески бесплатно", "Suspension check included in the oil change promotion", "Безкоштовна перевірка підвіски в межах акції"),
        L("Dobór oleju i filtra po VIN", "Подбор масла и фильтра по VIN", "Oil and filter matched by VIN", "Підбір оливи та фільтра за VIN"),
      ],
    },
    education: [
      {
        title: L("Wymiana oleju w dzielnicy Włochy w Warszawie", "Замена масла в Włochy", "Oil change in Włochy, Warsaw", "Заміна оливи в Włochy"),
        body: L("Podaj VIN i przebieg auta. Dobierzemy olej zgodny z normą producenta oraz filtr. W wycenie oddzielimy materiały od robocizny.", "Сообщите VIN и пробег. Подберём масло по допуску производителя и фильтр. Работу и материалы посчитаем отдельно.", "Send the VIN and mileage. We match the oil to the manufacturer’s specification and quote the oil and filter separately from labour.", "Вкажіть VIN і пробіг. Підберемо оливу за допуском виробника та фільтр. Роботу й матеріали порахуємо окремо."),
      },
      {
        title: L("Kiedy wymieniać olej?", "Когда менять масло?", "When to change the oil?", "Коли міняти оливу?"),
        body: L("Według interwału producenta lub wcześniej przy krótkich trasach miejskich, turbodieslach i autach z DPF. Po zakupie używanego auta warto zrobić wymianę od razu.", "По регламенту или раньше при городской езде.", "According to the manufacturer's interval or earlier for short urban routes, turbodiesels and cars with DPF. After buying a used car, it is worth replacing it right away.", "По регламенту або раньше при городской езде."),
      },
      {
        title: L("Objawy zużytego oleju", "Признаки старого масла", "Waste oil symptoms", "Признаки старого оливи"),
        body: L("Głośniejsza praca silnika na zimno, ciemny olej na bagnecie, zapach spalenizny, lampka ciśnienia oleju.", "Шум на холодную, тёмное масло, лампа давления.", "Louder cold engine operation, dark oil on the bayonet, burning smell, oil pressure lamp.", "Шум на холодній, темній олії, лампі тиску."),
      },
      {
        title: L("Czas i koszt", "Срок и цена", "Time and cost", "Срок і ціна"),
        body: L("Zwykle 45–60 minut. Przed wizytą potwierdzimy termin i łączny koszt z materiałami.", "Обычно 45–60 минут. До визита подтвердим время и сумму с материалами.", "Usually 45–60 minutes. We confirm the appointment and total cost including materials in advance.", "Зазвичай 45–60 хвилин. До візиту підтвердимо час і загальну вартість з матеріалами."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy cena robocizny obejmuje olej i filtr?", "В стоимость работы входят масло и фильтр?", "Does the labour price include oil and a filter?", "Чи входять олива та фільтр у вартість роботи?"),
        a: L("Nie. Olej i filtr dobieramy po VIN i wyceniamy osobno.", "Нет. Масло и фильтр подбираем по VIN и считаем отдельно.", "No. Oil and filter are matched by VIN and quoted separately.", "Ні. Оливу та фільтр підбираємо за VIN і рахуємо окремо."),
      },
      {
        q: L("Kiedy kontrola zawieszenia jest w cenie?", "Когда проверка подвески входит в цену?", "When is the suspension check included?", "Коли перевірка підвіски входить у вартість?"),
        a: L(`Tylko w promocyjnym pakiecie wymiany oleju z kodem BessMotors do ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}. Osobną kontrolę rozliczamy według cennika.`, `Только при замене масла по акции с кодом BessMotors до ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}. Отдельная проверка оплачивается по прайсу.`, `Only with the BessMotors oil change promotion through ${OIL_BRAKE_PROMO_VALID_UNTIL}. A separate check is charged at the listed rate.`, `Лише під час акційної заміни оливи з кодом BessMotors до ${OIL_BRAKE_PROMO_VALID_UNTIL.split("-").reverse().join(".")}. Окрему перевірку оплачуєте за прайсом.`),
      },
    ],
  },

  "serwis-klimatyzacji-warszawa": {
    bookServiceId: "acRefill",
    contentServiceId: "acRefill",
    faqDuration: L("Nabijanie i podstawowy serwis klimy zwykle ok. 1 godziny.", "Заправка обычно около 1 часа.", "Charging and basic climate service usually approx. 1 hour.", "Заправка зазвичай около 1 год."),
    price: {
      fromZl: acRechargeFromPln(),
      priceFrom: true,
      materialsExtra: true,
      note: L(
        `Od ${acRechargeFromPln()} zł (podłączenie + 100 g R134a). Ilość czynnika zależy od modelu. R1234yf według cennika.`,
        `От ${acRechargeFromPln()} zł.`,
        `From ${acRechargeFromPln()} zł (hook-up + 100 g R134a). Refrigerant amount depends on the model. R1234yf per price list.`,
        `Від ${acRechargeFromPln()} zł (підключення + 100 г R134a). Кількість фреону залежить від моделі. R1234yf за прайсом.`
      ),
      includes: [
        L("Podłączenie stacji i próżnia", "Подключение и вакуум", "Station connection and vacuum", "Подключение і вакуум"),
        L("Napełnianie R134a lub R1234yf", "Заправка R134a / R1234yf", "Filling R134a or R1234yf", "Заправка R134a / R1234yf"),
        L("Kontrola szczelności i ciśnienia", "Проверка герметичности", "Leak and pressure check", "Проверка герметичности"),
        L("Odgrzybianie opcjonalnie", "Антигрибок опционально", "Dehumidification optional", "Антигрибок опционально"),
      ],
    },
    education: [
      {
        title: L("Serwis klimatyzacji w Warszawie", "Сервис кондиционера в Варшаве", "Air conditioning service in Warsaw", "Сервис кондиционера у Варшаві"),
        body: L("Nabijamy układy R134a i R1234yf, robimy próżnię i ocenę szczelności. Warsztat we Włochach — Aleja Krakowska 48/52.", "Заправка R134a/R1234yf, вакуум, герметичность. Włochy.", "We charge the R134a and R1234yf systems, make a vacuum and assess the tightness. Our workshop is in Włochy, Warsaw — Aleja Krakowska 48/52.", "Заправка R134a/R1234yf, вакуум, герметичность. Włochy."),
      },
      {
        title: L("Kiedy serwisować klimę?", "Когда обслуживать?", "When to service the air conditioner?", "Коли обслуживать?"),
        body: L("Słabe chłodzenie, nieprzyjemny zapach, hałas sprężarki albo przed sezonem letnim — lepiej sprawdzić czynnik i szczelność wcześniej.", "Слабый холод, запах, шум компрессора.", "Poor cooling, unpleasant smell, compressor noise or before the summer season — it is better to check the factor and tightness beforehand.", "Легкий холод, запах, шум компресора."),
      },
      {
        title: L("Objawy usterek", "Симптомы", "Symptoms of malfunctions", "Симптоми"),
        body: L("Ciepłe powietrze mimo włączonej A/C, tłusty film na szybach, wycieki, błąd czujnika ciśnienia, zabrudzony parownik (zapach).", "Тёплый воздух, запах, утечки.", "Warm air despite A/C on, greasy film on windows, leaks, pressure sensor fault, dirty evaporator (smell).", "Тепле повітря, запах, протікання."),
      },
      {
        title: L("Czas i cena", "Срок и цена", "Time and price", "Срок і ціна"),
        body: L(
          `Zwykle ok. 1 h. Orientacyjnie od ${acRechargeFromPln()} zł. Przy nieszczelności najpierw diagnostyka i wycena naprawy.`,
          `Около 1 ч, от ${acRechargeFromPln()} zł.`,
          `Usually about 1 hour. From about ${acRechargeFromPln()} zł. If there is a leak, we diagnose and quote repair first.`,
          `Зазвичай близько 1 год. Орієнтовно від ${acRechargeFromPln()} zł. При витоку спочатку діагностика та кошторис ремонту.`
        ),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy nabijacie R1234yf?", "Заправляете R1234yf?", "Do you charge R1234yf?", "Заправляете R1234yf?"),
        a: L("Tak — R134a i R1234yf. Typ czynnika sprawdzamy po modelu / naklejce pod maską.", "Да — оба типа фреона.", "Yes — R134a and R1234yf. The type of medium is checked by the model / sticker under the hood.", "Так — оба типа фреона."),
      },
    ],
  },

  "hamulce-warszawa": {
    bookServiceId: "brakePads",
    contentServiceId: "brakePads",
    faqDuration: L("Wymiana klocków zwykle 1–2 godziny na oś.", "Замена колодок обычно 1–2 часа на ось.", "Replacing the pads usually 1–2 hours per axle.", "Заміна колодок зазвичай 1–2 год на ось."),
    price: {
      fromZl: 100,
      compareAtZl: 120,
      priceFrom: true,
      materialsExtra: true,
      note: L("Robocizna klocków przód od 100 zł (kod BessMotors). Tarcze + klocki według cennika. Części osobno po akceptacji.", "Работа передних колодок от 100 zł. Детали отдельно.", "Work of pads front from PLN 100 (BessMotors code). Discs + blocks according to the price list. Parts separately after acceptance.", "Робота передних колодок от 100 zł. Детали отдельно."),
      includes: [
        L("Ocena grubości klocków i tarcz", "Оценка колодок и дисков", "Thickness assessment of pads and discs", "Оценка колодок і дисков"),
        L("Wymiana według wyceny", "Замена по смете", "Valuation Replacement", "Заміна по смете"),
        L("Kontrola przewodów i płynu", "Проверка трубок и жидкости", "Hose and Fluid Inspection", "Проверка трубок і жидкости"),
        L("Jazda próbna", "Тест-драйв", "Test Drive", "Тест-драйв"),
      ],
    },
    education: [
      {
        title: L("Hamulce w BESS MOTORS Warszawa", "Тормоза в BESS MOTORS", "Brakes at BESS MOTORS WARSAW", "Тормоза в BESS MOTORS"),
        body: L("Wymieniamy klocki i tarcze przód/tył. Robocizna klocków przód od 100 zł z kodem BessMotors — części dobieramy po VIN.", "Колодки и диски. Работа от 100 zł по коду BessMotors.", "Replace the pads and discs front/rear. The work of the front blocks from PLN 100 with the BessMotors code — parts are selected by Vin.", "Колодки і диски. Робота от 100 zł по коду BessMotors."),
      },
      {
        title: L("Kiedy wymieniać?", "Когда менять?", "When to replace?", "Коли менять?"),
        body: L("Pisk, metaliczny dźwięk, dłuższa droga hamowania, wibracje na pedale, kontrolka zużycia klocków.", "Скрип, металлический звук, вибрации, увеличенный путь торможения.", "Squeak, metallic sound, longer braking distance, pedal vibration, pad wear indicator light.", "Скрип, металевий звук, вібрації, збільшений шлях гальмування."),
      },
      {
        title: L("Objawy zużycia", "Симптомы износа", "Symptoms of wear", "Симптоми носіння"),
        body: L("Piszczenie przy hamowaniu, auto ściąga w bok, pulsowanie kierownicy przy mocnym hamowaniu (tarcze).", "Скрип, увод в сторону, биение руля.", "Squeaking when braking, the car pulls to the side, the steering wheel pulsates when braking hard (discs).", "Скрип, увод в сторону, биение руля."),
      },
      {
        title: L("Czas i koszt", "Срок и цена", "Time and cost", "Срок і ціна"),
        body: L("1–2 h na oś. Robocizna od 100 zł + części. Przed startem pokazujemy stan tarcz i proponujemy zakres.", "1–2 ч на ось. Работа от 100 zł + детали.", "1–2 h per axle. Labour from PLN 100 + parts. Before the start, we show the condition of the discs and propose the range.", "1–2 ч на ось. Робота от 100 zł + детали."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy zawsze trzeba wymieniać tarcze z klockami?", "Всегда менять диски с колодками?", "Do you always need to replace discs with blocks?", "Всегда менять диски с колодками?"),
        a: L("Nie zawsze. Mierzymy grubość i bicie. Jeśli tarcze są w normie — wymieniamy same klocki.", "Не всегда — меряем толщину и биение.", "Not always. We measure thickness and run-out. If the discs are normal — replace the blocks only.", "Не всегда — меряем толщину і биение."),
      },
    ],
  },

  "naprawa-zawieszenia-warszawa": {
    bookServiceId: "suspension",
    contentServiceId: "suspension",
    faqDuration: L("Diagnostyka zawieszenia ok. 30–40 min. Naprawa — zależnie od zakresu.", "Диагностика ~30–40 мин.", "Suspension diagnostics approx. 30–40 min. Repair — depending on the scope.", "Діагностика ~30–40 мин."),
    price: {
      fromZl: 150,
      priceFrom: true,
      materialsExtra: true,
      note: L("Diagnostyka zawieszenia według cennika. Naprawa: wycena indywidualna po oględzinach. Gratis kontrola tylko przy pakiecie wymiany oleju.", "Диагностика по прайсу. Ремонт — индивидуальная смета.", "Suspension diagnostics according to the price list. Repair: individual valuation after inspection. Free inspection only with the oil change package.", "Діагностика по прайсу. Ремонт — индивидуальная кошторис."),
      includes: [
        L("Kontrola luzów i amortyzatorów", "Проверка люфтов и амортизаторов", "Clearance and Shock Absorber Inspection", "Проверка люфтов і амортизаторов"),
        L("Ocena wahaczy i łączników", "Оценка рычагов и стоек", "Evaluation of rocker arms and connectors", "Оцінка важелів та стійок"),
        L("Wycena przed naprawą", "Смета до ремонта", "Pricing before repair", "Кошторис до ремонта"),
        L("Montaż części po akceptacji", "Монтаж после согласования", "Assembly of parts after approval", "Монтаж після согласования"),
      ],
    },
    education: [
      {
        title: L("Naprawa zawieszenia Warszawa", "Ремонт подвески", "Suspension repair Warsaw", "Ремонт підвіски"),
        body: L("Diagnozujemy stuki, luzy i nierówne zużycie opon. Po kontroli dostajesz listę elementów do wymiany z wyceną — bez niespodzianek przy kasie.", "Диагностика стуков и люфтов со сметой до ремонта.", "We diagnose knocks, clearances and uneven tyre wear. After the inspection, you get a list of items to be exchanged with a quote — no surprises at the checkout.", "Діагностика стуков і люфтов со сметой до ремонта."),
      },
      {
        title: L("Kiedy jechać na zawieszenie?", "Когда ехать", "When to go on suspension?", "Коли ехать"),
        body: L("Stuki na nierównościach, „pływanie” auta, ściąganie, szybkie zużycie opon, luźna kierownica.", "Стуки, увод, износ шин.", "Tapping on uneven surfaces, \"swimming\" of the car, pulling, fast tyre wear, loose steering wheel.", "Стуки, увод, износ шин."),
      },
      {
        title: L("Objawy", "Симптомы", "Indication", "Симптоми"),
        body: L("Kłapanie z przodu/tyłu, pukanie przy skręcie, wyciek z amortyzatora, nierówny bieżnik.", "Стуки при повороте, течь амортизатора.", "Flapping at the front/rear, knocking when turning, shock absorber leakage, uneven tread.", "Стуки при повороте, течь амортизатора."),
      },
      {
        title: L("Czas i koszt", "Срок и цена", "Time and cost", "Срок і ціна"),
        body: L("Diagnostyka 30–40 min. Naprawa: wycena indywidualna. Przy wymianie oleju kontrola zawieszenia jest gratis w pakiecie promocji.", "Диагностика 30–40 мин. Ремонт — смета.", "Diagnostics 30–40 min. Repair: individual valuation. When changing the oil, the suspension check is free of charge in the promotional package.", "Діагностика 30–40 мин. Ремонт — кошторис."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy robicie geometrię po zawieszeniu?", "Делаете геометрию после подвески?", "Do you do geometry after suspension?", "Делаете геометрию після підвіски?"),
        a: L("Po wymianie wahaczy kąty kół trzeba ustawić w innym warsztacie. Geometrii u nas nie wykonujemy.", "После рычагов углы колёс нужно делать в другом сервисе. Развал у нас не делаем.", "After control-arm work, set the wheel angles at another shop. We do not perform alignment.", "Після важелів кути коліс треба робити в іншому сервісі. Розвал у нас не робимо."),
      },
    ],
  },

  "wymiana-oleju-skrzynia-automatyczna-warszawa": {
    bookServiceId: "transmission",
    contentServiceId: "transmission",
    faqDuration: L("Wymiana ATF / oleju skrzyni zwykle kilka godzin — zależnie od procedury producenta.", "Замена ATF обычно несколько часов.", "Changing the ATF / oil of the crate usually takes a few hours — depending on the manufacturer's procedure.", "Заміна ATF зазвичай кілька годин."),
    price: {
      fromZl: getPriceItem("gearbox_oil_auto")?.basePrice ?? 500,
      priceFrom: true,
      materialsExtra: true,
      note: L("Podana cena dotyczy robocizny przy wymianie statycznej. Olej i filtr, jeśli przewiduje go procedura, dobieramy i wyceniamy po VIN oraz kodzie skrzyni.", "Указана стоимость работы по статической замене. Масло и фильтр рассчитываем отдельно по VIN и коду коробки.", "The price shown is for static oil change labour. We quote the oil and any required filter separately using the VIN and gearbox code.", "Вказана вартість роботи зі статичної заміни. Оливу й фільтр розраховуємо окремо за VIN і кодом коробки."),
      includes: [
        L("Identyfikacja skrzyni i procedury", "Идентификация КПП и процедуры", "Chest identification and procedures", "Ідентифікація та процедури СЛР"),
        L("Wymiana oleju według zaleceń", "Замена масла по регламенту", "Changing the oil as recommended", "Заміна оливи по регламенту"),
        L("Wymiana filtra gdy przewidziana", "Фильтр при необходимости", "Replacing the filter when foreseen", "Фільтр при необходимости"),
        L("Kontrola poziomu i jazda próbna", "Уровень и тест", "Level control and test drive", "Уровень і тест"),
      ],
    },
    education: [
      {
        title: L("Olej w automacie — Warszawa", "Масло АКПП — Варшава", "Oil in a vending machine — Warsaw", "Олива АКПП — Варшава"),
        body: L("Wykonujemy statyczną wymianę oleju w obsługiwanych skrzyniach automatycznych i DSG, zgodnie z procedurą producenta. Nie oferujemy dynamicznej wymiany ATF. Olej i filtr dobieramy po VIN oraz kodzie skrzyni.", "Замена ATF/DSG по процедуре и VIN.", "We change the oil in automatic and robotized boxes (including DSG) according to the procedure. Bad oil or \"blind refill\" is harmful — we select ATF after Vin.", "Заміна ATF/DSG по процедуре і VIN."),
      },
      {
        title: L("Kiedy wymieniać?", "Когда менять?", "When to replace?", "Коли менять?"),
        body: L("Według interwału producenta, przy szarpaniu, opóźnionej zmianie biegów, przegrzewaniu lub po zakupie auta bez historii serwisowej skrzyni.", "По регламенту, при рывках или перегреве.", "According to the manufacturer's interval, when jerking, delayed shifting, overheating or after buying a car without a service history of the transmission.", "Згідно з правилами, у разі ривків або перегріву."),
      },
      {
        title: L("Objawy", "Симптомы", "Indication", "Симптоми"),
        body: L("Szarpanie przy ruszaniu, poślizg, hałas, tryb awaryjny skrzyni, ciemny/spalony zapach oleju.", "Рывки, пробуксовка, аварийный режим, запах гари.", "Starting jerking, slipping, noise, crate emergency mode, dark/burnt oil smell.", "Ривки, пробуксування, аварійний режим, запах гару."),
      },
      {
        title: L("Czas i koszt", "Срок и цена", "Time and cost", "Срок і ціна"),
        body: L("Zwykle kilka godzin. Przed przyjazdem potwierdzamy dostępność części, termin i koszt robocizny oraz materiałów.", "Обычно несколько часов. Срок, наличие деталей и стоимость подтверждаем до приезда.", "Usually a few hours. We confirm parts availability, timing and the cost of labour and materials before your visit.", "Зазвичай кілька годин. Термін, наявність деталей і вартість підтверджуємо до приїзду."),
      },
      WHY_BESS_EDU,
    ],
    faqExtra: [
      {
        q: L("Czy to pełna wymiana dynamiczna?", "Это полная динамическая замена?", "Is this a full dynamic exchange?", "Це полная динамическая заміна?"),
        a: L("Nie. Dynamicznej wymiany ATF nie wykonujemy. Robimy wymianę statyczną albo częściową — według typu skrzyni.", "Нет. Динамическую замену ATF не делаем. Делаем статическую или частичную — по типу КПП.", "No. We do not perform a dynamic ATF exchange. We do a static or partial change by gearbox type.", "Ні. Динамічну заміну ATF не робимо. Робимо статичну або часткову — за типом КПП."),
      },
    ],
  },
};

export const EXTRA_SEO_SERVICE_PROFILES: Record<string, SlugLandingProfile> = {
  ...EXTRA_SEO_SERVICE_PROFILES_BATCH1,
  ...EXTRA_SEO_SERVICE_PROFILES_BATCH2,
  ...EXTRA_SEO_SERVICE_PROFILES_BATCH3,
  ...EXTRA_SEO_SERVICE_PROFILES_BATCH4,
  ...EXTRA_SEO_SERVICE_PROFILES_BATCH5,
};

const EXTRA_SEO_RELATED_BATCH1: Record<string, string[]> = {
  "wymiana-rozrzadu-warszawa": [
    "silnik",
    "wymiana-oleju-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "mechanik-warszawa-wlochy",
  ],
  "wymiana-sprzegla-warszawa": [
    "wymiana-oleju-skrzynia-automatyczna-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "silnik",
    "mechanik-warszawa-wlochy",
  ],
  "mechanik-warszawa-wlochy": [
    "wymiana-oleju-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "hamulce",
    "serwis-klimatyzacji-warszawa",
  ],
  "diagnostyka-komputerowa-warszawa": [
    "mechanik-warszawa-wlochy",
    "silnik",
    "elektryka",
    "wymiana-oleju-warszawa",
  ],
  "wymiana-oleju-warszawa": [
    "naprawa-zawieszenia-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "hamulce",
    "mechanik-warszawa-wlochy",
  ],
  "serwis-klimatyzacji-warszawa": [
    "naprawa-klimatyzacji",
    "diagnostyka-komputerowa-warszawa",
    "wymiana-oleju-warszawa",
    "mechanik-warszawa-wlochy",
  ],
  "hamulce-warszawa": [
    "naprawa-zawieszenia-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "mechanik-warszawa-wlochy",
  ],
  "naprawa-zawieszenia-warszawa": [
    "hamulce",
    "wymiana-oleju-warszawa",
    "mechanik-warszawa-wlochy",
  ],
  "wymiana-oleju-skrzynia-automatyczna-warszawa": [
    "wymiana-sprzegla-warszawa",
    "diagnostyka-komputerowa-warszawa",
    "wymiana-oleju-warszawa",
    "mechanik-warszawa-wlochy",
  ],
};

export const EXTRA_SEO_RELATED: Record<string, string[]> = {
  ...EXTRA_SEO_RELATED_BATCH1,
  ...EXTRA_SEO_RELATED_PARENT_UPDATES,
  ...EXTRA_SEO_RELATED_BATCH2,
  ...EXTRA_SEO_RELATED_BATCH3,
  ...EXTRA_SEO_RELATED_BATCH4,
  ...EXTRA_SEO_RELATED_BATCH5,
  ...EXTRA_SEO_RELATED_PARENT_UPDATES_BATCH5,
};

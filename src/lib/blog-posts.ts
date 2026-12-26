import { TIRE_PROMO_EXTRAS, TIRE_PROMO_LADDER } from "@/lib/tire-promo-prices";
import { getOilBrakePromoOffer, OIL_BRAKE_PROMO_CODE, OIL_BRAKE_PROMO_VALID_UNTIL } from "@/lib/oil-brake-promo";
import { acHookupPricePln, acR134aPer100gPln } from "@/lib/ac-recharge-prices";

const tyrePrices = TIRE_PROMO_LADDER.map(row => row.label + " — " + row.nowZl + " zł").join("; ");
const oilOffer = getOilBrakePromoOffer("oil_filter")!;
const brakePrices = ["brake_pads_front", "brake_disc_front", "brake_pads_rear", "brake_disc_rear"].map(id => getOilBrakePromoOffer(id)!.nowZl);
const oilPrice = oilOffer.nowZl;
const oilTerms = "kod " + OIL_BRAKE_PROMO_CODE + ", do " + OIL_BRAKE_PROMO_VALID_UNTIL;
const acPrice = "Podłączenie " + acHookupPricePln() + " zł; R134a " + acR134aPer100gPln() + " zł/100 g. Dostępność obsługi R1234yf potwierdź przed wizytą.";

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  /** Last content review (ISO) — used for “updated” signal */
  updatedAt?: string;
  excerpt: string;
  body: string;
  /** Editorial sections are real headings, not styling inferred from a paragraph. */
  sections?: { heading: string; paragraphs: string[]; bullets?: string[] }[];
  faq?: { q: string; a: string }[];
  category?: "tires" | "maintenance" | "brakes" | "diagnostics" | "customization" | "other";
  primaryCta?: { href: string; label: string };
  /** Related service / SEO page paths for internal linking */
  relatedHrefs?: { href: string; label: string }[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "kiedy-wymienic-olej",
    title: "Kiedy wymienić olej w silniku?",
    date: "2026-05-01",
    updatedAt: "2026-12-13",
    excerpt: `Jak dobrać interwał wymiany oleju i przygotować auto do serwisu.`,
    body: `Termin wymiany oleju zależy od zaleceń producenta, wersji silnika i warunków eksploatacji. Robocizna wymiany oleju i filtra w BESS MOTORS według aktualnej promocji: ${oilPrice} zł (${oilTerms}); materiały wyceniamy osobno.`,
    category: "maintenance",
    sections: [
      { heading: "Kiedy wymieniać olej?", paragraphs: [`Sprawdź instrukcję samochodu lub aktualny harmonogram producenta. Krótkie odcinki, częste zimne rozruchy i duże obciążenie mogą uzasadniać krótszy interwał. Sam kolor oleju nie wyznacza terminu wymiany.`] },
      { heading: "Dobór oleju i filtra", paragraphs: [`Podaj VIN i przebieg. Ważna jest wymagana aprobata producenta, a nie tylko lepkość. Ostateczną cenę materiałów i robocizny potwierdzamy przed pracą.`] },
      { heading: "Kiedy nie kontynuować jazdy?", paragraphs: [`Czerwona kontrolka ciśnienia oleju wymaga bezpiecznego zatrzymania i wyłączenia silnika zgodnie z instrukcją pojazdu. Nie zakładaj, że sama wymiana oleju usunie problem.`] },
    ],
    relatedHrefs: [
      {
        "href": "/wymiana-oleju#kalkulator-to",
        "label": "Kalkulator kosztu obsługi technicznej"
      },
      {
        "href": "/cennik",
        "label": "Cennik"
      }
    ],
  },
  {
    slug: "check-engine-co-robic",
    title: "Check Engine — co robić?",
    date: "2026-05-10",
    updatedAt: "2026-12-13",
    excerpt: `Co oznacza kontrolka Check Engine i kiedy trzeba przerwać jazdę?`,
    body: `Kontrolka Check Engine informuje o wykrytym problemie, ale nie wskazuje sama w sobie uszkodzonej części.`,
    category: "diagnostics",
    sections: [
      { heading: "Co zrobić po zapaleniu kontrolki?", paragraphs: [`Jeśli kontrolka miga, silnik pracuje nierówno, pojawiają się czerwone ostrzeżenia lub wyraźnie spada moc, zatrzymaj auto w bezpiecznym miejscu i skorzystaj z pomocy. W pozostałych przypadkach kieruj się instrukcją samochodu i umów diagnostykę.`] },
      { heading: "Na czym polega diagnostyka?", paragraphs: [`Odczyt kodów i dostępnych parametrów pomaga ustalić kierunek dalszych pomiarów. Kod nie dowodzi automatycznie uszkodzenia konkretnego czujnika. Zakres weryfikacji zależy od samochodu i objawów.`] },
    ],
    relatedHrefs: [
      {
        "href": "/diagnostyka-komputerowa-warszawa",
        "label": "Diagnostyka komputerowa"
      },
      {
        "href": "/diagnostyka-silnika-warszawa",
        "label": "Diagnostyka silnika"
      }
    ],
  },
  {
    slug: "program-polecen",
    title: "Program poleceń BESS MOTORS",
    date: "2026-05-20",
    excerpt: "Poleć znajomego i odbierz rabat.",
    body:
      "Poleć warsztat znajomemu — przy umawianiu wizyty podaj kod BessMotors. Aktualne promocje: olej, hamulce i klimatyzacja. Szczegóły na stronie /promocje.",
    relatedHrefs: [{ href: "/promocje", label: "Promocje" }],
  },
  {
    slug: "geometria-kol-kiedy",
    title: "Kiedy robić geometrię kół?",
    date: "2026-05-22",
    updatedAt: "2026-10-21",
    excerpt: "Objawy złej zbieżności i zużycia opon.",
    body:
      "Auto ściąga na bok, nierównomierne zużycie bieżnika albo świeża wymiana zawieszenia to sygnał, że kąty kół warto sprawdzić. BESS MOTORS nie wykonuje geometrii ani zbieżności. Robimy zawieszenie i opony, a ustawienie kątów trzeba zrobić w warsztacie, który ma stanowisko do geometrii.",
    relatedHrefs: [
      { href: "/naprawa-zawieszenia-warszawa", label: "Naprawa zawieszenia" },
      { href: "/wulkanizacja-warszawa", label: "Wulkanizacja" },
    ],
  },
  {
    slug: "serwis-klimatyzacji-porady",
    title: "Serwis klimatyzacji — kiedy i dlaczego?",
    date: "2026-05-24",
    updatedAt: "2026-12-13",
    excerpt: `Słabe chłodzenie, nieprzyjemny zapach i szczelność układu klimatyzacji.`,
    body: `Słabe chłodzenie lub nieprzyjemny zapach wymagają ustalenia przyczyny. ${acPrice}`,
    category: "maintenance",
    sections: [
      { heading: "Dlaczego klimatyzacja słabo chłodzi?", paragraphs: [`Przyczyną może być niedobór czynnika, nieszczelność, problem z przepływem powietrza, sterowaniem lub innym elementem układu. Uzupełnienie czynnika nie zastępuje diagnostyki.`] },
      { heading: "Jaki czynnik znajduje się w samochodzie?", paragraphs: [`Rodzaj i wymagana ilość czynnika wynikają z oznaczeń i danych producenta. Nie mieszamy czynników; dostępność i zakres obsługi potwierdzamy dla konkretnego auta.`] },
    ],
    relatedHrefs: [
      {
        "href": "/klimatyzacja",
        "label": "Serwis klimatyzacji"
      },
      {
        "href": "/naprawa-klimatyzacji",
        "label": "Diagnostyka i naprawa klimatyzacji"
      }
    ],
  },
  {
    slug: "wulkanizacja-sezonowa",
    title: "Wymiana opon — kiedy zmieniać sezon?",
    date: "2026-05-26",
    updatedAt: "2026-12-13",
    excerpt: `Jak zaplanować sezonową wymianę i sprawdzić cenę kompletu w BESS MOTORS.`,
    body: `Sezonową wymianę planuj według pogody, warunków drogowych i zaleceń dotyczących opon. Około +7°C jest wskazówką, nie sztywną granicą bezpieczeństwa.`,
    category: "tires",
    sections: [
      { heading: "Co sprawdzić przed sezonem?", paragraphs: [`Sprawdź stan bieżnika, uszkodzenia i zgodność rozmiarów z samochodem. Gdy opona traci ciśnienie lub ma widoczne uszkodzenie, nie kontynuuj jazdy bez oceny bezpieczeństwa.`] },
      { heading: "Cena kompletu", paragraphs: [`Aktualny cennik kompletu czterech opon: ${tyrePrices}. Ceny dla kompletu; indywidualne zlecenia wymagają potwierdzenia. RunFlat +${TIRE_PROMO_EXTRAS.runFlatPerWheelZl} zł/koło.`] },
    ],
    relatedHrefs: [
      {
        "href": "/wymiana-opon-warszawa#kalkulator-opon",
        "label": "Kalkulator wymiany opon"
      },
      {
        "href": "/sezonowa-wymiana-opon-warszawa",
        "label": "Sezonowa wymiana opon"
      },
      {
        "href": "/naprawa-opon-warszawa",
        "label": "Naprawa opon"
      }
    ],
  },
  {
    slug: "ile-kosztuje-wymiana-oleju",
    title: "Ile kosztuje wymiana oleju w Warszawie? (2026)",
    date: "2026-08-17",
    updatedAt: "2026-12-13",
    excerpt: `Robocizna wymiany oleju i filtra w BESS MOTORS: ${oilPrice} zł (${oilTerms}). Części dobieramy po VIN.`,
    body: `W BESS MOTORS przy Alei Krakowskiej 48/52 robocizna wymiany oleju i filtra według aktualnej oferty kosztuje ${oilPrice} zł (${oilTerms}). Olej i filtr są materiałami wycenianymi osobno.`,
    category: "maintenance",
    sections: [
      { heading: "Co obejmuje robocizna?", paragraphs: [`Wymiana oleju i filtra zgodnie z wymaganiami samochodu oraz kontrola po wykonaniu usługi. Zakres prac potwierdzamy przed naprawą.`] },
      { heading: "Jak policzyć wymianę dodatkowych filtrów?", paragraphs: [`Kalkulator obsługi technicznej pozwala zaznaczyć filtr powietrza, kabinowy i paliwa. Filtr oleju jest już uwzględniony w pozycji robocizny wymiany oleju; cena samych części zależy od samochodu.`] },
      { heading: "Co przygotować do wyceny?", paragraphs: [`Podaj VIN, przebieg i listę potrzebnych prac. Jeśli masz własny olej lub filtry, podaj ich specyfikację i numery. Potwierdzimy zgodność, cenę i termin.`] },
    ],
    faq: [
      {
        "q": "Czy podana cena obejmuje olej i filtr?",
        "a": "Nie. To stawka robocizny zgodnie z warunkami promocji; materiały są wyceniane osobno."
      },
      {
        "q": "Czy można zlecić także wymianę pozostałych filtrów?",
        "a": "Tak. Wybierz potrzebne prace w kalkulatorze; zakres, części i cenę potwierdzamy przed wizytą."
      }
    ],
    relatedHrefs: [
      {
        "href": "/wymiana-oleju#kalkulator-to",
        "label": "Oblicz koszt wymiany oleju i filtrów"
      },
      {
        "href": "/wymiana-filtrow-warszawa",
        "label": "Wymiana filtrów"
      },
      {
        "href": "/booking",
        "label": "Umów wizytę"
      }
    ],
  },
  {
    slug: "kiedy-zmieniac-klocki",
    title: "Kiedy zmieniać klocki hamulcowe? Objawy i cena robocizny",
    date: "2026-08-17",
    updatedAt: "2026-12-13",
    excerpt: `Objawy zużycia hamulców i aktualne stawki robocizny z kodem ${OIL_BRAKE_PROMO_CODE}.`,
    body: `Nie ma jednego przebiegu, przy którym wszystkie klocki wymagają wymiany. Oceniamy grubość, stan tarcz i działanie hamulców, a nie wyłącznie liczbę kilometrów.`,
    category: "brakes",
    sections: [
      { heading: "Objawy wymagające kontroli", paragraphs: [`Pisk, metaliczny odgłos, ściąganie podczas hamowania, drgania lub komunikat o zużyciu mogą oznaczać problem z hamulcami. Objawy nie zawsze wynikają z samych klocków. Przy wyraźnym spadku skuteczności hamowania, wycieku lub czerwonym ostrzeżeniu zatrzymaj auto bezpiecznie i nie kontynuuj jazdy.`] },
      { heading: "Klocki czy komplet tarcz i klocków?", paragraphs: [`Zakres ustalamy po kontroli obu osi. Tarcze muszą spełniać wymagania producenta; sprawdzamy m.in. zużycie i stan powierzchni.`] },
      { heading: "Aktualna robocizna w BESS MOTORS", paragraphs: [`Oferta z ${oilTerms}: klocki przód ${brakePrices[0]} zł; tarcze i klocki przód ${brakePrices[1]} zł; klocki tył ${brakePrices[2]} zł; tarcze i klocki tył ${brakePrices[3]} zł. Części i ewentualny dodatkowy zakres ustalamy osobno.`] },
    ],
    relatedHrefs: [
      {
        "href": "/hamulce#bmw-x7",
        "label": "Dokumentacja hamulców BMW X7"
      },
      {
        "href": "/wymiana-klockow-hamulcowych-warszawa",
        "label": "Wymiana klocków"
      },
      {
        "href": "/hamulce",
        "label": "Serwis hamulców"
      }
    ],
  },
  {
    slug: "nabijanie-klimatyzacji-cena-warszawa",
    title: "Nabijanie klimatyzacji — cena Warszawa 2026",
    date: "2026-08-17",
    updatedAt: "2026-12-13",
    excerpt: `${acPrice}`,
    body: `Cena uzupełnienia czynnika zależy od rodzaju i ilości czynnika oraz stanu układu. ${acPrice}`,
    category: "maintenance",
    sections: [
      { heading: "Co wpływa na koszt?", paragraphs: [`Podłączenie urządzenia i uzupełniany czynnik są odrębnymi pozycjami. Naprawa nieszczelności i inne prace nie wchodzą automatycznie w tę kwotę.`] },
      { heading: "R134a czy R1234yf?", paragraphs: [`Sprawdź oznaczenie producenta pojazdu. Czynników nie należy mieszać ani dobierać na podstawie samego rocznika. Przed przyjazdem potwierdź możliwość obsługi danego czynnika.`] },
      { heading: "Jak uzyskać wycenę i termin?", paragraphs: [`Podaj model, rocznik, rodzaj czynnika i objawy. Jeśli klimatyzacja przestała chłodzić po niedawnej obsłudze, potrzebna może być kontrola nieszczelności zamiast kolejnego uzupełnienia.`] },
    ],
    relatedHrefs: [
      {
        "href": "/klimatyzacja",
        "label": "Cennik klimatyzacji"
      },
      {
        "href": "/naprawa-klimatyzacji",
        "label": "Naprawa klimatyzacji"
      }
    ],
  },
  {
    slug: "kiedy-zmieniac-opony-na-zimowe",
    title: "Kiedy zmieniać opony na zimowe w Warszawie?",
    date: "2026-10-21",
    updatedAt: "2026-12-13",
    excerpt: `Kiedy zaplanować zmianę opon, jak sprawdzić rozmiar i obliczyć koszt kompletu.`,
    body: `Termin wymiany opon zimowych dostosuj do warunków drogowych, temperatur i zaleceń producenta. Wskazówka około +7°C pomaga planować wizytę, ale nie zastępuje oceny sytuacji.`,
    category: "tires",
    sections: [
      { heading: "Rozmiar i stan opon", paragraphs: [`Odczytaj oznaczenie rozmiaru z boku opony. Jeśli auto ma inne rozmiary na obu osiach, podaj oba. Sprawdź bieżnik i widoczne uszkodzenia.`] },
      { heading: "Cena wymiany czterech opon", paragraphs: [`${tyrePrices}. Wymiana kompletu z wyważaniem. RunFlat +${TIRE_PROMO_EXTRAS.runFlatPerWheelZl} zł/koło, tylko za obsługę lub demontaż czujnika TPMS +${TIRE_PROMO_EXTRAS.tpmsPerWheelZl} zł/koło, utylizacja ${TIRE_PROMO_EXTRAS.disposalPerWheelZl} zł/koło, jeśli zamawiasz te dodatki.`] },
      { heading: "Oblicz koszt i umów wizytę", paragraphs: [`W kalkulatorze wybierz rozmiar oraz dodatki. Dla pojedynczych kół lub niestandardowej konfiguracji potwierdzimy indywidualną cenę.`] },
    ],
    relatedHrefs: [
      {
        "href": "/wymiana-opon-warszawa#kalkulator-opon",
        "label": "Kalkulator wymiany opon"
      },
      {
        "href": "/sezonowa-wymiana-opon-warszawa",
        "label": "Sezonowa wymiana"
      },
      {
        "href": "/wulkanizacja-warszawa",
        "label": "Wulkanizacja"
      }
    ],
  },
  {
    slug: "wymiana-rozrzadu-ile-trwa",
    title: "Ile trwa wymiana rozrządu? Zwykle 1–2 dni robocze",
    date: "2026-10-21",
    updatedAt: "2026-12-22",
    excerpt:
      "Ile trwa wymiana paska, a ile łańcucha rozrządu? Zwykle 1–2 dni robocze. Zobacz, co wpływa na czas pracy, odbiór auta i wycenę w Warszawie.",
    primaryCta: { href: "/wymiana-rozrzadu-warszawa", label: "Wymiana rozrządu w Warszawie — wycena i termin" },
    body: "Na wymianę rozrządu w warsztacie często trzeba przewidzieć 1–2 dni robocze. Termin odbioru zależy od wersji silnika, dostępu do rozrządu i dostępności części. W BESS MOTORS w Warszawie Włochach wstępny zakres i termin ustalamy po VIN.",
    category: "maintenance",
    sections: [
      {
        "heading": "Pasek czy łańcuch — od czego zależy czas?",
        "paragraphs": [],
        "bullets": [
          "W niektórych silnikach dostęp do paska jest stosunkowo prosty, w innych trzeba zdemontować więcej osprzętu.",
          "Wymiana łańcucha może wymagać dodatkowego demontażu i dokładnej kontroli elementów napędu.",
          "Gdy zalecana jest wymiana pompy wody, rolek albo napinaczy, zakres ustalamy przed rozpoczęciem pracy.",
          "Przy zapieczonych śrubach, uszkodzeniach lub braku części termin może się wydłużyć."
        ]
      },
      {
        heading: "Czas robocizny a czas, przez który auto zostaje w warsztacie",
        paragraphs: [
          "Godziny pracy mechanika to nie to samo co czas od przyjęcia samochodu do odbioru. Oprócz samego montażu trzeba uwzględnić przygotowanie stanowiska, demontaż osprzętu, dostępność odpowiednich części i kontrolę po złożeniu auta.",
          "Jeśli potrzebujesz auta na konkretną godzinę, zapytaj przed przyjazdem o przewidywany czas odbioru. Podanie VIN wcześniej pozwala ustalić konstrukcję rozrządu i przygotować odpowiedni zestaw części."
        ]
      },
      {
        "heading": "Co obejmuje wstępna wycena?",
        "paragraphs": [
          "Najpierw sprawdzamy markę, model, rocznik, silnik i VIN. Ustalamy zestaw części, wymagane procedury producenta oraz przewidywany czas robocizny. Cena części i robocizny zależy od konkretnego silnika; nie podajemy jednej kwoty dla wszystkich samochodów."
        ]
      },
      {
        "heading": "Czy samochód można odebrać tego samego dnia?",
        "paragraphs": [
          "Nie należy zakładać tego bez potwierdzenia terminu. Przy prostszych konstrukcjach bywa to możliwe, lecz przy szerszym zakresie lub oczekiwaniu na części samochód może pozostać w warsztacie dłużej."
        ]
      },
      {
        "heading": "Jak przygotować zapytanie?",
        "paragraphs": [
          "Prześlij VIN, aktualny przebieg i informację, czy wymiana ma charakter profilaktyczny, czy pojawiły się objawy problemu. Jeśli masz już kupiony zestaw rozrządu, podaj jego producenta i numery elementów — sprawdzimy możliwość montażu."
        ]
      },
      {
        "heading": "Gdzie wykonać wymianę rozrządu w Warszawie?",
        "paragraphs": [
          "BESS MOTORS, Aleja Krakowska 48/52, Warszawa Włochy. Oferujemy ocenę zakresu i indywidualną wycenę przed naprawą. Telefon +48 791 257 229. Umówienie terminu i potwierdzenie dostępności części przed przyjazdem ułatwia planowanie usługi."
        ]
      }
    ],
    faq: [
      { q: "Ile trwa wymiana paska rozrządu?", a: "Czas zależy od silnika i dostępu do napędu rozrządu. W prostszych konstrukcjach odbiór tego samego dnia bywa możliwy po uzgodnieniu; dokładny termin potwierdzamy po VIN i sprawdzeniu dostępności części." },
      { q: "Czy wymiana łańcucha rozrządu trwa dłużej niż paska?", a: "Może trwać dłużej, jeśli wymaga szerszego demontażu i dodatkowej kontroli napędu. Sam rodzaj rozrządu nie wystarcza do ustalenia czasu pracy; potrzebna jest wersja silnika." },
      { q: "Czy muszę zostawić samochód na noc?", a: "Często należy zaplanować 1–2 dni robocze, ale nie jest to gwarantowany termin. Odbiór ustalamy z klientem po potwierdzeniu zakresu i części." },
    ],
    relatedHrefs: [
      { href: "/wymiana-rozrzadu-warszawa", label: "Wymiana rozrządu Warszawa" },
      { href: "/wymiana-rozrzadu-warszawa#cena-uslugi", label: "Ceny robocizny za wymianę paska i łańcucha" },
      { href: "/diagnostyka-silnika-warszawa", label: "Diagnostyka silnika" },
      { href: "/booking", label: "Umów termin po wycenie" },
    ],
  },
  {
    slug: "diagnostyka-elektryki-objawy",
    title: "Problemy z elektryką w aucie — objawy i diagnostyka",
    date: "2026-10-21",
    updatedAt: "2026-10-21",
    excerpt:
      "Słaby rozruch, lampa ładowania, rozładowany akumulator — jak wygląda diagnostyka elektryki w BESS MOTORS.",
    body: `Problemy z elektryką samochodową bywają mylące: raz nie odpala, innym razem gasną światła albo pada akumulator po weekendzie.

Co sprawdzamy
• stan i pojemność akumulatora
• układ ładowania (alternator)
• rozrusznik i podstawowe obwody
• odczyt dostępnych kodów — w zakresie sprzętu warsztatu

Nie obiecujemy „pełnej diagnostyki wszystkich modułów za darmo”. Najpierw test, potem wycena naprawy.

Umów diagnostykę
Aleja Krakowska 48/52, Warszawa Włochy · +48 791 257 229.`,
    relatedHrefs: [
      { href: "/diagnostyka-elektryki-samochodowej-warszawa", label: "Diagnostyka elektryki" },
      { href: "/wymiana-akumulatora-warszawa", label: "Wymiana akumulatora" },
      { href: "/wymiana-alternatora-warszawa", label: "Wymiana alternatora" },
    ],
  },
  {
    "slug": "jak-przygotowac-auto-do-montazu-carplay",
    "title": "Jak przygotować samochód do montażu CarPlay lub Android Auto?",
    "date": "2026-12-13",
    "category": "customization",
    "excerpt": "Jakie dane i zdjęcia systemu multimedialnego przygotować przed wyceną CarPlay lub Android Auto.",
    "body": "Przed zakupem modułu lub ekranu warto ustalić wersję fabrycznego systemu multimedialnego. Marka i rocznik nie zawsze wystarczą, ponieważ ten sam model samochodu może mieć kilka wersji wyposażenia.",
    "sections": [
      {
        "heading": "Co sprawdzić w menu samochodu?",
        "paragraphs": [
          "Zrób zdjęcie ekranu głównego oraz ekranu informacji o wersji systemu, jeśli jest dostępny. Nie publikuj danych właściciela, zapisanych adresów, numeru VIN ani innych identyfikatorów. Do prywatnej wyceny można przekazać potrzebne dane bezpośrednio warsztatowi."
        ]
      },
      {
        "heading": "Moduł, kodowanie czy inny ekran?",
        "paragraphs": [
          "Dobór rozwiązania zależy od sprzętu i oprogramowania. Nie każdy samochód pozwala aktywować funkcje samym kodowaniem. W innych można rozważyć zgodny moduł współpracujący z fabrycznym ekranem. Przed zakupem trzeba potwierdzić funkcje, sterowanie i zgodność."
        ]
      },
      {
        "heading": "Jak przygotować zapytanie o montaż?",
        "paragraphs": [
          "Podaj markę, model, rocznik, rodzaj telefonu i oczekiwania: CarPlay lub Android Auto, połączenie przewodowe lub bezprzewodowe, zachowanie fabrycznego ekranu i sterowania. Zobacz przykłady na stronie usługi i poproś o indywidualną wycenę."
        ]
      }
    ],
    "primaryCta": {
      "href": "/montaz-apple-carplay-warszawa",
      "label": "Sprawdź montaż i zapytaj o zgodność"
    },
    "relatedHrefs": [
      {
        "href": "/montaz-apple-carplay-warszawa",
        "label": "Apple CarPlay i Android Auto"
      },
      {
        "href": "/gallery",
        "label": "Galeria prac BESS MOTORS"
      }
    ]
  },
  {
    "slug": "jak-zaplanowac-gwiezdna-podsufitke",
    "title": "Jak zaplanować projekt gwiezdnej podsufitki przed montażem?",
    "date": "2026-12-13",
    "category": "customization",
    "excerpt": "Jak wybrać efekt gwiazd, rozmieszczenie punktów i przygotować informacje o dachu samochodu.",
    "body": "Efekt gwiezdnego nieba warto zaplanować razem z warsztatem, zanim zamówi się zestaw światłowodowy. Liczba punktów, sposób świecenia i konstrukcja dachu decydują o zakresie projektu.",
    "sections": [
      {
        "heading": "Najpierw konstrukcja dachu",
        "paragraphs": [
          "Podaj model i rocznik auta oraz informację o szyberdachu lub dachu panoramicznym. Wykonanie wymaga oceny miejsca, mocowań, kurtyn powietrznych i instalacji. Sam wygląd przykładowego projektu nie potwierdza zgodności z innym autem."
        ]
      },
      {
        "heading": "Rozmieszczenie i efekt światła",
        "paragraphs": [
          "Możesz określić oczekiwaną gęstość, kolor, migotanie lub efekt komet. Funkcje te zależą od konkretnego zestawu. Schemat jest punktem wyjścia do rozmowy, a nie projektem wykonawczym."
        ]
      },
      {
        "heading": "Jak przygotować zdjęcia do wyceny?",
        "paragraphs": [
          "Prześlij prywatnie zdjęcie podsufitki i przykładową inspirację. Usuń z fotografii dane osobowe i identyfikatory. Cena i czas montażu wymagają uzgodnienia po ocenie samochodu."
        ]
      }
    ],
    "primaryCta": {
      "href": "/gwiezdne-niebo-w-samochodzie-warszawa",
      "label": "Zobacz realizację i zaplanuj efekt"
    },
    "relatedHrefs": [
      {
        "href": "/gwiezdne-niebo-w-samochodzie-warszawa#mercedes-amg-g63",
        "label": "Zdjęcia Mercedes-AMG G 63"
      },
      {
        "href": "/oswietlenie-ambientowe-samochodu-warszawa",
        "label": "Oświetlenie ambientowe"
      }
    ]
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

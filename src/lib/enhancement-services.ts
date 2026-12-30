/**
 * New BESS MOTORS service areas confirmed by owner, November 2026.
 * Original owner-supplied ambient lighting photos are included in the
 * gallery. Other services stay without photos until original files arrive.
 * No invented client examples, fixed prices or performance guarantees.
 *
 * Polish content is the canonical SEO source. UI navigation remains localized.
 */
import { AMBIENT_LIGHTING_PHOTOS, SOUNDPROOFING_PHOTOS, CARPLAY_ANDROID_AUTO_PHOTOS, STAR_HEADLINER_PHOTOS, type EnhancementPhoto } from "./enhancement-gallery";

export type EnhancementCategory = "lighting" | "upholstery" | "exterior" | "comfort" | "multimedia" | "detailing";
export type EnhancementFaq = { question: string; answer: string };
export type EnhancementService = {
  slug: string;
  title: string;
  titleRu: string;
  metaTitle: string;
  metaDescription: string;
  category: EnhancementCategory;
  intro: string;
  explanation: string;
  scope: string[];
  preparation: string[];
  faq: EnhancementFaq[];
  keywords: string[];
  /** Owner-supplied illustrative photos, with dimensions for accurate mobile layout. */
  photos?: readonly EnhancementPhoto[];
};

export const ENHANCEMENT_HUB_SLUG = "personalizacja-samochodu-warszawa";

export const enhancementCategoryLabels: Record<EnhancementCategory,string> = {
  lighting: "Oświetlenie wnętrza",
  upholstery: "Tapicerstwo samochodowe",
  exterior: "Stylizacja nadwozia",
  comfort: "Komfort we wnętrzu",
  multimedia: "Multimedia",
  detailing: "Pielęgnacja wnętrza",
};

export const enhancementServices: EnhancementService[] = [
  {
    slug: "gwiezdne-niebo-w-samochodzie-warszawa",
    title: "Montaż gwiezdnego nieba w podsufitce samochodu",
    titleRu: "Установка звёздного неба в потолок автомобиля",
    metaTitle: "Montaż gwiezdnego nieba w samochodzie Warszawa | BESS MOTORS",
    metaDescription: "Gwiezdna podsufitka w samochodzie – montaż światłowodów w Warszawie Włochy. Zobacz efekty, wybierz projekt i sprawdź, od czego zależy cena montażu.",
    category: "lighting",
    intro: "Marzysz o efekcie rozgwieżdżonego nieba nad fotelami? BESS MOTORS w Warszawie Włochy oferuje dobór i montaż światłowodowego oświetlenia podsufitki. Zobacz zdjęcia gotowego efektu, przygotowania podsufitki i testów włókien. Zakres i wycenę uzgadniamy dla konkretnego samochodu.",
    explanation: "Gwiezdne niebo to dekoracyjne punkty świetlne tworzone za pomocą włókien światłowodowych w podsufitce auta. Instalacja może wymagać demontażu podsufitki i części osłon, przygotowania punktów oraz poprowadzenia wiązek do źródła światła. Przed montażem sprawdzamy konstrukcję dachu, dostęp do instalacji, elementy bezpieczeństwa (w tym kurtyny powietrzne) oraz możliwości bezpiecznego zasilania. Liczbę punktów, kolory i tryby świecenia potwierdzamy dopiero po doborze zestawu. Zdjęcia pokazują przykładowy efekt i etapy wykonania, bez deklaracji identycznego rezultatu w każdym aucie.",
    scope: [
      "Ocena podsufitki, instalacji, miejsca na moduł światła i warunków bezpiecznego montażu",
      "Ustalenie liczby i rozmieszczenia punktów świetlnych do projektu",
      "Demontaż potrzebnych elementów wnętrza i przygotowanie podsufitki",
      "Rozprowadzenie światłowodów, montaż źródła światła i bezpieczne prowadzenie przewodów",
      "Montaż podsufitki, sprawdzenie świecenia i kontrola elementów wnętrza po pracach",
    ],
    preparation: [
      "Prześlij markę, model, rok produkcji i zdjęcie podsufitki samochodu.",
      "Napisz, czy podsufitka ma szyberdach albo dach panoramiczny, i jaki efekt Cię interesuje.",
      "Podaj oczekiwaną liczbę punktów, kolory lub przykładowe zdjęcie inspiracji; możliwości potwierdzimy po ocenie auta.",
    ],
    faq: [
      { question: "Gdzie w Warszawie zamontować gwiezdne niebo w samochodzie?", answer: "W BESS MOTORS przy Alei Krakowskiej 48/52, Warszawa Włochy, można zapytać o montaż światłowodowego gwiezdnego nieba. Podaj model auta i zdjęcia podsufitki, a sprawdzimy możliwość wykonania i zakres prac." },
      { question: "Czy można zrobić gwiezdne niebo w samochodzie z panoramicznym dachem?", answer: "To zależy od ilości miejsca, budowy podsufitki, kurtyn powietrznych i sposobu jej demontażu. Zgodność potwierdzamy indywidualnie po sprawdzeniu samochodu." },
      { question: "Ile kosztuje gwiezdne niebo w podsufitce auta?", answer: "Cena zależy m.in. od modelu, konstrukcji podsufitki, liczby punktów, zestawu i zakresu prac. Nie podajemy jednej ceny bez ustalenia specyfikacji." },
      { question: "Jak długo trwa montaż światłowodów w podsufitce?", answer: "Czas zależy od demontażu, liczby punktów i stopnia skomplikowania projektu. Termin i przewidywany czas ustalamy po ocenie samochodu." },
      { question: "Czy można wybrać kolory, migotanie i rozmieszczenie gwiazd?", answer: "Projekt rozmieszczenia omawiamy przed montażem. Funkcje zmiany kolorów, regulacji jasności i migotania są zależne od wybranego zestawu, dlatego ustalamy je przed zamówieniem części." },
      { question: "Czy montaż wpływa na kurtyny powietrzne i bezpieczeństwo auta?", answer: "Przed pracą oceniamy przebieg kurtyn, wiązek i mocowań. Nie prowadzimy włókien ani przewodów w sposób kolidujący z elementami bezpieczeństwa; jeśli nie da się zapewnić prawidłowego montażu, uzgadniamy zmianę projektu." },
    ],
    keywords: [
      "gwiezdne niebo samochód Warszawa",
      "montaż gwiezdnego nieba Warszawa",
      "podsufitka gwiezdne niebo Warszawa",
      "światłowody w podsufitce auta",
      "starlight headliner Warszawa",
      "montaż światłowodów w podsufitce samochodu Warszawa",
      "świecąca podsufitka samochodu Warszawa Włochy",
      "звёздное небо в машине Варшава",
    ],
    photos: STAR_HEADLINER_PHOTOS,
  },
  {
    slug: "oswietlenie-ambientowe-samochodu-warszawa",
    title: "Montaż uniwersalnego oświetlenia ambientowego LED",
    titleRu: "Установка амбиентной подсветки",
    metaTitle: "Montaż Ambient LED w samochodzie Warszawa | BESS MOTORS",
    metaDescription: "Ambient LED i uniwersalne podświetlenie wnętrza samochodu w Warszawie: drzwi, deska, konsola, nogi. Zdjęcia efektów, wycena po sprawdzeniu auta. BESS MOTORS.",
    category: "lighting",
    intro: "Uniwersalne oświetlenie ambientowe LED może całkowicie zmienić atmosferę wnętrza. W BESS MOTORS w Warszawie pomagamy dobrać i zamontować podświetlenie deski, drzwi, konsoli i przestrzeni na nogi. Zobacz galerię przykładowych efektów w różnych kolorach i konfiguracjach.",
    explanation: "Zestawy uniwersalne dobieramy do budowy konkretnego samochodu. Przed montażem sprawdzamy przestrzeń na listwy LED, przebieg przewodów i bezpieczny sposób zasilania. W zależności od zestawu można omówić zmianę kolorów i jasności, podświetlenie boczków drzwi, konsoli, podnóżków lub dekoracyjnych detali. Zakres uzgadniamy po ocenie wnętrza i wyposażenia.",
    scope: ["Podświetlenie dekoracyjne deski rozdzielczej i konsoli", "Oświetlenie boczków drzwiowych lub przestrzeni na nogi", "Dobór kolorystyki, jasności i sterowania do zestawu", "Montaż zestawów ambient LED po potwierdzeniu zgodności z autem"],
    preparation: ["Podaj markę, model, rocznik oraz zdjęcia kabiny.", "Napisz, które strefy chcesz podświetlić.", "Przed wykonaniem ustalimy sposób montażu, zakres i wycenę."],
    faq: [
      { question: "Czy można dodać ambient light do auta bez fabrycznej instalacji?", answer: "Możliwość montażu zestawu uniwersalnego zależy od wnętrza i sposobu poprowadzenia instalacji. Najpierw potrzebujemy danych samochodu oraz wybranych stref podświetlenia." },
      { question: "Czy światło będzie regulowane?", answer: "To zależy od wybranego zestawu i sterownika. Opcje kolorów i regulacji ustalamy przed zamówieniem elementów." },
      { question: "Czy trzeba demontować elementy tapicerki?", answer: "Zakres demontażu ustala się na podstawie konkretnego modelu i sposobu montażu. Unikamy obietnic montażu bez demontażu przed oględzinami." },
      { question: "Gdzie w Warszawie zamontować uniwersalne podświetlenie LED i ambient light?", answer: "BESS MOTORS przy Alei Krakowskiej 48/52 w Warszawie Włochy przyjmuje zapytania o montaż uniwersalnych zestawów ambient LED. Prześlij markę, model, rocznik i zdjęcia wnętrza, aby sprawdzić możliwość instalacji." },
      { question: "Czym różni się uniwersalny zestaw LED od fabrycznego ambient light?", answer: "Zestaw uniwersalny jest dobierany i montowany dodatkowo, bez zakładania obecności fabrycznej instalacji. Sposób sterowania, widoczność listew i zakres podświetlenia zależą od zestawu oraz budowy konkretnego wnętrza." },
      { question: "Ile kosztuje montaż ambient light w Warszawie?", answer: "Cena zależy od zestawu, liczby stref, konstrukcji wnętrza i zakresu demontażu. Podaj model auta, strefy i oczekiwany sposób sterowania, aby otrzymać indywidualną wycenę." },
      { question: "Ile trwa montaż oświetlenia ambientowego?", answer: "Czas zależy od liczby stref i dostępu do elementów wnętrza oraz instalacji. Przewidywany termin odbioru ustalamy po sprawdzeniu auta i zestawu." },
    ],
    keywords: ["ambient light Warszawa", "uniwersalne oświetlenie ambientowe", "montaż LED wnętrza samochodu", "podświetlenie drzwi Warszawa", "podświetlenie deski rozdzielczej", "подсветка салона"],
    photos: AMBIENT_LIGHTING_PHOTOS,
  },
  {
    slug: "wygluszenie-samochodu-warszawa",
    title: "Wygłuszenie i wyciszenie samochodu",
    titleRu: "Шумоизоляция автомобиля",
    metaTitle: "Wygłuszenie samochodu Warszawa | BESS MOTORS",
    metaDescription: "Wygłuszenie i wyciszenie samochodu Warszawa: drzwi, boczki, bagażnik i maty akustyczne. Galeria etapów prac, indywidualna wycena BESS MOTORS Włochy.",
    category: "comfort",
    intro: "Chcesz ograniczyć hałas dobiegający do kabiny podczas jazdy, drgania elementów wnętrza lub poprawić komfort słuchania muzyki? W BESS MOTORS możesz zapytać o wygłuszenie wybranych stref samochodu albo zaplanować szerszą izolację akustyczną.",
    explanation: "Każdy model auta ma inne źródła hałasu i budowę tapicerki. Dobór materiałów tłumiących drgania oraz pochłaniających dźwięk zależy od konstrukcji drzwi, podłogi i bagażnika, dostępnego miejsca oraz bezpiecznego demontażu. Nie obiecujemy określonej redukcji hałasu bez pomiaru i sprawdzenia konkretnego pojazdu.",
    scope: [
      "Wyciszenie drzwi i boczków – zakres po ocenie konstrukcji",
      "Wygłuszenie bagażnika i nadkoli od wewnątrz – po weryfikacji auta",
      "Izolacja podłogi i wybranych elementów wnętrza, jeśli dostęp do nich jest możliwy",
      "Dobór mat tłumiących drgania i materiałów akustycznych do danej strefy",
      "Przygotowanie etapowej lub indywidualnej wyceny bez z góry narzuconych pakietów",
    ],
    preparation: [
      "Podaj markę, model, rocznik oraz wersję nadwozia.",
      "Opisz, czy przeszkadza Ci szum opon, dźwięk z zewnątrz, rezonans drzwi czy drgania wnętrza.",
      "Wskaż strefy, które chcesz wygłuszyć, i prześlij zdjęcia, jeśli masz konkretny projekt.",
    ],
    faq: [
      { question: "Czy można wygłuszyć tylko drzwi albo bagażnik?", answer: "Taką opcję można ustalić indywidualnie. Nie każda strefa jest równie łatwo dostępna; najpierw sprawdzamy konstrukcję auta i cel prac." },
      { question: "Czy wygłuszenie całkowicie usunie hałas z samochodu?", answer: "Nie. Hałas w kabinie zależy od źródła dźwięku, prędkości, opon, konstrukcji auta oraz zakresu użytych materiałów. Nie deklarujemy z góry konkretnej liczby decybeli." },
      { question: "Czy wygłuszenie wpływa na masę pojazdu?", answer: "Dodatkowe materiały mają określoną masę. Ilość i lokalizację ustalamy przed montażem, uwzględniając elementy bezpieczeństwa i dostęp do instalacji." },
      { question: "Ile kosztuje wygłuszenie auta w Warszawie?", answer: "Nie podajemy stałej ceny bez poznania modelu, zakresu demontażu i planowanych materiałów. Po ustaleniu stref prac przygotujemy indywidualną wycenę." },
      { question: "Gdzie w Warszawie Włochy zlecić wygłuszenie drzwi lub bagażnika?", answer: "BESS MOTORS, Aleja Krakowska 48/52 w Warszawie Włochy, przygotowuje indywidualne wyceny wygłuszenia drzwi, boczków, bagażnika i wybranych stref kabiny po sprawdzeniu auta." },
      { question: "Co lepiej wygłuszyć najpierw: drzwi, nadkola czy podłogę?", answer: "To zależy od źródła hałasu i konstrukcji samochodu. Po rozmowie o szumie opon, rezonansie drzwi lub drganiach wnętrza ustalamy, które strefy warto sprawdzić i czy etapowy montaż ma sens." },
      { question: "Ile trwa wygłuszenie samochodu?", answer: "Czas zależy od liczby stref, demontażu i doboru materiałów. Wygłuszenie pojedynczych drzwi i szerszy projekt nie mają jednego wspólnego terminu; ustalamy go po ocenie auta." },
    ],
    photos: SOUNDPROOFING_PHOTOS,
    keywords: ["wygłuszenie samochodu Warszawa", "wyciszenie auta Warszawa", "wygłuszenie drzwi samochodu Warszawa", "wygłuszenie bagażnika", "maty antywibracyjne", "izolacja akustyczna samochodu", "шумоизоляция автомобиля Варшава"],
  },
  {
    slug: "obszywanie-kierownicy-warszawa",
    title: "Obszywanie kierownicy samochodowej",
    titleRu: "Перетяжка руля",
    metaTitle: "Obszywanie kierownicy Warszawa – renowacja i personalizacja",
    metaDescription: "Obszywanie i personalizacja kierownicy samochodowej w Warszawie. Dobór materiału oraz indywidualnego wykończenia po sprawdzeniu kierownicy. BESS MOTORS Włochy.",
    category: "upholstery",
    intro: "Wytarta, śliska lub uszkodzona okładzina kierownicy wpływa na wygląd i odczucia z jazdy. Obszycie pozwala odświeżyć jej powierzchnię i dopasować stylistykę do wnętrza.",
    explanation: "Przy planowaniu obszycia ważne są kształt wieńca, stan obecnej powłoki, miejsce na szwy i wybrany materiał. Nie każda kierownica wymaga identycznego przygotowania. Elementy związane z poduszką powietrzną i przyciskami wymagają szczególnej ostrożności.",
    scope: ["Ocena stanu powierzchni i kształtu wieńca", "Dobór materiału, przeszyć i koloru nici", "Przygotowanie zakresu obszycia po oględzinach", "Uzgodnienie demontażu i ponownego montażu, jeżeli potrzebne"],
    preparation: ["Prześlij zdjęcie kierownicy z kilku stron.", "Podaj markę, model i rocznik samochodu.", "Wybierz preferowany wygląd i materiał do omówienia."],
    faq: [
      { question: "Czy mogę wybrać kolor nici?", answer: "Takie wykończenie można omówić przy przygotowaniu indywidualnego zamówienia. Dostępność konkretnego materiału potwierdzimy przed wykonaniem pracy." },
      { question: "Czy obszycie wymaga zdjęcia kierownicy?", answer: "Sposób wykonania zależy od konstrukcji i stanu elementu. Decyzję podejmujemy po sprawdzeniu samochodu." },
      { question: "Jak otrzymać wycenę?", answer: "Prześlij zdjęcia kierownicy, model auta i oczekiwany efekt. Cenę i termin ustalimy indywidualnie." },
      { question: "Ile kosztuje obszycie kierownicy w Warszawie i ile trwa?", answer: "Cena i czas zależą od kształtu kierownicy, stanu podłoża, materiału, szwu i zakresu demontażu. Prześlij zdjęcia i dane auta, aby ustalić wycenę oraz termin." },
    ],
    keywords: ["obszywanie kierownicy Warszawa", "przeszywanie kierownicy", "tapicer kierownic samochodowych"],
  },
  {
    slug: "obszywanie-foteli-samochodowych-warszawa",
    title: "Obszywanie foteli samochodowych",
    titleRu: "Перетяжка сидений",
    metaTitle: "Obszywanie foteli samochodowych Warszawa",
    metaDescription: "Obszywanie i odświeżanie tapicerki foteli samochodowych. Indywidualny dobór materiału i zakresu prac. BESS MOTORS, Aleja Krakowska 48/52, Warszawa.",
    category: "upholstery",
    intro: "Tapicerka foteli zużywa się od codziennego użytkowania. Zmiana obszycia może dotyczyć wybranego siedziska, oparcia lub większej części kompletu foteli.",
    explanation: "Zakres prac zależy od stanu poszycia i pianek oraz konstrukcji fotela. W autach z poduszkami bocznymi, czujnikami zajętości lub podgrzewaniem trzeba uwzględnić elementy bezpieczeństwa i wyposażenia. Materiał i wzór dobieramy do konkretnego wnętrza.",
    scope: ["Obszywanie siedzisk i oparć według ustalonego zakresu", "Dobór koloru, faktury i wzoru przeszyć", "Ocena zużycia tapicerki przed wyceną", "Omówienie połączenia z obszyciem innych elementów wnętrza"],
    preparation: ["Przygotuj zdjęcia foteli, przetarć i uszkodzeń.", "Podaj liczbę foteli oraz rodzaj tapicerki.", "Zaznacz obecność ogrzewania lub poduszek w fotelach."],
    faq: [
      { question: "Czy można obszyć tylko jeden fotel?", answer: "Można zapytać o zakres miejscowy. Ostateczna możliwość zależy od stanu poszycia i dopasowania dostępnego materiału." },
      { question: "Czy zmieni się działanie poduszek lub ogrzewania?", answer: "Konstrukcja foteli i elementy bezpieczeństwa muszą zostać sprawdzone przed doborem technologii. Nie obiecujemy kompatybilności bez oględzin." },
      { question: "Czy przyjmujecie zdjęcia do wstępnej oceny?", answer: "Tak, zdjęcia i dane auta są dobrym punktem wyjścia do rozmowy o zakresie i wycenie." },
      { question: "Ile kosztuje obszycie foteli samochodowych i ile trwa?", answer: "Wycena zależy od liczby foteli, stanu tapicerki, materiału i wyposażenia, w tym ogrzewania oraz poduszek. Termin potwierdzamy po ocenie zakresu i dostępności materiału." },
    ],
    keywords: ["obszywanie foteli Warszawa", "tapicerka foteli samochodowych", "renowacja tapicerki samochodu"],
  },
  {
    slug: "obszywanie-podsufitki-samochodowej-warszawa",
    photos: [{"src":"/images/works/wnetrze-demontaz-podsufitki.webp","alt":"Wnętrze samochodu podczas demontażu elementów podsufitki","width":900,"height":1200}],
    title: "Obszywanie podsufitki samochodowej",
    titleRu: "Перетяжка потолка автомобиля",
    metaTitle: "Naprawa i obszywanie podsufitki Warszawa Włochy",
    metaDescription: "Odkleja się podsufitka? Wymiana materiału, obszywanie sufitu auta, słupki i daszki po wycenie. BESS MOTORS, Warszawa Włochy, Aleja Krakowska 48/52.",
    category: "upholstery",
    intro: "Zwisająca albo odklejająca się podsufitka, przetarcia lub zmiana jasnego sufitu na czarny? W BESS MOTORS w Warszawie Włochach oceniamy możliwość naprawy przez wymianę materiału i ponowne obszycie podsufitki. Wycenę ustalamy według modelu, zdjęć oraz wybranego materiału, z uwzględnieniem słupków, daszków przeciwsłonecznych i ewentualnego dachu panoramicznego.",
    explanation: "Podsufitka jest dużym, delikatnym elementem o kształcie zależnym od modelu auta. Znaczenie mają otwory na lampki, uchwyty, słupki i ewentualny szyberdach. Przy wyborze tkaniny trzeba brać pod uwagę także stan podłoża i pianki. Jeśli pianka się kruszy, przyklejenie starej tkaniny może nie wystarczyć. Oceniamy stan podłoża i zakres demontażu, w tym dostęp do elementów oraz osłon kurtyn powietrznych.",
    scope: ["Ocena odklejonej lub uszkodzonej tkaniny", "Dobór nowego materiału i koloru podsufitki", "Omówienie demontażu i montażu elementu", "Uzgodnienie wykończenia widocznych krawędzi i otworów"],
    preparation: ["Prześlij zdjęcia całego sufitu i problematycznych miejsc.", "Podaj model, rocznik i informację o szyberdachu.", "Określ, czy chodzi o odnowienie czy zmianę stylu."],
    faq: [
      { question: "Czy można zmienić jasną podsufitkę na ciemną?", answer: "Zmiana koloru jest jednym z możliwych kierunków personalizacji. Dobór materiału i zakres pozostałych elementów należy omówić oddzielnie." },
      { question: "Czy wystarczy przykleić starą tkaninę?", answer: "To zależy od stanu tkaniny i warstwy pod nią. Po oględzinach oceniamy, jakie przygotowanie ma sens." },
      { question: "Czy podsufitka z szyberdachem lub panoramą wymaga dodatkowych prac?", answer: "Takie rozwiązania mogą zmieniać zakres demontażu i obszycia. Podaj model auta oraz informację, czy wycena ma obejmować także roletę dachu panoramicznego." },
      { question: "Czy można obszyć też słupki i daszki przeciwsłoneczne?", answer: "Możemy omówić wycenę tych elementów osobno, aby dopasować je kolorystycznie do podsufitki. Potrzebujemy zdjęć i informacji o wybranym materiale." },
      { question: "Gdzie w Warszawie naprawić odklejoną podsufitkę?", answer: "BESS MOTORS przy Alei Krakowskiej 48/52 w dzielnicy Włochy. Prześlij zdjęcia sufitu i podaj model oraz rocznik auta, aby ustalić zakres naprawy." },
      { question: "Ile kosztuje obszycie podsufitki w Warszawie i ile trwa?", answer: "Cena i czas zależą od modelu, stanu podłoża, rodzaju materiału, zakresu demontażu oraz obecności szyberdachu. Po zdjęciach i oględzinach ustalamy zakres i termin." },
    ],
    keywords: ["obszywanie podsufitki Warszawa", "naprawa podsufitki samochodowej Warszawa", "wymiana materiału podsufitki", "czarna podsufitka samochód"],
  },
  {
    slug: "obszywanie-boczkow-drzwi-warszawa",
    title: "Obszywanie boczków drzwi samochodowych",
    titleRu: "Перетяжка дверных карт",
    metaTitle: "Obszywanie boczków drzwi samochodowych Warszawa",
    metaDescription: "Obszywanie boczków drzwi i paneli tapicerki we wnętrzu samochodu. Dobór materiałów i wzoru po oględzinach. BESS MOTORS Warszawa Włochy.",
    category: "upholstery",
    intro: "Boczki drzwiowe są widoczną częścią wystroju kabiny. Ich obszycie umożliwia zmianę koloru i faktury albo odświeżenie zużytych paneli.",
    explanation: "Przy ocenie boczka liczy się sposób mocowania panelu, kształt wstawek, okolice klamek, przełączników i głośników. W niektórych autach drzwi zawierają elementy bezpieczeństwa, więc zakres demontażu trzeba ustalić przed rozpoczęciem pracy.",
    scope: ["Obszywanie dekoracyjnych wstawek i wybranych paneli drzwi", "Dobór materiału, nici i zestawienia kolorów", "Ocena mocowań oraz stanu paneli", "Łączenie stylistyczne z fotelami lub kierownicą"],
    preparation: ["Prześlij zdjęcia wszystkich drzwi objętych zmianą.", "Napisz, czy chodzi o jeden panel czy komplet.", "Podaj markę, model i rok produkcji."],
    faq: [
      { question: "Czy można zrobić tylko cztery wstawki w drzwiach?", answer: "Zakres można dopasować do projektu. Po zdjęciach i oględzinach potwierdzimy techniczną możliwość wykonania." },
      { question: "Czy materiał może pasować do foteli?", answer: "Można dobrać spójną kolorystykę i fakturę. Dokładne dopasowanie zależy od dostępności materiałów." },
      { question: "Co zrobić przy odklejającej się tapicerce?", answer: "Prześlij zdjęcia i opisz problem. Ocenimy stan podłoża oraz właściwy zakres prac." },
      { question: "Ile kosztuje obszywanie boczków drzwi i ile trwa?", answer: "Koszt i czas zależą od liczby boczków, konstrukcji, stanu podłoża oraz dobranego materiału. Do wyceny podaj model i zdjęcia elementów, które chcesz obszyć." },
    ],
    keywords: ["obszywanie boczków drzwi Warszawa", "tapicerka drzwi samochodowych", "przeszywanie kart drzwiowych"],
  },
  {
    slug: "montaz-body-kitu-warszawa",
    title: "Montaż body kitu i obwieszeń stylistycznych",
    titleRu: "Установка обвесов",
    metaTitle: "Montaż body kitu Warszawa – pakiety stylistyczne",
    metaDescription: "Montaż body kitów i elementów pakietów stylistycznych samochodu. Sprawdzenie dopasowania, mocowań i zakresu prac. BESS MOTORS Warszawa Włochy.",
    category: "exterior",
    intro: "Pakiet stylistyczny może zmienić wygląd przedniego i tylnego zderzaka, progów oraz innych elementów nadwozia. Montaż wymaga przede wszystkim sprawdzenia dopasowania części do wersji auta.",
    explanation: "Elementy aftermarket nie zawsze pasują tak samo jak fabryczne. Przed montażem trzeba sprawdzić punkty mocowania, spasowanie względem karoserii, czujniki parkowania i pozostałe wyposażenie. Nie obiecujemy dopasowania zestawu bez sprawdzenia jego pochodzenia.",
    scope: ["Ocena dopasowania zakupionego zestawu do samochodu", "Montaż uzgodnionych elementów stylistycznych nadwozia", "Kontrola dostępnych mocowań i połączeń", "Omówienie ewentualnych prac przygotowawczych"],
    preparation: ["Wyślij VIN lub pełne dane auta.", "Prześlij zdjęcia i link do wybranego body kitu.", "Podaj, czy elementy są przygotowane do montażu."],
    faq: [
      { question: "Czy zamontujecie body kit kupiony przeze mnie?", answer: "Możemy ocenić możliwość montażu po otrzymaniu danych samochodu i informacji o zestawie. Nie każdy produkt będzie pasować bez dodatkowych prac." },
      { question: "Czy zestaw wymaga lakierowania?", answer: "To zależy od wykończenia dostarczonych części. Przed pracą należy oddzielnie ustalić przygotowanie i ewentualne wykończenie powierzchni." },
      { question: "Czy body kit może kolidować z czujnikami?", answer: "Możliwe są różnice w otworach i mocowaniach. Kompatybilność z wyposażeniem auta sprawdzamy przed ustaleniem zakresu montażu." },
      { question: "Ile kosztuje montaż body kitu w Warszawie i ile trwa?", answer: "Wycena i czas zależą od liczby elementów, dopasowania, przygotowania powierzchni, czujników oraz ewentualnych dodatkowych prac. Potwierdzamy zakres po otrzymaniu danych auta i zestawu." },
    ],
    keywords: ["montaż body kit Warszawa", "montaż obwieszeń samochodowych", "pakiety stylistyczne samochodów"],
  },
  {
    slug: "montaz-spoilera-samochodowego-warszawa",
    title: "Montaż spoilera samochodowego",
    titleRu: "Установка спойлеров",
    metaTitle: "Montaż spoilera samochodowego Warszawa",
    metaDescription: "Montaż spoilerów i lotek samochodowych w Warszawie. Ocena dopasowania do klapy, mocowań i przygotowania elementu. BESS MOTORS Włochy.",
    category: "exterior",
    intro: "Spoiler lub lotka może dopełnić wygląd samochodu. Sposób montażu zależy od konstrukcji klapy i rodzaju dodatku, dlatego najpierw oceniamy wybrany element.",
    explanation: "Niektóre spoilery mają przewidziane otwory montażowe, inne korzystają z dedykowanego systemu mocowania. Trzeba uwzględnić kształt powierzchni, dostęp do klapy oraz ewentualne elementy wyposażenia pojazdu. Nie każdy typ mocowania pasuje do każdego modelu.",
    scope: ["Ocena rodzaju spoilera lub lotki", "Sprawdzenie spasowania z klapą lub nadwoziem", "Uzgodnienie sposobu montażu i przygotowania powierzchni", "Montaż po potwierdzeniu zgodności elementów"],
    preparation: ["Prześlij zdjęcie samochodu i wybranego spoilera.", "Podaj model, wersję nadwozia i rok produkcji.", "Napisz, czy masz komplet mocowań."],
    faq: [
      { question: "Czy można zamontować spoiler bez wiercenia?", answer: "To zależy od konstrukcji spoilera oraz dopuszczonego sposobu mocowania. Ocenę robimy dla konkretnego zestawu." },
      { question: "Czy montujecie lotki dachowe i na klapę?", answer: "Zakres zależy od dopasowania dodatku do auta. Podeślij zdjęcia lub numer zestawu do wstępnej oceny." },
      { question: "Czy można przynieść własną część?", answer: "Taką możliwość ustalamy po sprawdzeniu pochodzenia, stanu i kompatybilności elementu." },
      { question: "Ile kosztuje montaż spoilera w Warszawie i ile trwa?", answer: "Cena i czas zależą od typu części, stanu powierzchni, dostępu oraz sposobu mocowania. Prześlij zdjęcie spoilera i auta, aby potwierdzić zakres." },
    ],
    keywords: ["montaż spoilera Warszawa", "montaż lotki bagażnika", "spojler samochodowy montaż"],
  },
  {
    slug: "montaz-splittera-warszawa",
    title: "Montaż splittera i dokładek zderzaka",
    titleRu: "Установка сплиттеров",
    metaTitle: "Montaż splittera Warszawa – dokładki zderzaka",
    metaDescription: "Montaż splitterów i dokładek przedniego zderzaka. Weryfikacja mocowań, prześwitu i dopasowania zestawu. BESS MOTORS Warszawa Włochy.",
    category: "exterior",
    intro: "Splitter to element dolnej części przedniego zderzaka. Dobrze dobrana dokładka podkreśla linię nadwozia, ale powinna pasować do konkretnego zderzaka i jego mocowań.",
    explanation: "Przed pracą warto sprawdzić prześwit, punkty podparcia, sposób łączenia oraz ryzyko zahaczenia o przeszkody. Inaczej montuje się część przeznaczoną do danego modelu, a inaczej element uniwersalny. Nie deklarujemy funkcji aerodynamicznych bez danych producenta części.",
    scope: ["Dobór i weryfikacja mocowania splittera", "Ocena prześwitu oraz kolizji z osłonami", "Montaż dokładki przedniego zderzaka", "Sprawdzenie stabilności elementu po instalacji"],
    preparation: ["Prześlij zdjęcie przodu auta i wybranego splittera.", "Podaj wariant zderzaka i rok produkcji.", "Poinformuj o dodatkowych osłonach lub obniżeniu zawieszenia."],
    faq: [
      { question: "Czy splitter uniwersalny będzie pasować?", answer: "Nie zawsze. Wymagana jest ocena wymiarów oraz sposobu mocowania i niekiedy prace dopasowujące." },
      { question: "Czy trzeba zdejmować zderzak?", answer: "To zależy od konstrukcji samochodu i dostępu do mocowań. Zakres ustalimy po ocenie konkretnej części." },
      { question: "Czy splitter zmniejszy prześwit?", answer: "Dodatek może obniżyć najniżej położony punkt przodu auta. Dlatego przed montażem omawiamy prześwit i codzienną eksploatację." },
      { question: "Ile kosztuje montaż splittera i ile trwa?", answer: "Cena i czas zależą od dopasowania części, dostępu do mocowań, osłon i ewentualnych prac przygotowawczych. Zakres potwierdzamy dla konkretnego zderzaka." },
    ],
    keywords: ["montaż splittera Warszawa", "dokładka zderzaka montaż", "splitter przedni samochodu"],
  },
  {
    slug: "aromatyzacja-samochodu-warszawa",
    title: "Aromatyzacja wnętrza samochodu",
    titleRu: "Ароматизация автомобиля",
    metaTitle: "Aromatyzacja samochodu Warszawa | BESS MOTORS",
    metaDescription: "Aromatyzacja wnętrza samochodu w Warszawie: dobór dyfuzora i sposobu montażu po sprawdzeniu auta. BESS MOTORS, Aleja Krakowska 48/52. Zapytaj o wycenę.",
    category: "comfort",
    intro: "Zapach we wnętrzu jest częścią komfortu podróży. W BESS MOTORS można zapytać o system aromatyzacji samochodu i rozwiązania dopasowane do kabiny.",
    explanation: "Rozwiązania zapachowe różnią się sposobem montażu, wymianą wkładów i regulacją intensywności. Nie każdy samochód jest przygotowany do instalacji urządzenia wewnątrz kanałów wentylacji. Dobór zależy od oczekiwanego efektu i wyposażenia konkretnego auta.",
    scope: ["Omówienie rodzaju i umiejscowienia systemu zapachowego", "Sprawdzenie możliwości montażu w wybranym modelu", "Dobór sposobu obsługi i wymiany wkładów", "Instalacja po zatwierdzeniu zakresu"],
    preparation: ["Podaj model i rocznik samochodu.", "Napisz, czy chodzi o system stały czy akcesorium.", "Prześlij zdjęcie wybranego urządzenia, jeśli już je masz."],
    faq: [
      { question: "Czy można dodać system aromatyzacji do każdego auta?", answer: "Możliwości zależą od konstrukcji kabiny i wybranego urządzenia. Weryfikujemy dopasowanie przed uzgodnieniem montażu." },
      { question: "Czy aromatyzacja usuwa nieprzyjemne zapachy?", answer: "System zapachowy nie zastępuje usuwania źródła zapachu. Przy zabrudzeniach lub wilgoci warto rozważyć czyszczenie wnętrza." },
      { question: "Czy mogę dostarczyć własny dyfuzor?", answer: "Prześlij jego model i instrukcję montażu. Ocenimy zgodność z samochodem i zakres prac." },
      { question: "Ile kosztuje aromatyzacja samochodu i ile trwa montaż?", answer: "Cena i czas zależą od rodzaju dyfuzora, miejsca instalacji i potrzebnych prac. Wyceniamy konkretny zestaw po sprawdzeniu jego zgodności z autem." },
    ],
    keywords: ["aromatyzacja samochodu Warszawa", "montaż samochodowego dyfuzora zapachowego", "system zapachowy do auta"],
  },
  {
    slug: "montaz-apple-carplay-warszawa",
    title: "Montaż Apple CarPlay i Android Auto",
    titleRu: "Установка Apple CarPlay и Android Auto",
    metaTitle: "Montaż Apple CarPlay i Android Auto Warszawa | BESS MOTORS",
    metaDescription: "Montaż Apple CarPlay i Android Auto w Warszawie. Integracja z fabrycznym ekranem po weryfikacji zgodności auta, zdjęcia BMW z Android Auto i Google Maps. BESS MOTORS Włochy.",
    category: "multimedia",
    intro: "Chcesz korzystać z nawigacji, muzyki i aplikacji telefonu na ekranie auta? W BESS MOTORS w Warszawie pomagamy dobrać rozwiązanie Apple CarPlay lub Android Auto do konkretnego systemu multimedialnego. Na zdjęciach przedstawiamy przykład działania Android Auto i Google Maps na ekranie BMW; zgodność oraz zakres instalacji ustalamy indywidualnie.",
    explanation: "W zależności od marki, rocznika i wyposażenia możliwe jest doposażenie fabrycznego ekranu w odpowiedni moduł albo wybór innego zgodnego rozwiązania. Przed pracą sprawdzamy VIN, wersję systemu multimedialnego, połączenia, sterowanie oraz przewodowy lub bezprzewodowy tryb działania. Zdjęcia BMW przedstawiają Android Auto — nie potwierdzają działania Apple CarPlay na sfotografowanym egzemplarzu. Nie gwarantujemy kompatybilności bez weryfikacji samochodu.",
    scope: [
      "Weryfikacja zgodności fabrycznego systemu i ekranu multimedialnego",
      "Dobór odpowiedniego modułu Apple CarPlay lub Android Auto",
      "Montaż i konfiguracja wybranego rozwiązania po zatwierdzeniu zakresu",
      "Kontrola działania nawigacji, dźwięku i funkcji telefonu",
    ],
    preparation: [
      "Podaj markę, model, rocznik i numer VIN samochodu.",
      "Prześlij zdjęcie ekranu oraz wersję systemu multimedialnego.",
      "Napisz, czy korzystasz z iPhone'a (CarPlay), czy telefonu Android (Android Auto), i czy zależy Ci na połączeniu bezprzewodowym.",
    ],
    faq: [
      { question: "Czy można zamontować Apple CarPlay lub Android Auto w starszym BMW?", answer: "W wielu wersjach systemów BMW dostępne są rozwiązania doposażeniowe. Możliwość montażu sprawdzamy po VIN, wersji iDrive i wyposażeniu konkretnego auta." },
      { question: "Czy można zachować fabryczny ekran i sterowanie iDrive?", answer: "W niektórych autach tak. Dobór modułu oraz zgodność sterowania, dźwięku i ekranu potwierdzamy przed montażem." },
      { question: "Czy instalacja będzie działała bezprzewodowo?", answer: "Obsługa przewodowa lub bezprzewodowa zależy od zastosowanego zestawu i telefonu. Ustalimy wariant przed zakupem części." },
      { question: "Czy zdjęcia BMW pokazują Apple CarPlay?", answer: "Nie. Przedstawiają działanie Android Auto oraz Google Maps na ekranie BMW. Są przykładem integracji telefonu z multimediami samochodu." },
      { question: "Ile kosztuje montaż CarPlay i Android Auto?", answer: "Cenę ustalamy indywidualnie po sprawdzeniu wersji systemu, potrzebnych części i zakresu instalacji." },
      { question: "Gdzie w Warszawie zamontować Apple CarPlay lub Android Auto do BMW?", answer: "BESS MOTORS przy Alei Krakowskiej 48/52 w Warszawie Włochy przyjmuje zapytania o doposażenie BMW i innych samochodów w Apple CarPlay lub Android Auto. Wyślij VIN, rocznik i zdjęcie menu multimediów, aby sprawdzić zgodność." },
      { question: "Czym różni się Apple CarPlay od Android Auto?", answer: "CarPlay służy do integracji kompatybilnego iPhone’a, a Android Auto — telefonu z systemem Android. W obu przypadkach możliwość działania na fabrycznym ekranie zależy od samochodu i wybranego rozwiązania." },
      { question: "Ile trwa montaż Apple CarPlay lub Android Auto?", answer: "Czas zależy od wersji multimediów, wybranego modułu i potrzebnych prac instalacyjnych. Termin potwierdzamy po weryfikacji VIN, menu systemu i dostępności zgodnych części." },
    ],
    keywords: [
      "montaż Apple CarPlay Warszawa",
      "montaż Android Auto Warszawa",
      "Android Auto BMW Warszawa",
      "CarPlay BMW Warszawa",
      "doposażenie multimediów BMW",
      "Google Maps ekran samochodu",
    ],
    photos: CARPLAY_ANDROID_AUTO_PHOTOS,
  },
  {
    slug: "oklejanie-samochodu-folia-warszawa",
    title: "Oklejanie samochodu folią",
    titleRu: "Оклейка автомобиля плёнкой",
    metaTitle: "Oklejanie samochodu folią Warszawa – stylizacja",
    metaDescription: "Oklejanie samochodu folią i wybranych elementów nadwozia. Dobór rodzaju folii i zakresu pracy po ocenie lakieru. BESS MOTORS Warszawa Włochy.",
    category: "exterior",
    intro: "Folia może zmienić wygląd wybranych elementów nadwozia lub większej powierzchni samochodu. Każdy projekt wymaga dobrania materiału do celu, kształtu części oraz stanu powłoki lakierniczej.",
    explanation: "Folia do zmiany wyglądu i folia ochronna nie są tym samym produktem. Przed wykonaniem pracy trzeba sprawdzić stan lakieru, wcześniejsze naprawy, ostre przetłoczenia i krawędzie. Zakres, rodzaj materiału oraz oczekiwany rezultat potwierdzamy indywidualnie, bez domyślnego przypisywania usługi PPF.",
    scope: ["Omówienie oklejania elementów lub większej części nadwozia", "Dobór typu i koloru folii do projektu", "Ocena stanu powierzchni przed aplikacją", "Uzgodnienie przygotowania i wykończenia krawędzi"],
    preparation: ["Prześlij zdjęcia auta i zaznacz obszary do oklejenia.", "Napisz, czy celem jest zmiana wyglądu czy ochrona.", "Podaj rodzaj i historię lakieru, jeśli są znane."],
    faq: [
      { question: "Czy wykonujecie oklejanie całego samochodu?", answer: "Zakres projektu omawiamy indywidualnie po otrzymaniu danych auta i celu oklejania. Możliwa jest wstępna ocena na podstawie zdjęć." },
      { question: "Czym różni się folia stylistyczna od PPF?", answer: "Folie mogą mieć różne przeznaczenie i właściwości. Przed wyceną trzeba ustalić konkretny materiał, zamiast traktować każdy rodzaj folii jako identyczną usługę." },
      { question: "Czy można okleić element po lakierowaniu?", answer: "Należy sprawdzić stan i przygotowanie powłoki oraz zalecenia dla folii. Decyzję podejmujemy po ocenie powierzchni." },
      { question: "Ile kosztuje oklejanie samochodu folią w Warszawie i ile trwa?", answer: "Wycena zależy od powierzchni, wybranego materiału, kształtu elementów i stanu lakieru. Czas odbioru ustalamy po ocenie przygotowania oraz zakresu projektu." },
    ],
    keywords: ["oklejanie samochodu folią Warszawa", "zmiana koloru auta folią", "car wrapping Warszawa"],
  },
  {
    slug: "pranie-tapicerki-samochodowej-warszawa",
    title: "Pranie tapicerki i czyszczenie wnętrza",
    titleRu: "Химчистка салона автомобиля",
    metaTitle: "Pranie tapicerki samochodowej Warszawa Włochy",
    metaDescription: "Pranie tapicerki samochodowej, foteli i wykładziny oraz czyszczenie kabiny. BESS MOTORS Warszawa Włochy, Aleja Krakowska 48/52. Zapytaj o wycenę po zdjęciach.",
    category: "detailing",
    intro: "Plamy na fotelach, brudna wykładzina po zimie lub nieprzyjemny zapach w kabinie? W BESS MOTORS w Warszawie Włochach możesz zamówić pranie tapicerki samochodowej i czyszczenie wybranych elementów wnętrza. Przed wizytą prześlij zdjęcia i ustal zakres: same fotele, wykładzina albo szersze czyszczenie kabiny.",
    explanation: "Metoda czyszczenia zależy od rodzaju powierzchni, zabrudzeń i stanu materiałów. Fotele tekstylne, skóra, plastiki i podsufitka wymagają odmiennego podejścia. Stare plamy lub nieprzyjemne zapachy nie zawsze da się całkowicie usunąć, dlatego zakres omawiamy przed rozpoczęciem pracy. Jeżeli materiał podsufitki zwisa lub odkleja się od pianki, samo czyszczenie nie rozwiąże problemu: najpierw potrzebna jest ocena, czy wymaga wymiany.",
    scope: ["Pranie i czyszczenie wybranych elementów tapicerki", "Czyszczenie foteli, wykładzin i dostępnych powierzchni", "Dobór metody do materiału i rodzaju zabrudzenia", "Omówienie indywidualnego pakietu czyszczenia wnętrza"],
    preparation: ["Wyślij zdjęcia wnętrza i miejsc z zabrudzeniami.", "Podaj rodzaj tapicerki oraz model auta.", "Opisz źródło plam lub zapachu, jeśli je znasz."],
    faq: [
      { question: "Czy chemiczne czyszczenie usuwa wszystkie plamy?", answer: "Nie da się tego zagwarantować bez oceny rodzaju zabrudzenia i materiału. Wstępną ocenę możemy zrobić na podstawie zdjęć." },
      { question: "Czy czyścicie również podsufitkę?", answer: "Takie czyszczenie wymaga oceny delikatnego materiału i stanu klejenia. Jeśli tkanina się odkleja, wymiana poszycia może być właściwsza od prania. Ustalimy to przed wizytą." },
      { question: "Gdzie w Warszawie można umówić pranie tapicerki?", answer: "BESS MOTORS mieści się przy Alei Krakowskiej 48/52 w Warszawie Włochach, niedaleko Okęcia. Prześlij zdjęcia wnętrza i zapytaj o wycenę oraz termin." },
      { question: "Czy trzeba zostawić samochód do wyschnięcia?", answer: "Czas zależy od zakresu, temperatury i użytej metody. Omówimy go przed umówieniem wizyty." },
      { question: "Ile kosztuje pranie tapicerki samochodowej w Warszawie?", answer: "Wycena zależy od liczby i rodzaju powierzchni, materiału oraz stopnia zabrudzenia. Prześlij zdjęcia wnętrza i określ, czy chodzi o fotele, wykładzinę czy szersze czyszczenie kabiny." },
    ],
    keywords: ["pranie tapicerki samochodowej Warszawa", "czyszczenie wnętrza samochodu", "химчистка салона Варшава"],
  },
  {
    slug: "montaz-ducktaila-warszawa",
    title: "Montaż ducktaila na klapie bagażnika",
    titleRu: "Установка доктейла",
    metaTitle: "Montaż ducktaila na klapie bagażnika Warszawa | BESS MOTORS",
    metaDescription: "Ducktail to niewielka lotka stylizacyjna na krawędzi klapy bagażnika. Dobieramy sposób montażu do kształtu klapy i konkretnego elementu. Indywidualna wycena BESS MOTORS, Warszawa Włochy.",
    category: "exterior",
    intro: "Ducktail to niewielka lotka stylizacyjna na krawędzi klapy bagażnika. Dobieramy sposób montażu do kształtu klapy i konkretnego elementu.",
    explanation: "Przed montażem sprawdzamy dopasowanie, stan lakieru, sposób mocowania i zalecenia producenta dodatku. Nie deklarujemy poprawy aerodynamiki bez danych technicznych.",
    scope: ["Sprawdzenie dopasowania ducktaila do klapy","Przygotowanie i oczyszczenie powierzchni","Montaż zgodnie z wymaganiami wybranego elementu","Kontrola stabilności i wykończenia"],
    preparation: ["Podaj markę, model i rok auta.","Prześlij zdjęcie klapy i link do ducktaila.","Napisz, czy część jest już lakierowana."],
    faq: [{ question: "Jak otrzymać wycenę?", answer: "Prześlij markę, model, rocznik oraz zdjęcia samochodu i oczekiwanego efektu. Zakres, cenę i termin potwierdzimy indywidualnie." },
      { question: "Ile kosztuje montaż ducktaila w Warszawie?", answer: "Cena zależy od dopasowania lotki, jej wykończenia oraz metody mocowania. Wyceniamy montaż po otrzymaniu zdjęcia klapy i informacji o części." },
      { question: "Czy można zamontować ducktail bez wiercenia?", answer: "Niektóre elementy przewidują mocowanie bez wiercenia, inne wymagają innej metody. Sprawdzamy instrukcję producenta, powierzchnię i dopasowanie przed ustaleniem sposobu montażu." },
      { question: "Ile trwa montaż ducktaila?", answer: "Czas zależy od przygotowania powierzchni, dopasowania oraz wymagań mocowania. Termin odbioru ustalamy po ocenie elementu." },
    ],
    keywords: ["montaż ducktail Warszawa","lotka ducktail samochód","ducktail na klapę bagażnika"],
  },
  {
    slug: "przyciemnianie-szyb-samochodowych-warszawa",
    title: "Przyciemnianie szyb samochodowych folią",
    titleRu: "Тонировка стёкол автомобиля",
    metaTitle: "Przyciemnianie szyb samochodowych Warszawa | BESS MOTORS",
    metaDescription: "Przyciemnianie szyb samochodowych folią w Warszawie. Dobór folii i zakresu zgodnie z wymaganiami prawnymi. Wycena po oględzinach, Aleja Krakowska 48/52.",
    category: "exterior",
    intro: "Folia do przyciemniania szyb pozwala zmienić wygląd samochodu i ograniczyć nasłonecznienie. Dobór folii oraz zakres oklejania ustalamy po sprawdzeniu auta.",
    explanation: "Przed aplikacją sprawdzamy stan szyb, uszczelek, ogrzewania tylnej szyby i dopuszczalną przepuszczalność światła. Przednie szyby i szyby boczne przednie podlegają szczególnym wymogom prawnym; nie proponujemy niezgodnego z przepisami przyciemnienia.",
    scope: ["Dobór folii do szyb objętych projektem","Weryfikacja ograniczeń prawnych i technicznych","Przygotowanie i aplikacja folii","Kontrola krawędzi i przekazanie zaleceń pielęgnacji"],
    preparation: ["Podaj model, rocznik i typ nadwozia.","Napisz, które szyby chcesz przyciemnić.","Prześlij zdjęcia szyb i informację o wcześniejszych foliach."],
    faq: [{ question: "Jak otrzymać wycenę?", answer: "Prześlij markę, model, rocznik oraz zdjęcia samochodu i oczekiwanego efektu. Zakres, cenę i termin potwierdzimy indywidualnie." },
      { question: "Ile kosztuje przyciemnianie szyb samochodowych w Warszawie?", answer: "Cena zależy od liczby i kształtu szyb, rodzaju folii, stanu powierzchni i ewentualnego usuwania starej folii. Do wyceny podaj model auta i szyby objęte projektem." },
      { question: "Ile trwa przyciemnianie szyb?", answer: "Termin i czas odbioru zależą od zakresu, dostępu do szyb oraz przygotowania powierzchni. Zalecenia dotyczące pielęgnacji ustalamy dla wybranej folii." },
      { question: "Czy można przyciemnić przednie szyby?", answer: "Przednia szyba i przednie szyby boczne podlegają wymaganiom dotyczącym przepuszczalności światła. Przed wyborem folii trzeba ocenić istniejące szkło i dopuszczalny zakres; nie proponujemy niezgodnego z przepisami przyciemnienia." },
    ],
    keywords: ["przyciemnianie szyb Warszawa","folia do szyb samochodowych Warszawa","тонировка авто Варшава"],
  },
  {
    slug: "podswietlenie-podwozia-samochodu-warszawa",
    title: "Montaż podświetlenia podwozia samochodu LED",
    titleRu: "Установка подсветки днища автомобиля",
    metaTitle: "Montaż podświetlenia podwozia samochodu LED Warszawa | BESS MOTORS",
    metaDescription: "Dekoracyjne podświetlenie podwozia LED to efekt wizualny przeznaczony do indywidualnych projektów. Dobieramy zestaw i mocowania do konstrukcji samochodu. Indywidualna wycena BESS MOTORS, Warszawa Włochy.",
    category: "lighting",
    intro: "Dekoracyjne podświetlenie podwozia LED to efekt wizualny przeznaczony do indywidualnych projektów. Dobieramy zestaw i mocowania do konstrukcji samochodu.",
    explanation: "Przed montażem oceniamy prześwit, ochronę przewodów przed wodą i temperaturą, bezpieczne zasilanie oraz zgodność używania oświetlenia z przepisami ruchu drogowego. Nie obiecujemy legalności świecenia podczas jazdy po drogach publicznych.",
    scope: ["Dobór zestawu LED i rozmieszczenia modułów","Ocena miejsc mocowania i zabezpieczenia instalacji","Montaż i prowadzenie przewodów z dala od ruchomych i gorących części","Test działania i omówienie ograniczeń użytkowania"],
    preparation: ["Podaj model i rok samochodu oraz zdjęcia podwozia, jeśli masz.","Określ oczekiwane kolory i sposób sterowania.","Napisz, czy auto jest obniżone lub ma zmodyfikowane osłony."],
    faq: [{ question: "Jak otrzymać wycenę?", answer: "Prześlij markę, model, rocznik oraz zdjęcia samochodu i oczekiwanego efektu. Zakres, cenę i termin potwierdzimy indywidualnie." },
      { question: "Ile kosztuje montaż podświetlenia podwozia LED w Warszawie?", answer: "Wycena zależy od zestawu, liczby stref, miejsc mocowania i prowadzenia zasilania. Prześlij model auta i dane zestawu, jeśli już go masz." },
      { question: "Czy zestaw LED pasuje do mojego samochodu?", answer: "Zgodność sprawdzamy na podstawie konstrukcji podwozia, prześwitu, osłon i możliwości ochrony instalacji przed wodą oraz temperaturą. Nie każdy zestaw będzie odpowiedni." },
      { question: "Ile trwa instalacja i kiedy można używać podświetlenia?", answer: "Czas zależy od konstrukcji auta i zakresu instalacji. Zestaw ma charakter dekoracyjny; nie zakładamy dopuszczenia do używania na drogach publicznych. Ograniczenia omawiamy przed montażem." },
    ],
    keywords: ["podświetlenie podwozia Warszawa","underglow LED samochód","подсветка днища Варшава"],
  },
  {
    slug: "usuwanie-wgniecen-bez-lakierowania-warszawa",
    title: "Usuwanie wgnieceń bez lakierowania (PDR)",
    titleRu: "Удаление вмятин без покраски",
    metaTitle: "Usuwanie wgnieceń bez lakierowania (PDR) Warszawa | BESS MOTORS",
    metaDescription: "Technika PDR pozwala w wybranych przypadkach usunąć drobne wgniecenia karoserii bez ponownego lakierowania. Możliwość naprawy zależy od miejsca i stanu powłoki. Indywidualna wycena BESS MOTORS, Warszawa Włochy.",
    category: "exterior",
    intro: "Technika PDR pozwala w wybranych przypadkach usunąć drobne wgniecenia karoserii bez ponownego lakierowania. Możliwość naprawy zależy od miejsca i stanu powłoki.",
    explanation: "Najpierw oceniamy głębokość, rozciągnięcie blachy, stan lakieru i dostęp do uszkodzenia. Wgniecenia z pękniętym lakierem, na ostrych krawędziach lub po wcześniejszych naprawach mogą wymagać innej metody.",
    scope: ["Wstępna ocena wgniecenia na podstawie zdjęć","Sprawdzenie stanu lakieru i dostępu do blachy","Uzgodnienie zakresu naprawy metodą PDR","Kontrola powierzchni po wykonaniu prac"],
    preparation: ["Prześlij zdjęcie wgniecenia z kilku kątów w dobrym świetle.","Podaj markę, model i miejsce uszkodzenia.","Napisz, czy element był wcześniej lakierowany."],
    faq: [{ question: "Jak otrzymać wycenę?", answer: "Prześlij markę, model, rocznik oraz zdjęcia samochodu i oczekiwanego efektu. Zakres, cenę i termin potwierdzimy indywidualnie." },
      { question: "Ile kosztuje usuwanie wgnieceń bez lakierowania w Warszawie?", answer: "Cena zależy od liczby, wielkości i położenia wgnieceń, stanu lakieru oraz dostępu do blachy. Zdjęcia z kilku kątów pomagają wstępnie ocenić zakres; ostateczną wycenę potwierdzamy po ocenie uszkodzenia." },
      { question: "Czy każde wgniecenie można naprawić metodą PDR?", answer: "Nie. Pęknięcia lakieru, ostre załamania, rozciągnięcie blachy lub utrudniony dostęp mogą wykluczyć tę metodę. Możliwość naprawy oceniamy indywidualnie." },
      { question: "Ile trwa naprawa wgniecenia metodą PDR?", answer: "Czas zależy od liczby uszkodzeń, ich kształtu i dostępu do elementu. Nie gwarantujemy naprawy tego samego dnia przed oceną samochodu." },
    ],
    keywords: ["usuwanie wgnieceń bez lakierowania Warszawa","PDR Warszawa","wyciąganie wgniotek samochodowych"],
  },
];

export const enhancementServiceSlugs = enhancementServices.map((s) => s.slug);
export const allEnhancementSlugs = [ENHANCEMENT_HUB_SLUG, ...enhancementServiceSlugs];
export function getEnhancementService(slug: string): EnhancementService | undefined {
  return enhancementServices.find((s) => s.slug === slug);
}
export function isEnhancementSlug(slug: string): boolean {
  return allEnhancementSlugs.includes(slug);
}

/** Contextual cross-links between related customer needs; preserve the default for other services. */
const relatedEnhancementSlugs: Record<string, readonly string[]> = {
  "gwiezdne-niebo-w-samochodzie-warszawa": ["obszywanie-podsufitki-samochodowej-warszawa", "oswietlenie-ambientowe-samochodu-warszawa"],
  "obszywanie-podsufitki-samochodowej-warszawa": ["gwiezdne-niebo-w-samochodzie-warszawa", "obszywanie-foteli-samochodowych-warszawa", "pranie-tapicerki-samochodowej-warszawa"],
  "pranie-tapicerki-samochodowej-warszawa": ["obszywanie-podsufitki-samochodowej-warszawa", "obszywanie-foteli-samochodowych-warszawa", "obszywanie-boczkow-drzwi-warszawa"],
};

export function getRelatedEnhancementServices(service: EnhancementService): EnhancementService[] {
  const curated = relatedEnhancementSlugs[service.slug];
  if (curated) return curated.map(getEnhancementService).filter((item): item is EnhancementService => item !== undefined && item.slug !== service.slug);
  const similar = enhancementServices.filter(item => item.slug !== service.slug && item.category === service.category);
  return similar.length ? similar : enhancementServices.filter(item => item.slug !== service.slug).slice(0, 3);
}

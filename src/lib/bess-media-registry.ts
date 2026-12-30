/**
 * Local BESS MOTORS media already stored in this repository.
 * Rights: files shipped with the site and referenced by our-works, workshop photos or reel posters.
 * Not stock, not generated, not scraped. Customer faces are not described as identified people.
 */
export type BessMediaRecord = {
  id: string;
  src: string;
  kind: "photo" | "video";
  service: "workshop" | "tires" | "oil" | "brakes" | "ac" | "engine" | "suspension" | "transmission" | "electric" | "exhaust";
  altPl: string;
  altRu?: string;
  altEn?: string;
  /** Explicit contextual landing pages. Scoped photos never fall through to unrelated services. */
  landingSlugs?: string[];
  /** Local poster for an explicitly scoped workshop video. */
  posterSrc?: string;
  source: "workshop-photos" | "our-works" | "instagram-reel-poster";
};

export const BESS_MEDIA_REGISTRY: BessMediaRecord[] = [
  { id: "exterior", src: "/images/workshop/exterior.png", kind: "photo", service: "workshop", altPl: "Elewacja warsztatu BESS MOTORS", source: "workshop-photos" },
  { id: "lift-bay", src: "/images/workshop/lift-bay.png", kind: "photo", service: "workshop", altPl: "Stanowisko z podnośnikiem", source: "workshop-photos" },
  { id: "hall", src: "/images/workshop/workshop-hall.png", kind: "photo", service: "workshop", altPl: "Hala warsztatu", source: "workshop-photos" },
  { id: "tire-bmw", src: "/images/workshop/tire-service-bmw.jpg", kind: "photo", service: "tires", altPl: "Samochód przy wymianie opon", source: "workshop-photos" },
  { id: "oil-drain", src: "/images/works/oil-change-drain.png", kind: "photo", service: "oil", altPl: "Spust oleju w warsztacie", source: "our-works" },
  { id: "oil-drain-2", src: "/images/works/oil-change-drain-2.png", kind: "photo", service: "oil", altPl: "Wymiana oleju, drugi kadr", source: "our-works" },
  { id: "oil-video", src: "/videos/works/oil-change.mov", kind: "video", service: "oil", altPl: "Nagranie wymiany oleju", source: "our-works" },
  { id: "brakes-photo", src: "/images/works/brake-pads-change.png", kind: "photo", service: "brakes", altPl: "Wymiana klocków hamulcowych", source: "our-works" },
  { id: "ac-lexus", src: "/images/works/ac-recharge-lexus.png", kind: "photo", service: "ac", altPl: "Obsługa klimatyzacji", source: "our-works" },
  { id: "ac-bmw", src: "/images/works/ac-recharge-bmw.png", kind: "photo", service: "ac", altPl: "Nabijanie klimatyzacji", source: "our-works" },
  { id: "ac-video", src: "/videos/works/ac-service.mov", kind: "video", service: "ac", altPl: "Nagranie serwisu klimatyzacji", source: "our-works" },
  { id: "tire-audi", src: "/images/works/tire-audi-q5-bess.jpg", kind: "photo", service: "tires", altPl: "Wymiana opon", source: "our-works" },
  { id: "tire-video", src: "/videos/works/tire-service.mp4", kind: "video", service: "tires", altPl: "Nagranie wulkanizacji", source: "our-works" },
  { id: "timing", src: "/images/works/timing-belt-passat-cover.png", kind: "photo", service: "engine", altPl: "Wymiana rozrządu", source: "our-works" },
  { id: "valves", src: "/images/works/valve-adjustment-cover.png", kind: "photo", service: "engine", altPl: "Regulacja zaworów", source: "our-works" },
  { id: "clutch", src: "/images/works/clutch-citroen-cover.png", kind: "photo", service: "transmission", altPl: "Wymiana sprzęgła", source: "our-works" },
  { id: "alternator", src: "/images/works/alternator-install.png", kind: "photo", service: "electric", altPl: "Montaż alternatora", source: "our-works" },
  { id: "exhaust", src: "/images/works/exhaust-muffler-cover.png", kind: "photo", service: "exhaust", altPl: "Naprawa tłumika", source: "our-works" },
  { id: "suspension-before", src: "/images/works/before-after/audi-a6-suspension/before/01.jpg", kind: "photo", service: "suspension", altPl: "Zawieszenie przed naprawą", source: "our-works" },
  { id: "reel-valves", src: "/images/reels/valve-adjustment.jpg", kind: "photo", service: "engine", altPl: "Okładka nagrania regulacji zaworów", source: "instagram-reel-poster" },
  { id: "reel-clutch", src: "/images/reels/clutch-repair.jpg", kind: "photo", service: "transmission", altPl: "Okładka nagrania sprzęgła", source: "instagram-reel-poster" },
  { id: "reel-exhaust", src: "/images/reels/exhaust-repair.jpg", kind: "photo", service: "exhaust", altPl: "Okładka nagrania wydechu", source: "instagram-reel-poster" },
  { id: "reel-ac", src: "/images/reels/ac-service.jpg", kind: "photo", service: "ac", altPl: "Okładka nagrania klimatyzacji", source: "instagram-reel-poster" },
  { id: "workshop-rozrzad-praca-silnik", src: "/images/works/rozrzad-praca-silnik.webp", kind: "photo", service: "engine", altPl: "Prace przy układzie rozrządu", altRu: "Работы с приводом ГРМ", altEn: "Timing system service", source: "our-works", landingSlugs: ["wymiana-rozrzadu-warszawa","silnik"] },
  { id: "workshop-silnik-walki-rozrzadu", src: "/images/works/silnik-walki-rozrzadu.webp", kind: "photo", service: "engine", altPl: "Wałki rozrządu podczas prac przy silniku", altRu: "Распредвалы во время работ с двигателем", altEn: "Camshafts during engine work", source: "our-works", landingSlugs: ["silnik","diagnostyka-silnika-warszawa"] },
  { id: "workshop-hamulce-tarcza-zacisk", src: "/images/works/hamulce-tarcza-zacisk.webp", kind: "photo", service: "brakes", altPl: "Tarcza i zacisk hamulcowy na stanowisku serwisowym", altRu: "Тормозной диск и суппорт на сервисном посту", altEn: "Brake disc and caliper in the workshop", source: "our-works", landingSlugs: ["hamulce","hamulce-warszawa","wymiana-tarcz-hamulcowych-warszawa","wymiana-klockow-hamulcowych-warszawa"] },
  { id: "workshop-hamulce-beben-szczeki", src: "/images/works/hamulce-beben-szczeki.webp", kind: "photo", service: "brakes", altPl: "Szczęki i mechanizm hamulca bębnowego", altRu: "Колодки и механизм барабанного тормоза", altEn: "Brake shoes and drum brake mechanism", source: "our-works", landingSlugs: ["hamulce","hamulce-warszawa"] },
  { id: "workshop-hamulce-powierzchnia-tarczy", src: "/images/works/hamulce-powierzchnia-tarczy.webp", kind: "photo", service: "brakes", altPl: "Powierzchnia tarczy hamulcowej w zbliżeniu", altRu: "Поверхность тормозного диска крупным планом", altEn: "Brake disc surface close-up", source: "our-works", landingSlugs: ["klocki-hamulcowe","wymiana-tarcz-hamulcowych-warszawa"] },
  { id: "workshop-zawieszenie-sprezyna-amortyzator", src: "/images/works/zawieszenie-sprezyna-amortyzator.webp", kind: "photo", service: "suspension", altPl: "Sprężyna i amortyzator podczas kontroli zawieszenia", altRu: "Пружина и амортизатор при проверке подвески", altEn: "Spring and shock absorber during suspension inspection", source: "our-works", landingSlugs: ["zawieszenie","wymiana-amortyzatorow-warszawa","diagnostyka-zawieszenia-warszawa"] },
  { id: "workshop-zawieszenie-tuleja-wahacza", src: "/images/works/zawieszenie-tuleja-wahacza.webp", kind: "photo", service: "suspension", altPl: "Kontrola elementu gumowo-metalowego zawieszenia", altRu: "Проверка резинометаллического элемента подвески", altEn: "Inspection of a suspension rubber-metal component", source: "our-works", landingSlugs: ["wymiana-wahaczy-warszawa","naprawa-zawieszenia-warszawa"] },
  { id: "workshop-zawieszenie-guma-stabilizatora", src: "/images/works/zawieszenie-guma-stabilizatora.webp", kind: "photo", service: "suspension", altPl: "Guma stabilizatora podczas kontroli podwozia", altRu: "Втулка стабилизатора при осмотре подвески", altEn: "Stabilizer bushing during underbody inspection", source: "our-works", landingSlugs: ["zawieszenie","naprawa-zawieszenia-warszawa"] },
  { id: "workshop-zawieszenie-drazek-wahacz", src: "/images/works/zawieszenie-drazek-wahacz.webp", kind: "photo", service: "suspension", altPl: "Drążek kierowniczy i wahacz samochodu na podnośniku", altRu: "Рулевая тяга и рычаг на подъёмнике", altEn: "Steering linkage and control arm on a lift", source: "our-works", landingSlugs: ["naprawa-ukladu-kierowniczego-warszawa","wymiana-drazkow-kierowniczych-warszawa","diagnostyka-zawieszenia-warszawa"] },
  { id: "workshop-zawieszenie-kontrola-lacznika", src: "/images/works/zawieszenie-kontrola-lacznika.webp", kind: "photo", service: "suspension", altPl: "Kontrola połączenia elementów zawieszenia", altRu: "Проверка соединений подвески", altEn: "Suspension joint inspection", source: "our-works", landingSlugs: ["diagnostyka-zawieszenia-warszawa","naprawa-zawieszenia-warszawa"] },
  { id: "workshop-wydech-lacznik-elastyczny-kontrola", src: "/images/works/wydech-lacznik-elastyczny-kontrola.webp", kind: "photo", service: "exhaust", altPl: "Kontrola elastycznego łącznika układu wydechowego", altRu: "Осмотр гофры выхлопной системы", altEn: "Inspection of exhaust flex pipe", source: "our-works", landingSlugs: ["naprawa-wydechu-warszawa"] },
  { id: "workshop-wydech-lacznik-elastyczny", src: "/images/works/wydech-lacznik-elastyczny.webp", kind: "photo", service: "exhaust", altPl: "Łącznik elastyczny układu wydechowego w warsztacie", altRu: "Гофра выхлопной системы в мастерской", altEn: "Exhaust flex pipe in the workshop", source: "our-works", landingSlugs: ["naprawa-wydechu-warszawa","wymiana-tlumika-warszawa"] },
  { id: "workshop-serwis-spust-plynu", src: "/images/works/serwis-spust-plynu.webp", kind: "photo", service: "workshop", altPl: "Prace serwisowe przy podwoziu na podnośniku", altRu: "Сервисные работы под автомобилем на подъёмнике", altEn: "Service work under a vehicle on a lift", source: "our-works", landingSlugs: ["serwis-okresowy-warszawa"] },
  {"id":"workshop-warsztat-samochod-na-stanowisku","src":"/images/works/warsztat-samochod-na-stanowisku.webp","kind":"photo","service":"workshop","altPl":"Samochód na stanowisku warsztatowym","altRu":"Автомобиль на сервисном посту","altEn":"Car in the workshop bay","source":"our-works","landingSlugs":["gallery","mechanik-warszawa-wlochy"]},
  {"id":"workshop-wnetrze-demontaz-podsufitki","src":"/images/works/wnetrze-demontaz-podsufitki.webp","kind":"photo","service":"workshop","altPl":"Wnętrze samochodu podczas demontażu elementów podsufitki","altRu":"Салон автомобиля при разборке элементов потолка","altEn":"Vehicle interior during headliner trim disassembly","source":"our-works","landingSlugs":["obszywanie-podsufitki-samochodowej-warszawa"]},
  {"id":"workshop-silnik-przewody-wtryskowe","src":"/images/works/silnik-przewody-wtryskowe.webp","kind":"photo","service":"engine","altPl":"Przewody paliwowe i wtryskiwacze w komorze silnika","altRu":"Топливные трубки и форсунки в моторном отсеке","altEn":"Fuel lines and injectors in the engine bay","source":"our-works","landingSlugs":["diagnostyka-silnika-warszawa"]},
  {"id":"workshop-naped-oslona-przegubu","src":"/images/works/naped-oslona-przegubu.webp","kind":"photo","service":"transmission","altPl":"Osłona przegubu napędowego w zbliżeniu","altRu":"Пыльник приводного шарнира крупным планом","altEn":"CV joint boot close-up","source":"our-works","landingSlugs":["serwis-okresowy-warszawa","mechanik-warszawa-wlochy"]},
  {"id":"workshop-skrzynia-biegow-walek-korpus","src":"/images/works/skrzynia-biegow-walek-korpus.webp","kind":"photo","service":"transmission","altPl":"Wałek i obudowa przekładni w zbliżeniu","altRu":"Вал и корпус трансмиссии крупным планом","altEn":"Transmission shaft and housing close-up","source":"our-works","landingSlugs":["wymiana-sprzegla-warszawa"]},
  {"id":"workshop-silnik-swiece-zaplonowe","src":"/images/works/silnik-swiece-zaplonowe.webp","kind":"photo","service":"engine","altPl":"Świece zapłonowe wyjęte z silnika","altRu":"Свечи зажигания, снятые с двигателя","altEn":"Spark plugs removed from the engine","source":"our-works","landingSlugs":["wymiana-swiec-zaplonowych-warszawa"]},
  {"id":"workshop-olej-korek-wlewu-komora","src":"/images/works/olej-korek-wlewu-komora.webp","kind":"photo","service":"oil","altPl":"Korek wlewu oleju silnikowego","altRu":"Крышка маслозаливной горловины двигателя","altEn":"Engine oil filler cap","source":"our-works","landingSlugs":["wymiana-oleju","wymiana-oleju-warszawa"]},
  {"id":"workshop-warsztat-komora-silnika","src":"/images/works/warsztat-komora-silnika.webp","kind":"photo","service":"workshop","altPl":"Samochód z otwartą maską na stanowisku warsztatowym","altRu":"Автомобиль с открытым капотом на сервисном посту","altEn":"Vehicle with open hood in workshop bay","source":"our-works","landingSlugs":["mechanik-warszawa-wlochy","serwis-okresowy-warszawa"]},
  {"id":"workshop-warsztat-kontrola-na-podnosniku","src":"/images/works/warsztat-kontrola-na-podnosniku.webp","kind":"photo","service":"workshop","altPl":"Kontrola samochodu na podnośniku BESS MOTORS","altRu":"Осмотр автомобиля на подъёмнике BESS MOTORS","altEn":"Vehicle inspection on a BESS MOTORS lift","source":"our-works","landingSlugs":["gallery","about","serwis-okresowy-warszawa"]},
  {"id":"workshop-sprzeglo-zespol-docisku","src":"/images/works/sprzeglo-zespol-docisku.webp","kind":"photo","service":"transmission","altPl":"Zespół sprzęgła i docisku w zbliżeniu","altRu":"Узел сцепления и нажимной диск крупным планом","altEn":"Clutch and pressure plate assembly close-up","source":"our-works","landingSlugs":["wymiana-sprzegla-warszawa"]},
  {"id":"workshop-naped-wal-przy-podwoziu","src":"/images/works/naped-wal-przy-podwoziu.webp","kind":"photo","service":"transmission","altPl":"Elementy układu napędowego widoczne od spodu samochodu","altRu":"Элементы привода, видимые снизу автомобиля","altEn":"Drivetrain components visible underneath a vehicle","source":"our-works","landingSlugs":["serwis-okresowy-warszawa"]},
  {"id":"workshop-silnik-kola-pasowe-osprzet","src":"/images/works/silnik-kola-pasowe-osprzet.webp","kind":"photo","service":"electric","altPl":"Koła pasowe osprzętu i alternator w komorze silnika","altRu":"Шкивы навесного оборудования и генератор в моторном отсеке","altEn":"Accessory pulleys and alternator in the engine bay","source":"our-works","landingSlugs":["wymiana-alternatora-warszawa","diagnostyka-silnika-warszawa"]},
  {"id":"workshop-video-kontrola-zawieszenia","src":"/videos/works/kontrola-zawieszenia.mp4","posterSrc":"/images/works/kontrola-zawieszenia.webp","kind":"video","service":"suspension","altPl":"Kontrola elementów zawieszenia na stanowisku warsztatowym","altRu":"Осмотр элементов подвески на сервисном посту","altEn":"Suspension component inspection in the workshop","source":"our-works","landingSlugs":["diagnostyka-zawieszenia-warszawa","zawieszenie"]},
  {"id":"workshop-video-serwis-opon-kolo","src":"/videos/works/serwis-opon-kolo.mp4","posterSrc":"/images/works/serwis-opon-kolo.webp","kind":"video","service":"tires","altPl":"Prace przy kole na stanowisku serwisu opon","altRu":"Работы с колесом на шиномонтажном посту","altEn":"Wheel service in the tyre bay","source":"our-works","landingSlugs":["opony","wulkanizacja-warszawa","wymiana-opon-warszawa"]},
];

export function mediaForService(service: BessMediaRecord["service"]): BessMediaRecord[] {
  return BESS_MEDIA_REGISTRY.filter((item) => item.service === service);
}

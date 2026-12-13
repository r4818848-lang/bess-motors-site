# GEO/AEO service coverage registry — 2026-12-13

Internal working registry, not public offer copy. Source: `src/app/services/page.tsx`, `src/lib/price-list.ts` (`isPublicPriceItem`), `src/lib/enhancement-services.ts`, `src/app/[slug]/page.tsx`, `src/app/sitemap.ts`, `src/lib/businessConfig.ts`; Windsor.ai GSC/GBP read 2026-12-13 and stored OpenSEO run `f54e95eb-7dfe-4f96-8f67-2e7a094bd666` (2026-12-09).

One workshop: Aleja Krakowska 48/52, Warszawa Włochy, +48 791 257 229. GBP and businessConfig agree on Mon–Fri 09–18, Sat 09–14. Existing AI answer incorrectly says Mon–Sat 08–18. Conditional GBP promotions are not universal tariffs.

Status definitions: **GSC signal** = observed search impressions 27 Nov–10 Dec; not a current URL Inspection verdict. No row ≠ no indexing. **Proposed** = in this branch, pending CI and release. **Unverified** = no evidence yet; never treat as absent or confirmed. All listed canonical paths are existing code routes, or /cennik as a fallback; a family mapping is not confirmation every price-list line is described by that page. Full live schema/NAP, images and independent citations still need per-page review. No new pages or equipment assumptions.

## Rotation and core service families

| Rotation | Canonical paths / existing destinations | Neutral Polish questions to verify | Evidence / gap |
|---|---|---|---|
| 01 Opony | /wymiana-opon-warszawa, /wulkanizacja-warszawa, /sezonowa-wymiana-opon-warszawa, /wywazanie-kol-warszawa, /naprawa-opon-warszawa | Ile kosztuje wymiana 4 opon w Warszawie? Ile trwa wymiana z wyważeniem? Czy obsługujecie RunFlat i mój rozmiar? Gdzie przy Alei Krakowskiej mogę wymienić lub przechować opony? | Existing price, time and local FAQ in source; PR #98 linking pending; 6 neutral AI answers: 1 mention / 1 citation. |
| 02 TO i płyny | /wymiana-oleju, /wymiana-filtrow-warszawa, /przeglad, /wymiana-plynu-chlodniczego-warszawa, /wymiana-swiec-zaplonowych-warszawa | Ile kosztuje wymiana oleju z filtrami? Ile trwa przegląd? Jak dobrać olej, filtry i płyny do silnika? Gdzie we Włochach wykonać serwis? | Canonical oil URL /wymiana-oleju; 2 AI oil answers 0/0, 1 fluids answer 0/0; exact per-service markup/photos/indexing pending. |
| 03 Hamulce i zawieszenie | /hamulce, /wymiana-klockow-hamulcowych-warszawa, /wymiana-tarcz-hamulcowych-warszawa, /wymiana-plynu-hamulcowego-warszawa, /naprawa-zawieszenia-warszawa, /diagnostyka-zawieszenia-warszawa, /wymiana-amortyzatorow-warszawa, /wymiana-wahaczy-warszawa, /wymiana-lozyska-kola-warszawa, /naprawa-ukladu-kierowniczego-warszawa, /wymiana-przekladni-kierowniczej-warszawa, /wymiana-drazkow-kierowniczych-warszawa | Ile kosztuje wymiana klocków i tarcz na osi? Ile trwa naprawa zawieszenia? Czy części są dobierane po VIN? Gdzie we Włochach sprawdzić stuki lub hamulce? | PR #79 conflict and old failing E2E; brake AI 1/2 mentions and 1/2 citations; suspension 0/1 mentions and 1/1 citations. Do not equate conditional GBP promos with standard tariffs. |
| 04 Rozrząd, sprzęgło, silnik, turbo, paliwo, chłodzenie, emisje i wydech | /wymiana-rozrzadu-warszawa, /wymiana-sprzegla-warszawa, /silnik, /wymiana-turbosprezarki-warszawa, /wymiana-pompy-wody-warszawa, /wymiana-poduszki-silnika-warszawa, /wymiana-uszczelki-pokrywy-zaworow-warszawa, /wymiana-termostatu-warszawa, /czyszczenie-egr-warszawa, /czyszczenie-dpf-warszawa, /naprawa-wydechu-warszawa, /wymiana-tlumika-warszawa | Ile kosztuje wymiana paska lub łańcucha rozrządu? Ile trwa wymiana sprzęgła lub turbosprężarki? Czy po VIN dobieracie części i sprawdzacie zakres? Gdzie naprawić silnik w Warszawie Włochy? | Code pages present; GBP belt and chain present. Actual operations, photos, per-page SEO/AI and equipment not individually verified; no claim of regeneration/cleaning capability beyond confirmed service. |
| 05 Diagnostyka, elektryka, klimatyzacja | /diagnostyka, /diagnostyka-komputerowa-warszawa, /diagnostyka-silnika-warszawa, /test-kompresji-warszawa, /diagnostyka-dymem-warszawa, /diagnostyka-przed-zakupem-warszawa, /check-engine, /elektryka, /diagnostyka-elektryki-samochodowej-warszawa, /wymiana-akumulatora-warszawa, /wymiana-alternatora-warszawa, /wymiana-rozrusznika-warszawa, /klimatyzacja, /naprawa-klimatyzacji, /sprawdzenie-szczelnosci-klimatyzacji-warszawa, /odgrzybianie-klimatyzacji-warszawa | Ile kosztuje diagnostyka usterki? Ile trwa sprawdzenie instalacji elektrycznej? Czy obsługujecie mój układ klimatyzacji i czynnik? Gdzie sprawdzić samochód w Warszawie? | Equipment and R1234yf availability require confirmation before promotion. No new AI answer checks. |
| 06 Skrzynia i napęd (statyczne ATF: nie priorytet) | /wymiana-oleju-skrzynia-automatyczna-warszawa, /serwis-skrzyni-automatycznej-warszawa, /wymiana-oleju-dsg-warszawa, /serwis-haldex-warszawa, /wymiana-sprzegla-warszawa | Ile kosztuje statyczna wymiana oleju ATF lub serwis Haldex? Ile trwa? Czy skrzynia o danym kodzie jest obsługiwana? Gdzie umówić serwis skrzyni w Warszawie? | Keep URLs. Static only; no dynamic ATF. No AI observations in latest run. |
| 07 Floty / lokalny warsztat | /serwis-flot-warszawa, /mechanik-warszawa-wlochy, /mechanik-warszawa-okecie | Ile kosztuje obsługa floty? Jak uzgadniacie terminy i zakres przeglądów? Czy obsługujecie konkretny typ auta dostawczego? Gdzie jest warsztat? | Fleet GSC 4 impressions/0 clicks, position 40.75 (27 Nov–10 Dec). Workshop neutral AI 0/3 mention and citation. Fleet terms and lift limits not verified. |
| 08 Personalizacja | /personalizacja-samochodu-warszawa (individual URLs below) | Ile kosztuje i ile trwa konkretna modyfikacja? Czy jest kompatybilna z autem? Gdzie można ją wykonać? | 18 existing canonical routes. All 18 FAQ sets at least four questions in proposed branch, not published. AI prompts paused; no checked answers. |

## Individual customization services — 18/18

All URLs are relative to https://www.bess-motors.com; code emits Service and BreadcrumbList; source template displays canonical contact details, service description and FAQ. In proposed branch, service-specific price and duration answers use individual estimates only. Each page shares the same verified location, not separate branches. Image registry entries are not proof of completed work: privacy and provenance still need visual review. All 18 independent service citations and current URL Inspection statuses remain unverified.

| Service | Canonical path | Polish questions visible in proposed FAQ (plus shared location question: Gdzie w Warszawie Włochy wykonać tę usługę?) | FAQ count | Image status | GBP separate service | GSC impressions / clicks / position |
|---|---|---|---:|---|---|---|
| Montaż gwiezdnego nieba w podsufitce samochodu | /gwiezdne-niebo-w-samochodzie-warszawa | Gdzie w Warszawie zamontować gwiezdne niebo w samochodzie? / Czy można zrobić gwiezdne niebo w samochodzie z panoramicznym dachem? / Ile kosztuje gwiezdne niebo w podsufitce auta? / Jak długo trwa montaż światłowodów w podsufitce? / Czy można wybrać kolory, migotanie i rozmieszczenie gwiazd? / Czy montaż wpływa na kurtyny powietrzne i bezpieczeństwo auta? | 6 | Owner gallery in source; visual verification pending | Present (name/combined service) | 120 / 2 / 9.1833 |
| Montaż uniwersalnego oświetlenia ambientowego LED | /oswietlenie-ambientowe-samochodu-warszawa | Czy można dodać ambient light do auta bez fabrycznej instalacji? / Czy światło będzie regulowane? / Czy trzeba demontować elementy tapicerki? / Gdzie w Warszawie zamontować uniwersalne podświetlenie LED i ambient light? / Czym różni się uniwersalny zestaw LED od fabrycznego ambient light? / Ile kosztuje montaż ambient light w Warszawie? / Ile trwa montaż oświetlenia ambientowego? | 7 | Owner gallery in source; visual verification pending | Present (name/combined service) | 28 / 0 / 7.8214 |
| Wygłuszenie i wyciszenie samochodu | /wygluszenie-samochodu-warszawa | Czy można wygłuszyć tylko drzwi albo bagażnik? / Czy wygłuszenie całkowicie usunie hałas z samochodu? / Czy wygłuszenie wpływa na masę pojazdu? / Ile kosztuje wygłuszenie auta w Warszawie? / Gdzie w Warszawie Włochy zlecić wygłuszenie drzwi lub bagażnika? / Co lepiej wygłuszyć najpierw: drzwi, nadkola czy podłogę? / Ile trwa wygłuszenie samochodu? | 7 | Owner gallery in source; visual verification pending | Present (name/combined service) | 54 / 0 / 21.537 |
| Obszywanie kierownicy samochodowej | /obszywanie-kierownicy-warszawa | Czy mogę wybrać kolor nici? / Czy obszycie wymaga zdjęcia kierownicy? / Jak otrzymać wycenę? / Ile kosztuje obszycie kierownicy w Warszawie i ile trwa? | 4 | No gallery or registered temporary image | Present (name/combined service) | No returned row |
| Obszywanie foteli samochodowych | /obszywanie-foteli-samochodowych-warszawa | Czy można obszyć tylko jeden fotel? / Czy zmieni się działanie poduszek lub ogrzewania? / Czy przyjmujecie zdjęcia do wstępnej oceny? / Ile kosztuje obszycie foteli samochodowych i ile trwa? | 4 | No gallery or registered temporary image | Present (name/combined service) | No returned row |
| Obszywanie podsufitki samochodowej | /obszywanie-podsufitki-samochodowej-warszawa | Czy można zmienić jasną podsufitkę na ciemną? / Czy wystarczy przykleić starą tkaninę? / Czy podsufitka z szyberdachem wymaga dodatkowych prac? / Ile kosztuje obszycie podsufitki w Warszawie i ile trwa? | 4 | No gallery or registered temporary image | Present (name/combined service) | No returned row |
| Obszywanie boczków drzwi samochodowych | /obszywanie-boczkow-drzwi-warszawa | Czy można zrobić tylko cztery wstawki w drzwiach? / Czy materiał może pasować do foteli? / Co zrobić przy odklejającej się tapicerce? / Ile kosztuje obszywanie boczków drzwi i ile trwa? | 4 | No gallery or registered temporary image | Present (name/combined service) | No returned row |
| Montaż body kitu i obwieszeń stylistycznych | /montaz-body-kitu-warszawa | Czy zamontujecie body kit kupiony przeze mnie? / Czy zestaw wymaga lakierowania? / Czy body kit może kolidować z czujnikami? / Ile kosztuje montaż body kitu w Warszawie i ile trwa? | 4 | Disclosed illustrative stock; real photo missing | Present (name/combined service) | No returned row |
| Montaż spoilera samochodowego | /montaz-spoilera-samochodowego-warszawa | Czy można zamontować spoiler bez wiercenia? / Czy montujecie lotki dachowe i na klapę? / Czy można przynieść własną część? / Ile kosztuje montaż spoilera w Warszawie i ile trwa? | 4 | Disclosed illustrative stock; real photo missing | Present (name/combined service) | No returned row |
| Montaż splittera i dokładek zderzaka | /montaz-splittera-warszawa | Czy splitter uniwersalny będzie pasować? / Czy trzeba zdejmować zderzak? / Czy splitter zmniejszy prześwit? / Ile kosztuje montaż splittera i ile trwa? | 4 | No gallery or registered temporary image | Present (name/combined service) | No returned row |
| Aromatyzacja wnętrza samochodu | /aromatyzacja-samochodu-warszawa | Czy można dodać system aromatyzacji do każdego auta? / Czy aromatyzacja usuwa nieprzyjemne zapachy? / Czy mogę dostarczyć własny dyfuzor? / Ile kosztuje aromatyzacja samochodu i ile trwa montaż? | 4 | Disclosed illustrative stock; real photo missing | Present (name/combined service) | No returned row |
| Montaż Apple CarPlay i Android Auto | /montaz-apple-carplay-warszawa | Czy można zamontować Apple CarPlay lub Android Auto w starszym BMW? / Czy można zachować fabryczny ekran i sterowanie iDrive? / Czy instalacja będzie działała bezprzewodowo? / Czy zdjęcia BMW pokazują Apple CarPlay? / Ile kosztuje montaż CarPlay i Android Auto? / Gdzie w Warszawie zamontować Apple CarPlay lub Android Auto do BMW? / Czym różni się Apple CarPlay od Android Auto? / Ile trwa montaż Apple CarPlay lub Android Auto? | 8 | Owner gallery in source; visual verification pending | Present (name/combined service) | 47 / 1 / 7.6596 |
| Oklejanie samochodu folią | /oklejanie-samochodu-folia-warszawa | Czy wykonujecie oklejanie całego samochodu? / Czym różni się folia stylistyczna od PPF? / Czy można okleić element po lakierowaniu? / Ile kosztuje oklejanie samochodu folią w Warszawie i ile trwa? | 4 | Disclosed illustrative stock; real photo missing | Present (name/combined service) | No returned row |
| Pranie tapicerki i czyszczenie wnętrza | /pranie-tapicerki-samochodowej-warszawa | Czy chemiczne czyszczenie usuwa wszystkie plamy? / Czy czyścicie również podsufitkę? / Czy trzeba zostawić samochód do wyschnięcia? / Ile kosztuje pranie tapicerki samochodowej w Warszawie? | 4 | Disclosed illustrative stock; real photo missing | Present (name/combined service) | No returned row |
| Montaż ducktaila na klapie bagażnika | /montaz-ducktaila-warszawa | Jak otrzymać wycenę? / Ile kosztuje montaż ducktaila w Warszawie? / Czy można zamontować ducktail bez wiercenia? / Ile trwa montaż ducktaila? | 4 | Disclosed illustrative stock; real photo missing | Not found in returned list | 2 / 0 / 1 |
| Przyciemnianie szyb samochodowych folią | /przyciemnianie-szyb-samochodowych-warszawa | Jak otrzymać wycenę? / Ile kosztuje przyciemnianie szyb samochodowych w Warszawie? / Ile trwa przyciemnianie szyb? / Czy można przyciemnić przednie szyby? | 4 | Disclosed illustrative stock; real photo missing | Not found in returned list | 61 / 0 / 46.0164 |
| Montaż podświetlenia podwozia samochodu LED | /podswietlenie-podwozia-samochodu-warszawa | Jak otrzymać wycenę? / Ile kosztuje montaż podświetlenia podwozia LED w Warszawie? / Czy zestaw LED pasuje do mojego samochodu? / Ile trwa instalacja i kiedy można używać podświetlenia? | 4 | Disclosed illustrative stock; real photo missing | Not found in returned list | 8 / 0 / 8.5 |
| Usuwanie wgnieceń bez lakierowania (PDR) | /usuwanie-wgniecen-bez-lakierowania-warszawa | Jak otrzymać wycenę? / Ile kosztuje usuwanie wgnieceń bez lakierowania w Warszawie? / Czy każde wgniecenie można naprawić metodą PDR? / Ile trwa naprawa wgniecenia metodą PDR? | 4 | Disclosed illustrative stock; real photo missing | Not found in returned list | 25 / 0 / 26.52 |

## Public price catalogue inventory — 143 line items, not 143 independently confirmed services

Price variants (wheel diameters, axles, fluids) grouped by destination; do not generate doorway pages. The source hides the chip category, alignment, unconfirmed low-profile surcharge and R24 fitting/balancing. Treat catalogue-only offerings as evidence to check, not as authorization to advertise. For each item the audit must answer actual price/conditions, expected time, compatibility and location, then check visible answer, schema, privacy-safe photos, index and independent mention. Those item-level checks are pending unless noted in the family or enhancement table above. No prices copied or modified.

| ID | Public catalogue label | Existing target or family fallback | Status |
|---|---|---|---|
| computer_diag | Diagnostyka komputerowa | /diagnostyka-komputerowa-warszawa | Catalogue source; item-level coverage unverified |
| premium_diag | Kompleksowa diagnostyka premium | /diagnostyka | Catalogue source; item-level coverage unverified |
| check_engine | Diagnostyka Check Engine | /check-engine | Catalogue source; item-level coverage unverified |
| read_codes | Odczyt błędów | /diagnostyka-komputerowa-warszawa | Catalogue source; item-level coverage unverified |
| clear_codes | Kasowanie błędów | /diagnostyka-komputerowa-warszawa | Catalogue source; item-level coverage unverified |
| engine_diag | Diagnostyka silnika | /diagnostyka-silnika-warszawa | Catalogue source; item-level coverage unverified |
| suspension_diag | Diagnostyka zawieszenia | /diagnostyka-zawieszenia-warszawa | Catalogue source; item-level coverage unverified |
| brake_diag | Diagnostyka układu hamulcowego | /hamulce | Catalogue source; item-level coverage unverified |
| ac_diag | Diagnostyka klimatyzacji | /klimatyzacja | Catalogue source; item-level coverage unverified |
| oil_filter | Wymiana oleju i filtra oleju | /wymiana-oleju | Catalogue source; item-level coverage unverified |
| cabin_filter | Wymiana filtra kabinowego | /wymiana-filtrow-warszawa | Catalogue source; item-level coverage unverified |
| air_filter | Wymiana filtra powietrza | /wymiana-filtrow-warszawa | Catalogue source; item-level coverage unverified |
| fuel_filter | Wymiana filtra paliwa | /wymiana-filtrow-warszawa | Catalogue source; item-level coverage unverified |
| spark_plugs | Wymiana świec zapłonowych | /wymiana-swiec-zaplonowych-warszawa | Catalogue source; item-level coverage unverified |
| glow_plugs | Wymiana świec żarowych | /przeglad | Catalogue source; item-level coverage unverified |
| gearbox_oil_manual | Wymiana oleju skrzyni manualnej | /przeglad | Catalogue source; item-level coverage unverified |
| gearbox_oil_auto | Wymiana oleju skrzyni automatycznej | /wymiana-oleju-skrzynia-automatyczna-warszawa | Static only; not priority |
| gearbox_oil_dsg | Wymiana oleju DSG | /wymiana-oleju-dsg-warszawa | Catalogue source; item-level coverage unverified |
| power_steering_fluid | Wymiana płynu wspomagania | /przeglad | Catalogue source; item-level coverage unverified |
| engine_remove | Demontaż / montaż silnika | /silnik | Catalogue source; item-level coverage unverified |
| engine_overhaul | Remont silnika (kapitalny) | /silnik | Catalogue source; item-level coverage unverified |
| head_gasket | Wymiana uszczelki głowicy | /silnik | Catalogue source; item-level coverage unverified |
| valve_cover_gasket | Wymiana uszczelki pokrywy zaworów | /wymiana-uszczelki-pokrywy-zaworow-warszawa | Catalogue source; item-level coverage unverified |
| oil_pan_gasket | Wymiana uszczelki miski olejowej | /silnik | Catalogue source; item-level coverage unverified |
| crank_seal | Wymiana uszczelniaczy wału korbowego | /silnik | Catalogue source; item-level coverage unverified |
| engine_mount | Wymiana poduszki silnika | /wymiana-poduszki-silnika-warszawa | Catalogue source; item-level coverage unverified |
| intercooler | Wymiana intercoolera | /silnik | Catalogue source; item-level coverage unverified |
| timing_belt | Wymiana paska rozrządu | /wymiana-rozrzadu-warszawa | Catalogue source; item-level coverage unverified |
| timing_chain | Wymiana łańcucha rozrządu | /wymiana-rozrzadu-warszawa | Catalogue source; item-level coverage unverified |
| timing_chain_bmw | Łańcuch rozrządu — silniki BMW | /wymiana-rozrzadu-warszawa | Catalogue source; item-level coverage unverified |
| timing_chain_vag | Łańcuch rozrządu — grupa VAG | /wymiana-rozrzadu-warszawa | Catalogue source; item-level coverage unverified |
| water_pump | Wymiana pompy wody | /wymiana-pompy-wody-warszawa | Catalogue source; item-level coverage unverified |
| turbo_remove | Demontaż / montaż turbosprężarki | /wymiana-turbosprezarki-warszawa | Catalogue source; item-level coverage unverified |
| turbo_replace | Wymiana turbosprężarki | /wymiana-turbosprezarki-warszawa | Catalogue source; item-level coverage unverified |
| turbo_regen | Regeneracja turbosprężarki | /wymiana-turbosprezarki-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| fuel_hp_pump | Wymiana pompy wysokiego ciśnienia | /cennik | Catalogue source; item-level coverage unverified |
| injector_replace | Wymiana wtryskiwacza | /cennik | Catalogue source; item-level coverage unverified |
| injector_coding | Kodowanie wtryskiwaczy | /cennik | Catalogue source; item-level coverage unverified |
| injector_clean | Czyszczenie wtryskiwaczy | /cennik | Verify equipment/availability or conflicting public scope before promotion |
| fuel_pump | Wymiana pompy paliwa | /cennik | Catalogue source; item-level coverage unverified |
| brake_pads_front | Wymiana klocków przednich | /wymiana-klockow-hamulcowych-warszawa | Catalogue source; item-level coverage unverified |
| brake_pads_rear | Wymiana klocków tylnych | /wymiana-klockow-hamulcowych-warszawa | Catalogue source; item-level coverage unverified |
| brake_disc_front | Wymiana tarcz i klocków przednich | /wymiana-tarcz-hamulcowych-warszawa | Catalogue source; item-level coverage unverified |
| brake_disc_rear | Wymiana tarcz i klocków tylnych | /wymiana-tarcz-hamulcowych-warszawa | Catalogue source; item-level coverage unverified |
| handbrake_pads | Wymiana klocków ręcznego | /hamulce | Catalogue source; item-level coverage unverified |
| handbrake_cables | Wymiana linek ręcznego | /hamulce | Catalogue source; item-level coverage unverified |
| brake_fluid | Wymiana płynu hamulcowego | /wymiana-plynu-hamulcowego-warszawa | Catalogue source; item-level coverage unverified |
| caliper_service | Serwis zacisków | /hamulce | Catalogue source; item-level coverage unverified |
| brake_hose | Wymiana przewodu hamulcowego | /hamulce | Catalogue source; item-level coverage unverified |
| brake_cylinder | Wymiana cylindra hamulcowego | /hamulce | Catalogue source; item-level coverage unverified |
| brake_booster | Wymiana wzmacniacza hamulca | /hamulce | Catalogue source; item-level coverage unverified |
| brake_bleed | Odpowietrzanie układu hamulcowego | /hamulce | Catalogue source; item-level coverage unverified |
| abs_unit | Serwis / naprawa modułu ABS | /hamulce | Verify equipment/availability or conflicting public scope before promotion |
| shock_replace | Wymiana amortyzatora | /wymiana-amortyzatorow-warszawa | Catalogue source; item-level coverage unverified |
| spring_replace | Wymiana sprężyny | /naprawa-zawieszenia-warszawa | Catalogue source; item-level coverage unverified |
| arm_replace | Wymiana wahacza | /wymiana-wahaczy-warszawa | Catalogue source; item-level coverage unverified |
| bushing_replace | Wymiana tulei / silentbloku | /naprawa-zawieszenia-warszawa | Catalogue source; item-level coverage unverified |
| ball_joint | Wymiana sworznia | /naprawa-zawieszenia-warszawa | Catalogue source; item-level coverage unverified |
| tie_rod | Wymiana końcówki drążka kierowniczego | /wymiana-drazkow-kierowniczych-warszawa | Catalogue source; item-level coverage unverified |
| sway_bar_link | Wymiana łącznika stabilizatora | /naprawa-zawieszenia-warszawa | Catalogue source; item-level coverage unverified |
| wheel_bearing | Wymiana łożyska piasty | /wymiana-lozyska-kola-warszawa | Catalogue source; item-level coverage unverified |
| steering_rack | Naprawa / wymiana maglownicy | /wymiana-przekladni-kierowniczej-warszawa | Catalogue source; item-level coverage unverified |
| clutch | Wymiana sprzęgła | /wymiana-sprzegla-warszawa | Catalogue source; item-level coverage unverified |
| clutch_dsg | Wymiana sprzęgła DSG | /wymiana-sprzegla-warszawa | Catalogue source; item-level coverage unverified |
| gearbox_replace | Wymiana skrzyni biegów | /cennik | Catalogue source; item-level coverage unverified |
| cv_joint | Wymiana przegubu / półosi | /cennik | Catalogue source; item-level coverage unverified |
| driveshaft | Wymiana wału napędowego | /cennik | Catalogue source; item-level coverage unverified |
| electric_fault | Szukanie usterek elektrycznych | /diagnostyka-elektryki-samochodowej-warszawa | Catalogue source; item-level coverage unverified |
| wiring_repair | Naprawa instalacji elektrycznej | /elektryka | Catalogue source; item-level coverage unverified |
| battery_check | Sprawdzenie akumulatora | /elektryka | Catalogue source; item-level coverage unverified |
| battery_replace | Wymiana akumulatora | /wymiana-akumulatora-warszawa | Catalogue source; item-level coverage unverified |
| battery_coding | Kodowanie akumulatora | /elektryka | Catalogue source; item-level coverage unverified |
| starter_repair | Naprawa rozrusznika | /elektryka | Catalogue source; item-level coverage unverified |
| alternator_repair | Naprawa alternatora | /elektryka | Catalogue source; item-level coverage unverified |
| parasitic_drain | Szukanie ubytku prądu | /elektryka | Catalogue source; item-level coverage unverified |
| camera_install | Montaż kamery / rejestratora | /elektryka | Verify equipment/availability or conflicting public scope before promotion |
| parking_sensors | Montaż czujników parkowania | /elektryka | Verify equipment/availability or conflicting public scope before promotion |
| ac_hookup | Podłączenie układu klimatyzacji (próżnia) | /klimatyzacja | Catalogue source; item-level coverage unverified |
| ac_r134a | Napełnianie klimatyzacji R134a | /klimatyzacja | Catalogue source; item-level coverage unverified |
| ac_r1234yf | Napełnianie klimatyzacji R1234yf | /klimatyzacja | Verify equipment/availability or conflicting public scope before promotion |
| ac_leak | Sprawdzenie szczelności układu | /sprawdzenie-szczelnosci-klimatyzacji-warszawa | Catalogue source; item-level coverage unverified |
| ac_ozone | Ozonyzacja salonu | /klimatyzacja | Verify equipment/availability or conflicting public scope before promotion |
| ac_clean | Czyszczenie / odgrzybianie klimatyzacji | /odgrzybianie-klimatyzacji-warszawa | Catalogue source; item-level coverage unverified |
| ac_compressor | Wymiana sprężarki klimatyzacji | /klimatyzacja | Catalogue source; item-level coverage unverified |
| ac_radiator | Wymiana chłodnicy klimatyzacji | /klimatyzacja | Catalogue source; item-level coverage unverified |
| ac_lines | Wymiana przewodów klimatyzacji | /klimatyzacja | Catalogue source; item-level coverage unverified |
| ac_dryer | Wymiana osuszacza klimatyzacji | /klimatyzacja | Catalogue source; item-level coverage unverified |
| coolant | Wymiana płynu chłodzącego | /wymiana-plynu-chlodniczego-warszawa | Catalogue source; item-level coverage unverified |
| coolant_radiator | Wymiana chłodnicy silnika | /silnik | Catalogue source; item-level coverage unverified |
| coolant_hose | Wymiana węża chłodzenia | /silnik | Catalogue source; item-level coverage unverified |
| cooling_fan | Wymiana wentylatora chłodnicy | /silnik | Catalogue source; item-level coverage unverified |
| thermostat | Wymiana termostatu | /wymiana-termostatu-warszawa | Catalogue source; item-level coverage unverified |
| cooling_flush | Płukanie układu chłodzenia | /silnik | Catalogue source; item-level coverage unverified |
| dpf_clean | Czyszczenie DPF | /czyszczenie-dpf-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| dpf_replace | Wymiana filtra DPF | /cennik | Catalogue source; item-level coverage unverified |
| egr_clean | Czyszczenie zaworu EGR | /czyszczenie-egr-warszawa | Catalogue source; item-level coverage unverified |
| muffler_replace | Wymiana tłumika | /wymiana-tlumika-warszawa | Catalogue source; item-level coverage unverified |
| cat_replace | Wymiana katalizatora | /naprawa-wydechu-warszawa | Catalogue source; item-level coverage unverified |
| exhaust_weld | Spawanie układu wydechowego | /naprawa-wydechu-warszawa | Catalogue source; item-level coverage unverified |
| custom_exhaust | Układ wydechowy na zamówienie | /naprawa-wydechu-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| tire_change_r13 | Wymiana opon komplet — R13 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r14 | Wymiana opon komplet — R14 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r15 | Wymiana opon komplet — R15 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r16 | Wymiana opon komplet — R16 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r17 | Wymiana opon komplet — R17 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r18 | Wymiana opon komplet — R18 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r19 | Wymiana opon komplet — R19 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r20 | Wymiana opon komplet — R20 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r21 | Wymiana opon komplet — R21 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r22 | Wymiana opon komplet — R22 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| tire_change_r23 | Wymiana opon komplet — R23 | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| runflat_surcharge | Dopłata RunFlat | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| tire_disposal | Utylizacja starej opony | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| tpms_sensor_service | Obsługa / demontaż czujnika TPMS | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| wheel_rotate_13_17 | Przestawienie kół w komplecie — R13–R17 (bez demontażu opon) | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| wheel_rotate_18_20 | Przestawienie kół w komplecie — R18–R20 (bez demontażu opon) | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| wheel_rotate_21_24 | Przestawienie kół w komplecie — R21–R23 (bez demontażu opon) | /wymiana-opon-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r13 | Wyważanie 1 koła — R13 (komplet 120 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r14 | Wyważanie 1 koła — R14 (komplet 120 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r15 | Wyważanie 1 koła — R15 (komplet 120 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r16 | Wyważanie 1 koła — R16 (komplet 120 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r17 | Wyważanie 1 koła — R17 (komplet 140 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r18 | Wyważanie 1 koła — R18 (komplet 140 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r19 | Wyważanie 1 koła — R19 (komplet 160 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r20 | Wyważanie 1 koła — R20 (komplet 160 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r21 | Wyważanie 1 koła — R21 (komplet 200 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r22 | Wyważanie 1 koła — R22 (komplet 200 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| wheel_balance_r23 | Wyważanie 1 koła — R23 (komplet 200 zł) | /wywazanie-kol-warszawa | Catalogue source; item-level coverage unverified |
| puncture_repair | Naprawa przebicia (z demontażem, montażem i wyważaniem) | /naprawa-opon-warszawa | Catalogue source; item-level coverage unverified |
| sidewall_repair | Naprawa bocznego nacięcia | /naprawa-opon-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| valve_replace | Wymiana wentyla / nippla podpompowania | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| rim_straighten | Prostowanie felgi | /wulkanizacja-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| tire_storage | Przechowywanie opon bez felg (sezon) | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| tire_storage_rims | Przechowywanie kół na felgach (sezon) | /wulkanizacja-warszawa | Catalogue source; item-level coverage unverified |
| wheel_wash | Mycie kół | /wulkanizacja-warszawa | Verify equipment/availability or conflicting public scope before promotion |
| mobile_diag | Diagnostyka mobilna (wyjazd) | /cennik | Verify equipment/availability or conflicting public scope before promotion |
| pre_sale | Kontrola przed sprzedażą | /cennik | Catalogue source; item-level coverage unverified |
| pre_buy | Kontrola przed zakupem | /diagnostyka-przed-zakupem-warszawa | Catalogue source; item-level coverage unverified |
| tow | Laweta / pomoc drogowa | /cennik | Verify equipment/availability or conflicting public scope before promotion |
| loaner_car | Samochód zastępczy | /cennik | Verify equipment/availability or conflicting public scope before promotion |
| parts_pick | Dobór części | /cennik | Catalogue source; item-level coverage unverified |
| photo_report | Raport foto naprawy | /cennik | Verify equipment/availability or conflicting public scope before promotion |
| online_history | Historia serwisowa online | /cennik | Verify equipment/availability or conflicting public scope before promotion |

## Independent citations and free opportunities

- Saved ChatGPT run: 15 neutral answers, BESS MOTORS 2 mentions and 3 cited answers, 0 failed. 26 source URLs. Other URLs include DobryMechanik (Okęcie workshop and Warsaw oil list), local independent workshop pages and price references. No new paid checks.
- Cylex: basic listing explicitly free (https://www.cylex-polska.pl/info/faq.html). Search by company name/phone/address and claim an existing listing first; no account or new listing without approval. Absence from search is not proof of absence.
- Panorama Firm and pkt.pl: basic free listings reported by external directories, terms and existing BESS profile still to confirm. DobryMechanik: competitor listings appear in saved AI answers; free owner listing terms not yet confirmed. Do not buy or create duplicate entries.
- DK Autoserwis, Aleja Krakowska 157: public tyre page includes size table, extras and price conditions (https://dkautoserwis.pl/pl/uslugi/wulkanizacja/). Compare content clarity, not copy prices or claims.

## Next verification gates

- CI and Vercel Preview for this branch; no production merge automatically. #98 ready for review; #30 and #79 old conflicts; do not duplicate.
- GSC URL Inspection for all priority paths and 18 enhancement paths when read access available; Windsor page impressions are not an inspection result.
- GA4 property 539374528: four target events missing from returned rows; actual calls and bookings not inferred. Consent-respecting browser event validation remains outstanding.
- Confirm real photo origin and absence of identifiable plates, VINs and faces before publishing new cases. Do not infer completion from images or stock.
- Record next weekly GSC and stored AI run with denominator; maintain independent citation evidence, no paid expansion.

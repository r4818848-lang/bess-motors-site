/**
 * Language-specific editorial summaries for the 18 existing customization services.
 * Translated from enhancement-services.ts; no new services, fixed prices or guarantees.
 * Russian detail is reused from the existing Russian editorial files.
 */
type Entry = readonly [title: string, intro: string, details: string];
type Copy = { en: Entry; uk: Entry };
export const enhancementInternationalCopy: Record<string, Copy> = {
  "gwiezdne-niebo-w-samochodzie-warszawa": {
    en: ["Starlight headliner installation", "Fibre-optic points create a starry-sky effect in the car headliner. We plan the layout, light source and installation for your vehicle.", "We check roof construction, curtain airbags and safe wiring before removing trim. The number of points, colours and modes depend on the chosen kit. Send a photo of the headliner and tell us whether the car has a panoramic roof."],
    uk: ["Встановлення зоряного неба в автомобілі", "Оптоволоконні точки створюють ефект зоряного неба на стелі автомобіля. Підбираємо розташування точок, джерело світла та спосіб монтажу.", "Перед демонтажем обшивки перевіряємо конструкцію даху, шторки безпеки та прокладання проводів. Кількість точок, кольори й режими залежать від комплекту. Надішліть фото стелі та повідомте, чи є панорамний дах."]
  },
  "oswietlenie-ambientowe-samochodu-warszawa": {
    en: ["Ambient LED interior lighting", "Choose ambient lighting for the dashboard, door panels, console or footwells. We match the universal LED kit to the car interior.", "We assess space for LED strips, wiring and safe power supply. Colours, brightness and control options depend on the selected kit and vehicle. Send photos of the areas you want to illuminate."],
    uk: ["Встановлення ambient LED підсвітки салону", "Підбираємо атмосферне LED-освітлення панелі приладів, дверей, консолі та простору для ніг відповідно до салону автомобіля.", "Перевіряємо місце для LED-смуг, проводку й безпечне живлення. Кольори, яскравість та керування залежать від комплекту і моделі авто. Надішліть фото зон, які хочете підсвітити."]
  },
  "wygluszenie-samochodu-warszawa": {
    en: ["Car soundproofing", "Soundproofing can address vibration and noise in selected areas such as doors, the floor or boot. We assess the noise source and the interior construction.", "The damping and sound-absorbing materials depend on available space and safe trim removal. We agree the zones and materials before work; a specific decibel reduction is not guaranteed without measurements."],
    uk: ["Шумоізоляція автомобіля", "Шумоізоляція вибраних зон, зокрема дверей, підлоги й багажника, допомагає працювати з шумом і вібраціями. Спочатку оцінюємо джерело шуму та конструкцію салону.", "Вібропоглинальні й звукопоглинальні матеріали підбираємо з урахуванням доступного місця та безпечного демонтажу. Узгоджуємо зони й матеріали; конкретне зниження шуму в децибелах без вимірювань не гарантуємо."]
  },
  "obszywanie-kierownicy-warszawa": {
    en: ["Steering wheel reupholstery", "Renew a worn steering wheel covering and choose the material, colour and stitching to match the interior.", "We assess the rim shape, existing covering and seam positions. Airbag and control-button components require special care. Send photos of the wheel and your desired finish; removal depends on its construction."],
    uk: ["Перетяжка керма", "Оновлення зношеного покриття керма з підбором матеріалу, кольору та строчки під салон.", "Оцінюємо форму обода, стан покриття й розташування швів. Враховуємо подушку безпеки та кнопки. Надішліть фото керма і бажаний варіант оздоблення; потреба в демонтажі залежить від конструкції."]
  },
  "obszywanie-foteli-samochodowych-warszawa": {
    en: ["Car seat reupholstery", "Discuss renewing a seat cushion, backrest or a larger set of seats. We choose materials and styling to suit the interior.", "The scope depends on the condition of the covering and foam. Side airbags, occupancy sensors and seat heating must be taken into account. Send photos of the worn areas and details of the vehicle."],
    uk: ["Перетяжка автомобільних сидінь", "Можна узгодити оновлення подушки сидіння, спинки або комплекту сидінь. Матеріал і стиль підбираємо до салону.", "Обсяг залежить від стану оббивки та наповнювача. Враховуємо бокові подушки безпеки, датчики зайнятості й підігрів. Надішліть фото пошкоджених ділянок і дані авто."]
  },
  "obszywanie-podsufitki-samochodowej-warszawa": {
    en: ["Car headliner reupholstery", "Renew a sagging or worn headliner, or discuss changing the fabric colour.", "We assess the substrate, foam, roof shape, lights, handles and sunroof openings before choosing fabric and deciding how much trim must be removed. Send photos of the headliner and roof type."],
    uk: ["Перетяжка стелі автомобіля", "Оновлення стельової обшивки, що відклеїлася або зносилася, чи зміна кольору тканини.", "Перед підбором тканини перевіряємо основу, поролон, форму даху, отвори для освітлення, ручок і люка. Обсяг демонтажу залежить від конструкції. Надішліть фото стелі та вкажіть тип даху."]
  },
  "obszywanie-boczkow-drzwi-warszawa": {
    en: ["Door panel reupholstery", "Refresh worn door cards or change the colour and texture of selected interior inserts.", "We assess how the panel is attached, the shape of the inserts and the areas around handles, switches and speakers. Door safety components must be considered before dismantling."],
    uk: ["Перетяжка дверних карт", "Оновлення зношених дверних карт або зміна кольору й фактури декоративних вставок салону.", "Оцінюємо кріплення панелі, форму вставок, ділянки біля ручок, перемикачів і динаміків. Перед демонтажем враховуємо елементи безпеки в дверях."]
  },
  "montaz-body-kitu-warszawa": {
    en: ["Car body kit installation", "Fit selected styling components such as bumper and side-skirt elements after checking compatibility with the vehicle.", "Aftermarket parts can differ from factory fittings. We check mounting points, panel fit, parking sensors and equipment. Send photos, the exact vehicle version and information about the kit before we quote."],
    uk: ["Встановлення обвісів автомобіля", "Монтаж елементів стилістичного пакета, зокрема бамперів і порогів, після перевірки сумісності з автомобілем.", "Нештатні деталі можуть відрізнятися від заводських. Перевіряємо кріплення, прилягання до кузова, паркувальні датчики й обладнання. Для оцінки надішліть фото, точну версію авто та інформацію про комплект."]
  },
  "montaz-spoilera-samochodowego-warszawa": {
    en: ["Car spoiler installation", "Fit a spoiler or lip after checking the boot-lid shape and the selected accessory.", "Mounting can use dedicated holes or another manufacturer-specified system. We assess surface condition, access and equipment before agreeing on the method. Send photos and the spoiler specifications."],
    uk: ["Встановлення автомобільного спойлера", "Монтаж спойлера після перевірки форми кришки багажника та вибраного елемента.", "Спосіб кріплення залежить від конструкції та рекомендацій виробника деталі. Оцінюємо поверхню, доступ і обладнання автомобіля. Надішліть фото й характеристики спойлера."]
  },
  "montaz-splittera-warszawa": {
    en: ["Front splitter installation", "Fit a lower front-bumper extension matched to the bumper and its mounting points.", "We check ground clearance, support points and the risk of contact with obstacles. Model-specific and universal parts can require different mounting methods. We do not claim aerodynamic benefits without manufacturer data."],
    uk: ["Встановлення переднього спліттера", "Монтаж нижньої накладки переднього бампера з урахуванням його конструкції та кріплень.", "Перевіряємо дорожній просвіт, точки опори й ризик контакту з перешкодами. Модельні та універсальні деталі можуть вимагати різних способів монтажу. Не обіцяємо аеродинамічного ефекту без даних виробника."]
  },
  "aromatyzacja-samochodu-warszawa": {
    en: ["Car fragrance system installation", "Discuss a fragrance diffuser and a suitable installation for the car interior.", "Diffusers vary in refill replacement, intensity control and mounting method. Not every car is suitable for installation inside ventilation ducts. We check the vehicle equipment and desired effect before quoting."],
    uk: ["Ароматизація салону автомобіля", "Підбір ароматичного дифузора та відповідного способу встановлення в салоні.", "Дифузори відрізняються способом кріплення, заміною картриджів і регулюванням інтенсивності. Не кожне авто придатне для монтажу в каналах вентиляції. Перед оцінкою перевіряємо обладнання й бажаний ефект."]
  },
  "montaz-apple-carplay-warszawa": {
    en: ["Apple CarPlay and Android Auto installation", "Use phone navigation, music and apps on the car display with a compatible multimedia solution.", "We check the VIN, infotainment version, connections and controls before recommending a module or another compatible option. Wired or wireless operation depends on the system. Our BMW photos show Android Auto, not verified CarPlay on that car."],
    uk: ["Встановлення Apple CarPlay та Android Auto", "Підбираємо сумісне мультимедійне рішення для навігації, музики та застосунків телефона на екрані авто.", "Перед вибором модуля або іншого рішення перевіряємо VIN, версію мультимедіа, роз'єми та керування. Дротовий чи бездротовий режим залежить від системи. Фото BMW демонструють Android Auto, а не підтверджений CarPlay на цьому авто."]
  },
  "oklejanie-samochodu-folia-warszawa": {
    en: ["Car vinyl wrapping", "Change the appearance of selected body panels or a larger area with suitable film.", "We assess paint condition, earlier repairs, edges and contours before selecting a material. Styling vinyl is not the same as paint protection film; the exact scope and type of film are agreed individually."],
    uk: ["Оклеювання автомобіля плівкою", "Зміна вигляду окремих деталей кузова або більшої поверхні за допомогою відповідної плівки.", "Перед підбором матеріалу перевіряємо стан лакофарбового покриття, попередні ремонти, ребра й контури. Декоративна плівка відрізняється від захисної; тип плівки та обсяг узгоджуємо окремо."]
  },
  "pranie-tapicerki-samochodowej-warszawa": {
    en: ["Car upholstery and interior cleaning", "Clean selected interior areas, including seats, carpeting and other suitable cabin surfaces.", "Fabric, leather, plastics and headliners need different cleaning methods. We assess the material and soiling before agreeing on the scope. Old stains or odours cannot always be removed completely."],
    uk: ["Хімчистка салону автомобіля", "Очищення вибраних зон салону, зокрема сидінь, килимового покриття та інших відповідних поверхонь.", "Тканина, шкіра, пластик і стельова обшивка потребують різних методів. Оцінюємо матеріал і забруднення перед погодженням обсягу. Старі плями та запахи не завжди можна усунути повністю."]
  },
  "montaz-ducktaila-warszawa": {
    en: ["Ducktail spoiler installation", "A ducktail is a small styling lip on the boot-lid edge. We match the installation method to the car and accessory.", "Before fitting, we check fitment, paint condition, mounting method and the part manufacturer's recommendations. We do not promise aerodynamic improvement without technical data."],
    uk: ["Встановлення спойлера ducktail", "Ducktail — невеликий стилістичний спойлер на краю кришки багажника. Підбираємо монтаж до авто та деталі.", "Перед монтажем перевіряємо прилягання, стан лаку, спосіб кріплення й рекомендації виробника. Не обіцяємо покращення аеродинаміки без технічних даних."]
  },
  "przyciemnianie-szyb-samochodowych-warszawa": {
    en: ["Car window tinting", "Choose suitable tint film and which windows to cover after inspecting the vehicle.", "We check glass and seals, rear-window heating and applicable light-transmission requirements. Front and front-side windows have specific legal restrictions; we do not offer non-compliant tinting. Send photos and identify the windows."],
    uk: ["Тонування автомобільного скла", "Підбираємо плівку й перелік вікон для тонування після огляду автомобіля.", "Перевіряємо скло, ущільнення, обігрів заднього скла та вимоги до світлопропускання. Для лобового й передніх бокових вікон діють особливі обмеження; не пропонуємо тонування всупереч правилам. Надішліть фото й вкажіть вікна."]
  },
  "podswietlenie-podwozia-samochodu-warszawa": {
    en: ["Decorative LED underbody lighting", "Discuss a decorative LED underglow project with a kit and mounts matched to the vehicle.", "We assess clearance, wiring protection against water and heat, safe power supply and restrictions on use. We do not promise that underglow can legally be used while driving on public roads."],
    uk: ["Встановлення декоративної LED-підсвітки днища", "Декоративний проєкт підсвітки днища з підбором комплекту та кріплень до конструкції авто.", "Оцінюємо дорожній просвіт, захист проводів від води й температури, безпечне живлення та обмеження використання. Не гарантуємо законність увімкненої підсвітки під час руху дорогами загального користування."]
  },
  "usuwanie-wgniecen-bez-lakierowania-warszawa": {
    en: ["Paintless dent repair (PDR)", "PDR can remove suitable small dents without repainting. Eligibility depends on the location and condition of the paint.", "We assess dent depth, stretched metal, paint condition and access. Cracked paint, sharp edges or previous repairs may require another method. Send several photos of the dent for an initial assessment."],
    uk: ["Видалення вм'ятин без фарбування (PDR)", "PDR дає змогу усунути певні невеликі вм'ятини без повторного фарбування. Можливість залежить від місця й стану покриття.", "Оцінюємо глибину, розтягнення металу, стан фарби й доступ. Тріщини лаку, гострі ребра чи попередні ремонти можуть вимагати іншого методу. Надішліть кілька фото вм'ятини для попередньої оцінки."]
  }
};

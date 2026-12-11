import type { Locale } from "@/lib/i18n/types";
import { getSeoLandingPage, seoLandingPages } from "@/lib/seo-landing-pages";
import { localizeSeoLandingPage } from "@/lib/seo-landing-i18n";
import { getSiteUrl, pendingNoIndexSlugs, sitemapExcludedSlugs } from "@/lib/seo";
import { enhancementServices, getEnhancementService, ENHANCEMENT_HUB_SLUG } from "@/lib/enhancement-services";
import { enhancedRuMain } from "@/lib/enhancement-ru-main";
import { enhancedRuOther } from "@/lib/enhancement-ru-other";
import { enhancementInternationalCopy } from "@/lib/enhancement-international-copy";
import { getModelCaseBySlug } from "@/lib/model-service-media";
import { resolveLandingContentServiceId } from "@/lib/seo-landing-slug-profiles";
import { getServiceLandingEducation, getServiceLandingFaq, getServiceLandingPrice, type LocalizedText } from "@/lib/service-landing-content";
import { businessConfig } from "@/lib/businessConfig";

export const internationalLocales = ["ru", "uk", "en"] as const;
export type InternationalLocale = typeof internationalLocales[number];
export function isInternationalLocale(value: string): value is InternationalLocale {
  return internationalLocales.some(locale => locale === value);
}
export const internationalCopy = {
  ru: { city: "Варшава", directory: "Услуги автосервиса BESS MOTORS в Варшаве", intro: "Независимый автосервис в районе Włochy: шиномонтаж, ТО, механический ремонт, диагностика и персонализация автомобилей. Выберите услугу, уточните стоимость и запишитесь на визит.", customization: "Тюнинг и персонализация автомобиля", customizationIntro: "Подбор и установка оборудования и материалов под конкретный автомобиль. Объём, совместимость и стоимость согласовываем индивидуально.", fleet: "Обслуживание автопарков", fleetIntro: "ТО, замена шин, тормоза и диагностика для корпоративных автомобилей и прокатных автопарков. Укажите количество машин, модели, пробег и свободные даты; согласуем объём и сроки.", booking: "Записаться", contact: "Связаться с сервисом", price: "Стоимость", priceLink: "Актуальный прайс", from: "от", materials: "Запчасти и материалы оплачиваются отдельно.", quote: "Точную стоимость и срок подтверждаем после оценки автомобиля и согласования объёма работ.", faq: "Вопросы и ответы", quoteQuestion: "Как узнать цену и срок?", scope: "Что нужно знать", services: "Все услуги", related: "Другие услуги", languages: "Язык страницы", hours: "Пн–Пт 09:00–18:00, Сб 09:00–14:00, Вс закрыто", preparation: "Что прислать для оценки", noMobile: "Работы выполняются в одной мастерской по указанному адресу." },
  uk: { city: "Варшава", directory: "Послуги автосервісу BESS MOTORS у Варшаві", intro: "Незалежний автосервіс у районі Włochy: шиномонтаж, технічне обслуговування, механічний ремонт, діагностика та персоналізація автомобілів. Оберіть послугу й домовтеся про візит.", customization: "Тюнінг та персоналізація автомобіля", customizationIntro: "Підбір і встановлення обладнання та матеріалів для конкретного автомобіля. Обсяг, сумісність і вартість узгоджуємо індивідуально.", fleet: "Обслуговування автопарків", fleetIntro: "ТО, заміна шин, гальма та діагностика для корпоративних і прокатних авто. Вкажіть кількість автомобілів, моделі, пробіг і вільні дати; узгодимо обсяг та терміни.", booking: "Записатися", contact: "Зв’язатися з сервісом", price: "Вартість", priceLink: "Актуальний прайс", from: "від", materials: "Запчастини й матеріали оплачуються окремо.", quote: "Точну вартість і термін підтверджуємо після оцінки автомобіля та погодження обсягу робіт.", faq: "Запитання та відповіді", quoteQuestion: "Як дізнатися ціну й термін?", scope: "Що потрібно знати", services: "Усі послуги", related: "Інші послуги", languages: "Мова сторінки", hours: "Пн–Пт 09:00–18:00, Сб 09:00–14:00, Нд зачинено", preparation: "Що надіслати для оцінки", noMobile: "Роботи виконуємо в одній майстерні за вказаною адресою." },
  en: { city: "Warsaw", directory: "BESS MOTORS car repair services in Warsaw", intro: "Independent workshop in Warsaw Włochy for tyre fitting, maintenance, mechanical repairs, diagnostics and car customization. Choose a service and arrange a visit.", customization: "Car customization and upgrades", customizationIntro: "We match equipment and materials to the specific vehicle. Compatibility, scope and pricing are agreed individually.", fleet: "Fleet vehicle servicing", fleetIntro: "Maintenance, tyre fitting, brakes and diagnostics for company and rental fleets. Send vehicle counts, models, mileage and available dates so we can agree the scope and schedule.", booking: "Book a visit", contact: "Contact the workshop", price: "Pricing", priceLink: "Current price list", from: "from", materials: "Parts and materials are charged separately.", quote: "We confirm the exact price and estimated duration after assessing the vehicle and agreeing the scope.", faq: "Questions and answers", quoteQuestion: "How do I get a quote and appointment?", scope: "What to know", services: "All services", related: "Other services", languages: "Page language", hours: "Mon–Fri 09:00–18:00, Sat 09:00–14:00, Sun closed", preparation: "Information for your estimate", noMobile: "Work is carried out at our single workshop at the address shown." },
} as const;

// Additional service titles where the original hero dictionary has no exact translation.
const missing: Record<string, readonly [string,string,string]> = {
  "sezonowa-wymiana-opon-warszawa": ["Сезонная замена шин","Сезонна заміна шин","Seasonal tyre fitting"],
  "czyszczenie-dpf-warszawa": ["Диагностика и очистка DPF","Діагностика й очищення DPF","DPF diagnostics and cleaning"],
  "czyszczenie-egr-warszawa": ["Очистка клапана EGR","Очищення клапана EGR","EGR valve cleaning"],
  "diagnostyka-zawieszenia-warszawa": ["Диагностика подвески","Діагностика підвіски","Suspension inspection"],
  "wymiana-akumulatora-warszawa": ["Замена аккумулятора","Заміна акумулятора","Car battery replacement"],
  "odgrzybianie-klimatyzacji-warszawa": ["Дезинфекция кондиционера","Дезінфекція кондиціонера","Car A/C disinfection"],
  "wymiana-turbosprezarki-warszawa": ["Замена турбокомпрессора","Заміна турбокомпресора","Turbocharger replacement"],
  "diagnostyka-elektryki-samochodowej-warszawa": ["Диагностика автоэлектрики","Діагностика автоелектрики","Car electrical diagnostics"],
  "wymiana-termostatu-warszawa": ["Замена термостата","Заміна термостата","Thermostat replacement"],
  "wymiana-tlumika-warszawa": ["Замена глушителя","Заміна глушника","Silencer replacement"],
  "sprawdzenie-szczelnosci-klimatyzacji-warszawa": ["Проверка герметичности кондиционера","Перевірка герметичності кондиціонера","Car A/C leak testing"],
};
const localeIndex = { ru: 0, uk: 1, en: 2 } as const;
const unavailable = new Set(["wymiana-oleju-warszawa", "warszawa-ursynow", "warszawa-mokotow", "warszawa-ochota"]);
const special = ["services", ENHANCEMENT_HUB_SLUG, "serwis-flot-warszawa"];
export const internationalServiceSlugs = [...new Set([
  ...seoLandingPages.filter(p => !p.noIndex && !pendingNoIndexSlugs.has(p.slug) && !sitemapExcludedSlugs.has(p.slug) && !unavailable.has(p.slug) && resolveLandingContentServiceId(p.slug,p.serviceId)).map(p=>p.slug),
  ...enhancementServices.map(p=>p.slug),
  ...special,
])];
const supported = new Set(internationalServiceSlugs);
export function hasInternationalService(slug:string) { return supported.has(slug); }
export function internationalPath(locale:Locale,slug:string) { return locale === "pl" ? "/" + slug : "/" + locale + "/" + slug; }
export function internationalAlternates(slug:string): Record<string,string> | undefined {
  if (!hasInternationalService(slug)) return undefined;
  const site = getSiteUrl();
  return { pl: site+internationalPath("pl",slug), ru: site+internationalPath("ru",slug), uk: site+internationalPath("uk",slug), en: site+internationalPath("en",slug), "x-default": site+internationalPath("pl",slug) };
}
type Section = { title:string; body:string };
type Price = { amount:number; from:boolean; note?:string; materials:boolean; includes:string[]; rows:{label:string;amount:number;from:boolean}[] };
export type InternationalService = {
  title:string; description:string; intro:string; sections:Section[]; faq:{q:string;a:string}[];
  preparation?:string[]; price?:Price; photo?:string; category:"mechanical"|"customization"|"directory";
};
function exact(text:LocalizedText | undefined,locale:InternationalLocale):string {
  return text?.[locale]?.trim() ?? "";
}
function titleWithCity(title:string,locale:InternationalLocale) {
  const clean=title.replace(/\s*[|–—-]\s*BESS MOTORS\s*$/i,"").trim();
  return /Warszaw|Warsaw|Варшав/i.test(clean) ? clean : clean+" — "+internationalCopy[locale].city;
}
export function getInternationalService(slug:string,locale:InternationalLocale):InternationalService|null {
  if (!supported.has(slug)) return null;
  const ui=internationalCopy[locale];
  const base={sections:[],faq:[]};
  if(slug==="services" || slug===ENHANCEMENT_HUB_SLUG || slug==="serwis-flot-warszawa") {
    const title=slug==="services"?ui.directory:slug===ENHANCEMENT_HUB_SLUG?ui.customization:ui.fleet;
    const intro=slug==="services"?ui.intro:slug===ENHANCEMENT_HUB_SLUG?ui.customizationIntro:ui.fleetIntro;
    return {...base,title:titleWithCity(title,locale),intro,description:intro,category:slug==="serwis-flot-warszawa"?"mechanical":"directory",faq:slug==="serwis-flot-warszawa"?[{q:ui.quoteQuestion,a:ui.quote}]:[]};
  }
  const enhancement=getEnhancementService(slug);
  if(enhancement) {
    const ru=enhancedRuMain[slug]??enhancedRuOther[slug];
    const other=locale==="ru"?undefined:enhancementInternationalCopy[slug]?.[locale];
    if(locale==="ru"&&!ru || locale!=="ru"&&!other) return null;
    const title=titleWithCity(locale==="ru"?enhancement.titleRu:other![0],locale);
    const intro=locale==="ru"?ru!.intro:other![1];
    const detail=locale==="ru"?ru!.explanation:other![2];
    return {title,description:intro,intro,category:"customization",sections:[{title:ui.scope,body:detail},...(locale==="ru"?ru!.scope.map((body,i)=>({title:String(i+1),body})):[])],preparation:locale==="ru"?ru!.preparation:undefined,faq:[...(locale==="ru"?ru!.faq.map(x=>({q:x.question,a:x.answer})):[]),{q:ui.quoteQuestion,a:ui.quote}],photo:enhancement.photos?.[0]?.src};
  }
  const page=getSeoLandingPage(slug);
  if(!page) return null;
  const localized=localizeSeoLandingPage(page,locale);
  const model=getModelCaseBySlug(slug);
  const override=missing[slug]?.[localeIndex[locale]];
  const modelTitle=model?(slug===model.tireSlug?{ru:"Шиномонтаж",uk:"Шиномонтаж",en:"Tyre fitting"}:{ru:"Замена тормозных колодок",uk:"Заміна гальмівних колодок",en:"Brake pad replacement"})[locale]+" "+model.label:undefined;
  const title=titleWithCity(override??modelTitle??localized.title,locale);
  const id=resolveLandingContentServiceId(slug,page.serviceId);
  if(!id) return null;
  const sections=getServiceLandingEducation(id,slug).map(x=>({title:exact(x.title,locale),body:exact(x.body,locale)})).filter(x=>x.title&&x.body);
  const faq=getServiceLandingFaq(id,slug).map(x=>({q:exact(x.q,locale),a:exact(x.a,locale)})).filter(x=>x.q&&x.a);
  const desc=override||modelTitle?sections[0]?.body||ui.quote:localized.metaDescription;
  const raw=getServiceLandingPrice(id,slug);
  const note=exact(raw?.note,locale);
  // A standalone generic mechanic/brand page must not imply one repair's tariff.
  const generic=slug.startsWith("mechanik-")||slug.startsWith("warszawa-")||slug.startsWith("serwis-") && !/klimatyzacji|skrzyni|haldex/.test(slug)||["bmw","mercedes","vag","silnik","przeglad","check-engine"].includes(slug);
  const price=raw&&!generic&&raw.fromZl>0&&note?{amount:raw.fromZl,from:raw.priceFrom,note,materials:!!raw.materialsExtra,includes:raw.includes.map(x=>exact(x,locale)).filter(Boolean),rows:(raw.priceTable??[]).map(x=>({label:exact(x.label,locale),amount:x.priceZl,from:!!x.priceFrom})).filter(x=>x.label)}:undefined;
  return {title,description:desc,intro:desc,sections,faq,price,category:"mechanical",photo:model&&slug===model.tireSlug?model.tirePhotoSrc:undefined};
}
export function internationalBusinessHours(locale:InternationalLocale) {
  const h=businessConfig.openingHours;
  const ui=internationalCopy[locale];
  return ui.hours.replace("09:00–18:00",h.opens+"–"+h.closes).replace("09:00–14:00",h.saturdayOpens+"–"+h.saturdayCloses);
}

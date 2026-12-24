import assert from "node:assert/strict";
import { priceOilBundle, buildCartLine, cartSubtotal } from "../src/lib/booking-cart";
import { getPriceItem as bundleItem } from "../src/lib/price-list";
import { OIL_BRAKE_PROMO_OFFERS, OIL_BRAKE_PROMO_VALID_UNTIL, oilBrakePromoActive, oilBrakePromoCatalogSchema, oilBrakePromoBookingNote } from "../src/lib/oil-brake-promo";
import { readFileSync } from "node:fs";
import { getSeoLandingPage } from "../src/lib/seo-landing-pages";
import { getServiceLandingFaq } from "../src/lib/service-landing-content";
import { getServiceFaqForSchema } from "../src/lib/seo-service-faq";
import { pendingNoIndexSlugs, publicSitemapPaths, sitemapExcludedSlugs, sitemapLastModifiedFor } from "../src/lib/seo";
import { pageCanonical } from "../src/lib/seo-metadata";
import { getServiceLandingFaq, getServiceLandingPrice, getServiceLandingSteps } from "../src/lib/service-landing-content";
import { getServiceFaqForSchema } from "../src/lib/seo-service-faq";
import { getRelatedLandingLinks } from "../src/lib/seo-landing-related";
import { getBlogPost } from "../src/lib/blog-posts";
import { getOilBrakePromoOffer, oilPromoMetaTitlePl, oilPromoMetaDescriptionPl } from "../src/lib/oil-brake-promo";
import { metadata as smsMetadata } from "../src/app/sms/layout";
import { translations } from "../src/lib/i18n/translations";
import { EXTRA_SEO_SERVICE_PROFILES_BATCH2 } from "../src/lib/seo-extra-service-pages-batch2";
import { TIRE_PROMO_EXTRAS } from "../src/lib/tire-promo-prices";

const brakes = getSeoLandingPage("hamulce");
assert.ok(brakes, "Brake landing must exist");
assert.notEqual(brakes?.noIndex, true, "Brakes must be indexable");
assert.equal(pendingNoIndexSlugs.has("hamulce"), false);
assert.equal(sitemapExcludedSlugs.has("hamulce"), false);

const coolant = "/wymiana-plynu-chlodniczego-warszawa";
assert.ok(publicSitemapPaths.some(x => x.path === coolant), "Coolant landing must appear in sitemap");
assert.equal(pendingNoIndexSlugs.has(coolant.slice(1)), false);
assert.equal(sitemapExcludedSlugs.has(coolant.slice(1)), false);
assert.ok(sitemapLastModifiedFor(coolant).getTime() >= new Date("2026-11-18T00:00:00.000Z").getTime());
assert.ok(sitemapLastModifiedFor("/hamulce").getTime() >= new Date("2026-11-18T00:00:00.000Z").getTime());
assert.equal(pageCanonical(coolant), "https://www.bess-motors.com"+coolant);

const coolantCode = readFileSync("src/app/wymiana-plynu-chlodniczego-warszawa/page.tsx", "utf8");
assert.match(coolantCode, /export const metadata: Metadata = buildPageMetadata/);
assert.match(coolantCode, /<h1[^>]*>/);
assert.match(coolantCode, /<BookingLink/);
assert.match(coolantCode, /<PhoneLink/);
assert.match(coolantCode, /<StructuredData data=\{schema\}/);
assert.doesNotMatch(coolantCode, /noIndex:\s*true/);
const brakeCode = readFileSync("src/app/[slug]/page.tsx", "utf8");
assert.match(brakeCode, /slug === "hamulce" \? <BrakesLocalContent/);
const localContent = readFileSync("src/components/seo/BrakesLocalContent.tsx", "utf8");
assert.match(localContent, /Naprawa i wymiana hamulców w Warszawie/);
assert.match(localContent, /<BookingLink/);
// The About page must not advertise services or accreditations we have not confirmed.
for (const [locale, copy] of Object.entries(translations)) {
  const about = [copy.about.title, copy.about.subtitle, copy.about.mission,
    ...copy.aboutFeatures.flatMap(item => [item.title, item.desc])].join(" ");
  assert.match(about, /48\/52/, locale + ": actual workshop address");
  assert.doesNotMatch(about, /tuning|тюнинг|тюнінг|certified master|сертифицированные|M Performance|Porsche Service/i, locale + ": unsupported About claims");
}
// Reviewed commercial pages must retain useful localized answers and their canonical URLs.
for (const slug of ["naprawa-opon-warszawa", "wymiana-filtrow-warszawa", "wymiana-klockow-hamulcowych-warszawa"]) {
  const page = getSeoLandingPage(slug);
  assert.ok(page && !page.noIndex);
  assert.ok(!pendingNoIndexSlugs.has(slug) && !sitemapExcludedSlugs.has(slug));
  assert.equal(sitemapLastModifiedFor("/" + slug).toISOString().slice(0, 10), "2026-12-13");
  const profile = EXTRA_SEO_SERVICE_PROFILES_BATCH2[slug];
  assert.ok(profile?.faqExtra?.length);
  for (const faq of profile.faqExtra ?? []) {
    for (const locale of ["pl", "ru", "en", "uk"] as const) {
      assert.ok((faq.q[locale] ?? "").trim().length >= 5, slug + " question " + locale);
      assert.ok((faq.a[locale] ?? "").trim().length >= 15, slug + " answer " + locale);
    }
  }
  assert.ok(profile.education?.every(item => (item.body.en ?? "").length >= 20));
}
const puncture = EXTRA_SEO_SERVICE_PROFILES_BATCH2["naprawa-opon-warszawa"];
assert.ok(puncture.faqExtra?.some(faq => faq.q.pl.includes("Ile kosztuje naprawa przebitej opony") && faq.a.pl.includes(String(TIRE_PROMO_EXTRAS.punctureRepairZl) + " zł")));

// General waiting FAQ must not claim oil-change timing for unrelated services.
for (const [serviceId, slug] of [
  ["tires", "wymiana-opon-warszawa"],
  ["tires", "naprawa-opon-warszawa"],
  ["brakePads", "hamulce"],
  ["oil", "wymiana-oleju"],
] as const) {
  const waitingFaq = getServiceLandingFaq(serviceId, slug).find(item =>
    item.q.pl === "Czy mogę zostać i poczekać podczas serwisu?"
  );
  assert.ok(waitingFaq, slug + ": waiting FAQ");
  for (const locale of ["pl", "ru", "en", "uk"] as const) {
    const answer = waitingFaq.a[locale] ?? "";
    assert.ok(answer.trim().length > 20, slug + ": " + locale);
    assert.doesNotMatch(answer, /wymiana oleju|замена масла|oil change|заміна масла/i);
  }
  assert.ok(getServiceFaqForSchema(serviceId, slug).some(item =>
    item.q === waitingFaq.q.pl && item.a === waitingFaq.a.pl
  ), slug + ": FAQ schema parity");
}
console.log("local service indexation regression checks OK");

// December 22: GSC-informed CTR improvements and campaign-indexation safeguards.
const oilOffer = getOilBrakePromoOffer("oil_filter")!;
assert.ok(oilPromoMetaTitlePl().includes(String(oilOffer.nowZl) + " zł robocizna"));
assert.match(oilPromoMetaDescriptionPl(), /Materiały osobno po VIN/);
assert.match(oilPromoMetaDescriptionPl(), /kalkulatorze TO/);
const bmwPage = getSeoLandingPage("bmw")!;
assert.match(bmwPage.metaTitle, /Niezależny serwis BMW Warszawa/);
assert.match(bmwPage.metaDescription, /Aleja Krakowska 48\/52/);
const bmwPrice = getServiceLandingPrice("diagnostic", "bmw")!;
assert.equal(bmwPrice.fromZl, 0, "Display individual quote, not diagnostic price as the whole BMW repair price");
assert.equal(bmwPrice.priceFrom, false);
assert.ok(bmwPrice.note?.pl.includes("przed pracą"));
const bmwSteps = getServiceLandingSteps("diagnostic", "bmw");
assert.equal(bmwSteps.length, 4);
assert.ok(bmwSteps[0]?.description.pl.includes("VIN"));
const bmwRelated = getRelatedLandingLinks("bmw").map(link => link.slug);
assert.ok(bmwRelated.includes("wymiana-rozrzadu-warszawa"));
assert.ok(bmwRelated.includes("diagnostyka-komputerowa-warszawa"));
for (const [id, slug, expected] of [["diagnostic", "bmw", "Ile kosztuje naprawa BMW w Warszawie?"], ["oil", "wymiana-oleju", "Ile kosztuje wymiana oleju i filtrów w Warszawie?"]] as const) {
  const faqs = getServiceLandingFaq(id, slug);
  const target = faqs.find(item => item.q.pl === expected);
  assert.ok(target, slug + " question");
  for (const locale of ["pl", "ru", "en", "uk"] as const) {
    assert.ok(target.q[locale] && target.a[locale], slug + " " + locale);
  }
  assert.ok(getServiceFaqForSchema(id, slug).some(item => item.q === expected && item.a === target.a.pl));
  assert.equal(sitemapLastModifiedFor("/" + slug).toISOString().slice(0, 10), "2026-12-22");
}
const timingArticle = getBlogPost("wymiana-rozrzadu-ile-trwa")!;
assert.equal(timingArticle.updatedAt, "2026-12-22");
assert.match(timingArticle.title, /Ile trwa wymiana rozrządu/);
assert.ok(timingArticle.faq?.some(item => /paska rozrządu/.test(item.q)));
assert.equal(timingArticle.primaryCta?.href, "/wymiana-rozrzadu-warszawa");
assert.match(readFileSync("src/components/seo/landing/SeoLandingRelatedLinks.tsx", "utf8"), /href="\/blog\/wymiana-rozrzadu-ile-trwa"/);
assert.deepEqual(smsMetadata.robots, { index: false, follow: false });
assert.equal(smsMetadata.alternates?.canonical, pageCanonical("/sms"));
assert.ok(!publicSitemapPaths.some(item => item.path === "/sms"));
console.log("December 22 SEO regression checks OK");

const localWorkshop = getSeoLandingPage("mechanik-warszawa-wlochy")!;
assert.match(localWorkshop.metaTitle, /Krakowskiej 48\/52/);
assert.ok(!localWorkshop.noIndex);
assert.equal(sitemapLastModifiedFor("/mechanik-warszawa-wlochy").toISOString().slice(0, 10), "2026-12-22");
const workshopFaq = getServiceLandingFaq("diagnostic", "mechanik-warszawa-wlochy");
assert.ok(workshopFaq.some(item => item.q.pl === "Gdzie dokładnie znajduje się warsztat BESS MOTORS?" && item.a.pl.includes("48/52")));

assert.equal(getServiceLandingPrice("diagnostic", "mechanik-warszawa-wlochy")?.fromZl, 0, "One diagnostic price must not stand for all workshop repairs");

// Routine maintenance is distinct from preparation for the roadworthiness test.
const scheduledPath = "/serwis-okresowy-warszawa";
assert.equal(publicSitemapPaths.filter(entry => entry.path === scheduledPath).length, 1);
assert.equal(pageCanonical(scheduledPath), "https://www.bess-motors.com" + scheduledPath);
const scheduledPage = readFileSync("src/app/serwis-okresowy-warszawa/page.tsx", "utf8");
assert.match(scheduledPage, /<PublicMaintenanceEstimate \/>/);
assert.match(scheduledPage, /<StructuredData data=\{schema\}/);
assert.match(scheduledPage, /href="\/przeglad"/);
assert.match(scheduledPage, /<PhoneLink /);
assert.ok(readFileSync("src/components/home/HomeSeoServiceLinks.tsx", "utf8").includes(scheduledPath));
for (const [source, target] of [
  ["wymiana-oleju", "wymiana-filtrow-warszawa"],
  ["wymiana-oleju", "silnik"],
  ["diagnostyka", "test-kompresji-warszawa"],
  ["naprawa-zawieszenia-warszawa", "wymiana-lozyska-kola-warszawa"],
  ["klimatyzacja", "serwis-klimatyzacji-warszawa"],
] as const) {
  const links = getRelatedLandingLinks(source).map(item => item.slug);
  assert.ok(links.includes(target), source + " must link to " + target);
  assert.equal(new Set(links).size, links.length);
}


// General waiting FAQ must not claim oil-change timing for unrelated services.
for (const [serviceId, slug] of [
  ["tires", "wymiana-opon-warszawa"],
  ["tires", "naprawa-opon-warszawa"],
  ["brakePads", "hamulce"],
  ["oil", "wymiana-oleju"],
] as const) {
  const waitingFaq = getServiceLandingFaq(serviceId, slug).find(item =>
    item.q.pl === "Czy mogę zostać i poczekać podczas serwisu?"
  );
  assert.ok(waitingFaq, slug + ": waiting FAQ");
  for (const locale of ["pl", "ru", "en", "uk"] as const) {
    const answer = waitingFaq.a[locale] ?? "";
    assert.ok(answer.trim().length > 20, slug + ": " + locale);
    assert.doesNotMatch(answer, /wymiana oleju|замена масла|oil change|заміна масла/i);
  }
  assert.ok(getServiceFaqForSchema(serviceId, slug).some(item =>
    item.q === waitingFaq.q.pl && item.a === waitingFaq.a.pl
  ), slug + ": FAQ schema parity");
}

assert.match(localContent, /href="\/wymiana-tarcz-hamulcowych-warszawa"/);
const extraServices = readFileSync("src/lib/seo-extra-service-pages.ts", "utf8");
assert.doesNotMatch(extraServices, /Workshop in Italy|Warsaw Italy|Подвеска бесплатно|Когда міняти/);

assert.equal(OIL_BRAKE_PROMO_VALID_UNTIL, "2027-01-31");
assert.equal(oilBrakePromoActive(new Date("2026-12-31T23:00:00Z")), true);
assert.equal(oilBrakePromoActive(new Date("2027-01-31T22:59:59Z")), true);
assert.equal(oilBrakePromoActive(new Date("2027-01-31T23:00:00Z")), false);
assert.deepEqual(OIL_BRAKE_PROMO_OFFERS.map(o => o.nowZl), [80, 100, 180, 140, 230]);
for (const { item } of oilBrakePromoCatalogSchema("https://www.bess-motors.com").itemListElement) {
  assert.equal(item.priceValidUntil, OIL_BRAKE_PROMO_VALID_UNTIL);
}
if (oilBrakePromoActive()) {
  assert.match(oilBrakePromoBookingNote(["oil_filter"]) ?? "", /zawieszenia BEZPŁATNIE/);
  assert.equal(oilBrakePromoBookingNote(["suspension_diag"]), null);
}

const oilLine = buildCartLine(bundleItem("oil_filter")!, "oil", 1);
const suspensionLine = buildCartLine(bundleItem("suspension_diag")!, "check", 1);
const january = new Date("2027-01-31T22:59:59Z");
const selectedBundle = [suspensionLine, oilLine];
const billedBundle = priceOilBundle(selectedBundle, january);
assert.equal(billedBundle[0]?.lineTotal, 0);
assert.equal(billedBundle[0]?.isFree, true);
assert.equal(cartSubtotal(billedBundle), oilLine.lineTotal);
assert.ok(suspensionLine.lineTotal > 0);
assert.equal(cartSubtotal(priceOilBundle([suspensionLine], january)), suspensionLine.lineTotal);
assert.equal(priceOilBundle(selectedBundle, new Date("2027-01-31T23:00:00Z"))[0]?.lineTotal, suspensionLine.lineTotal);

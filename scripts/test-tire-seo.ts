/**
 * Warsaw tyre pages stay city-level, and public prices stay tied to the catalogue.
 */
import assert from "node:assert/strict";
import { getServiceLandingFaq, getServiceLandingSteps } from "../src/lib/service-landing-content";
import { getServiceFaqForSchema } from "../src/lib/seo-service-faq";
import { resolveLandingContentServiceId } from "../src/lib/seo-landing-slug-profiles";
import { businessConfig } from "../src/lib/businessConfig";
import { getPriceItem, isPublicPriceItem } from "../src/lib/price-list";
import { seoLandingPages, seoLandingSlugs } from "../src/lib/seo-landing-pages";
import { getRelatedLandingLinks } from "../src/lib/seo-landing-related";
import { SITEMAP_LAST_MODIFIED, sitemapLastModifiedFor } from "../src/lib/seo";
import { EXTRA_SEO_SERVICE_PROFILES_BATCH2 } from "../src/lib/seo-extra-service-pages-batch2";
import {
  TIRE_PROMO_EXTRAS,
  TIRE_PROMO_LADDER,
} from "../src/lib/tire-promo-prices";

// Puncture service must not inherit the seasonal tyre-change process.
const repairSteps = getServiceLandingSteps("tires", "naprawa-opon-warszawa");
assert.equal(repairSteps.length, 4);
assert.equal(repairSteps[2]?.title.pl, "Naprawa przebicia");
assert.match(repairSteps[2]?.description.pl ?? "", /bezpiecznej naprawy/);
assert.match(repairSteps[3]?.description.pl ?? "", /wyważamy/);
for (const step of repairSteps) {
  for (const locale of ["pl", "ru", "en", "uk"] as const) {
    assert.ok(step.title[locale]?.trim(), locale);
    assert.ok(step.description[locale]?.trim(), locale);
  }
}
assert.notEqual(getServiceLandingSteps("tires", "wymiana-opon-warszawa")[2]?.title.pl, repairSteps[2]?.title.pl);

const cityTyreSlugs = [
  "wulkanizacja-warszawa",
  "wymiana-opon-warszawa",
  "sezonowa-wymiana-opon-warszawa",
  "naprawa-opon-warszawa",
  "wywazanie-kol-warszawa",
  "opony",
] as const;

const districtDoorway =
  /^(wulkanizacja|wymiana-opon|sezonowa-wymiana-opon|naprawa-opon|wywazanie-kol)-(wlochy|okecie|rakow|ochota|ursus|mokotow|sluzewiec|wola|bemowo|ursynow|srodmiescie|zoliborz|bielany|praga|bialoleka|targowek|raszyn|michalowice|piastow|pruszkow|janki|ozarow)/;

for (const slug of seoLandingSlugs) {
  assert.equal(districtDoorway.test(slug), false, `district tyre doorway: ${slug}`);
}

for (const slug of cityTyreSlugs) {
  const page = seoLandingPages.find((item) => item.slug === slug);
  assert.ok(page, slug);
  const meta = `${page.metaTitle} ${page.metaDescription}`;
  assert.match(meta, /Warszawa/);
  assert.equal(meta.includes("Włochy"), false, `${slug} meta still leads with Włochy`);
}

const expected: Array<[string, number, number]> = [
  ["tire_change_r13", 140, 160],
  ["tire_change_r16", 170, 200],
  ["tire_change_r17", 190, 220],
  ["tire_change_r18", 220, 250],
  ["tire_change_r19", 280, 350],
  ["tire_change_r20", 350, 400],
];

for (const [id, now, was] of expected) {
  const item = getPriceItem(id);
  assert.equal(item?.basePrice, now, id);
  assert.equal(item?.listPrice, was, id);
}

assert.equal(TIRE_PROMO_LADDER[0].nowZl, getPriceItem("tire_change_r13")?.basePrice);
assert.equal(TIRE_PROMO_LADDER[0].wasZl, getPriceItem("tire_change_r13")?.listPrice);
assert.equal(TIRE_PROMO_EXTRAS.punctureRepairZl, getPriceItem("puncture_repair")?.basePrice);
assert.equal(TIRE_PROMO_EXTRAS.runFlatPerWheelZl, 15);
assert.equal(TIRE_PROMO_EXTRAS.runFlatPerWheelZl, getPriceItem("runflat_surcharge")?.basePrice);
assert.equal(TIRE_PROMO_EXTRAS.storageLooseSeasonZl, 250);
assert.equal(TIRE_PROMO_EXTRAS.storageRimsSeasonZl, 300);
assert.equal(TIRE_PROMO_EXTRAS.storageLooseSeasonZl, getPriceItem("tire_storage")?.basePrice);
assert.equal(TIRE_PROMO_EXTRAS.storageRimsSeasonZl, getPriceItem("tire_storage_rims")?.basePrice);
assert.equal(getPriceItem("tire_change_r24")?.priceFrom, true);
assert.equal(isPublicPriceItem(getPriceItem("tire_change_r24")!), false);
assert.equal(isPublicPriceItem(getPriceItem("wheel_balance_r24")!), false);
assert.equal(isPublicPriceItem(getPriceItem("low_profile_surcharge")!), false);
assert.equal(isPublicPriceItem(getPriceItem("tire_storage")!), true);
assert.equal(isPublicPriceItem(getPriceItem("runflat_surcharge")!), true);
assert.equal(
  sitemapLastModifiedFor("/blog/wulkanizacja-sezonowa").toISOString(),
  SITEMAP_LAST_MODIFIED.toISOString()
);
assert.equal(
  sitemapLastModifiedFor("/wulkanizacja-warszawa").toISOString(),
  "2026-12-26T22:30:00.000Z"
);
// Public service links and booking preference copy changed on 26 December (Warsaw).
for (const path of ["/services", "/cennik", "/mechanik-warszawa-wlochy", "/mechanik-warszawa-okecie", "/hamulce", "/wymiana-oleju", "/naprawa-zawieszenia-warszawa"]) {
  assert.equal(sitemapLastModifiedFor(path).toISOString(), "2026-12-28T10:43:00.000Z");
}
for (const path of ["/", "/serwis-skrzyni-automatycznej-warszawa", "/wymiana-oleju-dsg-warszawa", "/vag", "/serwis-audi"]) {
  assert.equal(sitemapLastModifiedFor(path).toISOString(), "2026-12-26T22:30:00.000Z");
}
assert.equal(sitemapLastModifiedFor("/booking").toISOString(), "2026-12-26T22:30:00.000Z");

for (const slug of ["wulkanizacja-warszawa", "wymiana-opon-warszawa", "sezonowa-wymiana-opon-warszawa"] as const) {
  const table = EXTRA_SEO_SERVICE_PROFILES_BATCH2[slug]?.price?.priceTable ?? [];
  assert.equal(table.length, TIRE_PROMO_LADDER.length, slug);
  assert.ok(table.every((row) => row.compareAtZl != null && row.compareAtZl > row.priceZl), slug);
}

const hub = EXTRA_SEO_SERVICE_PROFILES_BATCH2["wulkanizacja-warszawa"];
const hubText = (hub?.education ?? []).map((block) => block.body.pl).join("\n");
assert.match(hubText, /Aleja Krakowska 48\/52/);
assert.match(hubText, /R24 nie jest w ofercie publicznej/);
assert.equal(hubText.includes("450"), false);
assert.match(hubText, /250 zł za sezon/);
assert.match(hubText, /300 zł za sezon/);
assert.equal(/niski profil \(35/i.test(hubText), false);
assert.match(hubText, /Okęcia/);
assert.match(hubText, /nie gwarancja/);
assert.equal(/Bemow[oa].{0,40}\d+ minut/i.test(hubText), false);

// GEO regression: actual customer questions must survive the shared FAQ renderer.
const tyreFaq = getServiceLandingFaq("tires", "wymiana-opon-warszawa");
assert.ok(tyreFaq.some(item => item.q.pl === "Ile kosztuje wymiana 4 opon w BESS MOTORS w Warszawie?"));
assert.ok(tyreFaq.some(item => item.q.pl === "Czy wyważanie jest w cenie wymiany czterech opon?"));
assert.ok(tyreFaq.some(item => item.q.pl === "Ile kosztuje przechowanie opon w Warszawie Włochach?"));
for (const page of seoLandingPages.filter(page => !page.noIndex && page.serviceId)) {
  const id = resolveLandingContentServiceId(page.slug, page.serviceId);
  if (!id) continue;
  const faq = getServiceLandingFaq(id, page.slug);
  assert.equal(new Set(faq.map(item => item.q.pl)).size, faq.length, page.slug);
  assert.ok(faq.some(item => item.q.pl === "Jak umówić wizytę w BESS MOTORS?"), page.slug);
  assert.deepEqual(getServiceFaqForSchema(id, page.slug), faq.map(item => ({ q: item.q.pl, a: item.a.pl })), page.slug);
}
assert.ok(tyreFaq.some(item => item.a.pl.includes(businessConfig.phoneDisplay) && item.a.pl.includes(businessConfig.workingHoursLabel)));
// The generic tyre hub must not lose its core links to model-specific overrides.
const hubLinks = getRelatedLandingLinks("wulkanizacja-warszawa").map(link => link.slug);
assert.deepEqual(hubLinks.slice(0, 4), [
  "wymiana-opon-warszawa",
  "sezonowa-wymiana-opon-warszawa",
  "wywazanie-kol-warszawa",
  "naprawa-opon-warszawa",
]);
assert.ok(getRelatedLandingLinks("sezonowa-wymiana-opon-warszawa").some(link => link.slug === "wulkanizacja-warszawa"));
const localLinks = getRelatedLandingLinks("warszawa-wlochy").map(link => link.slug);
assert.deepEqual(localLinks.slice(0, 4), [
  "wulkanizacja-warszawa",
  "wymiana-opon-warszawa",
  "mechanik-warszawa-wlochy",
  "mechanik-warszawa-okecie",
]);
const oilLinks = getRelatedLandingLinks("wymiana-oleju").map(link => link.slug);
assert.equal(oilLinks[oilLinks.length - 1], "wymiana-oleju-skrzynia-automatyczna-warszawa");
console.log("tire seo checks passed");

import { MAINTENANCE_ESTIMATE_IDS, maintenanceEstimate, publicEstimatePrice, tyreEstimate } from "../src/lib/public-estimates";
import { TIRE_PUBLIC_RIM_SIZES } from "../src/lib/tire-quick-book";
import { blogPosts, getBlogPost } from "../src/lib/blog-posts";
import { buildBookingUrl } from "../src/lib/booking-url";

const emptyTyre = { rim: "R18", wheels: 4, runFlat: 0, storage: "none" as const };
for (const rim of TIRE_PUBLIC_RIM_SIZES) {
  const price = getPriceItem("tire_change_" + rim.toLowerCase())?.basePrice;
  assert.ok(price !== undefined && price > 0, rim);
  assert.equal(tyreEstimate({...emptyTyre, rim})?.total, price);
}
assert.deepEqual(tyreEstimate(emptyTyre), {base: 220, runFlat: 0, storage: 0, total: 220});
assert.equal(tyreEstimate({...emptyTyre, runFlat: 4, storage: "loose"})?.total, 530);
assert.equal(tyreEstimate({...emptyTyre, storage: "rims"})?.total, 520);
for (const invalid of [{rim: "R24"}, {rim: "R99"}, {wheels: 1}, {runFlat: 5}, {runFlat: -1}, {runFlat: 1.5}]) {
  assert.equal(tyreEstimate({...emptyTyre, ...invalid}), null);
}
assert.equal(publicEstimatePrice("tire_change_r24"), null);
assert.equal(publicEstimatePrice("alignment"), null);
assert.equal(maintenanceEstimate(["oil_filter"]).total, 80);
assert.equal(maintenanceEstimate(["oil_filter", "oil_filter", "alignment", "unknown"]).total, 80);
const maintenance = maintenanceEstimate(MAINTENANCE_ESTIMATE_IDS);
assert.equal(maintenance.lines.length, 4);
assert.equal(maintenance.total, MAINTENANCE_ESTIMATE_IDS.reduce((sum,id)=>sum+getPriceItem(id)!.basePrice,0));
assert.equal(buildBookingUrl(maintenance.lines.map(line=>line.id)), "/booking?items=oil_filter,air_filter,cabin_filter,fuel_filter");
assert.equal(maintenanceEstimate([]).total, 0);
assert.equal(blogPosts.length, 14);
assert.equal(new Set(blogPosts.map(post=>post.slug)).size, blogPosts.length);
for (const post of blogPosts) {
  assert.ok(post.title && post.excerpt && post.body);
  assert.ok(!post.updatedAt || post.updatedAt >= post.date, post.slug);
  for(const section of post.sections ?? []) {
    assert.ok(section.heading && (section.paragraphs.length || section.bullets?.length), post.slug);
  }
  for(const link of post.relatedHrefs ?? []) assert.ok(link.href.startsWith("/") && !link.href.startsWith("//"), post.slug);
}
assert.match(getBlogPost("ile-kosztuje-wymiana-oleju")!.body, /80 zł/);
assert.match(getBlogPost("wulkanizacja-sezonowa")!.sections!.flatMap(s=>s.paragraphs).join(" "), /R18 — 220 zł/);
assert.match(getBlogPost("nabijanie-klimatyzacji-cena-warszawa")!.body, /Dostępność obsługi R1234yf potwierdź/);
console.log("customer estimate and editorial checks passed");

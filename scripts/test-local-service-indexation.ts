import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSeoLandingPage } from "../src/lib/seo-landing-pages";
import { getServiceLandingFaq } from "../src/lib/service-landing-content";
import { getServiceFaqForSchema } from "../src/lib/seo-service-faq";
import { pendingNoIndexSlugs, publicSitemapPaths, sitemapExcludedSlugs, sitemapLastModifiedFor } from "../src/lib/seo";
import { pageCanonical } from "../src/lib/seo-metadata";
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

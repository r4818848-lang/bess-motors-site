import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { enhancementServices, getEnhancementService, getRelatedEnhancementServices, allEnhancementSlugs } from "../src/lib/enhancement-services";
import { AMBIENT_LIGHTING_PHOTOS, SOUNDPROOFING_PHOTOS, STAR_HEADLINER_PHOTOS } from "../src/lib/enhancement-gallery";
import { enhancementServiceSchema } from "../src/lib/enhancement-schema";
import { enhancementUi, localizedEnhancementService, russianEnhancementSlugs } from "../src/lib/enhancement-localization";
import { temporaryServicePhotos } from "../src/lib/temporary-service-photos";

const ambient = getEnhancementService("oswietlenie-ambientowe-samochodu-warszawa");
assert.ok(ambient, "Universal ambient lighting landing page must exist");
assert.match(ambient.intro, /Uniwersalne oświetlenie ambientowe/);
assert.equal(ambient.photos?.length, 19, "Publish all 19 suitable owner-supplied ambient photos");
assert.deepEqual(ambient.photos, AMBIENT_LIGHTING_PHOTOS);

const soundproof = getEnhancementService("wygluszenie-samochodu-warszawa");
assert.ok(soundproof, "Soundproofing must have its own SEO landing page");
assert.equal(soundproof.category, "comfort");
assert.match(soundproof.metaTitle, /Wygłuszenie samochodu Warszawa/);
assert.match(soundproof.titleRu, /Шумоизоляция/);
assert.ok(soundproof.faq.some(q => /hałas/i.test(q.question + " " + q.answer)));
assert.ok(soundproof.scope.length >= 4);
assert.deepEqual(soundproof.photos, SOUNDPROOFING_PHOTOS);
assert.equal(soundproof.photos?.length, 3, "Use the three uploaded soundproofing installation photos");

const starlight = getEnhancementService("gwiezdne-niebo-w-samochodzie-warszawa");
assert.ok(starlight, "Published starlight headliner landing must exist");
assert.equal(starlight.category, "lighting", "Match supported enhancement service taxonomy");
assert.match(starlight.metaTitle, /gwiezdnego nieba.*Warszawa/);
assert.deepEqual(starlight.photos, STAR_HEADLINER_PHOTOS);
assert.equal(starlight.photos?.length, 5);
assert.ok(starlight.faq.some(q => /Włochy/.test(q.question + " " + q.answer)));
assert.ok(starlight.faq.some(q => /kurtyny/.test(q.question + " " + q.answer)), "Electrical and curtain-airbag safety notes");
assert.ok(starlight.scope.length >= 4);
for (const photo of starlight.photos ?? []) {
  assert.match(photo.src, /^\/images\/enhancements\/star-headliner\/.+\.jpg$/);
  assert.ok(photo.alt.length > 45, "Clear image alt describing what is actually visible");
  assert.ok(photo.width >= 800 && photo.height >= 1500, "Dimensions for source photo");
  const local = join("public", photo.src);
  assert.ok(existsSync(local), "Missing star headliner gallery image: " + local);
  assert.ok(statSync(local).size > 100_000, "Original photo appears to be truncated: " + local);
  const magic = readFileSync(local).subarray(0, 3);
  assert.deepEqual([...magic], [0xff, 0xd8, 0xff], "JPEG image signature");
}
assert.equal(new Set(starlight.photos?.map(p => p.src)).size, 5, "Star gallery must have 5 distinct shots");
assert.ok(!JSON.stringify(enhancementServiceSchema(starlight)).includes('"offers"'), "No invented price schema");

const carplay = getEnhancementService("montaz-apple-carplay-warszawa");
assert.ok(carplay, "CarPlay/Android Auto landing must exist");
assert.match(carplay.title, /Apple CarPlay i Android Auto/);
assert.match(carplay.intro, /Google Maps/);
assert.equal(carplay.photos?.length, 4, "Include all four supplied BMW multimedia photos");
assert.ok(carplay.faq.some(f => /Android Auto/.test(f.question + f.answer)));
const carplayGalleryPaths = new Set<string>();
for (const photo of carplay.photos ?? []) {
  assert.ok(photo.src.startsWith("/images/enhancements/carplay/"), photo.src);
  assert.ok(photo.src.endsWith(".jpg"), photo.src);
  assert.ok(photo.alt.includes("BMW"), "Photo must describe the demonstrated BMW Android Auto");
  assert.ok(photo.width >= 800 && photo.height >= 800);
  assert.ok(!carplayGalleryPaths.has(photo.src), "No duplicate BMW photos");
  carplayGalleryPaths.add(photo.src);
  const local = join("public", photo.src);
  assert.ok(existsSync(local), "Missing original BMW photo: " + local);
  assert.ok(statSync(local).size > 50_000, "Unexpectedly small photo: " + local);
  const jpegMagic = readFileSync(local).subarray(0, 3);
  assert.equal(jpegMagic[0], 0xff);
  assert.equal(jpegMagic[1], 0xd8);
  assert.equal(jpegMagic[2], 0xff);
}
const homepage = readFileSync("src/components/home/SameDayServices.tsx", "utf8");
assert.match(homepage, /bmw-android-auto-cockpit\.jpg/);
assert.match(homepage, /c\.carplay/);
assert.match(homepage, /c\.starSky/, "Star headliner card on homepage in four languages");
assert.match(homepage, /gwiezdne-niebo-gotowy-efekt\.jpg/);
assert.match(readFileSync("src/components/home/HomeSeoServiceLinks.tsx", "utf8"), /Montaż Apple CarPlay i Android Auto/);

// Keep new Warsaw services answerable by search and AI without deceptive claims.
assert.ok(ambient.faq.some(q => /Gdzie w Warszawie/.test(q.question)));
assert.ok(ambient.faq.some(q => /uniwersalny zestaw LED/.test(q.question + q.answer)));
assert.ok(soundproof.faq.some(q => /Włochy/.test(q.question + q.answer)));
assert.ok(carplay.faq.some(q => /Gdzie w Warszawie/.test(q.question)));
const seoLinksSource = readFileSync("src/components/home/HomeSeoServiceLinks.tsx", "utf8");
const seoLinkHrefs = [...seoLinksSource.matchAll(/\\{ href: "([^"]+)", label:/g)].map(m => m[1]);
assert.equal(new Set(seoLinkHrefs).size, seoLinkHrefs.length, "Homepage SEO links must not reuse the same href as React keys");

const paths = new Set<string>();
for (const photo of [...(ambient.photos ?? []), ...(soundproof.photos ?? [])]) {
  assert.ok(photo.src.startsWith("/images/enhancements/"), photo.src);
  assert.ok(photo.alt.length > 30, "Polish descriptive ALT text is required");
  assert.ok(photo.width >= 500 && photo.height >= 900, "Correct portrait geometry");
  assert.equal(paths.has(photo.src), false, "No repeated gallery assets");
  paths.add(photo.src);
  const local = join("public", photo.src);
  assert.ok(existsSync(local), "Missing actual optimized photo: " + local);
  const size = statSync(local).size;
  assert.ok(size > 7_000 && size < 250_000, "Mobile-optimized WebP size: " + local);
  const header = readFileSync(local).subarray(0, 12);
  assert.equal(header.toString("ascii", 0, 4), "RIFF");
  assert.equal(header.toString("ascii", 8, 12), "WEBP");
}
assert.equal(paths.size, 22);
assert.ok(![...paths].some(p => p.endsWith("ambient-20.webp")), "No watermarked supplier reference photo");
assert.equal(allEnhancementSlugs.includes(soundproof.slug), true);
assert.equal(new Set(enhancementServices.map(s => s.slug)).size, enhancementServices.length);

for (const service of [ambient, soundproof]) {
  const serialized = JSON.stringify(enhancementServiceSchema(service));
  assert.ok(serialized.includes(service.title));
  assert.ok(serialized.includes(service.photos![0].src));
  assert.ok(!serialized.includes("offers"), "Do not invent prices or offer terms");
}
const gallery = readFileSync("src/components/seo/EnhancementPhotoGallery.tsx", "utf8");
assert.match(gallery, /enhancement-photo-gallery/);
assert.match(gallery, /photos\.slice\(0, 6\)/, "Initially load only six photos on mobile");
assert.match(gallery, /loading="lazy"/);
assert.match(gallery, /object-contain/);
assert.match(gallery, /aria-modal="true"/);
assert.match(gallery, /Escape/);
assert.doesNotMatch(gallery, /Realizacje BESS MOTORS/, "Photos must not be claimed as verified workshop cases");
const page = readFileSync("src/components/seo/EnhancementServicePage.tsx", "utf8");
assert.match(page, /EnhancementPhotoGallery/);
assert.match(page, /customization_" \+ service\.slug \+ "_whatsapp"/, "WhatsApp clicks need service-specific GA4 attribution");
assert.match(page, /customization_" \+ service\.slug \+ "_call"/, "Phone clicks need service-specific GA4 attribution");
for (const slug of ["oswietlenie-ambientowe-samochodu-warszawa", "wygluszenie-samochodu-warszawa", "montaz-apple-carplay-warszawa", "gwiezdne-niebo-w-samochodzie-warszawa"]) {
  assert.ok(page.includes('href="/' + slug + '"'), "Customization hub must link explicitly to " + slug);
}
assert.match(page, /ui\.hub\.compareTitle/, "Hub must use locale-aware headings");
assert.match(readFileSync("src/lib/enhancement-localization.ts", "utf8"), /Apple CarPlay i Android Auto/, "Polish hub cards must retain multimedia");
// Regressions: selecting RU translates the entire tinting page, not only the navigation.
assert.equal(russianEnhancementSlugs.length, enhancementServices.length, "All customization service slugs need RU body translations");
assert.deepEqual(new Set(russianEnhancementSlugs), new Set(enhancementServices.map(x => x.slug)), "No untranslated service or stale localization key");
const tinting = getEnhancementService("przyciemnianie-szyb-samochodowych-warszawa");
assert.ok(tinting);
const tintedRu = localizedEnhancementService(tinting, "ru");
assert.match(tintedRu.title, /Тонировка/);
assert.match(tintedRu.intro, /Плёнка для тонировки/);
assert.match(tintedRu.explanation, /Польше/);
assert.deepEqual(tintedRu.scope.length, tinting.scope.length);
assert.deepEqual(tintedRu.preparation.length, tinting.preparation.length);
assert.equal(tintedRu.faq[0].question, "Как узнать стоимость тонировки?");
assert.deepEqual(localizedEnhancementService(tinting, "pl"), tinting, "Polish SEO content must remain canonical");
assert.match(enhancementUi("ru").service.quoteTitle, /расчёта/);
assert.equal(enhancementUi("ru").nav.home, "Главная");
assert.equal(enhancementUi("ru").hub.cards.length, 4);
for (const service of enhancementServices) {
  const copy = localizedEnhancementService(service, "ru");
  assert.ok(copy.intro && copy.explanation && copy.scope.length && copy.preparation.length && copy.faq.length, "Russian copy completeness: " + service.slug);
  assert.ok(copy.faq.every(x => x.question && x.answer), "Russian FAQ must have answers: " + service.slug);
}
// Keep every confirmed customization service answerable without invented tariffs or deadlines.
assert.equal(enhancementServices.length, 18);
for (const service of enhancementServices) {
  const ru = localizedEnhancementService(service, "ru");
  for (const [locale, copy] of [["pl", service], ["ru", ru]] as const) {
    const questions = copy.faq.map(item => item.question);
    assert.ok(questions.length >= 4, locale + ": " + service.slug);
    assert.equal(new Set(questions).size, questions.length, "Duplicate FAQ: " + service.slug);
    assert.ok(copy.faq.every(item => item.question.trim() && item.answer.trim()), "Empty FAQ: " + service.slug);
    assert.ok(questions.some(q => /koszt|wycen|cenę|цен|стоим|сто[иё]т|расчёт/i.test(q)), "Price question: " + locale + " " + service.slug);
    assert.ok(questions.some(q => /trwa|długo|wyschnięcia|длит|сколько.*(?:времен|срок)|срок|высыхания/i.test(q)), "Duration question: " + locale + " " + service.slug);
  }
  assert.equal(ru.faq.length, service.faq.length, "Keep Polish and Russian FAQ coverage aligned: " + service.slug);
  const schema = JSON.stringify(enhancementServiceSchema(service));
  assert.ok(!schema.includes('"offers"'), "No unapproved structured prices: " + service.slug);
}
assert.match(page, /localizedEnhancementService\(service, locale\)/);
assert.match(page, /ui\.service\.quoteTitle/);
assert.match(page, /view\.scope\.map/);
assert.match(page, /view\.faq\.map/);
assert.match(gallery, /enhancementUi\(locale\)\.gallery/, "Gallery controls must follow selected locale");

const route = readFileSync("src/app/[slug]/page.tsx", "utf8");
assert.match(route, /uniwersalnego LED/, "Hub metadata should cover universal LED");
assert.match(route, /Android Auto/, "Hub metadata should cover Android Auto");
const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
assert.match(sitemap, /allEnhancementSlugs/);
assert.match(sitemap, /"montaz-apple-carplay-warszawa"/, "Updated CarPlay page must have new sitemap lastmod");
assert.match(sitemap, /"gwiezdne-niebo-w-samochodzie-warszawa"/, "New page sitemap lastmod");
const stockSlugs = [
  "przyciemnianie-szyb-samochodowych-warszawa",
  "pranie-tapicerki-samochodowej-warszawa",
  "oklejanie-samochodu-folia-warszawa",
  "montaz-body-kitu-warszawa",
  "montaz-spoilera-samochodowego-warszawa",
  "montaz-ducktaila-warszawa",
  "podswietlenie-podwozia-samochodu-warszawa",
  "usuwanie-wgniecen-bez-lakierowania-warszawa",
  "aromatyzacja-samochodu-warszawa",
];
assert.deepEqual(new Set(Object.keys(temporaryServicePhotos)), new Set(stockSlugs), "Temporary images must cover exactly nine missing-photo cards");
const stockIds = new Set<number>();
for (const slug of stockSlugs) {
  const item = getEnhancementService(slug);
  assert.ok(item && !(item.photos?.length), "Do not replace genuine service galleries with stock: " + slug);
  const photo = temporaryServicePhotos[slug];
  assert.ok(photo.alt.includes("Ilustracja"), "Temporary photo must be labeled an illustration");
  assert.match(photo.source, /^https:\/\/www\.pexels\.com\/photo\/[^/]+-\d+\/$/);
  assert.match(photo.src, /^https:\/\/images\.pexels\.com\/photos\/(\d+)\/pexels-photo-\d+\.jpeg\?/);
  const imageId = Number(photo.src.match(/\/photos\/(\d+)\//)?.[1]);
  assert.ok(!stockIds.has(imageId), "Each service should have a distinct licensed illustration");
  stockIds.add(imageId);
}
for (const slug of ["oswietlenie-ambientowe-samochodu-warszawa", "gwiezdne-niebo-w-samochodzie-warszawa", "wygluszenie-samochodu-warszawa", "montaz-apple-carplay-warszawa"]) {
  assert.ok(!(slug in temporaryServicePhotos), "Owner-provided images must retain priority: " + slug);
}
const cardSource = readFileSync("src/components/home/HomeCustomizationServices.tsx", "utf8");
assert.ok(cardSource.includes("ownPhoto ?? temporaryPhoto"), "Owner photos override licensed illustrations");
assert.ok(cardSource.includes("temporaryPhoto ? c.stock"), "Stock photos must carry a visible disclosure");
const landingSource = readFileSync("src/components/seo/EnhancementServicePage.tsx", "utf8");
assert.match(landingSource, /Nie przedstawia realizacji BESS MOTORS/, "Landing illustration must not claim completed work");
const nextConfig = readFileSync("next.config.ts", "utf8");
assert.match(nextConfig, /hostname: "images.pexels.com"/, "Remote CDN must be allowed by the optimized image loader");

const homeOrder = readFileSync("src/app/page.tsx", "utf8");
const coreIndex = homeOrder.indexOf("<HomeComplexRepairs />");
const customizationIndex = homeOrder.indexOf("<HomeCustomizationServices />");
const firstServiceIndex = homeOrder.indexOf("<SameDayServices />");
const trustIndex = homeOrder.indexOf("<HomeTrustHighlights />");
assert.ok(firstServiceIndex !== -1 && trustIndex > firstServiceIndex && coreIndex > trustIndex, "Keep main workshop services and trust information ahead of complex repairs");
assert.ok(customizationIndex > coreIndex, "Prioritize complex mechanical repairs before customization while retaining both sections");
assert.ok(homeOrder.indexOf("<HomeRealizations />") > customizationIndex, "Keep customization visible before the portfolio");
const cosmeticHome = readFileSync("src/components/home/HomeCustomizationServices.tsx", "utf8");
assert.doesNotMatch(cosmeticHome, /unsplash|temporaryPhotos/, "No unrelated stock imagery as finished service examples");
assert.ok(cosmeticHome.includes("service.photos?.[0]"), "Only owner-provided service photos");
assert.match(cosmeticHome, /aromatyzacja-samochodu-warszawa/);
assert.match(cosmeticHome, /pranie-tapicerki-samochodowej-warszawa/);
for (const slug of ["montaz-spoilera-samochodowego-warszawa", "montaz-ducktaila-warszawa", "podswietlenie-podwozia-samochodu-warszawa", "gwiezdne-niebo-w-samochodzie-warszawa", "montaz-apple-carplay-warszawa", "wygluszenie-samochodu-warszawa"]) {
  assert.ok(cosmeticHome.includes(slug), "Do not remove an original or newly added service: " + slug);
}
const homeLinks = readFileSync("src/components/home/HomeSeoServiceLinks.tsx", "utf8");
assert.ok(homeLinks.includes("const mechanical: ServiceLink[]"));
assert.ok(homeLinks.includes("const enhancements: ServiceLink[]"));
assert.ok(homeLinks.indexOf("<ServicesList links={mechanical}") < homeLinks.indexOf("<ServicesList links={enhancements}"), "Core mechanical links appear first");
assert.match(homeLinks, /wymiana-oleju-skrzynia-automatyczna-warszawa/, "Static ATF is in the mechanical group");
assert.doesNotMatch(homeLinks, /geometria-kol|dynamiczna-wymiana-oleju/, "Do not advertise unoffered mechanical services");
const cityCopy = readFileSync("src/components/seo/EnhancementServicePage.tsx", "utf8");
assert.match(cityCopy, /Usługi dla kierowców z całej Warszawy/);
assert.match(cityCopy, /nie jest to usługa mobilna/);
assert.ok(cityCopy.includes('href="/services"'), "Cosmetic pages lead to core mechanical services");

console.log("Customization: ambient 19 + soundproofing 3 + CarPlay BMW 4 + starlight headliner 5 photos, hub links, SEO and schema OK");

// Discoverability of real upholstery and detailing services through contextual links.
const upholsteryCleaning = getEnhancementService("pranie-tapicerki-samochodowej-warszawa")!;
const headlinerRepair = getEnhancementService("obszywanie-podsufitki-samochodowej-warszawa")!;
assert.match(upholsteryCleaning.metaTitle, /Pranie tapicerki samochodowej Warszawa/);
assert.match(headlinerRepair.metaTitle, /Naprawa i obszywanie podsufitki/);
assert.ok(getRelatedEnhancementServices(starlight).some(item => item.slug === headlinerRepair.slug));
assert.ok(getRelatedEnhancementServices(headlinerRepair).some(item => item.slug === starlight.slug));
assert.ok(getRelatedEnhancementServices(upholsteryCleaning).some(item => item.slug === headlinerRepair.slug));
for (const service of enhancementServices) {
  const links = getRelatedEnhancementServices(service).map(item => item.slug);
  assert.ok(links.length > 0);
  assert.equal(new Set(links).size, links.length);
  assert.ok(!links.includes(service.slug));
  assert.ok(links.every(slug => allEnhancementSlugs.includes(slug)));
}
assert.match(seoLinksSource, /href: "\/obszywanie-podsufitki-samochodowej-warszawa"/);

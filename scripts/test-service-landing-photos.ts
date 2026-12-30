import assert from "node:assert/strict";
import { landingScopedPhotos, landingScopedVideos } from "../src/lib/service-landing-photos";
import { existsSync } from "node:fs";
import type { ServiceId } from "../src/lib/services-catalog";
import { getServiceLandingGalleryTags } from "../src/lib/service-landing-content";
import {
  galleryHrefForService,
  galleryItemMatchesService,
  landingServicePhotos,
  landingWorkshopPhotos,
} from "../src/lib/service-landing-photos";

function srcs(serviceId: ServiceId): string[] {
  return landingServicePhotos(serviceId).map((photo) => photo.src);
}

function includesAny(list: string[], parts: string[]): boolean {
  return list.some((src) => parts.some((part) => src.includes(part)));
}

function includesNone(list: string[], parts: string[]): boolean {
  return list.every((src) => parts.every((part) => !src.includes(part)));
}

const oil = srcs("oil");
const brakes = srcs("brakePads");
const tires = srcs("tires");
const climate = srcs("acRefill");
const engine = srcs("engine");
const suspension = srcs("suspension");

assert.ok(oil.length > 0, "oil photos");
assert.ok(includesAny(oil, ["oil-change"]));
assert.ok(includesNone(oil, ["brake", "tire-", "radiator", "alternator", "suspension"]));

assert.ok(brakes.length > 0, "brake photos");
assert.ok(includesAny(brakes, ["brake", "brakes-discs"]));
assert.ok(includesNone(brakes, ["oil-change", "tire-", "ac-recharge", "radiator"]));

assert.ok(tires.length > 0, "tire photos");
assert.ok(includesAny(tires, ["tire-"]));
assert.ok(includesNone(tires, ["oil-change", "brake-pads", "ac-recharge", "radiator"]));

assert.ok(climate.length > 0, "climate photos");
assert.ok(includesAny(climate, ["ac-"]));
assert.ok(includesNone(climate, ["oil-change", "brake", "tire-", "radiator-replacement"]));

assert.ok(engine.length > 0, "engine photos");
assert.ok(includesAny(engine, ["valve-adjustment", "timing-belt"]));
assert.ok(includesNone(engine, ["oil-change", "brake", "tire-", "ac-recharge"]));

assert.ok(suspension.length > 0, "suspension photos");
assert.ok(includesAny(suspension, ["audi-a6-suspension"]));
assert.ok(includesNone(suspension, ["oil-change", "brake", "tire-", "ac-recharge"]));

assert.equal(srcs("diagnostic").length, 0);
assert.equal(srcs("alignment").length, 0);

for (const serviceId of ["oil", "brakePads", "tires", "acRefill", "engine", "suspension"] as ServiceId[]) {
  for (const src of srcs(serviceId)) {
    assert.equal(src.includes("hero-car"), false, src);
    assert.equal(src.includes("/images/reels/"), false, src);
    assert.equal(/\.(mp4|mov|webm)$/i.test(src), false, src);
    assert.equal(existsSync(`public${src}`), true, src);
  }
}

const workshop = landingWorkshopPhotos().map((photo) => photo.src);
assert.ok(workshop.length >= 3);
assert.ok(workshop.every((src) => !src.includes("tire-service")));
assert.ok(workshop.every((src) => existsSync(`public${src}`)));

assert.equal(galleryHrefForService("oil"), "/gallery?tab=works&service=oil");
assert.equal(galleryHrefForService("brakesFull"), "/gallery?tab=works&service=brakePads");
assert.equal(galleryHrefForService("acRepair"), "/gallery?tab=works&service=acRefill");
assert.equal(galleryHrefForService("diagnostic"), "/gallery?tab=works");

assert.equal(galleryItemMatchesService("wymiana oleju BMW", ["olej", "oil"]), true);
assert.equal(galleryItemMatchesService("wymiana klocków", ["olej", "oil"]), false);
assert.equal(galleryItemMatchesService("serwis BMW", ["serwis", "bmw"]), false);
assert.equal(galleryItemMatchesService("serwis klimatyzacji", ["klim", "ac"]), true);

const oilTags = getServiceLandingGalleryTags("oil") ?? [];
const acTags = getServiceLandingGalleryTags("acRefill") ?? [];
assert.equal(oilTags.includes("serwis"), false);
assert.equal(acTags.includes("ac"), false);
assert.equal(acTags.includes("radiator"), false);

console.log("service landing photos ok", {
  oil: oil.length,
  brakes: brakes.length,
  tires: tires.length,
  climate: climate.length,
  engine: engine.length,
  suspension: suspension.length,
});

// Scoped real images must be contextual and should not contaminate the existing service defaults.
assert.ok(landingServicePhotos("engine", "wymiana-rozrzadu-warszawa").some(photo => photo.src === "/images/works/rozrzad-praca-silnik.webp"), "wymiana-rozrzadu-warszawa rozrzad-praca-silnik");
assert.ok(landingServicePhotos("engine", "silnik").some(photo => photo.src === "/images/works/rozrzad-praca-silnik.webp"), "silnik rozrzad-praca-silnik");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/rozrzad-praca-silnik.webp"));
assert.ok(landingServicePhotos("engine", "silnik").some(photo => photo.src === "/images/works/silnik-walki-rozrzadu.webp"), "silnik silnik-walki-rozrzadu");
assert.ok(landingServicePhotos("engine", "diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/silnik-walki-rozrzadu.webp"), "diagnostyka-silnika-warszawa silnik-walki-rozrzadu");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/silnik-walki-rozrzadu.webp"));
assert.ok(landingServicePhotos("brakePads", "hamulce").some(photo => photo.src === "/images/works/hamulce-tarcza-zacisk.webp"), "hamulce hamulce-tarcza-zacisk");
assert.ok(landingServicePhotos("brakePads", "hamulce-warszawa").some(photo => photo.src === "/images/works/hamulce-tarcza-zacisk.webp"), "hamulce-warszawa hamulce-tarcza-zacisk");
assert.ok(landingServicePhotos("brakePads", "wymiana-tarcz-hamulcowych-warszawa").some(photo => photo.src === "/images/works/hamulce-tarcza-zacisk.webp"), "wymiana-tarcz-hamulcowych-warszawa hamulce-tarcza-zacisk");
assert.ok(landingServicePhotos("brakePads", "wymiana-klockow-hamulcowych-warszawa").some(photo => photo.src === "/images/works/hamulce-tarcza-zacisk.webp"), "wymiana-klockow-hamulcowych-warszawa hamulce-tarcza-zacisk");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/hamulce-tarcza-zacisk.webp"));
assert.ok(landingServicePhotos("brakePads", "hamulce").some(photo => photo.src === "/images/works/hamulce-beben-szczeki.webp"), "hamulce hamulce-beben-szczeki");
assert.ok(landingServicePhotos("brakePads", "hamulce-warszawa").some(photo => photo.src === "/images/works/hamulce-beben-szczeki.webp"), "hamulce-warszawa hamulce-beben-szczeki");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/hamulce-beben-szczeki.webp"));
assert.ok(landingServicePhotos("brakePads", "klocki-hamulcowe").some(photo => photo.src === "/images/works/hamulce-powierzchnia-tarczy.webp"), "klocki-hamulcowe hamulce-powierzchnia-tarczy");
assert.ok(landingServicePhotos("brakePads", "wymiana-tarcz-hamulcowych-warszawa").some(photo => photo.src === "/images/works/hamulce-powierzchnia-tarczy.webp"), "wymiana-tarcz-hamulcowych-warszawa hamulce-powierzchnia-tarczy");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/hamulce-powierzchnia-tarczy.webp"));
assert.ok(landingServicePhotos("suspension", "zawieszenie").some(photo => photo.src === "/images/works/zawieszenie-sprezyna-amortyzator.webp"), "zawieszenie zawieszenie-sprezyna-amortyzator");
assert.ok(landingServicePhotos("suspension", "wymiana-amortyzatorow-warszawa").some(photo => photo.src === "/images/works/zawieszenie-sprezyna-amortyzator.webp"), "wymiana-amortyzatorow-warszawa zawieszenie-sprezyna-amortyzator");
assert.ok(landingServicePhotos("suspension", "diagnostyka-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-sprezyna-amortyzator.webp"), "diagnostyka-zawieszenia-warszawa zawieszenie-sprezyna-amortyzator");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/zawieszenie-sprezyna-amortyzator.webp"));
assert.ok(landingServicePhotos("suspension", "wymiana-wahaczy-warszawa").some(photo => photo.src === "/images/works/zawieszenie-tuleja-wahacza.webp"), "wymiana-wahaczy-warszawa zawieszenie-tuleja-wahacza");
assert.ok(landingServicePhotos("suspension", "naprawa-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-tuleja-wahacza.webp"), "naprawa-zawieszenia-warszawa zawieszenie-tuleja-wahacza");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/zawieszenie-tuleja-wahacza.webp"));
assert.ok(landingServicePhotos("suspension", "zawieszenie").some(photo => photo.src === "/images/works/zawieszenie-guma-stabilizatora.webp"), "zawieszenie zawieszenie-guma-stabilizatora");
assert.ok(landingServicePhotos("suspension", "naprawa-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-guma-stabilizatora.webp"), "naprawa-zawieszenia-warszawa zawieszenie-guma-stabilizatora");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/zawieszenie-guma-stabilizatora.webp"));
assert.ok(landingServicePhotos("suspension", "naprawa-ukladu-kierowniczego-warszawa").some(photo => photo.src === "/images/works/zawieszenie-drazek-wahacz.webp"), "naprawa-ukladu-kierowniczego-warszawa zawieszenie-drazek-wahacz");
assert.ok(landingServicePhotos("suspension", "wymiana-drazkow-kierowniczych-warszawa").some(photo => photo.src === "/images/works/zawieszenie-drazek-wahacz.webp"), "wymiana-drazkow-kierowniczych-warszawa zawieszenie-drazek-wahacz");
assert.ok(landingServicePhotos("suspension", "diagnostyka-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-drazek-wahacz.webp"), "diagnostyka-zawieszenia-warszawa zawieszenie-drazek-wahacz");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/zawieszenie-drazek-wahacz.webp"));
assert.ok(landingServicePhotos("suspension", "diagnostyka-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-kontrola-lacznika.webp"), "diagnostyka-zawieszenia-warszawa zawieszenie-kontrola-lacznika");
assert.ok(landingServicePhotos("suspension", "naprawa-zawieszenia-warszawa").some(photo => photo.src === "/images/works/zawieszenie-kontrola-lacznika.webp"), "naprawa-zawieszenia-warszawa zawieszenie-kontrola-lacznika");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/zawieszenie-kontrola-lacznika.webp"));
assert.ok(landingServicePhotos("exhaust", "naprawa-wydechu-warszawa").some(photo => photo.src === "/images/works/wydech-lacznik-elastyczny-kontrola.webp"), "naprawa-wydechu-warszawa wydech-lacznik-elastyczny-kontrola");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/wydech-lacznik-elastyczny-kontrola.webp"));
assert.ok(landingServicePhotos("exhaust", "naprawa-wydechu-warszawa").some(photo => photo.src === "/images/works/wydech-lacznik-elastyczny.webp"), "naprawa-wydechu-warszawa wydech-lacznik-elastyczny");
assert.ok(landingServicePhotos("exhaust", "wymiana-tlumika-warszawa").some(photo => photo.src === "/images/works/wydech-lacznik-elastyczny.webp"), "wymiana-tlumika-warszawa wydech-lacznik-elastyczny");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/wydech-lacznik-elastyczny.webp"));
assert.ok(landingServicePhotos("otherReason", "serwis-okresowy-warszawa").some(photo => photo.src === "/images/works/serwis-spust-plynu.webp"), "serwis-okresowy-warszawa serwis-spust-plynu");
assert.ok(!landingServicePhotos("oil", "wymiana-oleju").some(photo => photo.src === "/images/works/serwis-spust-plynu.webp"));

// Batch 2: approved original assets are scoped exactly and do not duplicate on a page.
assert.ok(landingScopedPhotos("gallery").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(landingScopedPhotos("mechanik-warszawa-wlochy").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/warsztat-samochod-na-stanowisku.webp"));
assert.ok(landingScopedPhotos("obszywanie-podsufitki-samochodowej-warszawa").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/wnetrze-demontaz-podsufitki.webp"));
assert.ok(landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/silnik-przewody-wtryskowe.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/silnik-przewody-wtryskowe.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/silnik-przewody-wtryskowe.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/silnik-przewody-wtryskowe.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/silnik-przewody-wtryskowe.webp"));
assert.ok(landingScopedPhotos("serwis-okresowy-warszawa").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(landingScopedPhotos("mechanik-warszawa-wlochy").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/naped-oslona-przegubu.webp"));
assert.ok(landingScopedPhotos("wymiana-sprzegla-warszawa").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/skrzynia-biegow-walek-korpus.webp"));
assert.ok(landingScopedPhotos("wymiana-swiec-zaplonowych-warszawa").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/silnik-swiece-zaplonowe.webp"));
assert.ok(landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(landingScopedPhotos("wymiana-oleju-warszawa").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/olej-korek-wlewu-komora.webp"));
assert.ok(landingScopedPhotos("mechanik-warszawa-wlochy").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(landingScopedPhotos("serwis-okresowy-warszawa").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/warsztat-komora-silnika.webp"));
assert.ok(landingScopedPhotos("gallery").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(landingScopedPhotos("about").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(landingScopedPhotos("serwis-okresowy-warszawa").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/warsztat-kontrola-na-podnosniku.webp"));
assert.ok(landingScopedPhotos("wymiana-sprzegla-warszawa").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/sprzeglo-zespol-docisku.webp"));
assert.ok(landingScopedPhotos("serwis-okresowy-warszawa").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(!landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/naped-wal-przy-podwoziu.webp"));
assert.ok(landingScopedPhotos("wymiana-alternatora-warszawa").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(landingScopedPhotos("diagnostyka-silnika-warszawa").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(!landingScopedPhotos("hamulce").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(!landingScopedPhotos("zawieszenie").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(!landingScopedPhotos("opony").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(!landingScopedPhotos("wymiana-oleju").some(photo => photo.src === "/images/works/silnik-kola-pasowe-osprzet.webp"));
assert.ok(landingScopedVideos("diagnostyka-zawieszenia-warszawa").some(video => video.src === "/videos/works/kontrola-zawieszenia.mp4" && video.posterSrc === "/images/works/kontrola-zawieszenia.webp"));
assert.ok(landingScopedVideos("zawieszenie").some(video => video.src === "/videos/works/kontrola-zawieszenia.mp4" && video.posterSrc === "/images/works/kontrola-zawieszenia.webp"));
assert.ok(landingScopedVideos("opony").some(video => video.src === "/videos/works/serwis-opon-kolo.mp4" && video.posterSrc === "/images/works/serwis-opon-kolo.webp"));
assert.ok(landingScopedVideos("wulkanizacja-warszawa").some(video => video.src === "/videos/works/serwis-opon-kolo.mp4" && video.posterSrc === "/images/works/serwis-opon-kolo.webp"));
assert.ok(landingScopedVideos("wymiana-opon-warszawa").some(video => video.src === "/videos/works/serwis-opon-kolo.mp4" && video.posterSrc === "/images/works/serwis-opon-kolo.webp"));
assert.equal(landingScopedVideos("hamulce").length, 0);
for (const slug of ["gallery","mechanik-warszawa-wlochy","obszywanie-podsufitki-samochodowej-warszawa","diagnostyka-silnika-warszawa","serwis-okresowy-warszawa","wymiana-sprzegla-warszawa","wymiana-swiec-zaplonowych-warszawa","wymiana-oleju","wymiana-oleju-warszawa","about","wymiana-alternatora-warszawa","diagnostyka-zawieszenia-warszawa","zawieszenie","opony","wulkanizacja-warszawa","wymiana-opon-warszawa"]) {
  const photos = landingScopedPhotos(slug);
  assert.equal(new Set(photos.map(photo => photo.src)).size, photos.length, slug);
}

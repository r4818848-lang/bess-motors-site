import { localSeoKeywords } from "@/lib/seo-local";
import { acPromoSeoKeywords, acRepairSeoKeywords } from "@/lib/ac-recharge-promo-seo";
import { acSeoKeywordsAll } from "@/lib/ac-seo-keywords";

/** Canonical site URL for sitemap, robots, Open Graph (set in Vercel: NEXT_PUBLIC_SITE_URL) */
/** Must match the URL verified in Google Search Console */
export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bess-motors.com";
  return url.replace(/\/$/, "");
}

/** Public pages for Google (no cabinet, CRM, admin) */
/** Landing slugs that 301 to another URL — exclude from sitemap + static params */
export const sitemapExcludedSlugs = new Set([
  "kontakt",
  "klocki-hamulcowe",
  "hamulce-warszawa",
  "serwis-klimatyzacji",
  "promocje",
]);

/** Published URL kept for bookmarks but noindex until equipment/content confirmed */
export const pendingNoIndexSlugs = new Set(["chip-tuning-warszawa", "geometria"]);

/**
 * Sitemap lastmod. Bump only when public page content, hours or schema change.
 * Do not use `new Date()` — that marks every URL as edited on each build.
 */
export const SITEMAP_LAST_MODIFIED = new Date("2026-11-08T08:00:00.000Z");

/** Editorial update of homepage, tyres, oil, brakes and suspension. */
export const SEO_DESIGN_LAST_MODIFIED = new Date("2026-11-17T15:00:00.000Z");

/** Human-reviewed local SEO content: booking process, gallery and suspension landing. */
export const AI_GEO_CONTENT_LAST_MODIFIED = new Date("2026-11-18T09:00:00.000Z");

/** Updated descriptions: tyre change, engine oil, static ATF and timing article. */
export const SEO_CTR_LAST_MODIFIED = new Date("2026-11-18T10:40:00.000Z");

/** Material change to brakes page and first published coolant service page. */
export const LOCAL_SERVICE_CONTENT_LAST_MODIFIED = new Date("2026-11-18T12:55:00.000Z");

/** Tyre copy and public tyre prices. Only URLs whose text or prices changed. */
export const TIRE_COPY_LAST_MODIFIED = new Date("2026-11-11T11:30:00.000Z");

export function sitemapLastModifiedFor(path: string): Date {
  const key = path || "/";
  if (["/serwis-okresowy-warszawa", "/diagnostyka-silnika-warszawa", "/diagnostyka-elektryki-samochodowej-warszawa", "/diagnostyka-zawieszenia-warszawa"].includes(key)) {
    return new Date("2026-12-28T11:05:00.000Z");
  }
  // Contextual links, repair guidance and visible FAQ answers.
  if (["/services", "/cennik", "/mechanik-warszawa-wlochy", "/mechanik-warszawa-okecie",
    "/wymiana-oleju", "/hamulce", "/naprawa-zawieszenia-warszawa"].includes(key)) {
    return new Date("2026-12-28T10:43:00.000Z");
  }
  if (["/", "/cennik", "/serwis-skrzyni-automatycznej-warszawa", "/wymiana-oleju-dsg-warszawa", "/vag", "/serwis-audi",
    "/booking", "/wymiana-oleju-skrzynia-automatyczna-warszawa", "/opony", "/wulkanizacja-warszawa",
    "/wymiana-opon-warszawa", "/wywazanie-kol-warszawa", "/naprawa-opon-warszawa", "/sezonowa-wymiana-opon-warszawa",
  ].includes(key)) return new Date("2026-12-26T22:30:00.000Z");
  if (["/hamulce", "/serwis-okresowy-warszawa", "/silnik", "/przeglad", "/naprawa-zawieszenia-warszawa", "/wymiana-sprzegla-warszawa", "/diagnostyka-komputerowa-warszawa", "/zawieszenie", "/diagnostyka", "/klimatyzacja", "/", "/bmw", "/wymiana-oleju", "/wymiana-rozrzadu-warszawa", "/mechanik-warszawa-wlochy"].includes(key)) return new Date("2026-12-22T00:00:00.000Z");
  if (["/", "/booking", "/cennik", "/gallery", "/about", "/naprawa-opon-warszawa", "/wymiana-filtrow-warszawa", "/wymiana-klockow-hamulcowych-warszawa", "/blog", "/opony", "/wulkanizacja-warszawa", "/wymiana-opon-warszawa", "/sezonowa-wymiana-opon-warszawa", "/wymiana-oleju"].includes(key)) return new Date("2026-12-13T00:00:00.000Z");
  if (key.startsWith("/blog/")) return SITEMAP_LAST_MODIFIED;
  if (["/", "/mechanik-warszawa-wlochy", "/wymiana-rozrzadu-warszawa", "/wymiana-oleju-skrzynia-automatyczna-warszawa", "/wymiana-opon-warszawa"].includes(key)) return new Date("2026-12-09T21:40:00.000Z");
  if (new Set(["/oswietlenie-ambientowe-samochodu-warszawa", "/wygluszenie-samochodu-warszawa", "/personalizacja-samochodu-warszawa", "/services"]).has(key)) return new Date("2026-11-20T10:00:00.000Z");
  if (["/hamulce", "/wymiana-rozrzadu-warszawa", "/wymiana-klockow-hamulcowych-audi-q5-warszawa", "/wymiana-oleju", "/wymiana-oleju-skrzynia-automatyczna-warszawa"].includes(key)) return new Date("2026-11-27T13:00:00.000Z");
  if (key === "/wymiana-plynu-chlodniczego-warszawa") return LOCAL_SERVICE_CONTENT_LAST_MODIFIED;
  if (key === "/wymiana-opon-warszawa") return SEO_CTR_LAST_MODIFIED;
  if (new Set(["/booking", "/gallery", "/zawieszenie", "/naprawa-zawieszenia-warszawa"]).has(key)) return AI_GEO_CONTENT_LAST_MODIFIED;
  if (new Set(["/", "/wymiana-opon-warszawa", "/sezonowa-wymiana-opon-warszawa", "/wulkanizacja-warszawa", "/wymiana-oleju", "/hamulce", "/zawieszenie"]).has(key)) return SEO_DESIGN_LAST_MODIFIED;
  const changed =
    key === "/" ||
    key === "/contacts" ||
    key === "/opony" ||
    key === "/cennik" ||
    key === "/wulkanizacja-warszawa" ||
    key === "/wymiana-opon-warszawa" ||
    key === "/sezonowa-wymiana-opon-warszawa" ||
    key === "/naprawa-opon-warszawa" ||
    key === "/wywazanie-kol-warszawa" ||
    key.startsWith("/wymiana-opon-");
  return changed ? TIRE_COPY_LAST_MODIFIED : SITEMAP_LAST_MODIFIED;
}

export const HOME_SEO_TITLE =
  "Mechanik Warszawa Włochy | Warsztat Samochodowy BESS MOTORS";

export const HOME_SEO_DESCRIPTION =
  "BESS MOTORS — warsztat samochodowy Warszawa Włochy, Aleja Krakowska 48/52. Wymiana opon, wulkanizacja, diagnostyka, hamulce i klimatyzacja. Umów wizytę.";

export const defaultSeoKeywords = [
  "BESS MOTORS",
  "serwis samochodowy Warszawa",
  "warsztat samochodowy Warszawa",
  "mechanik Warszawa Włochy",
  "wymiana opon Warszawa",
  "wulkanizacja Warszawa",
  ...acSeoKeywordsAll,
  ...acPromoSeoKeywords,
  ...acRepairSeoKeywords,
  "wymiana oleju Warszawa",
  "wymiana oleju Warszawa Włochy",
  "wymiana oleju Okęcie",
  "wymiana oleju i filtra Warszawa",
  "wymiana oleju 80 zł",
  "gdzie wymienić olej Warszawa",
  "tania wymiana oleju Warszawa",
  "klocki hamulcowe promocja Warszawa",
  "kod BessMotors",
  "diagnostyka komputerowa",
  "serwis BMW Warszawa",
  "serwis Mercedes Warszawa",
  "Aleja Krakowska serwis",
  ...localSeoKeywords,
];

export const publicSitemapPaths: {
  path: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/serwis-okresowy-warszawa", changeFrequency: "monthly", priority: 0.9 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/wymiana-plynu-chlodniczego-warszawa", changeFrequency: "monthly", priority: 0.85 },
  { path: "/cennik", changeFrequency: "weekly", priority: 0.9 },
  { path: "/booking", changeFrequency: "weekly", priority: 0.9 },
  { path: "/contacts", changeFrequency: "monthly", priority: 0.85 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/klimatyzacja", changeFrequency: "weekly", priority: 0.95 },
  { path: "/naprawa-klimatyzacji", changeFrequency: "weekly", priority: 0.9 },
  { path: "/gallery", changeFrequency: "weekly", priority: 0.65 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.75 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/promocje", changeFrequency: "weekly", priority: 0.9 },
  { path: "/serwis-flot-warszawa", changeFrequency: "monthly", priority: 0.75 },
];

export const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ??
  process.env.GOOGLE_SITE_VERIFICATION;

/** Meta Business Suite → Domains → verify bess-motors.com (HTML meta tag) */
export const facebookDomainVerification =
  process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION?.trim() ||
  "lt6qibm590hn899ajzy9ywie8qzgh9";

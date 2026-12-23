import { getSeoLandingPage, seoLandingPages } from "@/lib/seo-landing-pages";
import { EXTRA_SEO_RELATED } from "@/lib/seo-extra-service-pages";
import { pendingNoIndexSlugs, sitemapExcludedSlugs } from "@/lib/seo";

export type RelatedLandingLink = {
  slug: string;
  title: string;
};

/** Internal links for SEO — related services per landing slug */
const RELATED_SLUGS: Record<string, string[]> = {
  ...EXTRA_SEO_RELATED,
  "naprawa-zawieszenia-warszawa": ["diagnostyka-zawieszenia-warszawa", "wymiana-amortyzatorow-warszawa", "wymiana-wahaczy-warszawa", "wymiana-drazkow-kierowniczych-warszawa", "wymiana-lozyska-kola-warszawa", "naprawa-ukladu-kierowniczego-warszawa"],
  // Keep the city tyre cluster ahead of model-specific links inherited from batch 5.
  "wulkanizacja-warszawa": ["wymiana-opon-warszawa", "sezonowa-wymiana-opon-warszawa", "wywazanie-kol-warszawa", "naprawa-opon-warszawa", "mechanik-warszawa-wlochy", "mechanik-warszawa-okecie"],
  "wymiana-opon-warszawa": ["opony", "wulkanizacja-warszawa", "naprawa-opon-warszawa", "wywazanie-kol-warszawa", "sezonowa-wymiana-opon-warszawa"],
  "sezonowa-wymiana-opon-warszawa": ["wulkanizacja-warszawa", "opony", "wymiana-opon-warszawa", "naprawa-opon-warszawa", "wywazanie-kol-warszawa"],
  "wywazanie-kol-warszawa": ["opony", "wulkanizacja-warszawa", "naprawa-opon-warszawa", "wymiana-opon-warszawa"],
  "wymiana-plynu-hamulcowego-warszawa": ["hamulce", "wymiana-klockow-hamulcowych-warszawa", "wymiana-tarcz-hamulcowych-warszawa", "naprawa-zawieszenia-warszawa"],
  "wymiana-klockow-hamulcowych-bmw-warszawa": ["wymiana-klockow-hamulcowych-warszawa", "hamulce", "wymiana-tarcz-hamulcowych-warszawa", "bmw"],
  "wymiana-klockow-hamulcowych-mercedes-warszawa": ["wymiana-klockow-hamulcowych-warszawa", "hamulce", "wymiana-tarcz-hamulcowych-warszawa", "mercedes"],
  diagnostyka: ["diagnostyka-komputerowa-warszawa", "check-engine", "elektryka", "silnik", "diagnostyka-silnika-warszawa", "test-kompresji-warszawa"],
  zawieszenie: ["naprawa-zawieszenia-warszawa", "diagnostyka-zawieszenia-warszawa", "hamulce", "wymiana-amortyzatorow-warszawa", "wymiana-lozyska-kola-warszawa", "naprawa-ukladu-kierowniczego-warszawa"],
  "diagnostyka-zawieszenia-warszawa": ["naprawa-zawieszenia-warszawa", "wymiana-wahaczy-warszawa", "wymiana-amortyzatorow-warszawa", "diagnostyka-komputerowa-warszawa"],
  "wymiana-oleju": ["wymiana-filtrow-warszawa", "wymiana-rozrzadu-warszawa", "silnik", "hamulce", "wymiana-swiec-zaplonowych-warszawa", "wymiana-oleju-skrzynia-automatyczna-warszawa"],
  hamulce: [
    "wymiana-klockow-hamulcowych-warszawa",
    "wymiana-tarcz-hamulcowych-warszawa",
    "wymiana-plynu-hamulcowego-warszawa",
    "zawieszenie",
  ],
  klimatyzacja: ["naprawa-klimatyzacji", "serwis-klimatyzacji-warszawa", "odgrzybianie-klimatyzacji-warszawa", "sprawdzenie-szczelnosci-klimatyzacji-warszawa", "wymiana-filtrow-warszawa"],
  "naprawa-klimatyzacji": ["klimatyzacja", "diagnostyka", "elektryka", "przeglad", "wymiana-oleju"],
  geometria: ["zawieszenie", "opony", "hamulce", "diagnostyka", "wymiana-oleju"],
  silnik: ["diagnostyka-silnika-warszawa", "test-kompresji-warszawa", "wymiana-rozrzadu-warszawa", "wymiana-oleju", "wymiana-pompy-wody-warszawa", "wymiana-turbosprezarki-warszawa"],
  elektryka: ["diagnostyka", "check-engine", "klimatyzacja", "silnik", "bmw"],
  przeglad: ["wymiana-oleju", "hamulce", "diagnostyka", "opony", "zawieszenie"],
  opony: [
    "wulkanizacja-warszawa",
    "wymiana-opon-warszawa",
    "sezonowa-wymiana-opon-warszawa",
    "naprawa-opon-warszawa",
    "wywazanie-kol-warszawa",
  ],
  bmw: [
    "diagnostyka-komputerowa-warszawa",
    "wymiana-rozrzadu-warszawa",
    "wymiana-oleju",
    "wymiana-klockow-hamulcowych-bmw-warszawa",
    "naprawa-zawieszenia-warszawa",
    "wymiana-opon-bmw-7-g70-warszawa",
  ],
  mercedes: [
    "wymiana-opon-mercedes-warszawa",
    "wymiana-klockow-hamulcowych-mercedes-warszawa",
    "wymiana-klockow-hamulcowych-warszawa",
    "diagnostyka",
    "wymiana-oleju",
    "hamulce",
  ],
  vag: ["serwis-audi", "wymiana-oleju-dsg-warszawa", "wymiana-opon-audi-q5-warszawa", "diagnostyka", "wymiana-oleju", "zawieszenie"],
  kontakt: ["diagnostyka", "wymiana-oleju", "warszawa-wlochy", "hamulce", "opony"],
  "warszawa-wlochy": ["wulkanizacja-warszawa", "wymiana-opon-warszawa", "mechanik-warszawa-wlochy", "mechanik-warszawa-okecie", "diagnostyka", "wymiana-oleju"],
  "warszawa-ursynow": ["wulkanizacja-warszawa", "warszawa-wlochy", "warszawa-mokotow", "diagnostyka", "wymiana-opon-warszawa"],
  "warszawa-mokotow": ["wulkanizacja-warszawa", "warszawa-wlochy", "warszawa-ochota", "wymiana-opon-warszawa", "diagnostyka"],
  "warszawa-ochota": ["wulkanizacja-warszawa", "warszawa-wlochy", "warszawa-mokotow", "wymiana-opon-warszawa", "wymiana-oleju"],
  "serwis-audi": [
    "wymiana-oleju-dsg-warszawa",
    "wymiana-opon-audi-q5-warszawa",
    "wymiana-klockow-hamulcowych-audi-q5-warszawa",
    "vag",
    "diagnostyka",
    "wymiana-oleju",
  ],
  "serwis-toyota": ["wymiana-oleju", "diagnostyka", "hamulce", "przeglad", "opony"],
  "serwis-opel": ["diagnostyka", "wymiana-oleju", "zawieszenie", "hamulce", "vag"],
  "serwis-ford": ["diagnostyka", "wymiana-oleju", "silnik", "hamulce", "check-engine"],
  "serwis-renault": ["diagnostyka", "wymiana-oleju", "klimatyzacja", "hamulce", "zawieszenie"],
  "serwis-peugeot": ["diagnostyka", "silnik", "hamulce", "wymiana-oleju", "vag"],
  "check-engine": ["diagnostyka", "elektryka", "silnik", "wymiana-oleju", "serwis-ford"],
  "chip-tuning-warszawa": ["diagnostyka", "silnik", "bmw", "vag", "promocje"],
  promocje: ["wymiana-oleju", "diagnostyka", "opony", "hamulce", "klimatyzacja"],
};

const DEFAULT_RELATED = [
  "diagnostyka",
  "wymiana-oleju",
  "hamulce",
  "opony",
  "klimatyzacja",
];

export function getRelatedLandingLinks(slug: string): RelatedLandingLink[] {
  const related = [...new Set((RELATED_SLUGS[slug] ?? DEFAULT_RELATED).map((s) => s === "wymiana-oleju-warszawa" ? "wymiana-oleju" : s))];
  return related
    .filter((s) => s !== slug)
    .map((s) => {
      const page = getSeoLandingPage(s);
      if (!page || page.noIndex || pendingNoIndexSlugs.has(s) || sitemapExcludedSlugs.has(s)) return null;
      return { slug: s, title: page.title };
    })
    .filter((x): x is RelatedLandingLink => x !== null)
    .slice(0, 6);
}

/** All landing paths for sitemap / audits */
export function allLandingPaths(): string[] {
  return seoLandingPages.map((p) => `/${p.slug}`);
}

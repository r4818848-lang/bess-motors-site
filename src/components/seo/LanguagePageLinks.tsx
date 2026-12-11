import Link from "next/link";
import { hasInternationalService, internationalLocales, internationalPath } from "@/lib/international-service-seo";

export function LanguagePageLinks({ slug }: { slug: string }) {
  if (!hasInternationalService(slug)) return null;
  const labels = { pl: "Polski", ru: "Русский", uk: "Українська", en: "English" } as const;
  return (
    <nav aria-label="Wersje językowe / Languages" className="mx-auto max-w-5xl px-4 pb-8 flex flex-wrap gap-3 text-sm">
      {(["pl", ...internationalLocales] as const).map(locale => (
        <Link key={locale} href={internationalPath(locale, slug)} hrefLang={locale} lang={locale}
          aria-current={locale === "pl" ? "page" : undefined} className="rounded-lg border border-white/20 px-3 py-2">
          {labels[locale]}
        </Link>
      ))}
    </nav>
  );
}

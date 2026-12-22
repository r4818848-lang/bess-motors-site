"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/context";
import { getRelatedLandingLinks } from "@/lib/seo-landing-related";

type Props = { slug: string };

export function SeoLandingRelatedLinks({ slug }: Props) {
  const { t, locale } = useI18n();
  const links = getRelatedLandingLinks(slug);
  if (!links.length) return null;

  return (
    <section className="mt-10 rounded-xl border border-bm-border/50 bg-bm-card/20 p-5 sm:p-6">
      <h2 className="font-display text-lg uppercase text-glow mb-4">
        {t.serviceLanding.relatedServicesTitle}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {links.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/${item.slug}`}
              className="inline-block px-3 py-2 rounded-lg border border-bm-border text-sm hover:border-bm-red hover:text-bm-red transition-colors"
            >
              {item.title}
            </Link>
          </li>
        ))}
        {["wymiana-oleju", "silnik", "przeglad", "bmw", "mechanik-warszawa-wlochy"].includes(slug) && (
          <li>
            <Link href="/serwis-okresowy-warszawa" className="inline-block px-3 py-2 rounded-lg border border-bm-border text-sm hover:border-bm-red hover:text-bm-red">
              {({ pl: "Serwis okresowy i kalkulator robocizny", ru: "Плановое ТО и расчёт работ", en: "Scheduled maintenance and labour estimate", uk: "Планове ТО та розрахунок робіт" })[locale]}
            </Link>
          </li>
        )}
        <li>
          <Link
            href="/services"
            className="inline-block px-3 py-2 rounded-lg border border-bm-red/40 text-sm text-bm-red hover:bg-bm-red/10 transition-colors"
          >
            {t.seoLanding.allServices}
          </Link>
        </li>
      </ul>
      {slug === "wymiana-rozrzadu-warszawa" ? (
        <p className="mt-4 text-sm">
          <Link href="/blog/wymiana-rozrzadu-ile-trwa" className="underline underline-offset-4 text-bm-red">
            {({ pl: "Poradnik: ile trwa wymiana rozrządu?", ru: "Статья на польском: сколько длится замена ГРМ?", en: "Guide in Polish: how long does timing replacement take?", uk: "Стаття польською: скільки триває заміна ГРМ?" })[locale]}
          </Link>
        </p>
      ) : null}
    </section>
  );
}

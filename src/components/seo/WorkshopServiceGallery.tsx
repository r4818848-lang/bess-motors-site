import Image from "next/image";
import type { Locale } from "@/lib/i18n/types";

const pages = new Set([
  "przeglad", "wymiana-oleju", "wymiana-oleju-warszawa", "wymiana-filtrow-warszawa",
  "hamulce", "klocki-hamulcowe", "wymiana-klockow-hamulcowych-warszawa", "wymiana-tarcz-hamulcowych-warszawa",
  "opony", "wulkanizacja-warszawa", "wymiana-opon-warszawa", "sezonowa-wymiana-opon-warszawa",
  "wywazanie-kol-warszawa", "naprawa-opon-warszawa", "wymiana-opon-mercedes-warszawa", "wymiana-klockow-hamulcowych-mercedes-warszawa",
]);

const copy = {
  pl: ["Pełny serwis okresowy i wymiana opon", "Mercedes-Benz S 500 4MATIC w warsztacie BESS MOTORS", "Biały Mercedes przed warsztatem"],
  ru: ["Полное ТО и шиномонтаж", "Mercedes-Benz S 500 4MATIC в боксе BESS MOTORS", "Белый Mercedes перед мастерской"],
  uk: ["Повне ТО та шиномонтаж", "Mercedes-Benz S 500 4MATIC у майстерні BESS MOTORS", "Білий Mercedes біля майстерні"],
  en: ["Full service and tyre change", "Mercedes-Benz S 500 4MATIC in the BESS MOTORS workshop", "White Mercedes outside the workshop"],
};

export function WorkshopServiceGallery({ slug, locale }: { slug: string; locale: Locale }) {
  if (!pages.has(slug)) return null;
  const labels = copy[locale];
  return (
    <section id="realizacje-serwisowe" className="mt-12 scroll-mt-24" aria-labelledby="workshop-gallery-title">
      <h2 id="workshop-gallery-title" className="font-display text-2xl font-bold text-white">{labels[0]}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {["mercedes-s500", "mercedes-cabrio"].map((name, i) => {
          const src = "/media/serwis-okresowy/" + name + ".webp";
          return <figure key={name}>
            <a href={src}><Image src={src} width={600} height={800} alt={labels[i+1]} sizes="(max-width:768px) 45vw, 35vw" className="aspect-[3/4] w-full rounded-xl object-cover" /></a>
            <figcaption className="mt-2 text-sm text-bm-label">{labels[i+1]}</figcaption>
          </figure>;
        })}
      </div>
    </section>
  );
}

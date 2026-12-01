import Image from "next/image";
import type { Locale } from "@/lib/i18n/types";

const pages = new Set([
  "bmw", "hamulce", "klocki-hamulcowe", "wymiana-klockow-hamulcowych-warszawa",
  "wymiana-tarcz-hamulcowych-warszawa", "wymiana-klockow-hamulcowych-bmw-warszawa",
]);

const labels = {
  pl: ["BMW X7 – serwis hamulców", "Film z warsztatu", "Przednia tarcza i zacisk", "Tylna tarcza i zacisk", "BMW X7 ze zdjętym kołem"],
  ru: ["BMW X7 — обслуживание тормозов", "Видео из мастерской", "Передний диск и суппорт", "Задний диск и суппорт", "BMW X7 со снятым колесом"],
  uk: ["BMW X7 — обслуговування гальм", "Відео з майстерні", "Передній диск і супорт", "Задній диск і супорт", "BMW X7 зі знятим колесом"],
  en: ["BMW X7 brake service", "Workshop video", "Front disc and caliper", "Rear disc and caliper", "BMW X7 with the wheel removed"],
};

export function BmwX7Brakes({ slug, locale }: { slug: string; locale: Locale }) {
  if (!pages.has(slug)) return null;
  const [title, videoLabel, ...captions] = labels[locale];
  return (
    <section id="bmw-x7" aria-labelledby="bmw-x7-heading" className="mt-12 scroll-mt-24">
      <h2 id="bmw-x7-heading" className="font-display text-2xl font-bold text-white">{title}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <video aria-label={videoLabel} controls playsInline preload="none" width="480" height="854"
          poster="/media/bmw-x7/workshop.webp" className="aspect-[9/16] w-full rounded-xl bg-black">
          <source src="/media/bmw-x7/brakes.mp4" type="video/mp4" />
        </video>
        {["front", "rear", "workshop"].map((name, i) => (
          <figure key={name}>
            <a href={"/media/bmw-x7/" + name + ".webp"}>
              <Image src={"/media/bmw-x7/" + name + ".webp"} alt={captions[i]} width={640} height={1138}
                sizes="(max-width:767px) 46vw, 22vw" className="aspect-[9/16] w-full rounded-xl object-cover" />
            </a>
            <figcaption className="mt-2 text-xs text-bm-label">{captions[i]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

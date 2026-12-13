import Image from "next/image";
import { preparedWorkshopLoader } from "@/lib/static-workshop-images";
import type { Locale } from "@/lib/i18n/types";

const sections = {
  przeglad: "maintenance",
  "wymiana-oleju": "oil",
  "wymiana-oleju-warszawa": "oil",
  "wymiana-filtrow-warszawa": "filters",
  hamulce: "brakes",
  "klocki-hamulcowe": "brakes",
  "wymiana-klockow-hamulcowych-warszawa": "brakes",
  "wymiana-tarcz-hamulcowych-warszawa": "brakes",
  "wymiana-klockow-hamulcowych-mercedes-warszawa": "brakes",
  opony: "tires",
  "wulkanizacja-warszawa": "tires",
  "sezonowa-wymiana-opon-warszawa": "tires",
  "wymiana-opon-warszawa": "tires",
  "wymiana-opon-mercedes-warszawa": "tires",
  "wywazanie-kol-warszawa": "tires",
  "naprawa-opon-warszawa": "tires",
} as const;

const text = {
  pl: { maintenance: "Pełny serwis okresowy", oil: "Wymiana oleju i filtra oleju", filters: "Filtr kabinowy i filtr powietrza silnika", brakes: "Hamulce przedniej i tylnej osi", tires: "Serwis opon", description: "Te samochody trafiły do BESS MOTORS na pełny serwis okresowy i wymianę opon.", film: "Film z warsztatu", sedan: "Mercedes-Benz S 500 4MATIC w warsztacie", cabrio: "Biały Mercedes przed warsztatem", disc: "Tarcza hamulcowa po zdjęciu koła" },
  ru: { maintenance: "Полное техническое обслуживание", oil: "Замена масла и масляного фильтра", filters: "Салонный и воздушный фильтры", brakes: "Передние и задние тормоза", tires: "Шиномонтаж", description: "Эти автомобили приезжали в BESS MOTORS на полное ТО и шиномонтаж.", film: "Видео из мастерской", sedan: "Mercedes-Benz S 500 4MATIC в мастерской", cabrio: "Белый Mercedes перед мастерской", disc: "Тормозной диск со снятым колесом" },
  uk: { maintenance: "Повне технічне обслуговування", oil: "Заміна оливи та оливного фільтра", filters: "Салонний і повітряний фільтри", brakes: "Передні та задні гальма", tires: "Шиномонтаж", description: "Ці автомобілі приїжджали до BESS MOTORS на повне ТО та шиномонтаж.", film: "Відео з майстерні", sedan: "Mercedes-Benz S 500 4MATIC у майстерні", cabrio: "Білий Mercedes біля майстерні", disc: "Гальмівний диск зі знятим колесом" },
  en: { maintenance: "Full vehicle service", oil: "Engine oil and oil filter change", filters: "Cabin and engine air filters", brakes: "Front and rear brakes", tires: "Tyre service", description: "These cars visited BESS MOTORS for a full service and tyre change.", film: "Workshop footage", sedan: "Mercedes-Benz S 500 4MATIC in the workshop", cabrio: "White Mercedes outside the workshop", disc: "Brake disc with the wheel removed" },
};

const photos = { sedan: "mercedes-s500", cabrio: "mercedes-cabrio", disc: "tarcza-hamulcowa" };
const media = "/media/serwis-okresowy";

export function WorkshopServiceGallery({ slug, locale }: { slug: string; locale: Locale }) {
  if (!Object.hasOwn(sections, slug)) return null;
  const section = sections[slug as keyof typeof sections];
  const copy = text[locale];
  const order: (keyof typeof photos)[] = section === "brakes" ? ["disc", "sedan", "cabrio"] : ["sedan", "cabrio", "disc"];
  return (
    <section id="realizacje-serwisowe" aria-labelledby="workshop-gallery-title" className="mt-12 scroll-mt-24">
      <h2 id="workshop-gallery-title" className="font-display text-2xl font-bold text-white">{copy[section]}</h2>
      <p className="mt-2 text-sm text-bm-copy">{copy.description}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {order.map((key) => (
          <figure key={key}>
            <a href={media + "/" + photos[key] + ".webp"}>
              <Image src={media + "/" + photos[key] + ".webp"} loader={preparedWorkshopLoader(media + "/" + photos[key] + ".webp")} alt={copy[key]} width={480} height={640}
                sizes="(max-width:767px) 45vw, 22vw" className="aspect-[3/4] w-full rounded-xl object-cover" />
            </a>
            <figcaption className="mt-2 text-xs text-bm-label">{copy[key]}</figcaption>
          </figure>
        ))}
        <figure>
          <video controls playsInline preload="none" width="480" height="854" aria-label={copy.film}
            poster={media + "/mercedes-cabrio.webp"} className="aspect-[3/4] w-full rounded-xl bg-black">
            <source src={media + "/realizacje.mp4"} type="video/mp4" />
          </video>
          <figcaption className="mt-2 text-xs text-bm-label">{copy.film}</figcaption>
        </figure>
      </div>
    </section>
  );
}

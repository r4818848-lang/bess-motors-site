import Image from "next/image";
import type { Locale } from "@/lib/i18n/types";

const copy = {
  pl: { title: "Gwiezdne niebo w Mercedes-AMG G 63", specs: "Kod nadwozia 463.276 · M177 4,0 V8 Biturbo · 585 KM (430 kW)", video: "Film z realizacji", photos: ["Gwiezdna podsufitka nad czerwonymi fotelami", "Widok podsufitki przez tylne drzwi", "Gwiazdy przy fioletowym oświetleniu wnętrza"] },
  ru: { title: "Звёздное небо в Mercedes-AMG G 63", specs: "Код кузова 463.276 · M177 4,0 V8 Biturbo · 585 л.с. (430 кВт)", video: "Видео готовой работы", photos: ["Звёздный потолок над красными сиденьями", "Вид на потолок через заднюю дверь", "Звёзды при фиолетовой подсветке салона"] },
  uk: { title: "Зоряне небо в Mercedes-AMG G 63", specs: "Код кузова 463.276 · M177 4,0 V8 Biturbo · 585 к.с. (430 кВт)", video: "Відео готової роботи", photos: ["Зоряна стеля над червоними сидіннями", "Вид на стелю через задні двері", "Зорі при фіолетовому підсвічуванні салону"] },
  en: { title: "Starlight headliner in a Mercedes-AMG G 63", specs: "Body code 463.276 · M177 4.0 V8 Biturbo · 585 PS (430 kW)", video: "Installation video", photos: ["Starlight headliner above the red seats", "Headliner seen through the rear door", "Stars with violet cabin lighting"] },
};

const media = "/media/g63";

export function G63Starlight({ locale }: { locale: Locale }) {
  const view = copy[locale];
  return (
    <section id="mercedes-amg-g63" aria-labelledby="g63-title" className="my-12">
      <h2 id="g63-title" className="font-display text-3xl font-bold text-white">{view.title}</h2>
      <p className="mb-5 mt-2 text-sm text-bm-label">{view.specs}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <video aria-label={view.video} controls playsInline preload="none" width="540" height="960"
          poster={media + "/headliner.webp"} className="aspect-[9/16] w-full rounded-xl bg-black">
          <source src={media + "/starlight.mp4"} type="video/mp4" />
        </video>
        {["headliner", "interior", "violet"].map((name, index) => (
          <a href={media + "/" + name + ".webp"} key={name}>
            <Image src={media + "/" + name + ".webp"} alt={view.photos[index]} width={720} height={1280}
              sizes="(min-width:1024px) 25vw, 48vw" className="aspect-[9/16] w-full rounded-xl object-cover" />
          </a>
        ))}
      </div>
    </section>
  );
}

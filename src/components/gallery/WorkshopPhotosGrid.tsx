"use client";

import Image from "next/image";
import { useI18n } from "@/lib/i18n/context";
import { WORKSHOP_PHOTOS, type WorkshopPhotoId } from "@/lib/workshop-photos";
import { clsx } from "clsx";
import { landingScopedPhotos } from "@/lib/service-landing-photos";
import { preparedWorkshopLoader } from "@/lib/static-workshop-images";
import { contentLocale } from "@/lib/i18n/locale-utils";

type Props = {
  className?: string;
  /** First tile spans 2 cols on md+ (good for exterior hero) */
  heroFirst?: boolean;
  /** Max photos to show (homepage uses 3–5) */
  limit?: number;
  /** Preload the first photo only when it is the page's actual LCP image. */
  priorityFirst?: boolean;
  scope?: "gallery" | "about";
};

export function WorkshopPhotosGrid({
  className,
  heroFirst = false,
  limit,
  priorityFirst = false,
  scope,
}: Props) {
  const { t, locale } = useI18n();
  const photos = t.workshopPhotos;
  const original = WORKSHOP_PHOTOS.map(photo => ({ ...photo, ...photos[photo.id as WorkshopPhotoId] }));
  const lang = contentLocale(locale);
  const scoped = scope ? landingScopedPhotos(scope).map(photo => ({ id: photo.src, src: photo.src, alt: photo.alt[lang], caption: photo.alt[lang] })) : [];
  const combined = [...original, ...scoped];
  const list = limit ? combined.slice(0, limit) : combined;

  return (
    <div
      className={clsx(
        "grid grid-cols-1 sm:grid-cols-2 gap-3",
        heroFirst && "lg:grid-cols-4",
        className
      )}
    >
      {list.map((photo, index) => {
        const meta = photo;
        const isHero = heroFirst && index === 0;
        return (
          <figure
            key={photo.id}
            className={clsx(
              "group relative overflow-hidden rounded-xl border border-bm-border/40 bg-bm-surface/50",
              isHero ? "sm:col-span-2 lg:row-span-2 aspect-[16/10] lg:aspect-auto lg:min-h-[320px]" : "aspect-[4/3]"
            )}
          >
            <Image
              src={photo.src}
              loader={preparedWorkshopLoader(photo.src)}
              alt={meta.alt}
              fill
              sizes={isHero ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 100vw, 25vw"}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              priority={priorityFirst && index === 0}
              fetchPriority={priorityFirst && index === 0 ? "high" : "low"}
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 py-3 pt-10">
              <p className="text-sm font-semibold text-white">{meta.caption}</p>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

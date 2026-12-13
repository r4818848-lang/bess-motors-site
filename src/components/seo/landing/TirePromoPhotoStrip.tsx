"use client";

import Image from "next/image";
import { preparedWorkshopLoader } from "@/lib/static-workshop-images";
import { useI18n } from "@/lib/i18n/context";
import { contentLocale } from "@/lib/i18n/locale-utils";
import { TIRE_SERVICE_PHOTOS } from "@/lib/tire-media";

/** Real workshop shots under tire-ad / seasonal landing hero */
export function TirePromoPhotoStrip({ className = "" }: { className?: string }) {
  const { locale } = useI18n();
  const lang = contentLocale(locale);
  const photos = TIRE_SERVICE_PHOTOS.slice(0, 3);

  return (
    <div data-testid="tire-promo-photo-strip" className={`grid grid-cols-3 gap-2 sm:gap-3 ${className}`.trim()}>
      {photos.map((photo, i) => (
        <div
          key={photo.src}
          className={`relative overflow-hidden rounded-xl border border-white/10 bg-bm-surface/50 ${
            i === 0 ? "aspect-[4/3] col-span-3 sm:col-span-1 sm:aspect-[3/4]" : "aspect-[4/3] sm:aspect-[3/4]"
          }`}
        >
          <Image
            src={photo.src}
            loader={preparedWorkshopLoader(photo.src)}
            alt={photo.alt[lang] ?? photo.alt.pl}
            fill
            className="object-cover"
            sizes={i === 0 ? "(max-width: 640px) 92vw, 33vw" : "(max-width: 640px) 46vw, 33vw"}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
}

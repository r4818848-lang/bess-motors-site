"use client";

import Link from "next/link";
import Image from "next/image";
import { preparedWorkshopLoader } from "@/lib/static-workshop-images";
import { useMemo, useState } from "react";
import { Camera } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { contentLocale } from "@/lib/i18n/locale-utils";
import type { ServiceId } from "@/lib/services-catalog";
import { WorkBeforeAfterList } from "@/components/gallery/WorkBeforeAfterCollage";
import { workCasesForLanding } from "@/lib/work-before-after";
import {
  galleryHrefForService,
  landingServicePhotos,
  landingScopedVideos,
  landingWorkshopPhotos,
  type LandingPhoto,
} from "@/lib/service-landing-photos";

type Placement = "under-motion" | "section";

/** Keep the optimized image by default; recover with the same verified original
 * if the image optimizer cannot serve a particular encoding or size. */
function LandingPhotoTile({ tile, lang, eager }: { tile: LandingPhoto; lang: "pl" | "ru"; eager: boolean }) {
  const [original, setOriginal] = useState(false);
  return (
    <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-bm-border/40 bg-bm-surface/50">
      <Image
        key={original ? "original" : "optimized"}
        src={tile.src}
        loader={original ? undefined : preparedWorkshopLoader(tile.src)}
        alt={tile.alt[lang]}
        fill
        sizes="(max-width: 640px) 45vw, 240px"
        quality={75}
        loading={eager || original ? "eager" : "lazy"}
        fetchPriority="low"
        unoptimized={original}
        onError={() => { if (!original) setOriginal(true); }}
        className="object-cover"
      />
    </div>
  );
}

function PhotoGrid({ tiles, lang, firstEager = false }: { tiles: LandingPhoto[]; lang: "pl" | "ru"; firstEager?: boolean }) {
  if (!tiles.length) return null;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {tiles.map((tile, index) => (
        <LandingPhotoTile key={tile.src} tile={tile} lang={lang} eager={firstEager && index === 0} />
      ))}
    </div>
  );
}

export function ServiceLandingPhotos({
  serviceId,
  slug,
  placement = "section",
  showAll = false,
}: {
  serviceId: ServiceId;
  slug: string;
  placement?: Placement;
  showAll?: boolean;
}) {
  const { t, locale } = useI18n();
  const sl = t.serviceLanding;
  const lang = contentLocale(locale);
  const servicePhotos = useMemo(() => landingServicePhotos(serviceId, slug), [serviceId, slug]);
  const scopedVideos = useMemo(() => landingScopedVideos(slug), [slug]);
  const workshop = useMemo(() => landingWorkshopPhotos(), []);
  const cases = useMemo(() => workCasesForLanding(slug, serviceId), [slug, serviceId]);
  const galleryHref = galleryHrefForService(serviceId);

  if (placement === "under-motion") {
    const tiles = servicePhotos.length ? servicePhotos.slice(0, showAll ? 6 : 4) : workshop;
    const title = servicePhotos.length ? sl.photosServiceTitle : sl.photosWorkshopTitle;
    return (
      <section className="mt-8" aria-labelledby="landing-photos-hero-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
          <h2 id="landing-photos-hero-heading" className="text-sm font-bold uppercase tracking-wide text-bm-red">
            {title}
          </h2>
          <Link href={galleryHref} className="text-sm text-bm-red hover:underline inline-flex items-center gap-1">
            <Camera size={14} />
            {sl.photosGalleryLink}
          </Link>
        </div>
        <PhotoGrid tiles={tiles} lang={lang} firstEager />
        {scopedVideos.map(video => (
          <figure key={video.id} className="mt-5 max-w-sm mx-auto overflow-hidden rounded-xl border border-bm-border/40 bg-black" data-testid="scoped-workshop-video">
            <video className="block w-full max-h-[60vh] aspect-[9/16] object-contain" controls playsInline muted preload="none" poster={video.posterSrc} aria-label={lang === "ru" ? (video.altRu ?? video.altPl) : video.altPl}>
              <source src={video.src} type="video/mp4" />
            </video>
            <figcaption className="p-3 text-sm text-bm-muted">{lang === "ru" ? (video.altRu ?? video.altPl) : video.altPl}</figcaption>
          </figure>
        ))}
      </section>
    );
  }

  const moreService = servicePhotos.slice(4);
  const showWorkshop = servicePhotos.length > 0;
  if (!cases.length && !moreService.length && !showWorkshop) return null;

  return (
    <section className="mt-12" aria-labelledby="landing-photos-heading">
      <h2 id="landing-photos-heading" className="font-display text-xl uppercase">
        {sl.photosTitle}
      </h2>
      <p className="text-sm text-bm-muted mb-6 mt-2">{sl.photosHint}</p>

      {cases.length ? (
        <div className="mb-10">
          <WorkBeforeAfterList cases={cases} heading="" hint="" />
        </div>
      ) : null}

      <div className="space-y-8">
        {moreService.length > 0 ? (
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-bm-red mb-3">
              {sl.photosServiceTitle}
            </h3>
            <PhotoGrid tiles={moreService} lang={lang} />
          </div>
        ) : null}
        {showWorkshop ? (
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-bm-red mb-3">
              {sl.photosWorkshopTitle}
            </h3>
            <PhotoGrid tiles={workshop} lang={lang} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

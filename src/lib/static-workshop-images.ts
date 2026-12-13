import type { ImageLoaderProps } from "next/image";
import manifest from "./static-workshop-image-manifest.json";

const prepared = new Set(manifest.sources);
export function isPreparedWorkshopImage(src: string): boolean {
  return prepared.has(src);
}

/** Static responsive assets are built from the same owner-provided originals.
 * Only the allowlisted local files are routed to them. Never use user URLs. */
export function workshopImageLoader({src,width}: ImageLoaderProps): string {
  if (!isPreparedWorkshopImage(src)) {
    throw new Error("Unlisted static workshop image");
  }
  const bucket = manifest.widths.find(w=>w>=width) ?? manifest.widths.at(-1)!;
  // Preserve the full original basename for SEO and provenance.
  return "/generated/workshop-media" + src + "/" + bucket + ".webp";
}

export function preparedWorkshopLoader(src: string) {
  return isPreparedWorkshopImage(src) ? workshopImageLoader : undefined;
}

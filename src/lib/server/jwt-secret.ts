import { siteConfig } from "@/lib/site";

/** Server-only JWT signing key. Never sign with the publicly bundled development default on Vercel. */
export function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") {
    if (!secret || new TextEncoder().encode(secret).length < 32 || secret === siteConfig.jwtSecret) {
      throw new Error("jwt_secret_not_configured");
    }
  }
  return new TextEncoder().encode(secret || siteConfig.jwtSecret);
}

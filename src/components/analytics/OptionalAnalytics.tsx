"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GoogleMeasurementTags } from "@/components/analytics/GoogleMeasurementTags";
import { GoogleTagManagerBody, GoogleTagManagerHead } from "@/components/analytics/GoogleTagManager";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";
import { explicitCampaign } from "@/lib/google-measurement";
import { ANALYTICS_CONSENT_EVENT, analyticsConsentGranted, googleMeasurementAllowed, isPublicMeasurementPath } from "@/lib/analytics-consent";
import { META_PIXEL_ID, metaPixelInitScript } from "@/lib/meta-pixel";

/**
 * Optional statistics and ads tags. They stay unloaded until the visitor
 * accepts analytics cookies. The consent default in the document head remains denied.
 */
export function OptionalAnalytics() {
  // Re-evaluate the public-route guard on client navigation (e.g. login → services).
  usePathname();
  const [enabled, setEnabled] = useState(false);
  const [campaign] = useState(() =>
    typeof window !== "undefined" && isPublicMeasurementPath(window.location.pathname)
      ? explicitCampaign(window.location.search) : {}
  );

  useEffect(() => {
    const sync = () => setEnabled(analyticsConsentGranted());
    sync();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
  }, []);

  if (!enabled) return null;

  return (
    <>
      <YandexMetrika />
      {googleMeasurementAllowed() && (
        <>
          <GoogleMeasurementTags campaign={campaign} />
          <GoogleTagManagerHead />
          <GoogleTagManagerBody />
        </>
      )}
      {META_PIXEL_ID ? (
        <script dangerouslySetInnerHTML={{ __html: metaPixelInitScript(META_PIXEL_ID) }} />
      ) : null}
    </>
  );
}

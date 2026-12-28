"use client";

import { useEffect } from "react";
import { ANALYTICS_CONSENT_EVENT, isPublicMeasurementPath } from "@/lib/analytics-consent";
import { captureReferringSite, captureUtmFromUrl, referringSite } from "@/lib/utm";

export function UtmCapture() {
  useEffect(() => {
    const landing = window.location.pathname;
    if (!isPublicMeasurementPath(landing)) return;
    captureUtmFromUrl();
    // A user may opt in on a later screen. Keep just a fixed label in memory.
    // The consent guard inside captureReferringSite also checks the current route.
    const source = referringSite(document.referrer, window.location.search);
    const fallback = () => captureReferringSite(landing, source);
    fallback();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, fallback);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, fallback);
  }, []);
  return null;
}

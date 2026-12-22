"use client";

import { useEffect } from "react";
import { googleMeasurementAllowed } from "@/lib/analytics-consent";
import { GOOGLE_ADS_ID } from "@/lib/google-ads";
import { configureGoogleMeasurement } from "@/lib/google-measurement";

const candidate = process.env.NEXT_PUBLIC_GA4_ID?.trim();
const GA4_ID = candidate && /^G-[A-Za-z0-9]+$/.test(candidate) ? candidate : null;
const SCRIPT_ID = GA4_ID ?? GOOGLE_ADS_ID;
const configured = new Set<string>();

/**
 * The root consent bootstrap sets up the queue before hydration. Configure it
 * directly after opt-in, without a second injected inline script or a second
 * page_view on the initial render. Route changes use GoogleAnalyticsPageView.
 */
export function GoogleMeasurementTags() {
  useEffect(() => {
    if (!googleMeasurementAllowed() || typeof window.gtag !== "function") return;
    configureGoogleMeasurement(window.gtag, GA4_ID, GOOGLE_ADS_ID, configured);
    if (document.getElementById("bess-google-gtag-loader")) return;
    const script = document.createElement("script");
    script.async = true;
    script.id = "bess-google-gtag-loader";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + SCRIPT_ID;
    script.onerror = () => script.remove();
    document.head.appendChild(script);
  }, []);

  return null;
}

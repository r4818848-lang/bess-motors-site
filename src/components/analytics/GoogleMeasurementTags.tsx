"use client";

import { useEffect } from "react";
import { googleMeasurementAllowed } from "@/lib/analytics-consent";
import { GOOGLE_ADS_ID } from "@/lib/google-ads";
import { configureGoogleMeasurement } from "@/lib/google-measurement";

// Public GA4 stream verified against the workshop property. Never send live traffic to a test stream.
const GA4_ID = "G-R9KGSMJJSG";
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
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
    // A transient loader error must not create another config or duplicate page view.
    script.onerror = () => {
      script.remove();
      window.setTimeout(() => {
        if (!googleMeasurementAllowed() || document.getElementById(script.id)) return;
        const retry = document.createElement("script");
        retry.id = script.id;
        retry.async = true;
        retry.src = script.src;
        document.head.appendChild(retry);
      }, 3000);
    };
    document.head.appendChild(script);
  }, []);

  return null;
}

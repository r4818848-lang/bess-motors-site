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
    if (!googleMeasurementAllowed()) return;
    // Some mobile browsers discard the inline bootstrap. Restore only the
    // consented analytics queue, with no permissive advertising defaults.
    if (typeof window.gtag !== "function") {
      const w = window as Window & { dataLayer?: unknown[] };
      const queue = w.dataLayer ??= [];
      window.gtag = function (...args: unknown[]) {
        // gtag consumes an Arguments object rather than a plain array.
        if (args.length) queue.push(arguments);
      };
      window.gtag("consent", "default", {
        analytics_storage: "granted", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied",
      });
    }
    configureGoogleMeasurement(window.gtag, GA4_ID, GOOGLE_ADS_ID, configured);
    const id = "bess-google-gtag-loader";
    let retry: number | undefined;
    let active = true;
    function load(allowRetry = true) {
      if (!active || !googleMeasurementAllowed() || document.getElementById(id)) return;
      const script = document.createElement("script");
      script.async = true;
      script.id = id;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
      script.onerror = () => {
        script.remove();
        if (active && allowRetry) retry = window.setTimeout(() => load(false), 3000);
      };
      document.head.appendChild(script);
    }
    const online = () => load(false);
    load();
    window.addEventListener("online", online);
    return () => {
      active = false;
      window.clearTimeout(retry);
      window.removeEventListener("online", online);
    };
  }, []);

  return null;
}

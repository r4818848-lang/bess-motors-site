"use client";

import { useEffect } from "react";
import { ANALYTICS_CONSENT_EVENT } from "@/lib/analytics-consent";
import { captureReferringSite, captureUtmFromUrl } from "@/lib/utm";

export function UtmCapture() {
  useEffect(() => {
    captureUtmFromUrl();
    const landing = window.location.pathname;
    const fallback = () => {
      if (window.location.pathname === landing) captureReferringSite();
    };
    fallback();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, fallback);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, fallback);
  }, []);
  return null;
}

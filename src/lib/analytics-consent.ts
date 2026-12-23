/** Optional analytics and ads cookies. The value is only "granted" or "denied". */
export const ANALYTICS_CONSENT_KEY = "bess-cookie-consent";

export const ANALYTICS_CONSENT_EVENT = "bess-cookie-consent-change";

export type AnalyticsConsent = "granted" | "denied" | "unknown";

type ConsentStorage = { getItem(key: string): string | null };

export function readAnalyticsConsent(storage?: ConsentStorage | null): AnalyticsConsent {
  try {
    const store = storage ?? (typeof localStorage === "undefined" ? null : localStorage);
    if (!store) return "unknown";
    const value = store.getItem(ANALYTICS_CONSENT_KEY);
    if (value === "granted" || value === "denied") return value;
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function analyticsConsentGranted(storage?: ConsentStorage | null): boolean {
  return readAnalyticsConsent(storage) === "granted";
}

/** Never send local development, tests or preview visits to the workshop's Google property. */
export function isWorkshopHost(hostname: string): boolean {
  return hostname === "www.bess-motors.com" || hostname === "bess-motors.com";
}

export function isPublicMeasurementPath(path: string): boolean {
  return !/^\/(?:api|admin|crm|cabinet|mechanic|sign|sms|status|login|telegram|referral)(?:\/|$)/i.test(path);
}

export function googleMeasurementAllowed(): boolean {
  return typeof window !== "undefined" && isWorkshopHost(window.location.hostname) && isPublicMeasurementPath(window.location.pathname ?? "/") && analyticsConsentGranted();
}

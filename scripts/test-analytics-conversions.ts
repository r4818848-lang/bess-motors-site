import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { publicAnalyticsParams, safeGtagEventParams } from "../src/lib/gtag";
import { claimAcceptedLead, planThankYouConversions, conversionDedupeKey, claimConversionSlot } from "../src/lib/conversion-count";

import { isPublicMeasurementPath, googleMeasurementAllowed, isWorkshopHost, readAnalyticsConsent } from "../src/lib/analytics-consent";
import { configureGoogleMeasurement, explicitCampaign } from "../src/lib/google-measurement";

for (const host of ["127.0.0.1", "localhost", "bess-motors-site.vercel.app", "www.bess-motors.com.invalid", "crm.bess-motors.com"]) {
  assert.equal(isWorkshopHost(host), false, host);
}
for (const host of ["www.bess-motors.com", "bess-motors.com"]) assert.ok(isWorkshopHost(host));
assert.equal(readAnalyticsConsent({ getItem: () => "denied" }), "denied");
assert.equal(readAnalyticsConsent({ getItem: () => "granted" }), "granted");
assert.equal(readAnalyticsConsent({ getItem: () => { throw new Error("storage blocked"); } }), "unknown");
const mockStorage = { getItem: () => "denied" };
const mockLocation = { hostname: "www.bess-motors.com" };
assert.equal(googleMeasurementAllowed(), false);
try {
  Object.defineProperty(globalThis, "window", { value: { location: mockLocation }, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: mockStorage, configurable: true });
  assert.equal(googleMeasurementAllowed(), false);
  mockStorage.getItem = () => "granted";
  assert.equal(googleMeasurementAllowed(), true);
  mockLocation.hostname = "127.0.0.1";
  assert.equal(googleMeasurementAllowed(), false);
} finally {
  Reflect.deleteProperty(globalThis, "window");
  Reflect.deleteProperty(globalThis, "localStorage");
}
const measured: unknown[][] = [];
assert.deepEqual(explicitCampaign("?utm_source=google-gmb&utm_medium=organic&utm_campaign=wlochy_mechanika&phone=hidden"), {
  campaign_source: "google-gmb", campaign_medium: "organic", campaign_name: "wlochy_mechanika"
});
assert.deepEqual(explicitCampaign("?utm_source=google&utm_medium=cpc&gbraid=synthetic"), {});
assert.deepEqual(explicitCampaign("?utm_source=not%40public.test&utm_medium=referral"), {});
assert.deepEqual(explicitCampaign("?utm_source=google-gmb&utm_medium=organic&utm_campaign=A123456789"), {
  campaign_source:"google-gmb", campaign_medium:"organic"
});
const configured = new Set<string>();
for (let mount = 0; mount < 2; mount++) {
  configureGoogleMeasurement((...args) => { measured.push(args); }, "G-EXAMPLE123", "AW-1234567", configured);
}
assert.equal(measured.length, 3);
assert.equal(measured[0]?.[0], "js");
assert.deepEqual(measured.slice(1), [
  ["config", "G-EXAMPLE123", { send_page_view: true }],
  ["config", "AW-1234567"],
]);

for (const path of ["/crm/orders", "/sign/example", "/cabinet", "/telegram/calendar", "/api/booking"]) {
  assert.equal(isPublicMeasurementPath(path), false);
}
for (const path of ["/", "/booking/thank-you", "/cennik", "/mechanik-warszawa-wlochy"]) {
  assert.equal(isPublicMeasurementPath(path), true);
}
assert.deepEqual(publicAnalyticsParams({ message: "private", notes: "private", full_name: "private", content_name: "+48 111 222 333", source: "WAUZZZAABBCCDDEEF" }), {});
const sample = { phone: "+48791257229", vin: "WAUZZZ12345678901", email: "name@example.com", content_name: "booking_header", source: "site", misc: "1234567890" };
assert.deepEqual(publicAnalyticsParams(sample), { content_name: "booking_header", source: "site" });
assert.deepEqual(safeGtagEventParams("click_phone", sample), { content_name: "booking_header", source: "site" });

const destination = "AW-18182816065/Booked_2026";
assert.equal(publicAnalyticsParams({ send_to: destination }).send_to, undefined, "generic PII scrubber stays strict");
assert.equal(safeGtagEventParams("conversion", { send_to: destination, event_label: "thank_you_page", phone: "+48791257229" }).send_to, destination);
assert.equal(safeGtagEventParams("conversion", { send_to: destination, event_label: "thank_you_page", phone: "+48791257229" }).phone, undefined);
assert.equal(safeGtagEventParams("booking_request_submit_success", { send_to: destination }).send_to, undefined, "the Ads routing escape must be conversion-only");
for (const invalid of ["AW-18182816065/abc@example.com", "AW-18182816065", "G-123456", "AW-18182816065/123 456", "AW-18182816065/abc?phone=123456789"]) {
  assert.equal(safeGtagEventParams("conversion", { send_to: invalid }).send_to, undefined, "invalid Ads destination: " + invalid);
}

const booking = planThankYouConversions({kind: "booking", submittedAt: "2026-11-18T09:00:00.000Z"}, true);
assert.deepEqual(booking, ["booking_request_submit_success", "google_ads_booking", "meta_schedule"]);
assert.deepEqual(planThankYouConversions({kind: "booking", submittedAt: "2026-11-18T09:00:00.000Z"}, false), []);
assert.deepEqual(planThankYouConversions({kind: "call", submittedAt: "2026-11-18T09:00:00.000Z"}, true), ["callback_submit_success", "meta_lead"]);
const seen = new Map<string, string>();
const storage = {getItem: (key: string) => seen.get(key) ?? null, setItem: (key: string, value: string) => {seen.set(key, value)}};
const key = conversionDedupeKey("booking", "2026-11-18T09:00:00.000Z");
assert.equal(claimConversionSlot(key, storage), true);
assert.equal(claimConversionSlot(key, storage), false, "a thank-you refresh cannot count a second booking");
const phoneOnlyForm = readFileSync("src/components/booking/PhoneOnlyBookingForm.tsx", "utf8");
assert.doesNotMatch(phoneOnlyForm, /data-fbq-track="Lead"/, "button clicks must not be reported as successful leads");
assert.match(phoneOnlyForm, /router\.push\(THANK_YOU_PATH\)/, "successful form still redirects to conversion-deduplicating thank-you page");
const bootstrap = readFileSync("src/components/analytics/OptionalAnalytics.tsx", "utf8");
assert.match(bootstrap, /<GoogleMeasurementTags campaign=\{campaign\}\s*\/>/, "one direct Google measurement bootstrap after consent");
assert.doesNotMatch(bootstrap, /<GoogleAdsTag\s*\/>|<GoogleAnalytics\s*\/>/, "do not mount duplicate direct gtag loaders");
console.log("analytics lead events, PII guard and Ads destination checks passed");

Object.defineProperty(globalThis, "sessionStorage", { value: storage, configurable: true });
try {
  const receipt = "c802bc69-3a6e-4027-a891-a47be6d6c3e1";
  const plans = [receipt, receipt, null, undefined].map((id, i) =>
    planThankYouConversions({ kind: "booking", submittedAt: new Date(i).toISOString() }, claimAcceptedLead(id, "booking")));
  assert.deepEqual(plans, [booking, [], [], []]);
  assert.equal(claimAcceptedLead("not-a-receipt", "call"), false);
} finally {
  Reflect.deleteProperty(globalThis, "sessionStorage");
}

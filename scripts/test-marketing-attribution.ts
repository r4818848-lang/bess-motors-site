import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { referringSite, classifyAiReferral, normalizeMarketingAttribution, safeLandingPath } from "../src/lib/utm";
import { mergeStoredDb } from "../src/lib/store";
import { acceptWebsiteInquiry } from "../src/lib/service-leads";

assert.equal(referringSite("https://www.google.pl/search?q=private", ""), "google");
assert.equal(referringSite("https://www.cylex-polska.pl/firmy/123", ""), "cylex");
assert.equal(referringSite("https://maps.apple.com/", ""), "apple_maps");
assert.equal(referringSite("https://www.biznes-top.pl/warszawa/", ""), "biznes_top");
assert.equal(referringSite("https://mechanikbezsciemy.pl/", "?gclid=synthetic"), null);
for (const path of ["https://google.com.invalid/", "http://www.google.com/", "https://www.bess-motors.com/", "invalid"]) {
  assert.equal(referringSite(path, ""), null);
}
for (const search of ["?utm_source=google-gmb", "?partner=test", "?msclkid=x", "?gclid=x", "?gbraid=x", "?wbraid=x", "?gad_source=1"]) {
  assert.equal(referringSite("https://google.com/", search), null);
}
const tagged = normalizeMarketingAttribution({
  utmSource: "google-gmb",
  utmMedium: "organic",
  utmCampaign: "winter_tires_2026",
  landingPage: "https://www.bess-motors.com/wymiana-opon-warszawa?phone=123456789&vin=WAUZZZ12345678901",
  clientName: "Hidden Person",
});
assert.deepEqual(tagged, {
  utmSource: "google-gmb",
  utmMedium: "organic",
  utmCampaign: "winter_tires_2026",
  utmContent: undefined,
  utmTerm: undefined,
  landingPage: "/wymiana-opon-warszawa",
});
assert.equal(safeLandingPath("/booking?phone=500600700&vin=WAUZZZ12345678901"), "/booking");
assert.equal(safeLandingPath("https://attack.example/booking?utm_source=google"), undefined);
assert.equal(classifyAiReferral("https://chatgpt.com/c/secret-user-conversation"), "chatgpt");
assert.equal(classifyAiReferral("https://www.perplexity.ai/search?q=VIN"), "perplexity");
assert.equal(classifyAiReferral("https://gemini.google.com/app/123"), "gemini");
assert.equal(classifyAiReferral("https://claude.ai/chat/123"), "claude");
assert.equal(classifyAiReferral("https://chatgpt.com.evil.example/"), null);
assert.equal(classifyAiReferral("https://www.google.com/search?q=mechanik"), null, "Google search must not be falsely labeled AI");
assert.equal(normalizeMarketingAttribution({ utmSource: "someone@example.com" }), null);
assert.equal(normalizeMarketingAttribution({ utmSource: "phone123456789" }), null);
assert.equal(normalizeMarketingAttribution({ utmSource: "<script>alert(1)</script>" }), null);
assert.equal(normalizeMarketingAttribution({ utmSource: "chatgpt", utmMedium: "referral", landingPage: "/booking" })?.utmSource, "chatgpt");

const db = mergeStoredDb({ leads: [], callRequests: [] });
const now = new Date("2026-11-18T12:30:00Z");
const input = {
  clientRequestId: "marketing-source-once",
  phone: "+48111222333",
  name: "Test client",
  serviceLabel: "Wymiana opon",
  source: "contacts_form",
  sourceUrl: "/contacts",
  marketing: tagged ?? undefined,
};
const first = acceptWebsiteInquiry(db, input, now, []);
assert.equal(first.created, true);
assert.equal(first.lead.marketing?.utmSource, "google-gmb");
assert.equal(first.lead.marketing?.landingPage, "/wymiana-opon-warszawa");
assert.equal(db.callRequests.length, 1);
assert.equal(db.callRequests[0].marketing?.utmSource, "google-gmb");
assert.equal(first.lead.source, "contacts_form", "form type and marketing channel remain separate");
const replay = acceptWebsiteInquiry(db, input, new Date(now.getTime() + 10_000), []);
assert.equal(replay.created, false);
assert.equal(db.leads.length, 1);
assert.equal(db.callRequests.length, 1);

const api = readFileSync("src/app/api/call-request/route.ts", "utf8");
assert.match(api, /marketing: normalizeMarketingAttribution\(body\.marketing\)/);
assert.match(api, /safeLandingPath\(body\.sourceUrl\)/);
const bookingApi = readFileSync("src/app/api/appointments/route.ts", "utf8");
assert.match(bookingApi, /apt\.marketing = normalizeMarketingAttribution\(apt\.marketing\)/);
assert.match(bookingApi, /marketing: apt\.marketing/);
const contactForm = readFileSync("src/app/contacts/page.tsx", "utf8");
assert.match(contactForm, /marketing: getStoredAttribution\(\)/);
const callAction = readFileSync("src/lib/booking-actions.ts", "utf8");
assert.match(callAction, /marketing: getStoredAttribution\(\)/);
assert.doesNotMatch(callAction, /sourceUrl: typeof window !== "undefined" \? window\.location\.href/);
console.log("marketing attribution: sanitized, persisted, deduplicated and private paths verified");

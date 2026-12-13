# Technical SEO and measurement QA — 2026-12-13

Scope: follow-up to the owner's SEO video transcript and 30-day intensive. No extra paid checks; do not merge to production automatically.

## Evidence

- Search Console via Windsor, read 2026-12-13: `https://www.bess-motors.com/sitemap.xml`, last downloaded 2026-12-11 07:06 UTC, 127 submitted URLs, zero reported errors and warnings. Submitted URLs are not indexed URLs. Subsequent URL Inspection via OpenSEO checked 40 selected URLs: 23 indexed and 17 not indexed, including 8/18 indexed customization pages. This is a sample, not the whole site's index coverage. Do not resubmit a healthy sitemap merely to inflate activity.
- Previous GA4 pull (27 Nov–11 Dec, property 539374528): 55 page_view, all hostname 127.0.0.1, measurement ID G-R9KGSMJJSG; no named target events returned. Source of local traffic not proven. The existing consent smoke test granted consent and permitted requests to live third-party trackers, a concrete contamination risk. The revised test blocks those requests and checks the click_phone queue locally, without dialing a number or submitting a lead. It does not prove a live GA4 event was received. Production analytics configuration remains unchanged.
- Production URL access from audit environment failed (DNS). Previous Lighthouse report dated 11 Nov is laboratory data from localhost, not current field data. Do not infer the latest mobile score or claim improvement from code edits. Source: docs/seo-sprint-4-performance.md.
- About page contained explicit tuning claims and unsupported certification/brand-quality claims in localized text, contrary to confirmed service scope. Replaced with accurate workshop description in PL/RU/EN/UK; display verified address, contact and existing service routes. H1 no longer starts at opacity 0. About lastmod updated.

## Remaining release gates

1. PR #98 (tyre links) and #99 (enhancement FAQ) are separate, do not duplicate them. This PR also repairs localized copy on three existing service pages; it does not duplicate the tyre-link or customization changes.
2. Run dependency audit, unit tests, Playwright and Vercel Preview. No bypass or fabricated leads.
3. For live performance, use PageSpeed Insights mobile and desktop on /, /wulkanizacja-warszawa, /wymiana-opon-warszawa, /wymiana-oleju, /hamulce, /booking and priority personalization pages. Record the date, deployment SHA, lab LCP/CLS/TBT and field LCP/INP/CLS where CrUX is available; TBT is not INP. Compare at least three equivalent lab runs. Preserve video design, consent and first-click booking.
4. For analytics, property editor checks Web stream ID and published GTM container in Tag Assistant; check that production domain matches stream and consent stays denied until accepted. Inspect network and DebugView for genuine, authorized test interactions; avoid fake bookings and actual phone/WhatsApp sends. Do not change ad conversion goals, GTM or cookie consent without approval. Use production-hostname filters in reports; do not delete historic data.
5. For indexing, use Search Console URL Inspection for priority routes; verify canonical URL, status and live crawl. Check actual sitemap response and first HTML independently. Never infer index coverage from impressions or submitted counts alone.
6. Owner confirmed registration on Cylex. Listing publication and backlink still unverified. Check existing cards before registering on Panorama Firm, pkt.pl and DobryMechanik; no paid listing or duplicate accounts.
7. For original cases, require evidence of completed repair, verified photos (no plates, VIN, identifiable customers), factual diagnosis and actual scope, permission to publish prices. Use existing private case workflow and approved galleries; no invented examples or claims.

## Current limitations

No new live Lighthouse run, GA4 DebugView validation, directory publication verification or verified new case photographs available in this audit. No changes to prices, CRM, booking, public consent, advertising, secrets, or production hosting.

## Follow-up verification and targeted repairs

- GA4 Admin read via OpenSEO confirms one web stream, G-R9KGSMJJSG, default URI https://www.bess-motors.com/, property 539374528. Twelve key events are configured; none of booking_request_submit_success, vin_quote_submit_success, click_phone or click_whatsapp is among them. This is a configuration gap, not proof that no leads exist. No Ads goals or GA settings changed.
- Windsor report for 14 Nov–11 Dec: production hostname www.bess-motors.com recorded 145 page_view, 49 session_start, 1 successful booking event, 1 successful VIN quote event, 2 phone clicks and 1 WhatsApp click. Localhost recorded 265 page_view; three Vercel hosts recorded 107 page_view together. The narrower 27 Nov–11 Dec report recorded only 55 localhost page_view. Hence production tracking worked earlier but no later production traffic was returned. Exact cause remains unverified. Report production hostname separately and retain historical data.
- Corrected 38 localized text fields on filter and brake-pad landings (EN/UK), including truncated answers and unclear translations. Clarified the existing promotional brake labour conditions and the puncture cost FAQ from the shared tariff; corrected advice on a rapidly deflating tyre. No numeric prices changed. Updated lastmod only on these three URLs and About. Added tests for FAQ completeness and unchanged indexability.
- Prior PR #100 revision 62187d0 passed unit, dependency-security and E2E; newer commits require new tests. No production merge or release.
- Prioritize existing /naprawa-opon-warszawa and /mechanik-warszawa-wlochy for manual Google recrawl after approved release. Do not use Google's Indexing API for ordinary service pages. URL Inspection API is read-only. The canonical /klimatyzacja is indexed; do not create another AC page merely to capture queries.

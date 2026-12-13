# Technical SEO and measurement QA — 2026-12-13

Scope: follow-up to the owner's SEO video transcript and 30-day intensive. No extra paid checks; do not merge to production automatically.

## Evidence

- Search Console via Windsor, read 2026-12-13: `https://www.bess-motors.com/sitemap.xml`, last downloaded 2026-12-11 07:06 UTC, 127 submitted URLs, zero reported errors and warnings. Submitted URLs are not indexed URLs; current URL Inspection requires separate access. Do not resubmit a healthy sitemap merely to inflate activity.
- Previous GA4 pull (27 Nov–11 Dec, property 539374528): 55 page_view, all hostname 127.0.0.1, measurement ID G-R9KGSMJJSG; no named target events returned. Source of local traffic not proven. The existing consent smoke test granted consent and permitted requests to live third-party trackers, a concrete contamination risk. The revised test blocks those requests and checks the click_phone queue locally, without dialing a number or submitting a lead. It does not prove a live GA4 event was received. Production analytics configuration remains unchanged.
- Production URL access from audit environment failed (DNS). Previous Lighthouse report dated 11 Nov is laboratory data from localhost, not current field data. Do not infer the latest mobile score or claim improvement from code edits. Source: docs/seo-sprint-4-performance.md.
- About page contained explicit tuning claims and unsupported certification/brand-quality claims in localized text, contrary to confirmed service scope. Replaced with accurate workshop description in PL/RU/EN/UK; display verified address, contact and existing service routes. H1 no longer starts at opacity 0. Only /about lastmod updated.

## Remaining release gates

1. PR #98 (tyre links) and #99 (enhancement FAQ) are separate, do not duplicate them. This PR changes About and test isolation only.
2. Run dependency audit, unit tests, Playwright and Vercel Preview. No bypass or fabricated leads.
3. For live performance, use PageSpeed Insights mobile and desktop on /, /wulkanizacja-warszawa, /wymiana-opon-warszawa, /wymiana-oleju, /hamulce, /booking and priority personalization pages. Record the date, deployment SHA, lab LCP/CLS/TBT and field LCP/INP/CLS where CrUX is available; TBT is not INP. Compare at least three equivalent lab runs. Preserve video design, consent and first-click booking.
4. For analytics, property editor checks Web stream ID and published GTM container in Tag Assistant; check that production domain matches stream and consent stays denied until accepted. Inspect network and DebugView for genuine, authorized test interactions; avoid fake bookings and actual phone/WhatsApp sends. Do not change ad conversion goals, GTM or cookie consent without approval. Use production-hostname filters in reports; do not delete historic data.
5. For indexing, use Search Console URL Inspection for priority routes; verify canonical URL, status and live crawl. Check actual sitemap response and first HTML independently. Never infer index coverage from impressions or submitted counts alone.
6. Owner confirmed registration on Cylex. Listing publication and backlink still unverified. Check existing cards before registering on Panorama Firm, pkt.pl and DobryMechanik; no paid listing or duplicate accounts.
7. For original cases, require evidence of completed repair, verified photos (no plates, VIN, identifiable customers), factual diagnosis and actual scope, permission to publish prices. Use existing private case workflow and approved galleries; no invented examples or claims.

## Current limitations

No new live Lighthouse run, URL Inspection result, GA4 DebugView validation, directory publication verification or verified new case photographs available in this audit. No changes to prices, CRM, booking, public consent, advertising, secrets, or production hosting.

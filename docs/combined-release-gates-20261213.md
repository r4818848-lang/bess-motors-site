# Combined release gates — PR 110

No merge or production data write is authorized by this document.

- Private order photos: code and synthetic tests are separate from Storage provisioning. Apply the reviewed private-bucket draft only to an isolated test project before any production activation. Never use public URLs, real customer photos, or an exposed service-role key. HEIC, retention/cleanup, migration of old attachments and real device upload remain to verify.
- Scheduler: existing live read-only board, two lifts and two mechanic records are not proof of available shifts or UDT. The owner must confirm active mechanics, actual days/hours, breaks, vacations, available resources and lift permits. Keep all write gates closed until the transactional ledger is validated.
- iCloud: new production credential was deployed, but real discovery still returned HTTP 401. Confirm BESS_ICLOUD_USER is the Apple Account used when creating the app password. This revision normalizes pasted config, restricts transport to CalDAV hosts and logs only status, method and endpoint categories; it does not claim successful authorization. Do not copy credential values to logs or Git. Review the dedicated calendar, then test in a separate controlled session before claiming live exchange.
- GA4: the existing canonical successful-submission events must be registered as key events in the property Admin. Do not count open-form or click events as completed bookings, or double-count an Ads goal. Returning consent is queued before events and revocation sends denied; no synthetic live leads or conversions. Verify DebugView after authorized configuration.
- Google indexing: 129 advertised canonical URLs passed technical sitemap audit on the previous PR revision. This does not imply Google indexed all 129. Inspect actual Search Console statuses.
- Speed: the downloaded CI lab results are localhost/no throttling with external collectors blocked, not field Core Web Vitals. Compare production and approved preview with identical settings; compare post-release field data separately.
- Advertising: costs from Meta are real; CRM has no confirmed paid-order campaign attribution in the examined period. Do not infer customer source from names, phone or clicks. Margins based on known costs are not net profit.
- Passwords: removed bundled staff passwords from code; previous values remain in Git history and must be treated as potentially compromised. Rotate on the service owner's secure interfaces, invalidate appropriate sessions, verify staff access, and migrate any remaining plaintext CRM credential. No actual password or session rotation was performed by this branch.
- Dependencies: the separate candidate job generates pinned package files in temporary storage, installs without lifecycle scripts and reports both audits. It never writes to the branch. Review and apply the lockfiles only after inspecting exact resolved versions, integrity, sources and audit output; rerun complete CI. Existing dependency-security gate is not weakened.

- Private-photo release gate update: add the real local Supabase Auth/Storage HTTP test (no cloud resources); successful RLS tests alone do not prove application authorization. Full staff CRM snapshots currently expose user credential fields and allow assignment/identity mutation, so the pilot must remain disabled until these access boundaries are hardened and tested. Keep production off and do not call the legacy snapshot behavior secure.

## Unified acceptance revision

The final isolated CI gate `system-acceptance` requires all five constituent jobs:
dependency audit (zero findings, complete reports), unit and synthetic RLS,
real disposable Supabase Storage/Auth HTTP, real disposable PostgreSQL scheduler
ledger/schema/handler tests, and desktop/mobile browser tests including SEO and
lab timing. The three transactional scheduler scripts run against a dedicated
local runner database; no hosted database credentials or real customer copy.
The standalone iCloud read-only probe checks credentials and a unique BESS MOTORS
calendar without CRM writes or calendar event writes. Its automated test uses
synthetic responses and explicitly rejects DAV write methods.

Separate live acceptance is still mandatory. The CI gate must not be interpreted
as a production-release approval or evidence of live iCloud, GA4, paid orders,
field performance, physical device upload, verified client enrollment,
revocation of old sessions, actual staff shifts or equipment permits.
The owner must establish and document those real-world facts using authorized
interfaces, never by inventing records or sending fake live conversions.

Production and private-photo/scheduler write switches remain unchanged. No
actual secret, personal data, live connector report or internal account
identifier is committed to this public repository.

## Staff JWT credential binding

The next candidate binds hosted staff sessions to a domain-separated HMAC of the current credential and identity. Admin validation uses the server-configured identity; mechanic validation reads only the current user directory via the server REST API, without a cached authorization decision. Old unbound hosted staff tokens require a fresh login after deployment. Password changes, deletion, or changes to the bound identity invalidate previous tokens on subsequent validation; refresh cannot upgrade an old token to a new credential. Credential values and MAC keys never enter browser CRM snapshots. The isolated local REST/Storage test exercises actual staff login, password rotation, subsequent protected access, refresh, re-login and removal. Do not treat this as revocation of separate Telegram sessions or all client tokens, or as cancellation of an already authorized in-flight request. Existing production passwords are unchanged, and the owner must coordinate the real rotation and re-login before activation. Test the production configuration and the staff workflow before deployment.

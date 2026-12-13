# Private work-order photo pilot

Disabled by default. This PR must not create a bucket, upload real data or change production environment variables. The old attachment behavior remains when the pilot is off. New private photos are supported in an already saved CRM order (save a new order before adding photos) and in the authenticated Telegram client photo flow. JPEG, PNG, WebP up to 4 MiB, at most 100 private photos per order. HEIC is not yet supported; choose JPEG on iPhone. The server validates raster dimensions, decodes and re-encodes JPEG without copying metadata.

Private Storage bucket: `work-order-private-photos`. New CRM attachments contain metadata only, never a public URL or inline data. The authenticated read route checks current ownership, current mechanic assignment, and the original photo owner for a client. No access on preview. No automatic public-gallery publication, no automatic messages, no existing-photo migration or deletion. A stale browser save cannot erase or forge the private references. Order reassignment does not transfer a prior client's photo to another client. Failed/ambiguous writes can leave private orphan objects; implement and review a retention/cleanup workflow before enabling at scale. Keep existing attachments and backups until migration/deletion policies have been reviewed.

## Activation gate

1. Use a separate test Supabase project (never a production CRM copy with personal data unless appropriately sanitized). Verify the free storage quota, RLS and service-role access. Apply the reviewed draft `supabase/drafts/private-work-order-photos.sql` only there. Test with synthetic staff, clients, and orders, including unauthorized direct Storage requests, cross-order read, retries, expired sessions, and a failed CRM CAS.
2. Run the full CI. Confirm the preview has no write access. Verify Android and iPhone image upload and decoding using synthetic photos in the isolated local environment.
3. Before production, obtain approval for the bucket, RLS policies and backup. Confirm that there is no public policy granting access to the private bucket. Enable the two explicit settings only after this verification: server `WORK_ORDER_PRIVATE_PHOTOS=production` and build-time `NEXT_PUBLIC_WORK_ORDER_PRIVATE_PHOTOS=true`. No new paid service is required by this code, but actual quota must be checked.
4. To stop new uploads, disable both flags and rebuild. Previously stored photos still require authenticated reads; do not make the bucket public or delete it on rollback. Do not use the historical public URL helper for these photos.

Tests use an injected storage and CRM transport, not real customer data. Passing CI does not establish a live private bucket or live integration.

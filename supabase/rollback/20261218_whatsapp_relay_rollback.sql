-- Rollback for 20261218120000_whatsapp_inbound_dedup.sql and 20261218130000_whatsapp_inbox_relay.sql.
-- Both migrations only add tables; dropping them does not touch crm_store, appointments or any other data.
-- Before running: set WHATSAPP_INBOUND_MODE to empty on Vercel (or redeploy the previous commit),
-- otherwise the webhook answers 500 and Meta keeps retrying.
begin;
drop table if exists public.whatsapp_inbox;
drop table if exists public.whatsapp_inbound_messages;
commit;

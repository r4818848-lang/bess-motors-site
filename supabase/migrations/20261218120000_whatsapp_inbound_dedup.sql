-- WhatsApp Cloud API retries webhooks; each inbound message id (wamid) must be handled once.
-- Server-only table: RLS on, no policies, so only the service role (Vercel server) can use it.
create table if not exists public.whatsapp_inbound_messages (
  id text primary key,
  received_at timestamptz not null default now()
);

alter table public.whatsapp_inbound_messages enable row level security;

create index if not exists whatsapp_inbound_messages_received_at_idx
  on public.whatsapp_inbound_messages (received_at);

comment on table public.whatsapp_inbound_messages is
  'Processed WhatsApp inbound message ids (dedup of Meta webhook retries). Rows older than 30 days may be deleted.';

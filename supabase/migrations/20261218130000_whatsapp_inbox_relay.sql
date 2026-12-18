-- WhatsApp relay inbox for the BESS AI receptionist (WHATSAPP_INBOUND_MODE=relay).
-- Additive only: new table, no change to crm_store, appointments or any existing object.
-- Server-only: RLS on and no policies, so only the service role (Vercel server) can read or write.
-- Rollback: supabase/rollback/20261218_whatsapp_relay_rollback.sql
create table if not exists public.whatsapp_inbox (
  id text primary key,
  kind text not null check (kind in ('message', 'echo')),
  phone_number_id text,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  done_at timestamptz
);

alter table public.whatsapp_inbox enable row level security;

create index if not exists whatsapp_inbox_pending_idx
  on public.whatsapp_inbox (received_at) where done_at is null;

comment on table public.whatsapp_inbox is
  'Inbound WhatsApp messages stored once per Meta message id; the receptionist acknowledges them with done_at. Processed rows older than 30 days may be deleted.';

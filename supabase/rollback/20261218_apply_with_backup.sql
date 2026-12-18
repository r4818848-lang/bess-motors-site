-- BESS MOTORS, 18.12.2026: backup + WhatsApp migrations. Run once in Supabase > SQL Editor (production project).
-- Safe to run again: every statement is "if not exists". Nothing existing is changed or deleted.
-- Rollback: supabase/rollback/20261218_whatsapp_relay_rollback.sql (drops only the two new tables).

begin;

-- 1. Backup copies of the CRM tables inside the same database (server-only: RLS on, no policies).
create table if not exists public.backup_20261218_crm_store as table public.crm_store;
create table if not exists public.backup_20261218_appointments as table public.appointments;
alter table public.backup_20261218_crm_store enable row level security;
alter table public.backup_20261218_appointments enable row level security;
comment on table public.backup_20261218_crm_store is 'Backup before WhatsApp relay migration (18.12.2026). Safe to drop after a successful week.';
comment on table public.backup_20261218_appointments is 'Backup before WhatsApp relay migration (18.12.2026). Safe to drop after a successful week.';

-- 2. supabase/migrations/20261218120000_whatsapp_inbound_dedup.sql
create table if not exists public.whatsapp_inbound_messages (
  id text primary key,
  received_at timestamptz not null default now()
);
alter table public.whatsapp_inbound_messages enable row level security;
create index if not exists whatsapp_inbound_messages_received_at_idx on public.whatsapp_inbound_messages (received_at);

-- 3. supabase/migrations/20261218130000_whatsapp_inbox_relay.sql
create table if not exists public.whatsapp_inbox (
  id text primary key,
  kind text not null check (kind in ('message', 'echo')),
  phone_number_id text,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  done_at timestamptz
);
alter table public.whatsapp_inbox enable row level security;
create index if not exists whatsapp_inbox_pending_idx on public.whatsapp_inbox (received_at) where done_at is null;

commit;

-- 4. Check: backup row counts equal the originals; new tables exist with RLS on.
select 'crm_store' t, (select count(*) from public.crm_store) original, (select count(*) from public.backup_20261218_crm_store) backup
union all
select 'appointments', (select count(*) from public.appointments), (select count(*) from public.backup_20261218_appointments);
select relname, relrowsecurity from pg_class where relname in ('whatsapp_inbox', 'whatsapp_inbound_messages') order by relname;

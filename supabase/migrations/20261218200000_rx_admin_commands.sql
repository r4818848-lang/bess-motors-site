-- AI administrator in the main bot (@BessMotors_bot): owner button presses and typed answers are queued here by the
-- site webhook; the local AI receptionist reads them through /api/internal/receptionist (op=ai_cmds) and answers
-- through op=owner_notify. Service role only (RLS on, no policies).
create table if not exists public.rx_admin_commands (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  message_id bigint,
  data text,
  text text,
  await jsonb,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists rx_admin_commands_pending on public.rx_admin_commands (created_at) where done_at is null;
alter table public.rx_admin_commands enable row level security;

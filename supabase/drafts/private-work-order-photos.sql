-- Draft only. Do not execute against production until isolated storage, RLS,
-- authenticated upload/read, backup, quota, and rollback checks are approved.
begin;
do $$
begin
  if exists (select 1 from storage.buckets where id='work-order-private-photos') then
    raise exception 'private photo bucket already exists; inspect configuration first';
  end if;
  if not exists (select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
                 where n.nspname='storage' and c.relname='objects' and c.relrowsecurity) then
    raise exception 'Storage object RLS must already be enabled';
  end if;
end $$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work-order-private-photos','work-order-private-photos',false,4194304,array['image/jpeg']);
-- Restrictive: existing permissive policies for other buckets cannot expose this bucket.
create policy "deny_direct_work_order_photo_access"
on storage.objects as restrictive for all to anon, authenticated
using (bucket_id <> 'work-order-private-photos')
with check (bucket_id <> 'work-order-private-photos');
commit;

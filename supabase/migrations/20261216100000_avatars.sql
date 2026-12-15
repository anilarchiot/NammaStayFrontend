-- Profile photos for team members (u/<user id>.jpg) and guests (g/<guest id>.jpg).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists avatars_read on storage.objects;
create policy avatars_read on storage.objects for select
  using (bucket_id = 'avatars');

-- Everyone may only write their own user photo; signed-in staff may set guest photos.
drop policy if exists avatars_insert on storage.objects;
create policy avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (
    name = 'u/' || auth.uid()::text || '.jpg' or name like 'g/%.jpg'));

drop policy if exists avatars_update on storage.objects;
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (
    name = 'u/' || auth.uid()::text || '.jpg' or name like 'g/%.jpg'));

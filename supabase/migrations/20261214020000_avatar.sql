-- Foto de perfil del cliente: bucket público "avatares", ruta <user_id>/<uuid>.webp.

alter table public.profiles add column avatar_path text;
-- El cliente puede cambiar su propia foto (la política "perfil propio: editar" limita a su fila).
grant update (avatar_path) on public.profiles to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- Cada usuario sólo escribe en su carpeta (primer segmento de la ruta = su id).
create policy "avatares: subir la propia" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatares: cambiar la propia" on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatares: borrar la propia" on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

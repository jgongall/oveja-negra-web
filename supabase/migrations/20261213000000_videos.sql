-- Videos de la página /videos: reels de Instagram (enlace) o archivos subidos al bucket "videos".

create table public.videos (
  id bigint generated always as identity primary key,
  title text not null default '',
  instagram_code text,          -- código del reel (instagram.com/reel/<código>/); se valida en el servidor
  video_path text,              -- ruta dentro del bucket "videos"
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint videos_con_fuente check (instagram_code is not null or video_path is not null),
  constraint videos_codigo_valido check (instagram_code is null or instagram_code ~ '^[A-Za-z0-9_-]{5,40}$')
);

alter table public.videos enable row level security;
create policy "videos: leer activos" on public.videos for select using (active or public.is_admin());
create policy "videos: admin" on public.videos for all using (public.is_admin()) with check (public.is_admin());

-- 50 MB es el máximo por archivo del plan gratuito de Supabase.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'video/webm', 'video/quicktime']);

create policy "videos: admin sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and public.is_admin());
create policy "videos: admin edita" on storage.objects for update to authenticated
  using (bucket_id = 'videos' and public.is_admin());
create policy "videos: admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and public.is_admin());

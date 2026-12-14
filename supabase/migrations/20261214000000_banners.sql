-- Diapositivas del carrusel de la portada, editables desde /admin/banners.

create table public.banners (
  id bigint generated always as identity primary key,
  badge text not null default '',          -- etiqueta pequeña sobre el título (vacía = sin etiqueta)
  title text not null,
  text text not null default '',
  image text not null,                     -- ruta del sitio ("/marca/...") o ruta dentro del bucket "banners"
  alt text not null default '',
  href text not null default '/tienda',    -- sólo rutas internas (se valida en el servidor)
  cta text not null default 'Ir a la tienda',
  bg text not null default 'rosa' check (bg in ('rosa', 'oliva', 'crema')),
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.banners enable row level security;
create policy "banners: leer activos" on public.banners for select using (active or public.is_admin());
create policy "banners: admin" on public.banners for all using (public.is_admin()) with check (public.is_admin());

-- Las diapositivas que estaban fijas en el código.
insert into public.banners (badge, title, text, image, alt, href, cta, bg, position) values
  ('Ropa para perritos y gatitos', 'Que tu regalón luzca su personalidad',
   'Impermeables, camisas, polars y disfraces en tallas XS a GOLDEN.',
   '/marca/productos/impermeable.svg', 'Perrito con impermeable', '/tienda', 'Ir a la tienda', 'rosa', 1),
  ('', 'Envíos a todas las regiones', 'Pide hoy y nos encargamos que lleguen a su destino.',
   '/marca/carrusel/paquete-envio.svg', 'Caja de envío con moño rosa', '/tienda', 'Elegir su prenda', 'rosa', 2),
  ('Nueva colección', 'Abrigaditos y regalones', 'Polars y camisas para los días fríos.',
   '/marca/carrusel/gato-sueter.svg', 'Gato negro con suéter rosa', '/tienda?categoria=polars', 'Ver polars', 'oliva', 3);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('banners', 'banners', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "banners: admin sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'banners' and public.is_admin());
create policy "banners: admin edita" on storage.objects for update to authenticated
  using (bucket_id = 'banners' and public.is_admin());
create policy "banners: admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'banners' and public.is_admin());

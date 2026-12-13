-- "Novedades" de la tienda: el admin marca a mano qué productos son novedad (como "destacado").
alter table public.products add column is_new boolean not null default false;

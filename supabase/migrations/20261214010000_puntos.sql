-- Puntos de compra: 1 punto por pedido entregado. El cliente los ve en /cuenta; el admin los edita en /admin/usuarios.
-- Como customer_tier, el cliente NO puede cambiarlos: no hay grant update sobre la columna, sólo set_customer_points.

alter table public.profiles add column points int not null default 0 check (points >= 0);

-- Rango que corresponde a unos puntos. Mismas metas que src/lib/puntos.ts (METAS): cambiar ambos a la vez.
create function public.tier_for_points(p int) returns text
language sql immutable set search_path = '' as $$
  select case when p >= 10 then 'super' when p >= 5 then 'habitual' else 'basico' end;
$$;

-- El rango sólo sube solo (nunca baja automáticamente): conserva el más alto entre el actual y el de los puntos.
create function public.higher_tier(a text, b text) returns text
language sql immutable set search_path = '' as $$
  select case when 'super' in (a, b) then 'super' when 'habitual' in (a, b) then 'habitual' else 'basico' end;
$$;

-- Puntos iniciales: los pedidos que ya estaban entregados.
update public.profiles p set points = (
  select count(*) from public.orders o where o.user_id = p.id and o.status = 'entregado');
update public.profiles set customer_tier = public.higher_tier(customer_tier, public.tier_for_points(points));

-- Al pasar un pedido a "entregado" suma 1; si se revierte, lo resta (cambiar el estado ida y vuelta no regala puntos).
create function public.orders_points() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is null or new.status is not distinct from old.status then
    return new;
  end if;
  if new.status = 'entregado' then
    update public.profiles
    set points = points + 1, customer_tier = public.higher_tier(customer_tier, public.tier_for_points(points + 1))
    where id = new.user_id;
  elsif old.status = 'entregado' then
    update public.profiles set points = greatest(points - 1, 0) where id = new.user_id;
  end if;
  return new;
end;
$$;

create trigger orders_points after update of status on public.orders
  for each row execute function public.orders_points();

-- Edición manual de puntos (sólo admin).
create function public.set_customer_points(p_user_id uuid, p_points int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Sólo para administradores';
  end if;
  update public.profiles
  set points = greatest(p_points, 0), customer_tier = public.higher_tier(customer_tier, public.tier_for_points(greatest(p_points, 0)))
  where id = p_user_id;
end;
$$;
revoke execute on function public.set_customer_points(uuid, int) from public, anon;
grant execute on function public.set_customer_points(uuid, int) to authenticated;

-- Listado para el editor de usuarios: perfil + correo (que vive en auth.users) + cantidad de pedidos. Sólo admin.
create function public.admin_list_users()
returns table (id uuid, email text, full_name text, phone text, city text, region text, customer_tier text,
               points int, role text, orders bigint, created_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Sólo para administradores';
  end if;
  return query
    select p.id, u.email::text, p.full_name, p.phone, p.city, p.region, p.customer_tier, p.points, p.role,
           (select count(*) from public.orders o where o.user_id = p.id), p.created_at
    from public.profiles p join auth.users u on u.id = p.id
    order by p.created_at desc;
end;
$$;
revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

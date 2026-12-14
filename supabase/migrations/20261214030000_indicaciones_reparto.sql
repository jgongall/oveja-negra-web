-- Indicaciones de reparto del cliente (opcional): "casa reja verde", "dejar en conserjería", etc.
-- Se guardan en el perfil y precargan las notas de entrega del checkout.

alter table public.profiles add column delivery_notes text not null default ''
  check (char_length(delivery_notes) <= 200);
grant update (delivery_notes) on public.profiles to authenticated;

-- El registro también la copia desde la metadata de signUp (misma función que la migración inicial, más este campo).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}');
  v_age int;
begin
  if (m ->> 'age') ~ '^\d{1,3}$' and (m ->> 'age')::int <= 120 then
    v_age := (m ->> 'age')::int;
  end if;
  insert into public.profiles (id, full_name, age, address, city, region, phone, delivery_notes)
  values (new.id, left(coalesce(m ->> 'full_name', ''), 120), v_age, left(coalesce(m ->> 'address', ''), 200),
    left(coalesce(m ->> 'city', ''), 80), left(coalesce(m ->> 'region', ''), 80), left(coalesce(m ->> 'phone', ''), 40),
    left(coalesce(m ->> 'delivery_notes', ''), 200));
  return new;
end;
$$;

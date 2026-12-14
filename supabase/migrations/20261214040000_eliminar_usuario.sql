-- Eliminar cuentas desde /admin/usuarios. Exige escribir el correo de la cuenta como confirmación (se verifica aquí,
-- no sólo en la pantalla). El perfil se borra en cascada; los pedidos se conservan (orders.user_id queda en null,
-- con nombre, correo y dirección guardados en el propio pedido).

create function public.admin_delete_user(p_user_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
  v_role text;
begin
  if not public.is_admin() then
    raise exception 'Sólo para administradores';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'No puedes eliminar tu propia cuenta';
  end if;
  select u.email, p.role into v_email, v_role
  from auth.users u left join public.profiles p on p.id = u.id where u.id = p_user_id;
  if v_email is null then
    raise exception 'La cuenta no existe';
  end if;
  if lower(trim(p_email)) <> lower(v_email) then
    raise exception 'El correo no coincide con el de la cuenta';
  end if;
  -- Protege el acceso al panel: un administrador sólo se elimina quitándole antes el rol en la base.
  if v_role = 'admin' then
    raise exception 'No se puede eliminar a un administrador';
  end if;
  delete from auth.users where id = p_user_id;
end;
$$;
revoke execute on function public.admin_delete_user(uuid, text) from public, anon;
grant execute on function public.admin_delete_user(uuid, text) to authenticated;

-- El admin puede borrar la foto de perfil de la cuenta eliminada (las políticas de avatares sólo dejan la propia).
create policy "avatares: admin borra" on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and public.is_admin());

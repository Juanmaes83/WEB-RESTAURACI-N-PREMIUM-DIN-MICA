-- FS08 · Equipo desde Studio: el dueño añade, lista y retira personal por email.
--   La persona debe tener ya cuenta (inicio de sesión del Studio). Si no la tiene, se devuelve 'no-account' y el
--   Studio le explica que la cree primero: no se envían correos desde aquí. Solo service_role; el servidor comprueba
--   que quien llama es el dueño (staff_actor = '*':'owner').
create function public.staff_list(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('userId', s.user_id, 'email', u.email, 'locationId', s.location_id,
    'role', s.role, 'grantedAt', s.granted_at) order by u.email, s.location_id), '[]')
  from public.staff_roles s join auth.users u on u.id = s.user_id where s.restaurant_id = p_restaurant
$$;

create function public.staff_grant(p_restaurant uuid, p_email text, p_location text, p_role text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  if p_role not in ('manager','editor','kitchen','attention') then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'role'); end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if uid is null then return jsonb_build_object('status', 404, 'ok', false, 'reason', 'no-account'); end if;
  if exists (select 1 from public.restaurant_projects where id = p_restaurant and owner_id = uid) then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'is-owner'); end if;
  insert into public.staff_roles (restaurant_id, user_id, location_id, role)
    values (p_restaurant, uid, coalesce(nullif(trim(p_location), ''), '*'), p_role)
    on conflict (restaurant_id, user_id, location_id) do update set role = excluded.role, granted_at = now();
  return jsonb_build_object('status', 200, 'ok', true, 'userId', uid);
end $$;

create function public.staff_revoke(p_restaurant uuid, p_user uuid, p_location text)
returns jsonb language sql security definer set search_path = '' as $$
  with d as (delete from public.staff_roles where restaurant_id = p_restaurant and user_id = p_user and location_id = p_location returning 1)
  select jsonb_build_object('status', case when exists (select 1 from d) then 200 else 404 end, 'ok', exists (select 1 from d))
$$;

revoke execute on function public.staff_list(uuid), public.staff_grant(uuid, text, text, text), public.staff_revoke(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.staff_list(uuid), public.staff_grant(uuid, text, text, text), public.staff_revoke(uuid, uuid, text)
  to service_role;

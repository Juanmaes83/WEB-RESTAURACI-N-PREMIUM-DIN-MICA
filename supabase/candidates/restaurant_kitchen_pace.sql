-- F39 · ritmo de cocina: cuántos platos saca cada cocina y el freno que está puesto (1/1/2027).
--   · kitchen_pace: una fila por local. El freno caduca solo (until): nadie puede dejarlo puesto sin querer más de dos horas.
--   · Nadie la lee ni la escribe desde el navegador: solo el servidor, que comprueba antes el papel de quien pide.
-- CANDIDATA: no se aplica en ninguna base sin el sí de Juan. Se puede repetir.
create table if not exists public.kitchen_pace(
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  location_id text not null check (char_length(location_id) between 1 and 80),
  dishes integer check (dishes between 1 and 200),
  minutes integer not null default 0 check (minutes in (0, 15, 30, 45)),
  paused boolean not null default false,
  tables boolean not null default false,
  until timestamptz,
  actor uuid,
  at timestamptz not null default now(),
  primary key (restaurant_id, location_id));
alter table public.kitchen_pace enable row level security;
revoke all on public.kitchen_pace from public, anon, authenticated;
grant select, insert, update, delete on public.kitchen_pace to service_role;

-- los frenos que valen ahora mismo, de todos los locales
create or replace function public.kitchen_pace_now(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('locationId', location_id, 'minutos', minutes, 'pausa', paused, 'mesas', tables, 'until', until) order by location_id), '[]'::jsonb)
  from public.kitchen_pace where restaurant_id = p_restaurant and until > now() and (paused or minutes > 0)
$$;

-- lo que ve la cocina de un local: su medida y lo que ha salido en la última hora
create or replace function public.kitchen_pace_read(p_restaurant uuid, p_location text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'dishes', (select dishes from public.kitchen_pace where restaurant_id = p_restaurant and location_id = p_location),
    'out', coalesce((select jsonb_agg(k.lines) from public.kitchen_orders k where k.restaurant_id = p_restaurant and k.location_id = p_location
      and exists (select 1 from public.kitchen_events e where e.order_id = k.order_id and e.status = 'ready' and e.at > now() - interval '60 minutes')), '[]'::jsonb))
$$;

create or replace function public.kitchen_pace_size(p_restaurant uuid, p_location text, p_dishes integer, p_actor uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_dishes is null or p_dishes not between 1 and 200 then return jsonb_build_object('status', 422, 'ok', false, 'reason', 'dishes'); end if;
  insert into public.kitchen_pace(restaurant_id, location_id, dishes, actor) values (p_restaurant, p_location, p_dishes, p_actor)
    on conflict (restaurant_id, location_id) do update set dishes = excluded.dishes, actor = excluded.actor, at = now();
  return jsonb_build_object('status', 200, 'ok', true);
end $$;

-- p_for: minutos que dura. Con p_minutes = 0 y sin pausa, lo quita
create or replace function public.kitchen_pace_brake(p_restaurant uuid, p_location text, p_minutes integer, p_paused boolean, p_tables boolean, p_for integer default null, p_actor uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_on boolean := coalesce(p_paused, false) or coalesce(p_minutes, 0) > 0;
begin
  if coalesce(p_minutes, 0) not in (0, 15, 30, 45) or (v_on and (p_for is null or p_for not in (30, 60, 120))) then return jsonb_build_object('status', 422, 'ok', false, 'reason', 'brake'); end if;
  insert into public.kitchen_pace(restaurant_id, location_id, minutes, paused, tables, until, actor)
    values (p_restaurant, p_location, coalesce(p_minutes, 0), coalesce(p_paused, false), v_on and coalesce(p_tables, false), case when v_on then now() + make_interval(mins => p_for) end, p_actor)
    on conflict (restaurant_id, location_id) do update set minutes = excluded.minutes, paused = excluded.paused, tables = excluded.tables, until = excluded.until, actor = excluded.actor, at = now();
  return jsonb_build_object('status', 200, 'ok', true);
end $$;

revoke execute on function public.kitchen_pace_now(uuid), public.kitchen_pace_read(uuid, text), public.kitchen_pace_size(uuid, text, integer, uuid), public.kitchen_pace_brake(uuid, text, integer, boolean, boolean, integer, uuid) from public, anon, authenticated;
grant execute on function public.kitchen_pace_now(uuid), public.kitchen_pace_read(uuid, text), public.kitchen_pace_size(uuid, text, integer, uuid), public.kitchen_pace_brake(uuid, text, integer, boolean, boolean, integer, uuid) to service_role;

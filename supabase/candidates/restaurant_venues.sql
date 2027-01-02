-- F54 · Tus locales (2/1/2027). CANDIDATA, sin aplicar. Solo lectura, sin tablas nuevas. Ver docs/TUS-LOCALES.md
-- Necesita: restaurant_projects, restaurant_preview_publications, restaurant_reservations, kitchen_orders y restaurant_table_calls.
-- Las dos funciones comprueban al dueño dentro: un id de otra cuenta no devuelve nada, aunque se pida.
begin;

create function public.venues_list(p_user uuid, p_limit integer)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'total', (select count(*) from public.restaurant_projects where owner_id = p_user),
    'places', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'version', x.version,
        'published', (select jsonb_build_object('version', b.draft_version, 'snapshot', b.snapshot)
          from public.restaurant_preview_publications b where b.project_id = x.id order by b.draft_version desc limit 1)) order by x.created_at, x.id)
      from (select * from public.restaurant_projects where owner_id = p_user order by created_at, id limit least(greatest(p_limit, 1), 50)) x), '[]'::jsonb))
$$;

-- p_places: [{"id": uuid, "day": "AAAA-MM-DD"}]; el día es el de servicio de ese local
create function public.venues_now(p_user uuid, p_places jsonb, p_now timestamptz, p_days integer)
returns jsonb language sql stable security definer set search_path = '' as $$
  with w as (
    select p.id, (e.value->>'day')::date as day, (e.value->>'time')::time as t
    from jsonb_array_elements(p_places) e join public.restaurant_projects p on p.id = (e.value->>'id')::uuid and p.owner_id = p_user
  )
  select coalesce(jsonb_object_agg(w.id, jsonb_build_object(
    'gente', (select coalesce(sum(r.party), 0) from public.restaurant_reservations r where r.project_id = w.id and r.day = w.day and r.status not in ('cancelled', 'no-show')),
    'faltan', (select coalesce(sum(r.party), 0) from public.restaurant_reservations r where r.project_id = w.id and r.day = w.day and r.status in ('pending', 'confirmed')),
    'llega', (select jsonb_build_object('h', to_char(r.at_time, 'FMHH24:MI'), 'n', sum(r.party)) from public.restaurant_reservations r
      where r.project_id = w.id and r.day = w.day and r.status in ('pending', 'confirmed') and r.at_time >= w.t group by r.at_time order by r.at_time limit 1),
    'confirmar', (select count(*) from public.restaurant_reservations r where r.project_id = w.id and r.day >= w.day and r.status = 'pending'),
    'pedidos', (select count(*) from public.kitchen_orders k where k.restaurant_id = w.id and k.status in ('pending', 'accepted', 'preparing', 'ready')
      and k.promised_at between p_now - interval '12 hours' and p_now + interval '12 hours'),
    'tarde', (select count(*) from public.kitchen_orders k where k.restaurant_id = w.id and k.status in ('pending', 'accepted', 'preparing')
      and k.promised_at between p_now - interval '12 hours' and p_now),
    'llaman', (select count(*) from public.restaurant_table_calls c where c.project_id = w.id and c.status = 'enviado' and c.created_at between p_now - interval '3 hours' and p_now),
    'llamanMin', (select floor(extract(epoch from p_now - min(c.created_at)) / 60) from public.restaurant_table_calls c
      where c.project_id = w.id and c.status = 'enviado' and c.created_at between p_now - interval '3 hours' and p_now),
    'dias', (select coalesce(jsonb_agg(jsonb_build_object('d', to_char(g.day, 'YYYY-MM-DD'), 'n', g.n)), '[]'::jsonb) from (
      select r.day, sum(r.party) as n from public.restaurant_reservations r
      where r.project_id = w.id and r.day >= w.day and r.day < w.day + p_days and r.status not in ('cancelled', 'no-show') group by r.day) g)
  )), '{}'::jsonb) from w
$$;

revoke all on function public.venues_list(uuid, integer), public.venues_now(uuid, jsonb, timestamptz, integer) from public, anon, authenticated;
grant execute on function public.venues_list(uuid, integer), public.venues_now(uuid, jsonb, timestamptz, integer) to service_role;
commit;

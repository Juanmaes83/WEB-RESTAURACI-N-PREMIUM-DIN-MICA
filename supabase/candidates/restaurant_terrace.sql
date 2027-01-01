-- F38 · Terraza y tiempo (1/1/2027): las reservas de los próximos días con su mesa, y pasar una a otra mesa. Solo lee y cambia la mesa: no crea tablas.
-- · La mesa no se da dos veces: el mismo margen de 90 minutos que el libro, y quien sigue sentado la ocupa hasta que se marca libre. Si alguien la ha cambiado antes, no se pisa.
-- · Solo la usa el servidor (service_role). No guarda el tiempo ni avisa a nadie.
-- CANDIDATA. Va después de restaurant_reservations.sql y restaurant_table_arrival.sql (usa table_key).

create function public.terrace_board(p_restaurant uuid, p_tz text, p_days integer, p_now timestamptz default now())
returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select date_trunc('minute', p_now at time zone p_tz) as ahora)
  select jsonb_build_object('day', t.ahora::date, 'time', to_char(t.ahora, 'HH24:MI'),
    'plan', (select p.snapshot #> '{modules,reservations}' from public.restaurant_projects p where p.id = p_restaurant),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('id', r.id::text, 'status', r.status, 'guest', r.guest, 'party', r.party, 'table', r.table_label, 'day', r.day,
        'time', to_char(r.at_time, 'HH24:MI'), 'notes', r.notes) order by r.day, r.at_time, r.id)
      from public.restaurant_reservations r where r.project_id = p_restaurant and r.status in ('pending', 'confirmed', 'seated')
        /* quien sigue sentado ocupa su mesa aunque llegara hace más de 90 minutos */
        and (r.day + r.at_time > t.ahora - interval '90 minutes' or r.status = 'seated' and r.day = t.ahora::date) and r.day < t.ahora::date + least(greatest(p_days, 1), 16)), '[]'))
  from t
$$;

create function public.terrace_move(p_restaurant uuid, p_id bigint, p_from text, p_to text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.restaurant_reservations; k text := public.table_key(p_to);
begin
  /* el mismo candado que al sentar: dos cambios del mismo local van de uno en uno */
  perform 1 from public.restaurant_projects where id = p_restaurant for update;
  if k = '' then return jsonb_build_object('ok', false, 'reason', 'table'); end if;
  select * into r from public.restaurant_reservations where id = p_id and project_id = p_restaurant for update;
  if not found or r.status not in ('pending', 'confirmed') then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if public.table_key(r.table_label) <> public.table_key(p_from) then return jsonb_build_object('ok', false, 'reason', 'changed'); end if;
  if exists (select 1 from public.restaurant_reservations x where x.project_id = p_restaurant and x.id <> r.id and x.status in ('pending', 'confirmed', 'seated') and public.table_key(x.table_label) = k
      and (x.status = 'seated' and x.day = r.day
        or x.day + x.at_time < r.day + r.at_time + interval '90 minutes' and r.day + r.at_time < x.day + x.at_time + interval '90 minutes')) then
    return jsonb_build_object('ok', false, 'reason', 'busy'); end if;
  update public.restaurant_reservations set table_label = btrim(p_to) where id = r.id;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.terrace_board(uuid, text, integer, timestamptz), public.terrace_move(uuid, bigint, text, text) from public, anon, authenticated;
grant execute on function public.terrace_board(uuid, text, integer, timestamptz), public.terrace_move(uuid, bigint, text, text) to service_role;

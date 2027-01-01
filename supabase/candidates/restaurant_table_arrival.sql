-- F23 · mesa al llegar (1/1/2027). Quien llega se sienta en una mesa y esa mesa se ve ocupada hasta que se libera.
--   · No hay tablas nuevas: todo queda en el libro de reservas (restaurant_reservations) y en la lista de espera.
--   · Quien llega sin reserva, o desde la lista, entra en el libro como «sin reserva» (channel walkin).
--   · La base decide: una mesa con gente no se da dos veces, aunque dos personas pulsen a la vez.
--   · Si la mesa la espera otra reserva en menos de 90 minutos (TABLE_MINUTES), se avisa. Si aun así se da, esa reserva se queda sin mesa puesta.
-- CANDIDATA. Va después de restaurant_reservations.sql, restaurant_waitlist.sql, restaurant_qr_codes.sql y restaurant_table_calls.sql. Solo la usa el servidor.

/* «Mesa 4», «mesa 4» y «4» son la misma (igual que clave() en commerce/llegada.mjs) */
create function public.table_key(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(lower(btrim(coalesce(p, ''))), '\s+', ' ', 'g'), '^mesa ', '') $$;

create function public.floor_now(p_restaurant uuid, p_tz text, p_now timestamptz default now())
returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select ((p_now at time zone p_tz) - interval '6 hours')::date as dia)
  select jsonb_build_object('day', t.dia,
    'plan', (select p.snapshot #> '{modules,reservations}' from public.restaurant_projects p where p.id = p_restaurant),
    'qr', coalesce((select jsonb_agg(q.label order by q.created_at, q.label) from public.restaurant_qr_codes q where q.project_id = p_restaurant and q.retired_at is null), '[]'),
    'reserva', coalesce((select jsonb_agg(jsonb_build_object('id', r.id::text, 'status', r.status, 'guest', r.guest, 'party', r.party, 'table', r.table_label, 'day', r.day,
        'time', to_char(r.at_time, 'HH24:MI'), 'channel', r.channel, 'notes', r.notes, 'since', r.status_at) order by r.day, r.at_time, r.id)
      from public.restaurant_reservations r where r.project_id = p_restaurant and (r.status = 'seated'
        or (r.status in ('pending', 'confirmed') and r.day + r.at_time >= t.dia + time '06:00' and r.day + r.at_time < t.dia + 1 + time '06:00'))), '[]'),
    'espera', coalesce((select jsonb_agg(jsonb_build_object('id', w.id::text, 'status', w.status, 'guest', w.guest, 'party', w.party, 'table', w.offered_table, 'at', w.created_at) order by w.created_at, w.id)
      from public.restaurant_waitlist w where w.project_id = p_restaurant and w.status in ('waiting', 'offered', 'coming')), '[]'),
    'aviso', coalesce((select jsonb_agg(jsonb_build_object('kind', c.kind, 'table', q.label) order by c.created_at)
      from public.restaurant_table_calls c join public.restaurant_qr_codes q on q.code = c.code where c.project_id = p_restaurant and c.status <> 'atendido'), '[]'))
  from t
$$;

/* p_kind: reserva | espera | nuevo | mover. Todo o nada. */
create function public.floor_seat(p_restaurant uuid, p_tz text, p_kind text, p_id bigint, p_table text, p_party integer, p_guest text, p_force boolean, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ahora timestamp := date_trunc('minute', p_now at time zone p_tz);
  k text := public.table_key(p_table); r public.restaurant_reservations; w public.restaurant_waitlist; o record; suya timestamp; n bigint;
begin
  perform 1 from public.restaurant_projects where id = p_restaurant for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
  if k = '' then return jsonb_build_object('ok', false, 'reason', 'table'); end if;
  if p_kind in ('reserva', 'mover') then
    select * into r from public.restaurant_reservations where id = p_id and project_id = p_restaurant for update;
    if not found or (p_kind = 'mover' and r.status <> 'seated') or (p_kind = 'reserva' and r.status not in ('pending', 'confirmed')) then
      return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
    suya := r.day + r.at_time;
  elsif p_kind = 'espera' then
    select * into w from public.restaurant_waitlist where id = p_id and project_id = p_restaurant for update;
    if not found or w.status not in ('waiting', 'offered', 'coming') then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  elsif p_kind <> 'nuevo' then return jsonb_build_object('ok', false, 'reason', 'kind');
  end if;

  if exists (select 1 from public.restaurant_reservations x where x.project_id = p_restaurant and x.status = 'seated' and public.table_key(x.table_label) = k and x.id is distinct from r.id) then
    return jsonb_build_object('ok', false, 'reason', 'busy'); end if;
  if exists (select 1 from public.restaurant_waitlist x where x.project_id = p_restaurant and x.status in ('offered', 'coming') and public.table_key(x.offered_table) = k and x.id is distinct from w.id) then
    return jsonb_build_object('ok', false, 'reason', 'held'); end if;
  for o in select x.id, x.guest, to_char(x.at_time, 'HH24:MI') as hora from public.restaurant_reservations x
      where x.project_id = p_restaurant and x.status in ('pending', 'confirmed') and public.table_key(x.table_label) = k and x.id is distinct from r.id
        and ((x.day + x.at_time > ahora - interval '90 minutes' and x.day + x.at_time < ahora + interval '90 minutes') or x.day + x.at_time = suya)
      order by x.day, x.at_time for update loop
    if not coalesce(p_force, false) then return jsonb_build_object('ok', false, 'reason', 'soon', 'guest', o.guest, 'time', o.hora); end if;
    update public.restaurant_reservations set table_label = '' where id = o.id;
  end loop;

  if p_kind = 'mover' then
    update public.restaurant_reservations set table_label = btrim(p_table) where id = r.id;
    return jsonb_build_object('ok', true, 'id', r.id::text);
  elsif p_kind = 'reserva' then
    if r.status = 'pending' then update public.restaurant_reservations set status = 'confirmed' where id = r.id; end if;
    update public.restaurant_reservations set status = 'seated', table_label = btrim(p_table) where id = r.id;
    return jsonb_build_object('ok', true, 'id', r.id::text);
  end if;
  if p_kind = 'espera' then
    if w.status = 'waiting' then update public.restaurant_waitlist set status = 'offered', offered_table = btrim(p_table) where id = w.id; end if;
    update public.restaurant_waitlist set status = 'seated', offered_table = btrim(p_table) where id = w.id;
  end if;
  insert into public.restaurant_reservations (project_id, channel, day, at_time, party, table_label, guest, status)
    values (p_restaurant, 'walkin', ahora::date, ahora::time, coalesce(w.party, p_party), btrim(p_table), coalesce(w.guest, nullif(btrim(coalesce(p_guest, '')), ''), 'Sin reserva'), 'confirmed') returning id into n;
  update public.restaurant_reservations set status = 'seated' where id = n;
  return jsonb_build_object('ok', true, 'id', n::text);
end $$;

/* la mesa queda libre: esa visita se da por terminada */
create function public.floor_free(p_restaurant uuid, p_id bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update public.restaurant_reservations set status = 'completed' where id = p_id and project_id = p_restaurant and status = 'seated';
  return case when found then jsonb_build_object('ok', true) else jsonb_build_object('ok', false, 'reason', 'gone') end;
end $$;

revoke execute on function public.table_key(text), public.floor_now(uuid, text, timestamptz), public.floor_seat(uuid, text, text, bigint, text, integer, text, boolean, timestamptz), public.floor_free(uuid, bigint) from public, anon, authenticated;
grant execute on function public.floor_now(uuid, text, timestamptz), public.floor_seat(uuid, text, text, bigint, text, integer, text, boolean, timestamptz), public.floor_free(uuid, bigint) to service_role;

-- F24 · cerrar el turno (1/1/2027). Al cerrar no queda nada abierto sin decidir.
--   · restaurant_shift_closes: cada cierre, con lo que se deja para mañana y las tareas de cierre hechas. Sin nombres de clientes ni importes.
--   · shift_open: lo que sigue abierto a esta hora. shift_close: aplica todas las decisiones y cierra, o no toca nada.
--   · La comprobación la hace la base, con lo que hay en ese momento: si entra un pedido mientras se decide, no se cierra.
--   · Cada cambio pasa por las reglas de su tabla (reservas, avisos y lista de espera tienen las suyas).
-- CANDIDATA. Va después de restaurant_reservations.sql, restaurant_table_calls.sql y restaurant_waitlist.sql. Solo la usa el servidor.
create table public.restaurant_shift_closes(
  id bigint generated always as identity primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  location_id text not null default '*' check (char_length(location_id) between 1 and 60),
  day date not null,
  closed_at timestamptz not null default now(),
  actor uuid,
  decided jsonb not null default '{}',
  carried jsonb not null default '[]',
  tasks jsonb not null default '{}');
create index restaurant_shift_closes_last on public.restaurant_shift_closes (project_id, location_id, id desc);
alter table public.restaurant_shift_closes enable row level security;
revoke all on public.restaurant_shift_closes from public, anon, authenticated;

/* lo abierto a esta hora: lo de días pasados también cuenta; lo que toca dentro de más de una hora, no */
create function public.shift_open(p_restaurant uuid, p_location text, p_tz text, p_now timestamptz default now())
returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select p_now + interval '1 hour' as lim, (p_now at time zone p_tz) + interval '1 hour' as alli,
      ((p_now at time zone p_tz) - interval '6 hours')::date as dia, (((p_now at time zone p_tz) - interval '6 hours')::date + 1) + time '06:00' as fin),
  ped as (select k.* from public.kitchen_orders k where k.restaurant_id = p_restaurant and (p_location = '*' or k.location_id = p_location)
      and k.status not in ('picked_up', 'delivered', 'cancelled')),
  res as (select r.* from public.restaurant_reservations r where r.project_id = p_restaurant and r.status in ('pending', 'confirmed', 'seated'))
  select jsonb_build_object('day', t.dia,
    'pedido', coalesce((select jsonb_agg(jsonb_build_object('id', k.order_id, 'ref', k.ref, 'status', k.status, 'mode', k.mode, 'mesa', k.address->>'mesa', 'at', k.promised_at, 'lines', k.lines) order by k.promised_at, k.ref)
      from ped k where k.promised_at <= t.lim), '[]'),
    'reserva', coalesce((select jsonb_agg(jsonb_build_object('id', r.id::text, 'status', r.status, 'guest', r.guest, 'party', r.party, 'table', r.table_label, 'day', r.day, 'time', to_char(r.at_time, 'HH24:MI')) order by r.day, r.at_time, r.id)
      from res r where r.status = 'seated' or r.day + r.at_time <= t.alli), '[]'),
    'aviso', coalesce((select jsonb_agg(jsonb_build_object('id', c.id::text, 'kind', c.kind, 'status', c.status, 'table', q.label, 'at', c.created_at) order by c.created_at, c.id)
      from public.restaurant_table_calls c left join public.restaurant_qr_codes q on q.code = c.code where c.project_id = p_restaurant and c.status <> 'atendido'), '[]'),
    'espera', coalesce((select jsonb_agg(jsonb_build_object('id', w.id::text, 'status', w.status, 'guest', w.guest, 'party', w.party, 'table', w.offered_table, 'at', w.created_at) order by w.created_at, w.id)
      from public.restaurant_waitlist w where w.project_id = p_restaurant and w.status in ('waiting', 'offered', 'coming')), '[]'),
    'luego', jsonb_build_object('pedido', (select count(*) from ped k where k.promised_at > t.lim and (k.promised_at at time zone p_tz) < t.fin),
      'reserva', (select count(*) from res r where r.status <> 'seated' and r.day + r.at_time > t.alli and r.day + r.at_time < t.fin)),
    'ops', (select p.snapshot #> '{modules,operations}' from public.restaurant_projects p where p.id = p_restaurant),
    'ultimo', (select jsonb_build_object('at', c.closed_at, 'day', c.day, 'carried', c.carried) from public.restaurant_shift_closes c
      where c.project_id = p_restaurant and c.location_id = p_location order by c.id desc limit 1),
    'hechas', coalesce((select jsonb_object_agg(x.day, x.hechas) from (select c.day, jsonb_object_agg(e.key, e.value order by c.id) as hechas
      from public.restaurant_shift_closes c, jsonb_each(c.tasks) e where c.project_id = p_restaurant and c.day >= t.dia - 1 group by c.day) x), '{}'))
  from t
$$;

/* p_decisions: [{kind, id, to, why}]. Todo o nada: si falta una decisión se devuelve cuál y no cambia nada */
create function public.shift_close(p_restaurant uuid, p_location text, p_tz text, p_actor uuid, p_decisions jsonb, p_tasks jsonb, p_carried_tasks jsonb, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  a jsonb; k text; x jsonb; d jsonb; falta jsonb := '[]'; lleva jsonb := '[]'; cuenta jsonb := '{}'; s text; v text;
begin
  perform 1 from public.restaurant_projects where id = p_restaurant for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
  a := public.shift_open(p_restaurant, p_location, p_tz, p_now);
  foreach k in array array['pedido', 'reserva', 'aviso', 'espera'] loop
    for x in select * from jsonb_array_elements(a->k) loop
      s := x->>'status';
      select e into d from jsonb_array_elements(p_decisions) e where e->>'kind' = k and e->>'id' = x->>'id' limit 1;
      v := d->>'to';
      if d is null or not (case when v = 'luego' then char_length(btrim(coalesce(d->>'why', ''))) between 1 and 120
        when k = 'pedido' then v = 'hecho' when k = 'aviso' then v = 'hecho'
        when k = 'reserva' then v = 'vino' or (v = 'no' and s <> 'seated') else v = 'no' or (v = 'vino' and s <> 'waiting') end) then
        falta := falta || jsonb_build_object('kind', k, 'id', x->>'id'); continue;
      end if;
      if v = 'luego' then lleva := lleva || jsonb_build_object('kind', k, 'id', x->>'id', 'why', btrim(d->>'why')); end if;
    end loop;
  end loop;
  if falta <> '[]' then return jsonb_build_object('ok', false, 'reason', 'open', 'falta', falta); end if;

  for d in select e from jsonb_array_elements(p_decisions) e where e->>'to' <> 'luego' loop
    k := d->>'kind'; v := d->>'to';
    select e into x from jsonb_array_elements(coalesce(a->k, '[]')) e where e->>'id' = d->>'id' limit 1;
    if x is null then continue; end if;   /* ya lo resolvió otra persona */
    s := x->>'status';
    if k = 'pedido' then
      with u as (update public.kitchen_orders o set status = case when o.mode = 'delivery' then 'delivered' else 'picked_up' end, version = o.version + 1
          where o.restaurant_id = p_restaurant and o.order_id = (x->>'id')::uuid and o.status not in ('picked_up', 'delivered', 'cancelled') returning o.*)
        insert into public.kitchen_events (restaurant_id, location_id, order_id, type, status, version, actor) select u.restaurant_id, u.location_id, u.order_id, 'status', u.status, u.version, p_actor from u;
    elsif k = 'reserva' then
      if v = 'vino' then
        if s = 'pending' then update public.restaurant_reservations set status = 'confirmed' where id = (x->>'id')::bigint and status = 'pending'; end if;
        update public.restaurant_reservations set status = 'seated' where id = (x->>'id')::bigint and status = 'confirmed';
        update public.restaurant_reservations set status = 'completed' where id = (x->>'id')::bigint and status = 'seated';
      else update public.restaurant_reservations set status = case when status = 'pending' then 'cancelled' else 'no-show' end where id = (x->>'id')::bigint and status in ('pending', 'confirmed'); end if;
    elsif k = 'aviso' then update public.restaurant_table_calls set status = 'atendido' where id = (x->>'id')::bigint and status <> 'atendido';
    else
      update public.restaurant_waitlist set status = case when v = 'vino' then 'seated' when status = 'waiting' then 'left' else 'absent' end
        where id = (x->>'id')::bigint and status in ('waiting', 'offered', 'coming') and (v <> 'vino' or status <> 'waiting');
    end if;
    cuenta := jsonb_set(cuenta, array[k], to_jsonb(coalesce((cuenta->>k)::int, 0) + 1));
  end loop;
  insert into public.restaurant_shift_closes (project_id, location_id, day, closed_at, actor, decided, carried, tasks)
    values (p_restaurant, p_location, (a->>'day')::date, p_now, p_actor, cuenta, lleva || coalesce(p_carried_tasks, '[]'), coalesce(p_tasks, '{}'));
  delete from public.restaurant_shift_closes where project_id = p_restaurant and closed_at < p_now - interval '180 days';
  return jsonb_build_object('ok', true, 'decided', cuenta);
end $$;

revoke execute on function public.shift_open(uuid, text, text, timestamptz), public.shift_close(uuid, text, text, uuid, jsonb, jsonb, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.shift_open(uuid, text, text, timestamptz), public.shift_close(uuid, text, text, uuid, jsonb, jsonb, jsonb, timestamptz) to service_role;

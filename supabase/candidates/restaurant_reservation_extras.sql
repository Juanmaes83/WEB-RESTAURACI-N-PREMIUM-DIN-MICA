-- F42 · Extras antes de venir (1/1/2027). CANDIDATA: no aplicada en ninguna base. Requiere restaurant_reservations.sql y restaurant_reservations_public.sql.
-- · El cliente añade a SU reserva, con la clave con la que la pidió, cosas de la carta que el local ha elegido ofrecer.
-- · No cobra: guarda el nombre y el precio que había al pedirlo. El nombre y el precio los pone el servidor, no el navegador.
-- · Se puede cambiar hasta el plazo del local y mientras no esté preparado. Solo en reservas pendientes o confirmadas.
-- · La nota («Feliz cumpleaños, Ana») se borra cuando la reserva termina, como el contacto.
begin;
create table public.restaurant_reservation_extras_settings (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  items text[] not null default '{}' check (cardinality(items) <= 24),
  lead_hours integer not null default 24 check (lead_hours in (0, 3, 24, 48)),
  updated_at timestamptz not null default now()
);
create table public.restaurant_reservation_extras (
  reservation_id bigint primary key references public.restaurant_reservations(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 6),
  note text not null default '' check (char_length(note) <= 80),
  ready_at timestamptz,
  version integer not null default 1,
  updated_at timestamptz not null default now()
);
create index restaurant_reservation_extras_project_idx on public.restaurant_reservation_extras (project_id);
alter table public.restaurant_reservation_extras_settings enable row level security;
alter table public.restaurant_reservation_extras enable row level security;
revoke all on public.restaurant_reservation_extras_settings, public.restaurant_reservation_extras from public, anon, authenticated;

create function public.reservation_extras_erase()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('cancelled', 'completed', 'no-show') and new.status is distinct from old.status then
    update public.restaurant_reservation_extras set note = '' where reservation_id = new.id and note <> '';
  end if;
  return null;
end
$$;
create trigger reservation_extras_erase after update on public.restaurant_reservations
  for each row execute function public.reservation_extras_erase();

/* la reserva del cliente, lo que ofrece el local y lo que ya había pedido */
create function public.reservation_extras_open(p_restaurant uuid, p_key text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', r.status, 'day', r.day, 'time', to_char(r.at_time, 'HH24:MI'), 'party', r.party, 'guest', r.guest,
      'today', r.day = (now() at time zone 'Europe/Madrid')::date,
      'offer', to_jsonb(coalesce(s.items, '{}'::text[])), 'until', lim.at,
      'open', r.status in ('pending', 'confirmed') and now() < lim.at and x.ready_at is null,
      'items', coalesce(x.items, '[]'::jsonb), 'note', coalesce(x.note, ''), 'ready', x.ready_at is not null, 'version', coalesce(x.version, 0))
    from public.restaurant_reservation_requests q
    join public.restaurant_reservations r on r.id = q.reservation_id
    left join public.restaurant_reservation_extras_settings s on s.project_id = q.project_id
    left join public.restaurant_reservation_extras x on x.reservation_id = r.id
    cross join lateral (select ((r.day + r.at_time) at time zone 'Europe/Madrid') - make_interval(hours => coalesce(s.lead_hours, 24)) as at) lim
   where q.project_id = p_restaurant and q.client_key = p_key;
$$;

/* p_items: [{id, qty, name, cents}]; vacío quita los extras. p_expected: la versión que el cliente tenía delante */
create function public.reservation_extras_save(p_restaurant uuid, p_key text, p_items jsonb, p_note text, p_expected integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r_id bigint; o jsonb; n integer;
begin
  select r.id into r_id from public.restaurant_reservation_requests q join public.restaurant_reservations r on r.id = q.reservation_id
   where q.project_id = p_restaurant and q.client_key = p_key for update of r;
  if not found then return null; end if;
  o := public.reservation_extras_open(p_restaurant, p_key);
  if not (o->>'open')::boolean then return o || jsonb_build_object('error', 'closed'); end if;
  if (o->>'version')::integer is distinct from p_expected then return o || jsonb_build_object('error', 'changed'); end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 6 or char_length(coalesce(p_note, '')) > 80 then return o || jsonb_build_object('error', 'items'); end if;
  if jsonb_array_length(p_items) = 0 then
    delete from public.restaurant_reservation_extras where reservation_id = r_id;
    return public.reservation_extras_open(p_restaurant, p_key);
  end if;
  select count(*) into n from jsonb_array_elements(p_items) e
   where jsonb_typeof(e) = 'object' and coalesce(e->>'qty', '') ~ '^([1-9]|1[0-2])$' and coalesce(e->>'cents', '') ~ '^[0-9]{1,7}$'
     and char_length(coalesce(e->>'name', '')) between 1 and 120 and (o->'offer') ? (e->>'id');
  if n <> jsonb_array_length(p_items) or (select count(distinct e->>'id') from jsonb_array_elements(p_items) e) <> n then return o || jsonb_build_object('error', 'items'); end if;
  insert into public.restaurant_reservation_extras as x (reservation_id, project_id, items, note) values (r_id, p_restaurant, p_items, coalesce(p_note, ''))
    on conflict (reservation_id) do update set items = excluded.items, note = excluded.note, version = x.version + 1, updated_at = now();
  return public.reservation_extras_open(p_restaurant, p_key);
end
$$;

/* lo que tiene que preparar el local: de hoy en adelante (y la madrugada de ayer) */
create function public.reservation_extras_board(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('offer', to_jsonb(coalesce((select s.items from public.restaurant_reservation_extras_settings s where s.project_id = p_restaurant), '{}'::text[])),
    'lead', coalesce((select s.lead_hours from public.restaurant_reservation_extras_settings s where s.project_id = p_restaurant), 24),
    'today', (now() at time zone 'Europe/Madrid')::date,
    'rows', coalesce((select jsonb_agg(y.j order by y.day, y.at_time, y.id) from (select r.id, r.day, r.at_time, jsonb_build_object('id', r.id::text, 'ref', r.ref, 'day', r.day,
        'time', to_char(r.at_time, 'HH24:MI'), 'party', r.party, 'guest', r.guest, 'table', r.table_label, 'status', r.status,
        'items', x.items, 'note', x.note, 'listo', x.ready_at is not null, 'version', x.version) j
      from public.restaurant_reservation_extras x join public.restaurant_reservations r on r.id = x.reservation_id
     where x.project_id = p_restaurant and r.status in ('pending', 'confirmed', 'seated')
       and (r.day + r.at_time) > (now() at time zone 'Europe/Madrid') - interval '6 hours' order by r.day, r.at_time, r.id limit 200) y), '[]'::jsonb));
$$;

create function public.reservation_extras_ready(p_restaurant uuid, p_id bigint, p_version integer, p_ready boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare x public.restaurant_reservation_extras; s text;
begin
  select r.status into s from public.restaurant_reservations r where r.id = p_id and r.project_id = p_restaurant for update;
  select * into x from public.restaurant_reservation_extras where reservation_id = p_id and project_id = p_restaurant;
  if not found or s not in ('pending', 'confirmed', 'seated') then return jsonb_build_object('error', 'gone'); end if;
  if p_ready and s = 'pending' then return jsonb_build_object('error', 'pending'); end if;
  if x.version is distinct from p_version then return jsonb_build_object('error', 'changed'); end if;
  update public.restaurant_reservation_extras set ready_at = case when p_ready then coalesce(ready_at, now()) end, version = version + 1 where reservation_id = p_id
    and (ready_at is not null) is distinct from p_ready;
  return jsonb_build_object('ok', true);
end
$$;

create function public.reservation_extras_config(p_restaurant uuid, p_items jsonb, p_lead integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 24 or p_lead is null or p_lead not in (0, 3, 24, 48) then return jsonb_build_object('error', 'config'); end if;
  insert into public.restaurant_reservation_extras_settings (project_id, items, lead_hours) values (p_restaurant, array(select jsonb_array_elements_text(p_items)), p_lead)
    on conflict (project_id) do update set items = excluded.items, lead_hours = excluded.lead_hours, updated_at = now();
  return jsonb_build_object('ok', true);
end
$$;

revoke all on function public.reservation_extras_erase(), public.reservation_extras_open(uuid, text), public.reservation_extras_save(uuid, text, jsonb, text, integer),
  public.reservation_extras_board(uuid), public.reservation_extras_ready(uuid, bigint, integer, boolean), public.reservation_extras_config(uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.reservation_extras_open(uuid, text), public.reservation_extras_save(uuid, text, jsonb, text, integer),
  public.reservation_extras_board(uuid), public.reservation_extras_ready(uuid, bigint, integer, boolean), public.reservation_extras_config(uuid, jsonb, integer) to service_role;
commit;

-- F66 · Temperaturas y limpieza (2/1/2027). CANDIDATA: no aplicada en ninguna base.
-- · Qué se mide y qué se limpia, y cada apunte con su hora. Privado: fuera del proyecto, que se publica con la web.
-- · Solo lo lee y lo escribe el servidor, después de comprobar quién pide. La hora la pone la base: no se puede apuntar hacia atrás.
-- · Un apunte no se cambia ni se borra. Si está mal, se tacha: sigue en la hoja, con quién lo tachó y cuándo.
-- · Cada apunte guarda el nombre y los límites de ese momento.
-- · Reversión: borrar las cuatro funciones y las dos tablas.
begin;
create table public.restaurant_hygiene_plan (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  revision integer not null check (revision > 0),
  plan jsonb not null check (jsonb_typeof(plan -> 'equipos') = 'array' and jsonb_typeof(plan -> 'limpiezas') = 'array' and pg_column_size(plan) < 65536),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create table public.restaurant_hygiene_log (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('temp', 'limpia')),
  day date not null,
  point text not null check (point ~ '^[a-z0-9]{6,24}$'),
  name text not null check (char_length(name) between 1 and 40),
  limit_min numeric(4,1),
  limit_max numeric(4,1),
  value numeric(4,1) check (value between -60 and 150),
  action text not null default '' check (action in ('', 'movida', 'tirada', 'aviso', 'puerta')),
  note text not null default '' check (char_length(note) <= 120),
  actor uuid references auth.users(id) on delete set null,
  actor_role text not null check (actor_role in ('owner', 'manager', 'kitchen')),
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  voided_by uuid references auth.users(id) on delete set null,
  voided_role text check (voided_role in ('owner', 'manager', 'kitchen')),
  primary key (project_id, id),
  check ((kind = 'temp') = (value is not null)),
  check (kind = 'temp' or (limit_min is null and limit_max is null and action = '' and note = '')),
  check (kind = 'limpia' or (coalesce(value < limit_min, false) or coalesce(value > limit_max, false)) = (action <> ''))
);
create index restaurant_hygiene_log_day on public.restaurant_hygiene_log (project_id, day);
create index restaurant_hygiene_log_clean on public.restaurant_hygiene_log (project_id, point, created_at desc) where kind = 'limpia' and voided_at is null;
create index restaurant_hygiene_log_actor on public.restaurant_hygiene_log (actor);
create index restaurant_hygiene_log_voided_by on public.restaurant_hygiene_log (voided_by);
create index restaurant_hygiene_plan_updated_by on public.restaurant_hygiene_plan (updated_by);
alter table public.restaurant_hygiene_plan enable row level security;
alter table public.restaurant_hygiene_log enable row level security;
revoke all on public.restaurant_hygiene_plan, public.restaurant_hygiene_log from public, anon, authenticated;

create function public.hygiene_read(p_restaurant uuid, p_from date, p_to date, p_today date)
returns jsonb language sql stable security definer set search_path = '' as $$
  with f as (
    select l.day, l.created_at, l.id, jsonb_build_object('id', l.id, 'tipo', l.kind, 'dia', to_char(l.day, 'YYYY-MM-DD'), 'punto', l.point, 'nombre', l.name, 'min', l.limit_min, 'max', l.limit_max, 'valor', l.value,
      'accion', l.action, 'nota', l.note, 'quien', l.actor, 'rol', l.actor_role, 'at', to_char(l.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'tachado', l.voided_at is not null, 'tachadoRol', l.voided_role) as j
    from public.restaurant_hygiene_log l where l.project_id = p_restaurant and (l.day between p_from and p_to or l.day = p_today)
  ), u as (
    select distinct on (l.point) l.point, jsonb_build_object('dia', to_char(l.day, 'YYYY-MM-DD'), 'at', to_char(l.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'rol', l.actor_role) as j
    from public.restaurant_hygiene_log l where l.project_id = p_restaurant and l.kind = 'limpia' and l.voided_at is null order by l.point, l.created_at desc
  )
  select jsonb_build_object(
    'revision', coalesce((select p.revision from public.restaurant_hygiene_plan p where p.project_id = p_restaurant), 0),
    'plan', coalesce((select p.plan from public.restaurant_hygiene_plan p where p.project_id = p_restaurant), '{"equipos": [], "limpiezas": []}'::jsonb),
    'filas', coalesce((select jsonb_agg(f.j order by f.day, f.created_at, f.id) from f where f.day between p_from and p_to), '[]'::jsonb),
    'hoy', coalesce((select jsonb_agg(f.j order by f.created_at, f.id) from f where f.day = p_today), '[]'::jsonb),
    'ultimas', coalesce((select jsonb_object_agg(u.point, u.j) from u), '{}'::jsonb));
$$;

create function public.hygiene_plan_save(p_restaurant uuid, p_revision integer, p_plan jsonb, p_actor uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r integer;
begin
  perform 1 from public.restaurant_projects p where p.id = p_restaurant for update;
  if not found then return null; end if;
  select p.revision into r from public.restaurant_hygiene_plan p where p.project_id = p_restaurant;
  if coalesce(r, 0) <> p_revision then return jsonb_build_object('error', 'changed'); end if;
  insert into public.restaurant_hygiene_plan (project_id, revision, plan, updated_by) values (p_restaurant, 1, p_plan, p_actor)
    on conflict (project_id) do update set revision = public.restaurant_hygiene_plan.revision + 1, plan = excluded.plan, updated_by = excluded.updated_by, updated_at = now();
  return jsonb_build_object('ok', true);
end
$$;

/* p_id lo pone quien apunta: si la red falla y se repite, no se apunta dos veces. Con el mismo p_id y otros datos, no se acepta */
create function public.hygiene_add(p_restaurant uuid, p_id uuid, p_kind text, p_day date, p_point text, p_name text, p_action text, p_note text, p_actor uuid, p_role text, p_min numeric default null, p_max numeric default null, p_value numeric default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare x public.restaurant_hygiene_log;
begin
  perform 1 from public.restaurant_projects p where p.id = p_restaurant for update;
  if not found then return null; end if;
  select * into x from public.restaurant_hygiene_log l where l.project_id = p_restaurant and l.id = p_id;
  if found then
    if x.voided_at is null and (x.kind, x.point, x.action, x.note) = (p_kind, p_point, p_action, p_note) and x.value is not distinct from p_value and x.actor is not distinct from p_actor
      then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('error', 'changed');
  end if;
  if (select count(*) from public.restaurant_hygiene_log l where l.project_id = p_restaurant and l.day = p_day) >= 300 then return jsonb_build_object('error', 'full'); end if;
  insert into public.restaurant_hygiene_log (project_id, id, kind, day, point, name, limit_min, limit_max, value, action, note, actor, actor_role)
    values (p_restaurant, p_id, p_kind, p_day, p_point, p_name, p_min, p_max, p_value, p_action, p_note, p_actor, p_role);
  return jsonb_build_object('ok', true);
end
$$;

create function public.hygiene_void(p_restaurant uuid, p_id uuid, p_actor uuid, p_role text, p_any boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare x public.restaurant_hygiene_log;
begin
  select * into x from public.restaurant_hygiene_log l where l.project_id = p_restaurant and l.id = p_id for update;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  if x.voided_at is not null then return jsonb_build_object('ok', true); end if;
  if not p_any and x.actor is distinct from p_actor then return jsonb_build_object('error', 'other'); end if;
  update public.restaurant_hygiene_log l set voided_at = now(), voided_by = p_actor, voided_role = p_role where l.project_id = p_restaurant and l.id = p_id;
  return jsonb_build_object('ok', true);
end
$$;

revoke all on function public.hygiene_read(uuid, date, date, date), public.hygiene_plan_save(uuid, integer, jsonb, uuid), public.hygiene_add(uuid, uuid, text, date, text, text, text, text, uuid, text, numeric, numeric, numeric), public.hygiene_void(uuid, uuid, uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.hygiene_read(uuid, date, date, date), public.hygiene_plan_save(uuid, integer, jsonb, uuid), public.hygiene_add(uuid, uuid, text, date, text, text, text, text, uuid, text, numeric, numeric, numeric), public.hygiene_void(uuid, uuid, uuid, text, boolean) to service_role;
commit;

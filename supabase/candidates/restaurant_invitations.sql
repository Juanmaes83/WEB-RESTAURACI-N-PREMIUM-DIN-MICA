-- C33 · La invitación en un enlace (30/12/2026). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
--
-- · El dueño crea una invitación y comparte su enlace. El invitado dice si viene, con cuántos y, si quiere, sus alergias.
-- · Con el enlace se ve la invitación. Las respuestas no: solo las ve el dueño del local. Quien contesta ve y cambia la suya,
--   con una llave que se queda en su móvil; aquí solo hay su huella.
-- · Las alergias son datos de salud: solo se guardan si la persona lo acepta, y nunca salen por el enlace.
-- · Treinta días después de la celebración las respuestas dejan de enseñarse, y se borran en cuanto alguien toca la invitación o el Studio.
-- · E1: cada persona puede elegir su plato. Se guarda qué ha elegido cada una, en orden: quien contesta y sus acompañantes, sin nombre.
-- · Bodas: cada familia puede tener su enlace, con sus plazas. Mientras haya, solo se contesta con ellos (personal_only).
--   Un enlace perdido se cambia por otro y la respuesta se queda: nunca hay dos para la misma familia.
-- · Menores, transporte, canción y lo que alguien necesita para estar cómodo, solo si el evento lo pregunta. Lo último es dato sensible: va con permiso, como las alergias.
-- · Sin avisos, sin cobros, sin teléfono ni correo.

create table public.restaurant_invitations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  content jsonb not null check (jsonb_typeof(content) = 'object' and pg_column_size(content) < 16000),
  event_on date not null, closes_on date not null check (closes_on <= event_on),
  capacity integer check (capacity between 1 and 2000),
  status text not null default 'open' check (status in ('open', 'closed')),
  personal_only boolean not null default false,
  /* las mesas: {n, shown, tables, at}. Solo nombres de mesa y sillas; los datos de cada persona siguen en su respuesta */
  seating jsonb not null default '{}' check (jsonb_typeof(seating) = 'object' and pg_column_size(seating) < 80000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index restaurant_invitations_project_idx on public.restaurant_invitations (project_id, event_on desc);

create table public.restaurant_invitation_replies (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.restaurant_invitations(id) on delete cascade,
  key_hash text not null check (key_hash ~ '^p?[0-9a-f]{64}$'),
  name text not null check (char_length(name) between 1 and 60),
  coming boolean not null, extra integer not null default 0 check (extra between 0 and 12),
  diet text not null default '' check (char_length(diet) <= 300), diet_consent_at timestamptz,
  guests jsonb not null default '[]',
  needs text not null default '' check (char_length(needs) <= 200),
  ride text not null default '' check (ride in ('', 'ida', 'vuelta', 'todo')),
  song text not null default '' check (char_length(song) <= 100),
  picks jsonb not null default '[]' check (jsonb_typeof(picks) = 'array' and jsonb_array_length(picks) <= 13 and pg_column_size(picks) < 4000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (invitation_id, key_hash),
  check ((diet = '' and needs = '') or diet_consent_at is not null), check (coming or (extra = 0 and diet = '' and picks = '[]' and needs = '' and ride = '' and song = ''))
);

alter table public.restaurant_invitations enable row level security;
alter table public.restaurant_invitation_replies enable row level security;
revoke all on public.restaurant_invitations, public.restaurant_invitation_replies from public, anon, authenticated;

create function public.restaurant_invitation_owner(p_project uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
     and exists (select 1 from public.restaurant_projects p where p.id = p_project and p.owner_id = (select auth.uid()));
$$;
create function public.restaurant_invitation_today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Madrid')::date $$;
create table public.restaurant_invitation_units (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.restaurant_invitations on delete cascade,
  label text not null check(length(label) between 1 and 60),
  key_hash text unique not null check(key_hash ~ '^p[0-9a-f]{64}$'),
  seats integer check(seats between 1 and 13),
  revoked boolean not null default false
);
alter table public.restaurant_invitation_units enable row level security;
revoke all on public.restaurant_invitation_units from public, anon, authenticated;

/* p_label + p_hash: un enlace nuevo. p_unit + p_hash: otro enlace para esa familia, con su respuesta detrás. p_unit sin huella: cambia el nombre y las plazas. p_revoke: deja de valer y la respuesta se queda */
create function public.restaurant_invitation_unit(p_project uuid,p_id uuid,p_label text default null,p_hash text default null,p_revoke uuid default null,p_unit uuid default null,p_seats integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u public.restaurant_invitation_units; clean text := btrim(coalesce(p_label,''));
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  perform 1 from public.restaurant_invitations where id=p_id and project_id=p_project
    and event_on >= public.restaurant_invitation_today()-30 for update;
  if not found then return null; end if;
  if p_revoke is not null then
    update public.restaurant_invitation_units set revoked=true where id=p_revoke and invitation_id=p_id returning * into u;
    if not found then return null; end if;
    return jsonb_build_object('ok',true,'id',u.id);
  end if;
  if p_hash is not null and p_hash !~ '^p[0-9a-f]{64}$' then return '{"error":"key"}'::jsonb; end if;
  if p_unit is not null then
    select * into u from public.restaurant_invitation_units where id=p_unit and invitation_id=p_id for update;
    if not found then return null; end if;
    if p_hash is not null then
      /* la llave cambia a la vez en el enlace y en su respuesta: la familia no pierde nada y no ocupa plazas dos veces */
      update public.restaurant_invitation_replies set key_hash=p_hash where invitation_id=p_id and key_hash=u.key_hash;
      update public.restaurant_invitation_units set key_hash=p_hash, revoked=false where id=u.id;
    else
      if char_length(clean) not between 1 and 60 or p_seats not between 1 and 13 then return '{"error":"form"}'::jsonb; end if;
      if p_seats < (select 1+extra from public.restaurant_invitation_replies where invitation_id=p_id and key_hash=u.key_hash and coming) then return '{"error":"seats"}'::jsonb; end if;
      update public.restaurant_invitation_units set label=clean, seats=p_seats where id=u.id;
    end if;
    return jsonb_build_object('ok',true,'id',u.id);
  end if;
  if p_hash is null or char_length(clean) not between 1 and 60 or p_seats not between 1 and 13 then return '{"error":"form"}'::jsonb; end if;
  if exists (select 1 from public.restaurant_invitation_units where invitation_id=p_id and lower(label)=lower(clean)) then return '{"error":"same"}'::jsonb; end if;
  if (select count(*) from public.restaurant_invitation_units where invitation_id=p_id)>=600 then return '{"error":"many"}'::jsonb; end if;
  /* con el primer enlace de familia, el general deja de recibir respuestas nuevas. El dueño puede volver a abrirlo */
  if not exists (select 1 from public.restaurant_invitation_units where invitation_id=p_id) then update public.restaurant_invitations set personal_only=true where id=p_id; end if;
  insert into public.restaurant_invitation_units(invitation_id,label,key_hash,seats) values(p_id,clean,p_hash,p_seats) returning * into u;
  return jsonb_build_object('ok',true,'id',u.id);
end $$;
revoke all on function public.restaurant_invitation_unit(uuid,uuid,text,text,uuid,uuid,integer) from public,anon;
grant execute on function public.restaurant_invitation_unit(uuid,uuid,text,text,uuid,uuid,integer) to authenticated;

create function public.restaurant_invitation_purge(p_project uuid) returns void language sql volatile security definer set search_path = '' as $$
  delete from public.restaurant_invitation_units u using public.restaurant_invitations i where u.invitation_id=i.id and i.project_id=p_project and i.event_on<public.restaurant_invitation_today()-30;
  delete from public.restaurant_invitation_replies r using public.restaurant_invitations i
   where i.id = r.invitation_id and i.project_id = p_project and i.event_on < public.restaurant_invitation_today() - 30;
$$;

/* ---- el dueño ---- */
create function public.restaurant_invitation_save(p_project uuid, p_content jsonb, p_event date, p_closes date, p_capacity integer default null, p_id uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations;
  a jsonb; z text; k text; ids text[] := '{}';
  wall timestamp; prev_start timestamp; prev_end timestamp;
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' or pg_column_size(p_content) >= 16000 or btrim(coalesce(p_content->>'title', '')) = '' then return jsonb_build_object('error', 'content'); end if;
  if p_event is null or p_closes is null or p_closes > p_event or p_event > public.restaurant_invitation_today() + 1100 or (p_id is null and p_event < public.restaurant_invitation_today()) then return jsonb_build_object('error', 'date'); end if;
  if p_capacity is not null and p_capacity not between 1 and 2000 then return jsonb_build_object('error', 'capacity'); end if;
  -- Validar también las escrituras directas por RPC. El fin es exclusivo.
  if p_content ? 'actos' then
    if jsonb_typeof(p_content->'actos') <> 'array' then return '{"error":"programa"}'::jsonb; end if;
    if jsonb_array_length(p_content->'actos') > 12 then return '{"error":"programa"}'::jsonb; end if;
    z := p_content->>'zona';
    if jsonb_array_length(p_content->'actos') > 0 and not exists
      (select 1 from pg_catalog.pg_timezone_names where name = z and length(z) <= 64)
    then return '{"error":"programa"}'::jsonb; end if;
    for a in select value from jsonb_array_elements(p_content->'actos') loop
      if jsonb_typeof(a) <> 'object' or coalesce(a->>'id','') !~ '^[A-Za-z0-9-]{1,40}$'
        or (a->>'id') = any(ids) or coalesce(a->'dia','null') not in ('0'::jsonb,'1'::jsonb)
        or jsonb_typeof(a->'titulo') is distinct from 'string' or (a->>'titulo') !~ '[^[:space:]]'
        or length(a->>'titulo') > 64 or length(a->>'lugar') > 80 or length(a->>'nota') > 120
        or coalesce(a->>'inicio','') = ''
      then return '{"error":"programa"}'::jsonb; end if;
      ids := array_append(ids,a->>'id');
      foreach k in array array['inicio','fin'] loop
        if k='fin' and coalesce(a->>k,'')='' then continue; end if;
        if (a->>k) !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then return '{"error":"programa"}'::jsonb; end if;
        wall := (p_event + (a->>'dia')::int) + (a->>k)::time;
        -- Una hora saltada no vuelve al mismo minuto. Una repetida admite dos instantes.
        if ((wall at time zone z) at time zone z) <> wall or exists (
          select 1 from (values (interval '-24 hours'),(interval '24 hours')) as dif(delta)
          where ((((wall+delta) at time zone z)-delta) at time zone z) = wall
            and ((wall+delta) at time zone z)-delta <> (wall at time zone z)
        ) then return '{"error":"programa"}'::jsonb; end if;
        if wall <= prev_start or wall < prev_end then return '{"error":"programa"}'::jsonb; end if;
        if k='inicio' then prev_start := wall; else prev_end := wall; end if;
      end loop;
    end loop;
  end if;
  if p_id is null then
    /* de una en una por local: si no, dos a la vez se saltarían el tope */
    perform 1 from public.restaurant_projects where id = p_project for update;
    if (select count(*) from public.restaurant_invitations where project_id = p_project) >= 200 then return jsonb_build_object('error', 'many'); end if;
    insert into public.restaurant_invitations (project_id, content, event_on, closes_on, capacity) values (p_project, p_content, p_event, p_closes, p_capacity) returning * into i;
  else
    update public.restaurant_invitations set content = p_content, event_on = p_event, closes_on = p_closes, capacity = p_capacity, updated_at = now()
      where id = p_id and project_id = p_project returning * into i;
    if not found then return null; end if;
  end if;
  return jsonb_build_object('id', i.id);
end $$;

create function public.restaurant_invitation_list(p_project uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  perform public.restaurant_invitation_purge(p_project);
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'content', i.content, 'event', i.event_on, 'closes', i.closes_on, 'capacity', i.capacity, 'status', i.status, 'personal', i.personal_only,
      'units', (select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'label',u.label,'seats',u.seats,'revoked',u.revoked,'answer',a.coming,'people',case when a.coming then 1+a.extra end) order by u.label,u.id),'[]')
        from public.restaurant_invitation_units u left join public.restaurant_invitation_replies a on a.invitation_id=u.invitation_id and a.key_hash=u.key_hash where u.invitation_id=i.id),
      'replies', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'coming', r.coming, 'extra', r.extra, 'diet', r.diet, 'guests', r.guests, 'picks', r.picks, 'needs', r.needs, 'ride', r.ride, 'song', r.song,
        'unit', (select u.label from public.restaurant_invitation_units u where u.invitation_id = i.id and u.key_hash = r.key_hash)) order by r.created_at), '[]'::jsonb)
        from public.restaurant_invitation_replies r where r.invitation_id = i.id)) order by i.event_on desc, i.created_at desc)
    from public.restaurant_invitations i where i.project_id = p_project), '[]'::jsonb);
end $$;

/* p_what: close · reopen · personal (solo con enlace de familia) · everyone · delete · reply (quita una respuesta) */
create function public.restaurant_invitation_manage(p_project uuid, p_id uuid, p_what text, p_reply uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.restaurant_invitation_owner(p_project) or not exists (select 1 from public.restaurant_invitations where id = p_id and project_id = p_project) then return null; end if;
  if p_what in ('close', 'reopen') then update public.restaurant_invitations set status = case p_what when 'close' then 'closed' else 'open' end, updated_at = now() where id = p_id;
  elsif p_what in ('personal', 'everyone') then update public.restaurant_invitations set personal_only = p_what = 'personal', updated_at = now() where id = p_id;
  elsif p_what = 'delete' then delete from public.restaurant_invitations where id = p_id;
  elsif p_what = 'reply' then delete from public.restaurant_invitation_replies where id = p_reply and invitation_id = p_id;
  else return jsonb_build_object('error', 'what'); end if;
  return jsonb_build_object('done', p_what);
end $$;

/* ---- el invitado (solo a través del servidor) ---- */
/* lo que se ve con el enlace: la invitación y, con su llave, la propia respuesta. Nunca cuánta gente viene ni quién */
/* ---- las mesas (lote 2) ---- */
/* las mesas de una respuesta, por persona: ["Olivo","Olivo",""]. Quien ya no viene no aparece */
create function public.restaurant_invitation_tables(p_seating jsonb, p_reply uuid, p_extra integer)
returns jsonb language sql immutable set search_path = '' as $$
  select case when p_seating ? 'tables' then (select jsonb_agg(coalesce((select t->>'name' from jsonb_array_elements(p_seating->'tables') t where t->>'id' = split_part(p_seating->'at'->>(p_reply::text || ':' || k), '.', 1)), '') order by k) from generate_series(0, p_extra) k) else '[]'::jsonb end;
$$;
/* guarda el plano entero. p_was es la versión que se estaba mirando: si alguien guardó otra antes, no se pisa y se devuelve la que hay */
create function public.restaurant_invitation_seat(p_project uuid, p_id uuid, p_seating jsonb, p_was integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations; ahora integer; nuevo jsonb;
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id and project_id = p_project for update; if not found then return null; end if;
  ahora := coalesce((i.seating->>'n')::integer, 0);
  if p_was is distinct from ahora then return jsonb_build_object('error', 'changed', 'seating', i.seating); end if;
  if p_seating is null or jsonb_typeof(p_seating) <> 'object' or pg_column_size(p_seating) >= 79000 or jsonb_typeof(p_seating->'tables') is distinct from 'array' or jsonb_typeof(p_seating->'at') is distinct from 'object' or jsonb_typeof(p_seating->'shown') is distinct from 'boolean' then return jsonb_build_object('error', 'form'); end if;
  if jsonb_array_length(p_seating->'tables') > 60 or exists (select 1 from jsonb_array_elements(p_seating->'tables') t where jsonb_typeof(t) <> 'object' or coalesce(t->>'id', '') !~ '^t[a-z0-9]{1,8}$' or char_length(btrim(coalesce(t->>'name', ''))) not between 1 and 40
      or coalesce(t->>'seats', '') !~ '^\d{1,2}$' or not case t->>'shape' when 'round' then (t->>'seats')::integer between 1 and 14 when 'long' then (t->>'seats')::integer between 1 and 24 else false end)
     or (select count(*) <> count(distinct t->>'id') from jsonb_array_elements(p_seating->'tables') t) then return jsonb_build_object('error', 'table'); end if;
  if exists (select 1 from jsonb_each_text(p_seating->'at') a where a.value !~ '^t[a-z0-9]{1,8}\.(0|[1-9]\d?)$' or not exists (select 1 from jsonb_array_elements(p_seating->'tables') t where t->>'id' = split_part(a.value, '.', 1) and split_part(a.value, '.', 2)::integer < (t->>'seats')::integer))
     or (select count(*) <> count(distinct split_part(value, '.', 1) || '.' || split_part(value, '.', 2)::integer) from jsonb_each_text(p_seating->'at')) then return jsonb_build_object('error', 'seat'); end if;
  if exists (select 1 from jsonb_object_keys(p_seating->'at') k where k !~ '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}:(0|[1-9]\d?)$'
      or not exists (select 1 from public.restaurant_invitation_replies r where r.invitation_id = i.id and r.coming and r.id::text = split_part(k, ':', 1) and split_part(k, ':', 2)::integer <= r.extra)) then return jsonb_build_object('error', 'guest'); end if;
  nuevo := jsonb_build_object('n', ahora + 1, 'shown', p_seating->'shown', 'at', p_seating->'at', 'tables', (select coalesce(jsonb_agg(jsonb_build_object('id', t->>'id', 'name', btrim(t->>'name'), 'shape', t->>'shape', 'seats', (t->>'seats')::integer) order by n), '[]'::jsonb) from jsonb_array_elements(p_seating->'tables') with ordinality x(t, n)));
  update public.restaurant_invitations set seating = nuevo, updated_at = now() where id = i.id;
  return jsonb_build_object('seating', nuevo);
end $$;
revoke all on function public.restaurant_invitation_tables(jsonb, uuid, integer), public.restaurant_invitation_seat(uuid, uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.restaurant_invitation_seat(uuid, uuid, jsonb, integer) to authenticated;

create function public.restaurant_invitation_get(p_restaurant uuid, p_id uuid, p_key_hash text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations;
begin
  perform public.restaurant_invitation_purge(p_restaurant);
  select * into i from public.restaurant_invitations where id = p_id and project_id = p_restaurant;
  if not found or i.event_on < public.restaurant_invitation_today() - 30 then return null; end if;
  if left(p_key_hash,1)='p' and not exists(select 1 from public.restaurant_invitation_units where invitation_id=p_id and key_hash=p_key_hash and not revoked) then return null; end if;
  return jsonb_build_object('unit',(select label from public.restaurant_invitation_units where invitation_id=p_id and key_hash=p_key_hash),
    'seats',(select seats from public.restaurant_invitation_units where invitation_id=p_id and key_hash=p_key_hash),
    /* sin enlace de familia y sin haber contestado antes, se mira pero no se contesta */
    'personal', i.personal_only and coalesce(left(p_key_hash,1),'')<>'p' and not exists(select 1 from public.restaurant_invitation_replies where invitation_id=p_id and key_hash=p_key_hash),
    'content', i.content, 'event', i.event_on, 'closes', i.closes_on,
    'open', i.status = 'open' and i.closes_on >= public.restaurant_invitation_today(),
    'mine', (select jsonb_build_object('name', r.name, 'coming', r.coming, 'extra', r.extra, 'diet', r.diet, 'guests', r.guests, 'picks', r.picks, 'needs', r.needs, 'ride', r.ride, 'song', r.song, 'tables', case when r.coming and i.seating->'shown' = 'true'::jsonb then public.restaurant_invitation_tables(i.seating, r.id, r.extra) else '[]'::jsonb end) from public.restaurant_invitation_replies r where r.invitation_id = i.id and r.key_hash = p_key_hash));
end $$;

create function public.restaurant_invitation_reply(p_restaurant uuid, p_id uuid, p_key_hash text, p_name text, p_coming boolean, p_extra integer, p_diet text, p_consent boolean, p_picks jsonb default '[]',p_guests jsonb default '[]',p_more jsonb default '{}')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations; u public.restaurant_invitation_units; clean text := btrim(coalesce(p_name, ''));
  help text := case when p_coming then btrim(coalesce(p_more->>'needs', '')) else '' end; bus text := case when p_coming then coalesce(p_more->>'ride', '') else '' end; tune text := case when p_coming then btrim(coalesce(p_more->>'song', '')) else '' end;
  food text := case when p_coming then btrim(coalesce(p_diet, '')) else '' end; more integer := case when p_coming then coalesce(p_extra, 0) else 0 end; dishes jsonb := case when p_coming then coalesce(p_picks, '[]') else '[]' end;
begin
  if p_key_hash is null or p_key_hash !~ '^p?[0-9a-f]{64}$' or p_coming is null or char_length(clean) not between 1 and 60 or more not between 0 and 12 or char_length(food) > 300 or jsonb_typeof(dishes) <> 'array' or pg_column_size(dishes) >= 4000 then return jsonb_build_object('error', 'form'); end if;
  if jsonb_array_length(dishes) > 1 + more then return jsonb_build_object('error', 'form'); end if;
  if char_length(help) > 200 or char_length(tune) > 100 or bus not in ('', 'ida', 'vuelta', 'todo') then return jsonb_build_object('error', 'form'); end if;
  if not p_coming then p_guests := '[]'; end if;
  if jsonb_typeof(p_guests) is distinct from 'array' then return '{"error":"form"}'::jsonb; end if;
  if jsonb_array_length(p_guests)>more or exists(select from jsonb_array_elements(p_guests) g
    where jsonb_typeof(g->'name') is distinct from 'string' or jsonb_typeof(g->'diet') is distinct from 'string'
    or length(g->>'name')>60 or length(g->>'diet')>150 or g-'name'-'diet'-'age'<>'{}'::jsonb
    or (g ? 'age' and coalesce(g->>'age','') not in ('menor','bebe')))
  then return '{"error":"form"}'::jsonb; end if;
  if exists(select from jsonb_array_elements(p_guests) g where g->>'diet'<>'') and p_consent is not true then return '{"error":"consent"}'::jsonb; end if;
  if (food <> '' or help <> '') and p_consent is not true then return jsonb_build_object('error', 'consent'); end if;
  /* con la fila cogida, dos que contestan a la vez no se saltan el aforo */
  select * into i from public.restaurant_invitations where id = p_id and project_id = p_restaurant for update;
  if not found then return null; end if;
  if left(p_key_hash,1)='p' then
    select * into u from public.restaurant_invitation_units where invitation_id=p_id and key_hash=p_key_hash and not revoked;
    if not found then return null; end if;
  elsif i.personal_only and not exists(select 1 from public.restaurant_invitation_replies where invitation_id=p_id and key_hash=p_key_hash) then return '{"error":"personal"}'::jsonb; end if;
  if i.status <> 'open' or i.closes_on < public.restaurant_invitation_today() then return jsonb_build_object('error', 'closed'); end if;
  if p_coming and 1 + more > u.seats then return jsonb_build_object('error', 'seats', 'seats', u.seats); end if;
  if p_coming and i.capacity is not null and 1 + more + coalesce((select sum(1 + extra) from public.restaurant_invitation_replies where invitation_id = i.id and coming and key_hash <> p_key_hash), 0) > i.capacity then
    return jsonb_build_object('error', 'full'); end if;
  if not exists (select 1 from public.restaurant_invitation_replies where invitation_id = i.id and key_hash = p_key_hash)
     and (select count(*) from public.restaurant_invitation_replies where invitation_id = i.id) >= 600 then return jsonb_build_object('error', 'many'); end if;
  insert into public.restaurant_invitation_replies (invitation_id, key_hash, name, coming, extra, diet, diet_consent_at, picks, guests, needs, ride, song) values (i.id, p_key_hash, clean, p_coming, more, food, case when p_consent then now() end, dishes, p_guests, help, bus, tune)
    on conflict (invitation_id, key_hash) do update set name = excluded.name, coming = excluded.coming, extra = excluded.extra, diet = excluded.diet, diet_consent_at = excluded.diet_consent_at, guests = excluded.guests, picks = excluded.picks, needs = excluded.needs, ride = excluded.ride, song = excluded.song, updated_at = now();
  return jsonb_build_object('saved', true);
end $$;

/* borrar la propia respuesta se puede siempre, también con la invitación cerrada */
create function public.restaurant_invitation_forget(p_restaurant uuid, p_id uuid, p_key_hash text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if left(p_key_hash,1)='p' and not exists(select 1 from public.restaurant_invitation_units where invitation_id=p_id and key_hash=p_key_hash and not revoked) then return null; end if;
  delete from public.restaurant_invitation_replies r using public.restaurant_invitations i where i.id = r.invitation_id and i.id = p_id and i.project_id = p_restaurant and r.key_hash = p_key_hash;
  return jsonb_build_object('done', true);
end $$;

revoke all on function public.restaurant_invitation_owner(uuid), public.restaurant_invitation_today(), public.restaurant_invitation_purge(uuid),
  public.restaurant_invitation_save(uuid, jsonb, date, date, integer, uuid), public.restaurant_invitation_list(uuid), public.restaurant_invitation_manage(uuid, uuid, text, uuid),
  public.restaurant_invitation_get(uuid, uuid, text), public.restaurant_invitation_reply(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb), public.restaurant_invitation_forget(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_invitation_save(uuid, jsonb, date, date, integer, uuid), public.restaurant_invitation_list(uuid), public.restaurant_invitation_manage(uuid, uuid, text, uuid) to authenticated;
grant execute on function public.restaurant_invitation_get(uuid, uuid, text), public.restaurant_invitation_reply(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb), public.restaurant_invitation_forget(uuid, uuid, text) to service_role;

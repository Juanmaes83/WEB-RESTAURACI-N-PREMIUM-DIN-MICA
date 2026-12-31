-- La cámara de la fiesta · E5 y Bodas B17, B18, B19, B39, B42, B59 y B66 (31/12/2026). CANDIDATA. No está aplicada en ninguna base.
-- Va encima de restaurant_invitations.sql y restaurant_invitation_day.sql. No cambia ninguna de sus tablas ni funciones.
--
-- · Cada fiesta puede tener una cámara: un enlace (y su QR) para los invitados y otro para quien revisa las fotos.
--   Las dos llaves nacen en el navegador del dueño. Aquí solo queda su huella.
-- · Cada móvil tiene un carrete con un número de fotos. El hueco se reserva al empezar a subir y se gasta al terminar:
--   una subida que falla no gasta. El nombre de la foto lo pone el móvil, así repetirla no gasta dos.
-- · Nadie ve ninguna foto antes de la hora de revelado, ni la suya. La hora la dice esta base, no el móvil.
-- · Después del revelado, los demás solo ven las que alguien ha aprobado. Cada uno puede retirar las suyas cuando quiera.
-- · Las fotos van a un cubo privado propio. El navegador nunca recibe su ruta. Se borran noventa días después de la fiesta.

create table public.restaurant_party_cameras (
  invitation_id uuid primary key references public.restaurant_invitations(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  desk_hash text check (desk_hash ~ '^[0-9a-f]{64}$'),
  shots integer not null default 24 check (shots between 1 and 36),
  look text not null default 'pelicula' check (look in ('pelicula', 'natural')),
  reveal_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'paused')),
  created_at timestamptz not null default now()
);
/* sin referencia a la cámara a propósito: si se borra la fiesta, la fila queda hasta que el servidor borra su archivo */
create table public.restaurant_party_shots (
  id uuid primary key,
  invitation_id uuid not null,
  project_id uuid not null,
  roll_hash text not null check (roll_hash ~ '^[0-9a-f]{64}$'),
  author text not null default '' check (char_length(author) <= 60),
  status text not null default 'open' check (status in ('open', 'wait', 'yes', 'no', 'gone')),
  file boolean not null default false,
  width integer, height integer,
  taken_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index restaurant_party_shots_party on public.restaurant_party_shots (invitation_id, status, taken_at);
create index restaurant_party_shots_project on public.restaurant_party_shots (project_id, status);
alter table public.restaurant_party_cameras enable row level security;
alter table public.restaurant_party_shots enable row level security;
revoke all on public.restaurant_party_cameras, public.restaurant_party_shots from public, anon, authenticated, service_role;

do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('fiesta-fotos', 'fiesta-fotos', false, 3145728, array['image/jpeg']) on conflict do nothing;
  end if;
end $$;

/* un hueco reservado hace más de diez minutos y sin foto vuelve al carrete */
create function public.restaurant_party_camera_used(p_id uuid, p_roll text) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.restaurant_party_shots where invitation_id = p_id and roll_hash = p_roll and (status <> 'open' or created_at > now() - interval '10 minutes');
$$;

/* ---- el dueño ---- */
create function public.restaurant_party_camera_set(p_project uuid, p_id uuid, p_config jsonb, p_key_hash text default null, p_desk_hash text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; f date; cuando timestamptz; dueno boolean := public.restaurant_invitation_owner(p_project);
begin
  if not coalesce(dueno, false) then return null; end if;
  select event_on into f from public.restaurant_invitations where id = p_id and project_id = p_project;
  if not found then return null; end if;
  if (p_key_hash is not null and p_key_hash !~ '^[0-9a-f]{64}$') or (p_desk_hash is not null and p_desk_hash !~ '^[0-9a-f]{64}$') or p_key_hash = p_desk_hash then return '{"error":"key"}'::jsonb; end if;
  if p_config is null or jsonb_typeof(p_config) <> 'object' or coalesce(p_config->>'shots', '') !~ '^\d{1,2}$' or (p_config->>'shots')::integer not between 1 and 36
     or coalesce(p_config->>'look', '') not in ('pelicula', 'natural') or coalesce(p_config->>'status', '') not in ('open', 'paused') then return '{"error":"form"}'::jsonb; end if;
  begin cuando := (p_config->>'reveal')::timestamptz; exception when others then return '{"error":"reveal"}'::jsonb; end;
  /* nunca antes de la fiesta ni más allá de treinta días: las fotos caducan */
  if cuando is null or cuando < (f::timestamp at time zone 'Europe/Madrid') or cuando > ((f + 30)::timestamp at time zone 'Europe/Madrid') then return '{"error":"reveal"}'::jsonb; end if;
  select * into c from public.restaurant_party_cameras where invitation_id = p_id for update;
  if not found then
    if p_key_hash is null then return '{"error":"key"}'::jsonb; end if;
    insert into public.restaurant_party_cameras (invitation_id, project_id, key_hash, desk_hash, shots, look, reveal_at, status)
      values (p_id, p_project, p_key_hash, p_desk_hash, (p_config->>'shots')::integer, p_config->>'look', cuando, p_config->>'status');
  else
    /* ya revelado, no se vuelve a tapar: quien lo vio, lo vio */
    if c.reveal_at <= now() then cuando := c.reveal_at; end if;
    update public.restaurant_party_cameras set key_hash = coalesce(p_key_hash, key_hash), desk_hash = coalesce(p_desk_hash, desk_hash), shots = (p_config->>'shots')::integer, look = p_config->>'look', reveal_at = cuando, status = p_config->>'status' where invitation_id = p_id;
  end if;
  return '{"saved":true}'::jsonb;
end $$;

create function public.restaurant_party_camera_list(p_project uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.restaurant_invitation_owner(p_project), false) then return null; end if;
  return coalesce((select jsonb_object_agg(c.invitation_id, jsonb_build_object('shots', c.shots, 'look', c.look, 'status', c.status, 'reveal', c.reveal_at, 'revealed', c.reveal_at <= now(), 'desk', c.desk_hash is not null,
    'photos', (select count(*) from public.restaurant_party_shots s where s.invitation_id = c.invitation_id and s.status in ('wait', 'yes', 'no')),
    'waiting', (select count(*) from public.restaurant_party_shots s where s.invitation_id = c.invitation_id and s.status = 'wait'),
    'people', (select count(distinct s.roll_hash) from public.restaurant_party_shots s where s.invitation_id = c.invitation_id and s.status in ('wait', 'yes', 'no')))) from public.restaurant_party_cameras c where c.project_id = p_project), '{}'::jsonb);
end $$;

/* ---- el invitado (solo a través del servidor) ---- */
create function public.restaurant_party_camera_get(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; i public.restaurant_invitations; hoy date := public.restaurant_invitation_today();
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash;
  if not found then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < hoy - 90 then return '{"error":"expired"}'::jsonb; end if;
  return jsonb_build_object('content', i.content, 'event', i.event_on, 'now', (extract(epoch from now()) * 1000)::bigint, 'reveal', (extract(epoch from c.reveal_at) * 1000)::bigint, 'revealed', c.reveal_at <= now(),
    'shots', c.shots, 'look', c.look, 'used', public.restaurant_party_camera_used(p_id, p_roll),
    /* se hacen fotos desde el día de la fiesta hasta que se revelan, y como mucho el día siguiente */
    'can', c.status = 'open' and c.reveal_at > now() and hoy between i.event_on and i.event_on + 1, 'why', case when c.status = 'paused' then 'paused' when hoy < i.event_on then 'before' else 'after' end,
    'mine', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'at', (extract(epoch from s.taken_at) * 1000)::bigint, 'status', case when c.reveal_at <= now() then s.status else 'hidden' end) order by s.taken_at, s.id), '[]'::jsonb) from public.restaurant_party_shots s where s.invitation_id = p_id and s.roll_hash = p_roll and s.status in ('wait', 'yes', 'no')));
end $$;

create function public.restaurant_party_shot_begin(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_shot uuid, p_author text default '', p_taken bigint default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; s public.restaurant_party_shots; hecha timestamptz := now(); f date; hoy date := public.restaurant_invitation_today();
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash for update;
  if not found then return null; end if;
  if p_roll !~ '^[0-9a-f]{64}$' or p_shot is null or char_length(btrim(coalesce(p_author, ''))) > 60 then return '{"error":"form"}'::jsonb; end if;
  select * into s from public.restaurant_party_shots where id = p_shot;
  if found then
    if s.invitation_id <> p_id or s.roll_hash <> p_roll then return '{"error":"form"}'::jsonb; end if;
    if s.status <> 'open' then return jsonb_build_object('done', true); end if;
  end if;
  select event_on into f from public.restaurant_invitations where id = p_id;
  if c.status <> 'open' then return '{"error":"paused"}'::jsonb; end if;
  /* lo hecho sin cobertura puede llegar tarde: hasta tres días después de la fiesta, aunque ya se haya revelado. Pasa por revisión igual */
  if hoy < f then return '{"error":"before"}'::jsonb; end if;
  if hoy > f + 3 then return '{"error":"after"}'::jsonb; end if;
  if s.id is null or s.created_at <= now() - interval '10 minutes' then
    if public.restaurant_party_camera_used(p_id, p_roll) >= c.shots then return '{"error":"full"}'::jsonb; end if;
    /* un enlace en manos de cualquiera no puede llenar el almacén */
    if s.id is null and (select count(*) from public.restaurant_party_shots where invitation_id = p_id) >= 5000 then return '{"error":"many"}'::jsonb; end if;
    /* la hora la dice el móvil solo si cabe entre el día de la fiesta y ahora: la que esperó sin cobertura sale en su sitio */
    if p_taken between (extract(epoch from (f::timestamp at time zone 'Europe/Madrid')) * 1000)::bigint and (extract(epoch from now()) * 1000)::bigint then hecha := to_timestamp(p_taken / 1000.0); end if;
    insert into public.restaurant_party_shots (id, invitation_id, project_id, roll_hash, author, taken_at) values (p_shot, p_id, p_restaurant, p_roll, btrim(coalesce(p_author, '')), hecha)
      on conflict (id) do update set created_at = now(), author = coalesce(nullif(excluded.author, ''), public.restaurant_party_shots.author);
  end if;
  return jsonb_build_object('go', true);
end $$;

create function public.restaurant_party_shot_done(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_shot uuid, p_width integer, p_height integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare c public.restaurant_party_cameras;
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash for update;
  if not found then return null; end if;
  update public.restaurant_party_shots set status = 'wait', file = true, width = p_width, height = p_height where id = p_shot and invitation_id = p_id and roll_hash = p_roll and status = 'open';
  if not found and not exists (select 1 from public.restaurant_party_shots where id = p_shot and invitation_id = p_id and roll_hash = p_roll and status in ('wait', 'yes', 'no')) then return '{"error":"shot"}'::jsonb; end if;
  return jsonb_build_object('used', public.restaurant_party_camera_used(p_id, p_roll), 'shots', c.shots);
end $$;

/* retirar la propia: deja de verse en el acto. El hueco no vuelve, como en un carrete */
create function public.restaurant_party_shot_drop(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_shot uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash) then return null; end if;
  update public.restaurant_party_shots set status = 'gone', author = '' where id = p_shot and invitation_id = p_id and roll_hash = p_roll and status in ('wait', 'yes', 'no');
  if not found then return '{"error":"shot"}'::jsonb; end if;
  return '{"gone":true}'::jsonb;
end $$;

/* el álbum: nada antes de la hora. Después, las aprobadas y las propias */
create function public.restaurant_party_album(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; f date;
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash;
  if not found then return null; end if;
  select event_on into f from public.restaurant_invitations where id = p_id;
  if f < public.restaurant_invitation_today() - 90 then return '{"error":"expired"}'::jsonb; end if;
  if c.reveal_at > now() then return '{"error":"hidden"}'::jsonb; end if;
  return jsonb_build_object('total', (select count(*) from public.restaurant_party_shots s where s.invitation_id = p_id and s.file and (s.status = 'yes' or (s.roll_hash = p_roll and s.status in ('wait', 'no')))),
    'photos', coalesce((select jsonb_agg(x.o) from (select jsonb_build_object('id', s.id, 'author', s.author, 'w', s.width, 'h', s.height, 'at', (extract(epoch from s.taken_at) * 1000)::bigint, 'mine', s.roll_hash = p_roll, 'status', case when s.roll_hash = p_roll then s.status else 'yes' end) o
      from public.restaurant_party_shots s where s.invitation_id = p_id and s.file and (s.status = 'yes' or (s.roll_hash = p_roll and s.status in ('wait', 'no'))) order by s.taken_at, s.id offset greatest(0, coalesce(p_offset, 0)) limit 48) x), '[]'::jsonb));
end $$;

/* ---- quien revisa ---- */
create function public.restaurant_party_desk(p_restaurant uuid, p_id uuid, p_desk_hash text, p_status text default 'wait', p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; i public.restaurant_invitations;
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and desk_hash = p_desk_hash;
  if not found or p_status not in ('wait', 'yes', 'no') then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < public.restaurant_invitation_today() - 90 then return '{"error":"expired"}'::jsonb; end if;
  return jsonb_build_object('content', i.content, 'event', i.event_on, 'now', (extract(epoch from now()) * 1000)::bigint, 'reveal', (extract(epoch from c.reveal_at) * 1000)::bigint, 'revealed', c.reveal_at <= now(),
    'counts', (select jsonb_build_object('wait', count(*) filter (where s.status = 'wait'), 'yes', count(*) filter (where s.status = 'yes'), 'no', count(*) filter (where s.status = 'no'), 'people', count(distinct s.roll_hash) filter (where s.status in ('wait', 'yes', 'no'))) from public.restaurant_party_shots s where s.invitation_id = p_id),
    'photos', coalesce((select jsonb_agg(x.o) from (select jsonb_build_object('id', s.id, 'author', s.author, 'w', s.width, 'h', s.height, 'at', (extract(epoch from s.taken_at) * 1000)::bigint, 'status', s.status) o
      from public.restaurant_party_shots s where s.invitation_id = p_id and s.file and s.status = p_status order by s.taken_at, s.id offset greatest(0, coalesce(p_offset, 0)) limit 48) x), '[]'::jsonb));
end $$;

create function public.restaurant_party_desk_mark(p_restaurant uuid, p_id uuid, p_desk_hash text, p_shots jsonb, p_status text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare k integer;
begin
  if p_status is null or p_status not in ('wait', 'yes', 'no') or coalesce(jsonb_array_length(p_shots), 0) not between 1 and 48 then return '{"error":"form"}'::jsonb; end if;
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and desk_hash = p_desk_hash) then return null; end if;
  update public.restaurant_party_shots set status = p_status where id in (select x::uuid from jsonb_array_elements_text(p_shots) x) and invitation_id = p_id and status in ('wait', 'yes', 'no');
  get diagnostics k = row_count;
  return jsonb_build_object('marked', k);
end $$;

/* lo que hay que borrar del almacén: retiradas, fiestas borradas, huecos que no llegaron y lo caducado */
create function public.restaurant_party_sweep(p_restaurant uuid, p_done jsonb default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_done is not null then
    /* la retirada conserva la fila sin nombre ni foto: así el hueco sigue gastado */
    update public.restaurant_party_shots set file = false, width = null, height = null where project_id = p_restaurant and id in (select x::uuid from jsonb_array_elements_text(p_done) x) and status = 'gone';
    delete from public.restaurant_party_shots s where s.project_id = p_restaurant and s.id in (select x::uuid from jsonb_array_elements_text(p_done) x) and ((s.status = 'open' and s.created_at < now() - interval '1 day')
      or not exists (select 1 from public.restaurant_invitations i where i.id = s.invitation_id and i.event_on >= public.restaurant_invitation_today() - 90));
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'invitation', x.invitation_id)) from (select s.id, s.invitation_id from public.restaurant_party_shots s where s.project_id = p_restaurant
    and ((s.status = 'gone' and s.file) or (s.status = 'open' and s.created_at < now() - interval '1 day')
      or not exists (select 1 from public.restaurant_invitations i where i.id = s.invitation_id and i.event_on >= public.restaurant_invitation_today() - 90)) limit 50) x), '[]'::jsonb);
end $$;

revoke all on function public.restaurant_party_camera_used(uuid, text), public.restaurant_party_camera_set(uuid, uuid, jsonb, text, text), public.restaurant_party_camera_list(uuid), public.restaurant_party_camera_get(uuid, uuid, text, text),
  public.restaurant_party_shot_begin(uuid, uuid, text, text, uuid, text, bigint), public.restaurant_party_shot_done(uuid, uuid, text, text, uuid, integer, integer), public.restaurant_party_shot_drop(uuid, uuid, text, text, uuid),
  public.restaurant_party_album(uuid, uuid, text, text, integer), public.restaurant_party_desk(uuid, uuid, text, text, integer), public.restaurant_party_desk_mark(uuid, uuid, text, jsonb, text), public.restaurant_party_sweep(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.restaurant_party_camera_set(uuid, uuid, jsonb, text, text), public.restaurant_party_camera_list(uuid) to authenticated;
grant execute on function public.restaurant_party_camera_get(uuid, uuid, text, text), public.restaurant_party_shot_begin(uuid, uuid, text, text, uuid, text, bigint), public.restaurant_party_shot_done(uuid, uuid, text, text, uuid, integer, integer),
  public.restaurant_party_shot_drop(uuid, uuid, text, text, uuid), public.restaurant_party_album(uuid, uuid, text, text, integer), public.restaurant_party_desk(uuid, uuid, text, text, integer), public.restaurant_party_desk_mark(uuid, uuid, text, jsonb, text),
  public.restaurant_party_sweep(uuid, jsonb) to service_role;

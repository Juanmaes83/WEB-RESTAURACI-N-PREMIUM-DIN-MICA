-- Las canciones que piden los invitados · Bodas B81 (2/1/2027). CANDIDATA. No está aplicada en ninguna base.
-- Va encima de restaurant_party_camera.sql. No cambia ninguna tabla ni función que ya exista: usa sus dos llaves.
--
-- · Solo texto: título y artista. No se guarda quién la pide, solo la huella de su móvil. No hay música ni archivos.
-- · El turno (place) es el de llegada y no cambia nunca: ni el veto, ni la pausa, ni un momento protegido lo mueven.
-- · Quien pincha tiene llave propia. La de revisar abre también las fotos y las voces privadas: no se le puede dar.
-- · Nadie ve lo que pide otro hasta que se aprueba.
-- Marcha atrás: restaurant_party_songs_rollback.sql

begin;

create table public.restaurant_party_songlists (
  invitation_id uuid primary key references public.restaurant_party_cameras(invitation_id) on delete cascade,
  project_id uuid not null,
  dj_hash text check (dj_hash ~ '^[0-9a-f]{64}$'),
  paused boolean not null default false,
  /* el baile, la tarta…: mientras dura no se pasa a otra canción */
  moment text not null default '' check (char_length(moment) <= 60),
  now_song uuid
);
create table public.restaurant_party_songs (
  id uuid primary key,
  invitation_id uuid not null references public.restaurant_party_songlists(invitation_id) on delete cascade,
  project_id uuid not null,
  place integer not null check (place > 0),
  title text not null check (char_length(title) between 1 and 80),
  artist text not null default '' check (char_length(artist) <= 60),
  norm text not null check (char_length(norm) between 1 and 200),
  status text not null default 'wait' check (status in ('wait', 'yes', 'no', 'played', 'gone')),
  created_at timestamptz not null default now(),
  unique (invitation_id, place)
);
/* la misma canción, una sola vez: el segundo que la pide se suma */
create unique index restaurant_party_songs_once on public.restaurant_party_songs (invitation_id, norm) where status <> 'gone';
create table public.restaurant_party_song_wants (
  song_id uuid not null references public.restaurant_party_songs(id) on delete cascade,
  roll_hash text not null check (roll_hash ~ '^[0-9a-f]{64}$'),
  primary key (song_id, roll_hash)
);
do $$ declare t text; begin
  foreach t in array array['restaurant_party_songlists', 'restaurant_party_songs', 'restaurant_party_song_wants'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role', t);
  end loop;
end $$;

/* para que nadie enseñe un enlace antes de que esto exista */
create function public.restaurant_party_song_ready() returns boolean language sql immutable set search_path = '' as $$ select true $$;

/* la lista de una fiesta, con su fila cogida: dos peticiones a la vez no se pisan el turno */
create function public.restaurant_party_song_list(p_restaurant uuid, p_id uuid) returns public.restaurant_party_songlists language plpgsql volatile security definer set search_path = '' as $$
declare l public.restaurant_party_songlists;
begin
  insert into public.restaurant_party_songlists (invitation_id, project_id) values (p_id, p_restaurant) on conflict do nothing;
  select * into l from public.restaurant_party_songlists where invitation_id = p_id for update;
  return l;
end $$;

create function public.restaurant_party_song_used(p_id uuid, p_roll text) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.restaurant_party_song_wants w join public.restaurant_party_songs s on s.id = w.song_id where s.invitation_id = p_id and w.roll_hash = p_roll and s.status in ('wait', 'yes');
$$;

create function public.restaurant_party_song_now(p_song uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', id, 'title', title, 'artist', artist) from public.restaurant_party_songs where id = p_song;
$$;

/* ---- quien la pide ---- */
create function public.restaurant_party_song_get(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare i public.restaurant_invitations; l public.restaurant_party_songlists; hoy date := public.restaurant_invitation_today();
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash) then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < hoy - 90 then return '{"error":"expired"}'::jsonb; end if;
  select * into l from public.restaurant_party_songlists where invitation_id = p_id;
  return jsonb_build_object('content', i.content, 'event', i.event_on, 'max', 3, 'used', public.restaurant_party_song_used(p_id, p_roll),
    'can', hoy <= i.event_on + 1 and not coalesce(l.paused, false), 'why', case when hoy > i.event_on + 1 then 'after' else 'paused' end,
    'moment', coalesce(l.moment, ''), 'now', public.restaurant_party_song_now(l.now_song),
    'next', coalesce((select jsonb_agg(x.o) from (select jsonb_build_object('title', s.title, 'artist', s.artist) o from public.restaurant_party_songs s where s.invitation_id = p_id and s.status = 'yes' and s.id is distinct from l.now_song order by s.place limit 5) x), '[]'::jsonb),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'artist', s.artist, 'status', s.status, 'now', s.id is not distinct from l.now_song,
      'ahead', case when s.status = 'yes' then (select count(*) from public.restaurant_party_songs a where a.invitation_id = p_id and a.status = 'yes' and a.place < s.place and a.id is distinct from l.now_song) end) order by s.place)
      from public.restaurant_party_songs s join public.restaurant_party_song_wants w on w.song_id = s.id where s.invitation_id = p_id and w.roll_hash = p_roll and s.status <> 'gone'), '[]'::jsonb));
end $$;

create function public.restaurant_party_song_ask(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_song uuid, p_title text, p_artist text, p_norm text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare l public.restaurant_party_songlists; s public.restaurant_party_songs; f date; hoy date := public.restaurant_invitation_today();
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash) then return null; end if;
  if p_roll !~ '^[0-9a-f]{64}$' or p_song is null or char_length(btrim(coalesce(p_title, ''))) not between 1 and 80 or char_length(coalesce(p_artist, '')) > 60 or char_length(coalesce(p_norm, '')) not between 1 and 200 then return '{"error":"form"}'::jsonb; end if;
  l := public.restaurant_party_song_list(p_restaurant, p_id);
  /* repetir el mismo envío no la apunta dos veces */
  select * into s from public.restaurant_party_songs where id = p_song;
  if found then
    if s.invitation_id <> p_id or not exists (select 1 from public.restaurant_party_song_wants where song_id = p_song and roll_hash = p_roll) then return '{"error":"form"}'::jsonb; end if;
    return jsonb_build_object('status', s.status, 'joined', false);
  end if;
  select event_on into f from public.restaurant_invitations where id = p_id;
  if hoy > f + 1 then return '{"error":"after"}'::jsonb; end if;
  if l.paused then return '{"error":"paused"}'::jsonb; end if;
  select * into s from public.restaurant_party_songs where invitation_id = p_id and norm = p_norm and status <> 'gone';
  /* si ya la había pedido este móvil, o ya se decidió, se dice lo que hay. Un veto no se salta pidiéndola otra vez */
  if found and (s.status in ('no', 'played') or exists (select 1 from public.restaurant_party_song_wants where song_id = s.id and roll_hash = p_roll)) then
    return jsonb_build_object('status', s.status, 'again', true);
  end if;
  if public.restaurant_party_song_used(p_id, p_roll) >= 3 then return '{"error":"full"}'::jsonb; end if;
  /* un enlace en manos de cualquiera no puede llenar la base: cuentan también las retiradas */
  if (select count(*) from public.restaurant_party_song_wants w join public.restaurant_party_songs x on x.id = w.song_id where x.invitation_id = p_id) >= 1200
    or s.id is null and (select count(*) from public.restaurant_party_songs where invitation_id = p_id) >= 400 then return '{"error":"many"}'::jsonb; end if;
  if s.id is null then
    insert into public.restaurant_party_songs (id, invitation_id, project_id, place, title, artist, norm)
      values (p_song, p_id, p_restaurant, (select coalesce(max(place), 0) + 1 from public.restaurant_party_songs where invitation_id = p_id), btrim(p_title), btrim(coalesce(p_artist, '')), p_norm);
    insert into public.restaurant_party_song_wants values (p_song, p_roll);
    delete from public.restaurant_party_songlists x where x.project_id = p_restaurant and exists (select 1 from public.restaurant_invitations i where i.id = x.invitation_id and i.event_on < hoy - 90);
    return '{"status":"wait","joined":false}'::jsonb;
  end if;
  insert into public.restaurant_party_song_wants values (s.id, p_roll);
  return jsonb_build_object('status', s.status, 'joined', true);
end $$;

/* deja de quererla. Si no la quería nadie más y aún no se había decidido, se va */
create function public.restaurant_party_song_drop(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_song uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash) then return null; end if;
  perform public.restaurant_party_song_list(p_restaurant, p_id);
  delete from public.restaurant_party_song_wants w using public.restaurant_party_songs s where w.song_id = p_song and w.roll_hash = p_roll and s.id = w.song_id and s.invitation_id = p_id;
  if not found then return '{"error":"song"}'::jsonb; end if;
  update public.restaurant_party_songs s set status = 'gone' where s.id = p_song and s.status = 'wait' and not exists (select 1 from public.restaurant_party_song_wants w where w.song_id = s.id);
  return '{"gone":true}'::jsonb;
end $$;

/* ---- quien pincha y quien celebra ---- */
/* 'host' con la llave de revisar; 'dj' con la suya, hasta dos días después de la fiesta; null si no vale */
create function public.restaurant_party_song_role(p_restaurant uuid, p_id uuid, p_hash text) returns text language sql stable security definer set search_path = '' as $$
  select case when c.desk_hash = p_hash then 'host' when l.dj_hash = p_hash and i.event_on >= public.restaurant_invitation_today() - 2 then 'dj' end
  from public.restaurant_party_cameras c join public.restaurant_invitations i on i.id = c.invitation_id left join public.restaurant_party_songlists l on l.invitation_id = c.invitation_id
  where c.invitation_id = p_id and c.project_id = p_restaurant;
$$;

create function public.restaurant_party_song_desk(p_restaurant uuid, p_id uuid, p_hash text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r text := public.restaurant_party_song_role(p_restaurant, p_id, p_hash); i public.restaurant_invitations; l public.restaurant_party_songlists;
begin
  if r is null then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < public.restaurant_invitation_today() - 90 then return '{"error":"expired"}'::jsonb; end if;
  select * into l from public.restaurant_party_songlists where invitation_id = p_id;
  return jsonb_build_object('role', r, 'content', i.content, 'event', i.event_on, 'paused', coalesce(l.paused, false), 'moment', coalesce(l.moment, ''), 'now', public.restaurant_party_song_now(l.now_song))
    || case when r = 'host' then jsonb_build_object('dj', l.dj_hash is not null) else '{}'::jsonb end
    || jsonb_build_object('songs', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'artist', s.artist, 'status', s.status,
      'wants', (select count(*) from public.restaurant_party_song_wants w where w.song_id = s.id)) order by s.place) from public.restaurant_party_songs s where s.invitation_id = p_id and s.status <> 'gone' and s.id is distinct from l.now_song), '[]'::jsonb));
end $$;

/* p_now: la que quien toca cree que está sonando. Si otro ya ha pasado de canción, no se salta ninguna: se contesta «changed» */
create function public.restaurant_party_song_do(p_restaurant uuid, p_id uuid, p_hash text, p_what text, p_song uuid default null, p_now uuid default null, p_label text default '')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare l public.restaurant_party_songlists; n uuid;
begin
  if public.restaurant_party_song_role(p_restaurant, p_id, p_hash) is null then return null; end if;
  l := public.restaurant_party_song_list(p_restaurant, p_id);
  if p_what in ('yes', 'no') then
    update public.restaurant_party_songs set status = p_what where id = p_song and invitation_id = p_id and status <> 'gone';
    if not found then return '{"error":"song"}'::jsonb; end if;
    if p_what = 'no' then update public.restaurant_party_songlists set now_song = null where invitation_id = p_id and now_song = p_song; end if;
  elsif p_what in ('pause', 'open') then
    update public.restaurant_party_songlists set paused = p_what = 'pause' where invitation_id = p_id;
  elsif p_what = 'moment' then
    if char_length(btrim(coalesce(p_label, ''))) not between 1 and 60 then return '{"error":"form"}'::jsonb; end if;
    /* la que sonaba se corta, pero no ha sonado entera: sigue en la lista y en su turno */
    update public.restaurant_party_songlists set moment = btrim(p_label), now_song = null where invitation_id = p_id;
  elsif p_what = 'end' then
    update public.restaurant_party_songlists set moment = '' where invitation_id = p_id;
  elsif p_what in ('next', 'play') then
    if l.moment <> '' then return '{"error":"moment"}'::jsonb; end if;
    if l.now_song is distinct from p_now then return '{"error":"changed"}'::jsonb; end if;
    if p_what = 'play' then select id into n from public.restaurant_party_songs where id = p_song and invitation_id = p_id and status <> 'gone'; if n is null then return '{"error":"song"}'::jsonb; end if;
    else select id into n from public.restaurant_party_songs where invitation_id = p_id and status = 'yes' and id is distinct from l.now_song order by place limit 1; end if;
    update public.restaurant_party_songs set status = 'played' where id = l.now_song and id is distinct from n;
    update public.restaurant_party_songs set status = 'yes' where id = n;
    update public.restaurant_party_songlists set now_song = n where invitation_id = p_id;
  else return '{"error":"form"}'::jsonb; end if;
  return '{"ok":true}'::jsonb;
end $$;

/* otro enlace para quien pincha: el de antes deja de valer en el acto. Solo quien celebra */
create function public.restaurant_party_song_dj(p_restaurant uuid, p_id uuid, p_desk_hash text, p_dj_hash text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.restaurant_party_song_role(p_restaurant, p_id, p_desk_hash) is distinct from 'host' then return null; end if;
  if p_dj_hash !~ '^[0-9a-f]{64}$' or p_dj_hash = p_desk_hash then return '{"error":"form"}'::jsonb; end if;
  perform public.restaurant_party_song_list(p_restaurant, p_id);
  update public.restaurant_party_songlists set dj_hash = p_dj_hash where invitation_id = p_id;
  return '{"ok":true}'::jsonb;
end $$;

do $$ declare f text; begin
  foreach f in array array['ready()', 'list(uuid, uuid)', 'used(uuid, text)', 'now(uuid)', 'role(uuid, uuid, text)', 'get(uuid, uuid, text, text)', 'ask(uuid, uuid, text, text, uuid, text, text, text)', 'drop(uuid, uuid, text, text, uuid)', 'desk(uuid, uuid, text)', 'do(uuid, uuid, text, text, uuid, uuid, text)', 'dj(uuid, uuid, text, text)'] loop
    execute 'revoke all on function public.restaurant_party_song_' || f || ' from public, anon, authenticated';
  end loop;
end $$;
grant execute on function public.restaurant_party_song_ready(), public.restaurant_party_song_get(uuid, uuid, text, text), public.restaurant_party_song_ask(uuid, uuid, text, text, uuid, text, text, text), public.restaurant_party_song_drop(uuid, uuid, text, text, uuid),
  public.restaurant_party_song_desk(uuid, uuid, text), public.restaurant_party_song_do(uuid, uuid, text, text, uuid, uuid, text), public.restaurant_party_song_dj(uuid, uuid, text, text) to service_role;

commit;

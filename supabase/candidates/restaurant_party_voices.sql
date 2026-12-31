-- Los mensajes de voz de la fiesta · Bodas B54 y B55 (31/12/2026). CANDIDATA. No está aplicada en ninguna base.
-- Va encima de restaurant_party_camera.sql. No cambia ninguna de sus tablas ni funciones: usa sus dos llaves y su pausa.
--
-- · Cada móvil puede dejar tres mensajes, de un minuto como mucho. Se puede desde que hay enlace hasta tres días después de la fiesta:
--   quien no puede ir también deja el suyo.
-- · Solo los oye quien tiene la llave de revisar. El invitado no recibe los de los demás, ni después del revelado.
-- · Quien lo grabó puede retirarlo. Quien los oye puede borrarlo. En los dos casos se borra el archivo.
-- · Van a un cubo privado propio y se borran noventa días después de la fiesta.

/* sin referencia a la cámara a propósito: si se borra la fiesta, la fila queda hasta que el servidor borra su archivo */
create table public.restaurant_party_voices (
  id uuid primary key,
  invitation_id uuid not null,
  project_id uuid not null,
  roll_hash text not null check (roll_hash ~ '^[0-9a-f]{64}$'),
  author text not null default '' check (char_length(author) <= 60),
  status text not null default 'open' check (status in ('open', 'yes', 'gone')),
  file boolean not null default false,
  seconds numeric(4, 1) check (seconds between 1 and 60),
  peaks jsonb,
  created_at timestamptz not null default now()
);
create index restaurant_party_voices_party on public.restaurant_party_voices (invitation_id, status, created_at);
create index restaurant_party_voices_project on public.restaurant_party_voices (project_id, status);
alter table public.restaurant_party_voices enable row level security;
revoke all on public.restaurant_party_voices from public, anon, authenticated, service_role;

do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('fiesta-voces', 'fiesta-voces', false, 3145728, array['audio/wav']) on conflict do nothing;
  end if;
end $$;

/* lo retirado deja hueco: si te equivocas, puedes volver a grabar. Lo que se quedó a medias, a los diez minutos también */
create function public.restaurant_party_voice_used(p_id uuid, p_roll text) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::integer from public.restaurant_party_voices where invitation_id = p_id and roll_hash = p_roll and (status = 'yes' or (status = 'open' and created_at > now() - interval '10 minutes'));
$$;

create function public.restaurant_party_voice_get(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; i public.restaurant_invitations; hoy date := public.restaurant_invitation_today();
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash;
  if not found then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < hoy - 90 then return '{"error":"expired"}'::jsonb; end if;
  return jsonb_build_object('content', i.content, 'event', i.event_on, 'max', 3, 'used', public.restaurant_party_voice_used(p_id, p_roll),
    'can', c.status = 'open' and hoy <= i.event_on + 3, 'why', case when c.status = 'paused' then 'paused' else 'after' end,
    'mine', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'seconds', v.seconds, 'peaks', v.peaks) order by v.created_at, v.id), '[]'::jsonb) from public.restaurant_party_voices v where v.invitation_id = p_id and v.roll_hash = p_roll and v.status = 'yes'));
end $$;

create function public.restaurant_party_voice_begin(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_voice uuid, p_author text default '')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare c public.restaurant_party_cameras; v public.restaurant_party_voices; f date;
begin
  select * into c from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash for update;
  if not found then return null; end if;
  if p_roll !~ '^[0-9a-f]{64}$' or p_voice is null or char_length(btrim(coalesce(p_author, ''))) > 60 then return '{"error":"form"}'::jsonb; end if;
  select * into v from public.restaurant_party_voices where id = p_voice;
  if found then
    if v.invitation_id <> p_id or v.roll_hash <> p_roll then return '{"error":"form"}'::jsonb; end if;
    if v.status <> 'open' then return jsonb_build_object('done', true); end if;
  end if;
  if c.status <> 'open' then return '{"error":"paused"}'::jsonb; end if;
  select event_on into f from public.restaurant_invitations where id = p_id;
  if public.restaurant_invitation_today() > f + 3 then return '{"error":"after"}'::jsonb; end if;
  if v.id is null or v.created_at <= now() - interval '10 minutes' then
    if public.restaurant_party_voice_used(p_id, p_roll) >= 3 then return '{"error":"full"}'::jsonb; end if;
    /* un enlace en manos de cualquiera no puede llenar el almacén: cuentan también los retirados */
    if v.id is null and (select count(*) from public.restaurant_party_voices where invitation_id = p_id) >= 600 then return '{"error":"many"}'::jsonb; end if;
    insert into public.restaurant_party_voices (id, invitation_id, project_id, roll_hash, author) values (p_voice, p_id, p_restaurant, p_roll, btrim(coalesce(p_author, '')))
      on conflict (id) do update set created_at = now(), author = coalesce(nullif(excluded.author, ''), public.restaurant_party_voices.author);
  end if;
  return jsonb_build_object('go', true);
end $$;

create function public.restaurant_party_voice_done(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_voice uuid, p_seconds numeric, p_peaks jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  perform 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash for update;
  if not found then return null; end if;
  if p_seconds is null or p_seconds not between 1 and 60 or jsonb_typeof(p_peaks) is distinct from 'array' or jsonb_array_length(p_peaks) <> 60 then return '{"error":"form"}'::jsonb; end if;
  update public.restaurant_party_voices set status = 'yes', file = true, seconds = p_seconds, peaks = p_peaks, created_at = now() where id = p_voice and invitation_id = p_id and roll_hash = p_roll and status = 'open';
  if not found and not exists (select 1 from public.restaurant_party_voices where id = p_voice and invitation_id = p_id and roll_hash = p_roll and status = 'yes') then return '{"error":"voice"}'::jsonb; end if;
  return jsonb_build_object('used', public.restaurant_party_voice_used(p_id, p_roll));
end $$;

create function public.restaurant_party_voice_drop(p_restaurant uuid, p_id uuid, p_key_hash text, p_roll text, p_voice uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and key_hash = p_key_hash) then return null; end if;
  update public.restaurant_party_voices set status = 'gone', author = '', peaks = null, seconds = null where id = p_voice and invitation_id = p_id and roll_hash = p_roll and status = 'yes';
  if not found then return '{"error":"voice"}'::jsonb; end if;
  return '{"gone":true}'::jsonb;
end $$;

/* ---- quien los oye ---- */
create function public.restaurant_party_voice_desk(p_restaurant uuid, p_id uuid, p_desk_hash text, p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare i public.restaurant_invitations;
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and desk_hash = p_desk_hash) then return null; end if;
  select * into i from public.restaurant_invitations where id = p_id;
  if i.event_on < public.restaurant_invitation_today() - 90 then return '{"error":"expired"}'::jsonb; end if;
  return jsonb_build_object('content', i.content, 'event', i.event_on,
    'total', (select count(*) from public.restaurant_party_voices v where v.invitation_id = p_id and v.status = 'yes'), 'seconds', (select coalesce(sum(v.seconds), 0) from public.restaurant_party_voices v where v.invitation_id = p_id and v.status = 'yes'),
    'voices', coalesce((select jsonb_agg(x.o) from (select jsonb_build_object('id', v.id, 'author', v.author, 'seconds', v.seconds, 'peaks', v.peaks, 'at', (extract(epoch from v.created_at) * 1000)::bigint) o
      from public.restaurant_party_voices v where v.invitation_id = p_id and v.status = 'yes' order by v.created_at, v.id offset greatest(0, coalesce(p_offset, 0)) limit 48) x), '[]'::jsonb));
end $$;

create function public.restaurant_party_voice_desk_drop(p_restaurant uuid, p_id uuid, p_desk_hash text, p_voice uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_party_cameras where invitation_id = p_id and project_id = p_restaurant and desk_hash = p_desk_hash) then return null; end if;
  update public.restaurant_party_voices set status = 'gone', author = '', peaks = null, seconds = null where id = p_voice and invitation_id = p_id and status = 'yes';
  if not found then return '{"error":"voice"}'::jsonb; end if;
  return '{"gone":true}'::jsonb;
end $$;

/* lo que hay que borrar del almacén: retirados, fiestas borradas, los que no llegaron y lo caducado */
create function public.restaurant_party_voice_sweep(p_restaurant uuid, p_done jsonb default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_done is not null then
    /* la fila retirada se queda sin nombre ni voz: así cuenta para el tope de la fiesta */
    update public.restaurant_party_voices set file = false where project_id = p_restaurant and id in (select x::uuid from jsonb_array_elements_text(p_done) x) and status = 'gone';
    delete from public.restaurant_party_voices v where v.project_id = p_restaurant and v.id in (select x::uuid from jsonb_array_elements_text(p_done) x) and ((v.status = 'open' and v.created_at < now() - interval '1 day')
      or not exists (select 1 from public.restaurant_invitations i where i.id = v.invitation_id and i.event_on >= public.restaurant_invitation_today() - 90));
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'invitation', x.invitation_id)) from (select v.id, v.invitation_id from public.restaurant_party_voices v where v.project_id = p_restaurant
    and ((v.status = 'gone' and v.file) or (v.status = 'open' and v.created_at < now() - interval '1 day')
      or not exists (select 1 from public.restaurant_invitations i where i.id = v.invitation_id and i.event_on >= public.restaurant_invitation_today() - 90)) limit 50) x), '[]'::jsonb);
end $$;

revoke all on function public.restaurant_party_voice_used(uuid, text), public.restaurant_party_voice_get(uuid, uuid, text, text), public.restaurant_party_voice_begin(uuid, uuid, text, text, uuid, text), public.restaurant_party_voice_done(uuid, uuid, text, text, uuid, numeric, jsonb),
  public.restaurant_party_voice_drop(uuid, uuid, text, text, uuid), public.restaurant_party_voice_desk(uuid, uuid, text, integer), public.restaurant_party_voice_desk_drop(uuid, uuid, text, uuid), public.restaurant_party_voice_sweep(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.restaurant_party_voice_get(uuid, uuid, text, text), public.restaurant_party_voice_begin(uuid, uuid, text, text, uuid, text), public.restaurant_party_voice_done(uuid, uuid, text, text, uuid, numeric, jsonb),
  public.restaurant_party_voice_drop(uuid, uuid, text, text, uuid), public.restaurant_party_voice_desk(uuid, uuid, text, integer), public.restaurant_party_voice_desk_drop(uuid, uuid, text, uuid), public.restaurant_party_voice_sweep(uuid, jsonb) to service_role;

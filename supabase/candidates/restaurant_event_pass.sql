-- C49, fase 4 · De la web viva a la cámara y a las voces, sin otra llave (31/12/2026). CANDIDATA.
-- Va después de restaurant_event_web.sql, restaurant_party_camera.sql y restaurant_party_voices.sql. No cambia ninguna de sus tablas ni funciones.
--
-- · El enlace de cada familia pide un pase. El pase es de esa familia, de esa fiesta y de ninguna otra, y dura tres días como mucho.
-- · Aquí solo queda su huella. El pase no va nunca en una dirección: se da y se usa en la misma pestaña.
-- · Se comprueba en CADA operación, aquí y no en la página: si el dueño quita la cámara de la web, la retira, anula el enlace de esa
--   familia o le da otro, o la familia dice que no viene, el pase deja de valer en ese momento. Retirar lo propio se puede mientras el pase viva.
-- · Con un pase no se revisan fotos, ni se oyen las voces de los demás: esas funciones no están en la lista.
-- · Reversión: borrar las cuatro funciones y la tabla. La cámara y las voces siguen con sus enlaces de siempre.

create table public.restaurant_event_passes (
  pass_hash text primary key check (pass_hash ~ '^[0-9a-f]{64}$'),
  invitation_id uuid not null references public.restaurant_invitations(id) on delete cascade,
  unit_id uuid not null references public.restaurant_invitation_units(id) on delete cascade,
  unit_key text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 days'
);
create index restaurant_event_passes_unit on public.restaurant_event_passes (unit_id, created_at);
create index restaurant_event_passes_invitation on public.restaurant_event_passes (invitation_id);
alter table public.restaurant_event_passes enable row level security;
revoke all on public.restaurant_event_passes from public, anon, authenticated, service_role;

/* qué partes puede usar hoy esa familia: las publicadas, con la cámara puesta, y solo si no ha dicho que no viene */
create function public.restaurant_event_pass_parts(p_restaurant uuid, p_id uuid, p_unit_key text) returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce((select array(select b from unnest(array['camera', 'voice']) b where w.live->'blocks' ? b)
    from public.restaurant_invitations i
    join public.restaurant_invitation_units u on u.invitation_id = i.id and u.key_hash = p_unit_key and not u.revoked
    join public.restaurant_event_web w on w.invitation_id = i.id and w.live is not null
    join public.restaurant_party_cameras c on c.invitation_id = i.id
    where i.id = p_id and i.project_id = p_restaurant and left(p_unit_key, 1) = 'p' and i.event_on >= public.restaurant_invitation_today() - 30
      and not exists (select 1 from public.restaurant_invitation_replies r where r.invitation_id = i.id and r.key_hash = u.key_hash and not r.coming)), '{}');
$$;

create function public.restaurant_event_pass_new(p_restaurant uuid, p_id uuid, p_unit_key text, p_part text, p_pass_hash text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare partes text[] := public.restaurant_event_pass_parts(p_restaurant, p_id, p_unit_key); u uuid;
begin
  if p_part is null or not (p_part = any(partes)) or coalesce(p_pass_hash, '') !~ '^[0-9a-f]{64}$' then return null; end if;
  select id into u from public.restaurant_invitation_units where invitation_id = p_id and key_hash = p_unit_key for update;
  delete from public.restaurant_event_passes where invitation_id = p_id and expires_at < now();
  /* una familia no llena la tabla: se quedan los cuarenta últimos */
  delete from public.restaurant_event_passes where pass_hash in (select pass_hash from public.restaurant_event_passes where unit_id = u order by created_at desc, pass_hash offset 39);
  insert into public.restaurant_event_passes (pass_hash, invitation_id, unit_id, unit_key) values (p_pass_hash, p_id, u, p_unit_key);
  return jsonb_build_object('parts', to_jsonb(partes));
end $$;

/* lo que hace un invitado con su pase. La huella de la llave de la cámara no sale de aquí */
create function public.restaurant_event_pass_call(p_restaurant uuid, p_id uuid, p_pass_hash text, p_fn text, p_args jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare parte text; k text; roll text := p_args->>'p_roll';
begin
  parte := case when p_fn in ('camera_get', 'shot_begin', 'shot_done', 'album') then 'camera' when p_fn in ('voice_get', 'voice_begin', 'voice_done') then 'voice' when p_fn in ('shot_drop', 'voice_drop') then 'propio' end;
  if parte is null or coalesce(roll, '') !~ '^[0-9a-f]{64}$' then return null; end if;
  select c.key_hash into k from public.restaurant_event_passes p
    join public.restaurant_invitations i on i.id = p.invitation_id and i.project_id = p_restaurant
    join public.restaurant_invitation_units u on u.id = p.unit_id and u.key_hash = p.unit_key and not u.revoked
    join public.restaurant_party_cameras c on c.invitation_id = p.invitation_id
    where p.pass_hash = p_pass_hash and p.invitation_id = p_id and p.expires_at > now()
      and (parte = 'propio' or parte = any(public.restaurant_event_pass_parts(p_restaurant, p_id, p.unit_key)));
  if k is null then return null; end if;
  return case p_fn
    when 'camera_get' then public.restaurant_party_camera_get(p_restaurant, p_id, k, roll)
    when 'album' then public.restaurant_party_album(p_restaurant, p_id, k, roll, coalesce((p_args->>'p_offset')::integer, 0))
    when 'shot_begin' then public.restaurant_party_shot_begin(p_restaurant, p_id, k, roll, (p_args->>'p_shot')::uuid, coalesce(p_args->>'p_author', ''), (p_args->>'p_taken')::bigint)
    when 'shot_done' then public.restaurant_party_shot_done(p_restaurant, p_id, k, roll, (p_args->>'p_shot')::uuid, (p_args->>'p_width')::integer, (p_args->>'p_height')::integer)
    when 'shot_drop' then public.restaurant_party_shot_drop(p_restaurant, p_id, k, roll, (p_args->>'p_shot')::uuid)
    when 'voice_get' then public.restaurant_party_voice_get(p_restaurant, p_id, k, roll)
    when 'voice_begin' then public.restaurant_party_voice_begin(p_restaurant, p_id, k, roll, (p_args->>'p_voice')::uuid, coalesce(p_args->>'p_author', ''))
    when 'voice_done' then public.restaurant_party_voice_done(p_restaurant, p_id, k, roll, (p_args->>'p_voice')::uuid, (p_args->>'p_seconds')::numeric, p_args->'p_peaks')
    when 'voice_drop' then public.restaurant_party_voice_drop(p_restaurant, p_id, k, roll, (p_args->>'p_voice')::uuid)
  end;
end $$;

/* lo que la web necesita saber para no prometer de más: si hoy se hacen fotos, cuándo se revelan y cuántas hay aprobadas. Ni llaves, ni nombres, ni fotos */
create function public.restaurant_event_web_media(p_restaurant uuid, p_id uuid, p_unit_key text default null) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('parts', to_jsonb(public.restaurant_event_pass_parts(p_restaurant, p_id, p_unit_key)),
    'can', c.status = 'open' and c.reveal_at > now() and public.restaurant_invitation_today() between i.event_on and i.event_on + 1,
    'voice', c.status = 'open' and public.restaurant_invitation_today() <= i.event_on + 3,
    'reveal', (extract(epoch from c.reveal_at) * 1000)::bigint, 'revealed', c.reveal_at <= now(), 'shots', c.shots,
    'photos', (select count(*) from public.restaurant_party_shots s where s.invitation_id = i.id and s.file and s.status = 'yes'))
  from public.restaurant_invitations i join public.restaurant_party_cameras c on c.invitation_id = i.id where i.id = p_id and i.project_id = p_restaurant;
$$;

revoke all on function public.restaurant_event_pass_parts(uuid, uuid, text), public.restaurant_event_pass_new(uuid, uuid, text, text, text), public.restaurant_event_pass_call(uuid, uuid, text, text, jsonb),
  public.restaurant_event_web_media(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.restaurant_event_pass_new(uuid, uuid, text, text, text), public.restaurant_event_pass_call(uuid, uuid, text, text, jsonb), public.restaurant_event_web_media(uuid, uuid, text) to service_role;

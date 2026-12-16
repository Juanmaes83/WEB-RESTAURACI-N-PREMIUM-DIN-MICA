-- FS17 en el servidor: mensajes del formulario de contacto al buzón del restaurante (Studio).
--   · El canal autorizado es el propio buzón: no se envían correos ni SMS desde aquí.
--   · Límite por remitente (huella del origen, nunca la IP en claro) y ventana, atómico con bloqueo consultivo.
--   · Solo se acepta para restaurantes con carta publicada. Lo leen dueño, encargado y atención al cliente.
--   · Se borran solos a los 180 días (contact_purge) y el restaurante puede borrar cualquiera antes.
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  subject text not null check (subject in ('reserva','pedido','alergenos','evento','otro')),
  message text not null check (char_length(message) between 10 and 1000),
  name text not null default '' check (char_length(name) <= 80),
  reply text not null default '' check (char_length(reply) <= 120),
  consent_at timestamptz not null,
  sender_hash text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index contact_messages_inbox_idx on public.contact_messages (restaurant_id, created_at desc);
create index contact_messages_sender_idx on public.contact_messages (restaurant_id, sender_hash, created_at);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;

create function public.contact_submit(p_restaurant uuid, p_sender text, p_msg jsonb, p_max integer, p_window_s integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n integer; v_id uuid;
begin
  if not exists (select 1 from public.restaurant_preview_publications where project_id = p_restaurant) then
    return jsonb_build_object('status', 404, 'ok', false, 'reason', 'not-published'); end if;
  perform pg_advisory_xact_lock(hashtext('contact:' || p_restaurant::text || ':' || p_sender));
  select count(*) into n from public.contact_messages
    where restaurant_id = p_restaurant and sender_hash = p_sender and created_at > now() - make_interval(secs => p_window_s);
  if n >= p_max then return jsonb_build_object('status', 429, 'ok', false, 'reason', 'limited'); end if;
  insert into public.contact_messages (restaurant_id, subject, message, name, reply, consent_at, sender_hash)
    values (p_restaurant, p_msg->>'subject', p_msg->>'message', coalesce(p_msg->>'name', ''), coalesce(p_msg->>'reply', ''), now(), p_sender)
    returning id into v_id;
  return jsonb_build_object('status', 201, 'ok', true, 'id', v_id);
end $$;

create function public.contact_list(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'subject', subject, 'message', message, 'name', name, 'reply', reply,
    'createdAt', to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'read', read_at is not null)
    order by created_at desc), '[]')
  from (select * from public.contact_messages where restaurant_id = p_restaurant order by created_at desc limit 200) m
$$;

create function public.contact_mark(p_restaurant uuid, p_id uuid, p_read boolean)
returns boolean language sql security definer set search_path = '' as $$
  with u as (update public.contact_messages set read_at = case when p_read then coalesce(read_at, now()) end
    where restaurant_id = p_restaurant and id = p_id returning 1) select exists (select 1 from u)
$$;

create function public.contact_delete(p_restaurant uuid, p_id uuid)
returns boolean language sql security definer set search_path = '' as $$
  with d as (delete from public.contact_messages where restaurant_id = p_restaurant and id = p_id returning 1) select exists (select 1 from d)
$$;

create function public.contact_purge()
returns integer language sql security definer set search_path = '' as $$
  with d as (delete from public.contact_messages where created_at < now() - interval '180 days' returning 1) select count(*)::int from d
$$;

revoke execute on function public.contact_submit(uuid, text, jsonb, integer, integer), public.contact_list(uuid),
  public.contact_mark(uuid, uuid, boolean), public.contact_delete(uuid, uuid), public.contact_purge() from public, anon, authenticated;
grant execute on function public.contact_submit(uuid, text, jsonb, integer, integer), public.contact_list(uuid),
  public.contact_mark(uuid, uuid, boolean), public.contact_delete(uuid, uuid), public.contact_purge() to service_role;

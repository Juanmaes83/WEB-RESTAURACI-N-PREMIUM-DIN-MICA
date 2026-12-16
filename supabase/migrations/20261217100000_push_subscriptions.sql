-- Notificaciones del navegador (Web Push) para el seguimiento del pedido (FS13).
--   El cliente las activa desde seguimiento.html con su enlace de invitado; se guardan por pedido (máximo 3
--   dispositivos) y se borran solas cuando el pedido termina o el servicio de push dice que ya no existen.
create table public.order_push_subscriptions (
  order_id uuid not null references public.orders(id) on delete cascade,
  endpoint text not null check (endpoint like 'https://%' and char_length(endpoint) <= 1000),
  p256dh text not null check (char_length(p256dh) between 60 and 120),
  auth text not null check (char_length(auth) between 16 and 40),
  created_at timestamptz not null default now(),
  primary key (order_id, endpoint)
);
alter table public.order_push_subscriptions enable row level security;
revoke all on public.order_push_subscriptions from anon, authenticated;

create function public.push_subscribe(p_ref text, p_sub jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare o uuid; n integer;
begin
  select id into o from public.orders where ref = p_ref;
  if o is null then return jsonb_build_object('status', 404, 'ok', false); end if;
  select count(*) into n from public.order_push_subscriptions where order_id = o and endpoint <> p_sub->>'endpoint';
  if n >= 3 then return jsonb_build_object('status', 429, 'ok', false, 'reason', 'limit'); end if;
  insert into public.order_push_subscriptions (order_id, endpoint, p256dh, auth)
    values (o, p_sub->>'endpoint', p_sub->'keys'->>'p256dh', p_sub->'keys'->>'auth')
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth;
  return jsonb_build_object('status', 200, 'ok', true);
end $$;

create function public.push_targets(p_ref text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'keys', jsonb_build_object('p256dh', s.p256dh, 'auth', s.auth))), '[]')
  from public.order_push_subscriptions s join public.orders o on o.id = s.order_id where o.ref = p_ref
$$;

create function public.push_forget(p_ref text, p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.order_push_subscriptions s using public.orders o
  where o.id = s.order_id and o.ref = p_ref and (coalesce(p_endpoint, '') = '' or s.endpoint = p_endpoint)
$$;

revoke execute on function public.push_subscribe(text, jsonb), public.push_targets(text), public.push_forget(text, text) from public, anon, authenticated;
grant execute on function public.push_subscribe(text, jsonb), public.push_targets(text), public.push_forget(text, text) to service_role;

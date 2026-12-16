-- FS13 en el servidor: seguimiento del pedido por el cliente.
--   · order_tracking: época del enlace de invitado (revocar = subir la época) por pedido.
--   · tracking_view(ref): lo que el cliente puede ver: referencia, hora, modalidad, líneas contratadas (copia
--     histórica del presupuesto), importe, pago y estado de cocina. Sin contacto ni dirección.
--   · El token de invitado (HMAC, 2 h, época) se firma y comprueba en el servidor (server/tracking.mjs).
create table public.order_tracking (
  order_id uuid primary key references public.orders(id) on delete cascade,
  epoch integer not null default 0
);
alter table public.order_tracking enable row level security;
revoke all on public.order_tracking from anon, authenticated;

create function public.tracking_view(p_ref text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', o.ref, 'restaurantId', o.restaurant_id,
    'createdAt', to_char(o.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'mode', coalesce(k.mode, q.quote->>'mode', 'pickup'),
    'slot', q.quote->>'slot',
    'lines', coalesce((select jsonb_agg(jsonb_build_object('name', l->>'name', 'qty', (l->>'qty')::int, 'unitMinor', (l->>'unitMinor')::int))
                       from jsonb_array_elements(q.quote->'lines') l), '[]'),
    'totalMinor', o.amount_minor, 'refundedMinor', o.refunded_minor, 'currency', o.currency,
    'payment', o.payment, 'cancelled', o.cancelled,
    'kitchenStatus', k.status,
    'updatedAt', to_char(greatest(o.created_at, coalesce((select max(e.at) from public.kitchen_events e where e.order_id = o.id), o.created_at))
                  at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'epoch', coalesce(t.epoch, 0))
  from public.orders o
  left join public.quotes q on q.id = o.quote_id
  left join public.kitchen_orders k on k.order_id = o.id
  left join public.order_tracking t on t.order_id = o.id
  where o.ref = p_ref
$$;

create function public.tracking_revoke(p_ref text)
returns integer language sql security definer set search_path = '' as $$
  insert into public.order_tracking (order_id, epoch) select id, 1 from public.orders where ref = p_ref
  on conflict (order_id) do update set epoch = public.order_tracking.epoch + 1
  returning epoch
$$;

revoke execute on function public.tracking_view(text), public.tracking_revoke(text) from public, anon, authenticated;
grant execute on function public.tracking_view(text), public.tracking_revoke(text) to service_role;

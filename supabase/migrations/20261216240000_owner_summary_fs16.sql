-- FS16 en el servidor: datos del resumen del día para el dueño.
--   owner_day(restaurante, fecha comercial): pedidos online cobrados de ese día (con su ref, para no contarlos dos
--   veces si el TPV también los registra), pedidos en preparación ahora y presupuestos del día (interacciones,
--   nunca dinero). El libro del TPV sale de pos_day (ficha 56). La cuenta la hace commerce/owner-summary.mjs.
create function public.owner_day(p_restaurant uuid, p_date date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'online', coalesce((select jsonb_agg(jsonb_build_object('ref', o.ref, 'totalMinor', o.amount_minor, 'refundedMinor', o.refunded_minor,
                 'currency', o.currency, 'lines', o.lines, 'locationId', k.location_id))
               from public.orders o left join public.kitchen_orders k on k.order_id = o.id
               where o.restaurant_id = p_restaurant and o.payment in ('captured','partially_refunded','refunded')
                 and coalesce(k.business_date, (o.created_at at time zone 'Europe/Madrid')::date) = p_date), '[]'),
    'inPreparation', (select count(*) from public.kitchen_orders where restaurant_id = p_restaurant
                      and status in ('pending','accepted','preparing','ready','out_for_delivery')),
    'quotes', (select count(*) from public.quotes where restaurant_id = p_restaurant
               and (created_at at time zone 'Europe/Madrid')::date = p_date))
$$;
revoke execute on function public.owner_day(uuid, date) from public, anon, authenticated;
grant execute on function public.owner_day(uuid, date) to service_role;

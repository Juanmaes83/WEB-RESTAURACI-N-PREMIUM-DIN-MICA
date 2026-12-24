-- M18 · Reactivación propuesta, nunca automática (piedra C07, pieza 5). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. Solo lectura: no cambia tablas ni envía nada.
--
-- · Solo clientes que HOY tienen aceptado el correo comercial (marketing-email = true) y un correo guardado.
--   Quien retiró el permiso desaparece de la propuesta en ese momento.
-- · Visita: pedido recogido o entregado y cobrado, sin devolver entero (como en el club).
-- · Propuesta: quien lleva más de p_days días sin venir (30–365). Primero los más habituales y, entre ellos,
--   los que llevan más tiempo fuera. Máximo 50 por tanda.

create function public.customers_reactivation(p_restaurant uuid, p_days integer)
returns jsonb language sql stable security definer set search_path = '' as $$
  with v as (
    select o.customer_user_id u, count(*) visits, max(o.created_at) last_at
    from public.orders o join public.kitchen_orders k on k.order_id = o.id
    where o.restaurant_id = p_restaurant and k.status in ('picked_up', 'delivered')
      and o.payment in ('captured', 'partially_refunded') and o.customer_user_id is not null
    group by o.customer_user_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('name', t.name, 'email', t.email, 'visits', t.visits,
      'lastVisit', t.last_at, 'daysAway', t.away) order by t.visits desc, t.last_at), '[]')
  from (
    select c.name, c.email, v.visits, v.last_at, floor(extract(epoch from now() - v.last_at) / 86400)::int away
    from public.customers c join v on v.u = c.user_id
    where c.restaurant_id = p_restaurant
      and coalesce((c.consents->>'marketing-email')::boolean, false)
      and btrim(c.email) <> ''
      and v.last_at < now() - make_interval(days => least(365, greatest(30, coalesce(p_days, 60))))
    order by v.visits desc, v.last_at
    limit 50
  ) t
$$;

revoke all on function public.customers_reactivation(uuid, integer) from public, anon, authenticated;
grant execute on function public.customers_reactivation(uuid, integer) to service_role;

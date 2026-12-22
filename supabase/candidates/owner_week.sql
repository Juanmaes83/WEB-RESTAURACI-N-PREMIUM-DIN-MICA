-- M20 · Resumen semanal de valor (piedra C12, pieza 1). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. Solo lectura: no cambia tablas ni datos.
--
-- Responde «¿qué me ha dado esto esta semana?» SOLO con lo registrado, frente a la semana anterior:
--   · pedidos online cobrados (como el resumen del día, FS16), su neto y cuántos se devolvieron entero;
--   · recogida o envío (según cocina, FS12);
--   · clientes identificados y cuántos REPITEN (ya habían pedido antes de esa semana);
--   · canjes del club (FS15) y presupuestos pedidos (interacciones, no dinero).
-- Semana = los 7 días que terminan en p_end (día de negocio de cocina o, si no hay, fecha en Madrid).
-- No estima nada: lo que no se registra no aparece.

create function public.owner_week(p_restaurant uuid, p_end date)
returns jsonb language sql stable security definer set search_path = '' as $$
  with paid as (
    select o.id, o.customer_user_id u, o.amount_minor, o.refunded_minor, o.payment, o.currency, o.created_at,
      k.mode, coalesce(k.business_date, (o.created_at at time zone 'Europe/Madrid')::date) d
    from public.orders o left join public.kitchen_orders k on k.order_id = o.id
    where o.restaurant_id = p_restaurant and o.payment in ('captured', 'partially_refunded', 'refunded')
  ), w(name, a, b) as (
    values ('current', p_end - 6, p_end), ('previous', p_end - 13, p_end - 7)
  ), per as (
    select w.name, jsonb_build_object(
      'from', w.a, 'to', w.b,
      'orders', (select count(*) from paid where d between w.a and w.b),
      'netMinor', (select coalesce(sum(amount_minor - refunded_minor), 0) from paid where d between w.a and w.b),
      'refunded', (select count(*) from paid where d between w.a and w.b and payment = 'refunded'),
      'pickup', (select count(*) from paid where d between w.a and w.b and mode = 'pickup'),
      'delivery', (select count(*) from paid where d between w.a and w.b and mode = 'delivery'),
      'identified', (select count(distinct u) from paid where d between w.a and w.b and u is not null),
      'repeat', (select count(distinct p.u) from paid p where p.d between w.a and w.b and p.u is not null
                   and exists (select 1 from paid e where e.u = p.u and e.d < w.a and e.payment <> 'refunded')),
      'redeems', (select count(*) from public.reward_moves r where r.restaurant_id = p_restaurant and r.kind = 'redeem'
                   and (r.at at time zone 'Europe/Madrid')::date between w.a and w.b),
      'quotes', (select count(*) from public.quotes q where q.restaurant_id = p_restaurant
                   and (q.created_at at time zone 'Europe/Madrid')::date between w.a and w.b)) v
    from w
  )
  select jsonb_build_object('end', p_end,
    'currency', coalesce((select max(currency) from paid), 'EUR'),
    'current', (select v from per where name = 'current'),
    'previous', (select v from per where name = 'previous'))
$$;

revoke all on function public.owner_week(uuid, date) from public, anon, authenticated;
grant execute on function public.owner_week(uuid, date) to service_role;

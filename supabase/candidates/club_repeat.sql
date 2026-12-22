-- M06 · Club: clientes que vuelven (piedra C08, «panel de repetición, no de altas»). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. Solo lectura: no cambia tablas ni datos.
--
-- · Miembros: clientes del local con perfil («Mi cuenta», FS14), que es la puerta del club (FS15).
-- · Visita: pedido del miembro terminado (recogido o entregado) y cobrado, sin devolver entero
--   (los mismos criterios con los que el club da puntos, menos los reembolsos totales).
-- · Vuelve a 30 / 60 días: de los miembros cuya primera visita fue hace al menos 30 / 60 días,
--   cuántos hicieron otra visita en los 30 / 60 días siguientes a la primera. Las altas solo son el denominador.
-- · Sin datos personales: solo recuentos.

create function public.club_repeat(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  with visits as (
    select o.customer_user_id u, o.created_at at
    from public.orders o join public.kitchen_orders k on k.order_id = o.id
    join public.customers c on c.restaurant_id = o.restaurant_id and c.user_id = o.customer_user_id
    where o.restaurant_id = p_restaurant and k.status in ('picked_up', 'delivered')
      and o.payment in ('captured', 'partially_refunded')
  ), firsts as (
    select u, min(at) first_at, count(*) n from visits group by u
  ), per as (
    select f.u, f.first_at, f.n,
      exists (select 1 from visits v where v.u = f.u and v.at > f.first_at and v.at <= f.first_at + interval '30 days') back30,
      exists (select 1 from visits v where v.u = f.u and v.at > f.first_at and v.at <= f.first_at + interval '60 days') back60
    from firsts f
  )
  select jsonb_build_object(
    'members', (select count(*) from public.customers where restaurant_id = p_restaurant),
    'withVisit', (select count(*) from per),
    'returning', (select count(*) from per where n >= 2),
    'r30', jsonb_build_object('eligible', (select count(*) from per where first_at <= now() - interval '30 days'),
                              'back', (select count(*) from per where first_at <= now() - interval '30 days' and back30)),
    'r60', jsonb_build_object('eligible', (select count(*) from per where first_at <= now() - interval '60 days'),
                              'back', (select count(*) from per where first_at <= now() - interval '60 days' and back60)))
$$;

revoke all on function public.club_repeat(uuid) from public, anon, authenticated;
grant execute on function public.club_repeat(uuid) to service_role;

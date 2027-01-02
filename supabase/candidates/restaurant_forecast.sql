-- F59 · Previsión (2/1/2027). CANDIDATA: sin aplicar. Solo lee; no crea tablas ni guarda nada.
--   · Reservas: día, hora, cuántos son, cuándo se hizo, cómo acabó y cuándo cambió. Sin nombre, sin notas y sin mesa.
--   · Pedidos para recoger y a domicilio: cuándo salen y si se cancelaron. Los de las mesas no: esa gente ya está en las reservas.
--   · Va después de restaurant_reservations.sql. La usa el servidor; el navegador no puede llamarla.
create function public.forecast_read(p_restaurant uuid, p_tz text, p_from date, p_to date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'reservas', coalesce((select jsonb_agg(jsonb_build_object('d', r.day, 'h', to_char(r.at_time, 'HH24:MI'), 'n', r.party, 's', r.status,
        'a', floor(extract(epoch from r.created_at) * 1000), 'c', floor(extract(epoch from r.status_at) * 1000)))
      from public.restaurant_reservations r where r.project_id = p_restaurant and r.day between p_from and p_to), '[]'),
    'pedidos', coalesce((select jsonb_agg(jsonb_build_object('d', (k.promised_at at time zone p_tz)::date, 'h', to_char(k.promised_at at time zone p_tz, 'HH24:MI'), 's', k.status,
        'a', floor(extract(epoch from k.created_at) * 1000), 'c', floor(extract(epoch from coalesce(e.at, k.created_at)) * 1000)))
      from public.kitchen_orders k
      left join lateral (select max(v.at) as at from public.kitchen_events v where v.order_id = k.order_id and v.status = 'cancelled') e on k.status = 'cancelled'
      where k.restaurant_id = p_restaurant and coalesce(k.address->>'mesa', '') = ''
        and (k.promised_at at time zone p_tz)::date between p_from and p_to), '[]'))
$$;
revoke all on function public.forecast_read(uuid, text, date, date) from public, anon, authenticated;
grant execute on function public.forecast_read(uuid, text, date, date) to service_role;

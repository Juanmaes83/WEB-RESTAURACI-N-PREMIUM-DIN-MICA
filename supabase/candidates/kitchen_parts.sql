-- C39 · la barra y la cocina marcan cada una su parte del mismo pedido (31/12/2026).
--   · kitchen_orders.parts: {"bar":"preparing","kitchen":"ready"}. Vacío = nadie ha marcado su parte: el pedido funciona como siempre.
--   · kitchen_part: cambia UNA parte de forma atómica. Compara el estado de esa parte, no la versión del pedido: la barra y la cocina
--     pueden tocar a la vez sin pisarse. Cuando todas las partes están listas, el pedido entero pasa a «ready».
--   · tracking_parts: lo que el seguimiento del cliente necesita para decir cada parte. Sin contacto ni dirección.
-- CANDIDATA: no se aplica en ninguna base sin el sí de Juan. Se puede repetir.
alter table public.kitchen_orders add column if not exists parts jsonb not null default '{}';

create or replace function public.kitchen_part(p_restaurant uuid, p_order uuid, p_station text, p_from text, p_to text, p_stations jsonb, p_actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.kitchen_orders; cur text; nxt jsonb; done boolean;
begin
  if p_station is null or p_stations is null or not (p_stations ? p_station) or not (p_stations <@ '["bar","kitchen"]'::jsonb) then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'station');
  end if;
  if (p_from, p_to) not in (('pending','preparing'),('pending','ready'),('preparing','ready')) then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'transition');
  end if;
  select * into k from public.kitchen_orders where order_id = p_order and restaurant_id = p_restaurant for update;
  if not found then return jsonb_build_object('status', 404, 'ok', false); end if;
  if k.status not in ('accepted','preparing') then
    return jsonb_build_object('status', 409, 'ok', false, 'reason', 'order', 'status_', k.status);
  end if;
  cur := coalesce(k.parts->>p_station, 'pending');
  if cur <> p_from then return jsonb_build_object('status', 409, 'ok', false, 'reason', 'part', 'status_', cur); end if;
  nxt := k.parts || jsonb_build_object(p_station, p_to);
  select bool_and(coalesce(nxt->>s, 'pending') = 'ready') into done from jsonb_array_elements_text(p_stations) s;
  update public.kitchen_orders set parts = nxt, version = version + 1,
      status = case when coalesce(done, false) then 'ready' else 'preparing' end
    where order_id = p_order returning * into k;
  insert into public.kitchen_events (restaurant_id, location_id, order_id, type, status, version, actor)
    values (p_restaurant, k.location_id, k.order_id, 'part:' || p_station || ':' || p_to, k.status, k.version, p_actor);
  return jsonb_build_object('status', 200, 'ok', true, 'order', to_jsonb(k));
end $$;

create or replace function public.tracking_parts(p_ref text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', k.status, 'parts', k.parts, 'lines', k.lines)
  from public.kitchen_orders k join public.orders o on o.id = k.order_id where o.ref = p_ref
$$;

revoke execute on function public.kitchen_part(uuid, uuid, text, text, text, jsonb, uuid), public.tracking_parts(text) from public, anon, authenticated;
grant execute on function public.kitchen_part(uuid, uuid, text, text, text, jsonb, uuid), public.tracking_parts(text) to service_role;

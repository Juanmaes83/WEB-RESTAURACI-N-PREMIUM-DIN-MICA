-- C10 · Usar los puntos del club al pagar (30/12/2026). CANDIDATA: sin aplicar. Ver docs/PAGAR-COMPLETO.md.
-- Depende de las migraciones FS10, FS11 y FS15, que ya existen. No crea tablas: usa el mismo libro (reward_moves).
--   · Confirmar el pedido y gastar los puntos es UNA operación: o las dos cosas o ninguna.
--   · Un presupuesto con puntos solo sirve para un pedido.
--   · Si el pedido no se paga, o se devuelve entero, los puntos vuelven una sola vez.
--   El evento del libro es 'quote:' + id del presupuesto.

create index if not exists reward_moves_quote_idx on public.reward_moves (restaurant_id, event) where kind = 'redeem' and event like 'quote:%';

create function public.quotes_confirm_points(p_restaurant uuid, p_id text, p_location text, p_slot timestamptz,
  p_capacity integer, p_coupon text, p_max_uses integer, p_total integer, p_currency text, p_mode text,
  p_user uuid, p_program text, p_points integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_quote public.quotes;
  v jsonb;
begin
  select * into v_quote from public.quotes where id = p_id and restaurant_id = p_restaurant for update;
  if not found then return jsonb_build_object('status', 404, 'ok', false, 'reason', 'not-found'); end if;
  if v_quote.status = 'confirmed' then return v_quote.result; end if;      -- repetir no gasta otra vez
  begin
    v := public.rewards_redeem(p_restaurant, p_user, p_program, 'quote:' || p_id, p_points);
    if (v->>'ok')::boolean is not true then
      return jsonb_build_object('status', 409, 'ok', false, 'reason', 'points-balance', 'balance', v->'balance');
    end if;
    v := public.quotes_confirm(p_restaurant, p_id, p_location, p_slot, p_capacity, p_coupon, p_max_uses, p_total, p_currency, p_mode);
    if (v->>'ok')::boolean is not true then
      raise exception using errcode = 'C1000', message = v::text;          -- hora llena o cupón gastado: los puntos no se tocan
    end if;
    return v;
  exception when sqlstate 'C1000' then
    return sqlerrm::jsonb;
  end;
end $$;

-- un presupuesto con puntos, un solo pedido: si no, el mismo descuento valdría para varios
create function public.orders_one_per_points()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.reward_moves m where m.restaurant_id = new.restaurant_id and m.kind = 'redeem' and m.event like 'quote:%' and m.event = 'quote:' || new.quote_id) then
    perform pg_advisory_xact_lock(hashtext('points-order:' || new.quote_id));
    if exists (select 1 from public.orders o where o.quote_id = new.quote_id) then
      raise exception 'presupuesto con puntos ya usado' using errcode = 'C1001';
    end if;
  end if;
  return new;
end $$;
create trigger orders_one_per_points before insert on public.orders for each row execute function public.orders_one_per_points();

-- devolver los puntos de lo que no llegó a pagarse, o se devolvió entero. Se llama al mirar el saldo; repetirla no suma
create function public.rewards_release(p_restaurant uuid, p_user uuid, p_program text, p_now timestamptz default null)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_now timestamptz := coalesce(p_now, now());
  m record;
  o public.orders;
  v_quote text;
  n integer := 0;
begin
  perform pg_advisory_xact_lock(hashtext('rewards:' || p_restaurant::text || ':' || p_user::text));
  for m in select r.event, r.points from public.reward_moves r
    where r.restaurant_id = p_restaurant and r.user_id = p_user and r.program = p_program and r.kind = 'redeem' and r.event like 'quote:%'
      and not exists (select 1 from public.reward_moves b where b.restaurant_id = r.restaurant_id and b.user_id = r.user_id
        and b.program = r.program and b.kind = 'reverse' and b.event = r.event)
  loop
    v_quote := substr(m.event, 7);
    select * into o from public.orders where quote_id = v_quote and restaurant_id = p_restaurant for update;
    if not found then
      -- confirmado y sin pedido: pasada una hora se anula el presupuesto. Si justo entra el pedido, la clave ajena no deja borrarlo
      begin
        delete from public.order_quotes where id = v_quote and restaurant_id = p_restaurant and confirmed_at < v_now - interval '1 hour';
        if not found then continue; end if;
      exception when foreign_key_violation then continue;
      end;
    elsif o.payment = 'refunded' or o.payment = 'failed'
      or (o.payment = 'pending' and o.expires_at < v_now - interval '30 minutes') then
      -- la página de Stripe caduca antes (server/connect.mjs). Pasados sus 15 minutos, un cobro tardío va a conciliación y no a cocina: lo mira una persona, con esta nota delante
      if o.payment <> 'refunded' then perform public.order_note(o.id, v_now, 'points-returned', jsonb_build_object('points', -m.points)); end if;
    else
      continue;
    end if;
    insert into public.reward_moves (restaurant_id, user_id, program, kind, event, points)
      values (p_restaurant, p_user, p_program, 'reverse', m.event, -m.points) on conflict do nothing;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

revoke execute on function public.quotes_confirm_points(uuid, text, text, timestamptz, integer, text, integer, integer, text, text, uuid, text, integer),
  public.orders_one_per_points(), public.rewards_release(uuid, uuid, text, timestamptz) from public, anon, authenticated;
grant execute on function public.quotes_confirm_points(uuid, text, text, timestamptz, integer, text, integer, integer, text, text, uuid, text, integer),
  public.rewards_release(uuid, uuid, text, timestamptz) to service_role;

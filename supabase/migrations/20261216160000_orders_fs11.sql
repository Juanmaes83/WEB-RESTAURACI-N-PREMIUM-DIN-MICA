-- FS11 · Pago y alta de la orden en el servidor (ficha 05).
-- Mismo contrato que commerce/orders.mjs (tests/fs11-orders.mjs), ahora transaccional:
--   · el importe sale del presupuesto confirmado en el servidor (order_quotes, lo rellena FS10), nunca del navegador;
--   · Idempotency-Key por restaurante: misma clave y mismo cuerpo → misma orden; otro cuerpo → 409;
--   · avisos del proveedor: la FIRMA se verifica en el servidor (Node) antes de llamar aquí; aquí, cuenta,
--     moneda y aviso repetido (clave única cuenta+id) dentro de la misma transacción que el efecto;
--   · la última unidad se reserva con bloqueo de fila: dos cobros a la vez no venden la misma unidad;
--   · un cobro sin plaza (caducada, cancelada, sin unidades) o con otro importe va a conciliación, nunca a cocina;
--   · un solo evento de preparación (outbox) por orden; cada transición queda en el historial con su hora.
-- Nada de esto es accesible desde el navegador: RLS activado sin políticas y funciones solo para service_role.

create table public.order_quotes (            -- presupuesto confirmado (FS10); aquí solo lo que FS11 necesita
  id text primary key check (length(id) between 3 and 80),
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  total_minor integer not null check (total_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  confirmed_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  ref text not null unique,
  quote_id text not null references public.order_quotes(id),
  amount_minor integer not null check (amount_minor >= 0),
  currency text not null,
  refunded_minor integer not null default 0 check (refunded_minor >= 0 and refunded_minor <= amount_minor),
  lines jsonb not null default '[]',
  payment text not null default 'pending'
    check (payment in ('pending','authorized','captured','partially_refunded','refunded','failed')),
  preparation text not null default 'none' check (preparation in ('none','pending','conciliation')),
  cancelled boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.order_idempotency (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  idem_key text not null check (length(idem_key) between 1 and 200),
  digest text not null,
  order_id uuid not null references public.orders(id) on delete cascade,
  primary key (restaurant_id, idem_key)
);

create table public.payment_attempts (          -- pantalla de pago alojada: aquí nunca hay datos de tarjeta
  id text primary key,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  amount_minor integer not null,
  currency text not null,
  status text not null default 'pending',
  hosted boolean not null default true
);

create table public.payment_events (
  account text not null,
  event_id text not null,
  received_at timestamptz not null default now(),
  primary key (account, event_id)
);

create table public.order_item_stock (           -- solo artículos limitados (los demás no aparecen)
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  item_id text not null,
  units integer not null check (units >= 0),
  primary key (restaurant_id, item_id)
);

create table public.order_outbox (               -- evento de preparación para cocina (FS12 lo consume)
  id bigint generated always as identity primary key,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  type text not null default 'prepare',
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

create table public.order_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  at timestamptz not null,
  what text not null,
  extra jsonb not null default '{}'
);
create index order_history_order_idx on public.order_history (order_id, id);

alter table public.order_quotes enable row level security;
alter table public.orders enable row level security;
alter table public.order_idempotency enable row level security;
alter table public.payment_attempts enable row level security;
alter table public.payment_events enable row level security;
alter table public.order_item_stock enable row level security;
alter table public.order_outbox enable row level security;
alter table public.order_history enable row level security;
revoke all on public.order_quotes, public.orders, public.order_idempotency, public.payment_attempts,
  public.payment_events, public.order_item_stock, public.order_outbox, public.order_history from anon, authenticated;

-- vista pública de una orden (lo que puede ver quien tiene la referencia)
create function public.order_view(p_order public.orders)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('ref', p_order.ref, 'payment', p_order.payment, 'preparation', p_order.preparation,
    'amountMinor', p_order.amount_minor, 'refundedMinor', p_order.refunded_minor, 'currency', p_order.currency,
    'lines', p_order.lines)
$$;

create function public.order_note(p_order uuid, p_at timestamptz, p_what text, p_extra jsonb default '{}')
returns void language sql set search_path = '' as $$
  insert into public.order_history (order_id, at, what, extra) values (p_order, p_at, p_what, coalesce(p_extra, '{}'))
$$;

-- POST /api/orders
create function public.orders_create(p_restaurant uuid, p_key text, p_digest text, p_quote text,
  p_lines jsonb, p_now timestamptz default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_now timestamptz := coalesce(p_now, now());
  v_idem public.order_idempotency;
  v_quote public.order_quotes;
  v_order public.orders;
  v_attempt public.payment_attempts;
  v_lines jsonb;
begin
  if coalesce(trim(p_key), '') = '' then
    return jsonb_build_object('status', 400, 'ok', false, 'reason', 'idempotency-key');
  end if;
  -- misma clave a la vez: la segunda espera a la primera
  perform pg_advisory_xact_lock(hashtext(p_restaurant::text || '|' || p_key));
  select * into v_idem from public.order_idempotency where restaurant_id = p_restaurant and idem_key = p_key;
  if found then
    if v_idem.digest <> p_digest then
      return jsonb_build_object('status', 409, 'ok', false, 'reason', 'idempotency-conflict');
    end if;
    select * into v_order from public.orders where id = v_idem.order_id;
    select * into v_attempt from public.payment_attempts where order_id = v_order.id;
    return jsonb_build_object('status', 200, 'ok', true, 'repeat', true, 'order', public.order_view(v_order),
      'attempt', jsonb_build_object('id', v_attempt.id, 'amountMinor', v_attempt.amount_minor,
        'currency', v_attempt.currency, 'status', v_attempt.status, 'hosted', v_attempt.hosted));
  end if;
  select * into v_quote from public.order_quotes where id = p_quote and restaurant_id = p_restaurant;
  if not found then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'quote');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', trim(l->>'id'), 'qty', coalesce((l->>'qty')::int, 0))), '[]')
    into v_lines from jsonb_array_elements(case when jsonb_typeof(p_lines) = 'array' then p_lines else '[]' end) l;
  insert into public.orders (restaurant_id, ref, quote_id, amount_minor, currency, lines, expires_at)
    values (p_restaurant, 'R' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), v_quote.id,
            v_quote.total_minor, v_quote.currency, v_lines, v_now + interval '15 minutes')
    returning * into v_order;
  insert into public.payment_attempts (id, order_id, amount_minor, currency)
    values ('pay_' || replace(gen_random_uuid()::text, '-', ''), v_order.id, v_order.amount_minor, v_order.currency)
    returning * into v_attempt;
  insert into public.order_idempotency (restaurant_id, idem_key, digest, order_id) values (p_restaurant, p_key, p_digest, v_order.id);
  perform public.order_note(v_order.id, v_now, 'created', jsonb_build_object('amountMinor', v_order.amount_minor));
  return jsonb_build_object('status', 201, 'ok', true, 'order', public.order_view(v_order),
    'attempt', jsonb_build_object('id', v_attempt.id, 'amountMinor', v_attempt.amount_minor,
      'currency', v_attempt.currency, 'status', v_attempt.status, 'hosted', v_attempt.hosted));
end $$;

-- POST /api/payments/events · la firma ya está verificada; p_account es la cuenta esperada del proveedor
create function public.orders_apply_event(p_account text, p_event jsonb, p_now timestamptz default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_now timestamptz := coalesce(p_now, now());
  v_attempt public.payment_attempts;
  v_order public.orders;
  v_amt integer;
  v_short jsonb;
  v_why text;
  v_type text := coalesce(p_event->>'type', '');
begin
  if coalesce(p_event->>'account', '') <> p_account then
    return jsonb_build_object('status', 400, 'ok', false, 'reason', 'account');
  end if;
  if exists (select 1 from public.payment_events where account = p_account and event_id = p_event->>'id') then
    return jsonb_build_object('status', 200, 'ok', true, 'duplicate', true);
  end if;
  select * into v_attempt from public.payment_attempts where id = p_event->>'attemptId' for update;
  if not found then
    return jsonb_build_object('status', 404, 'ok', false, 'reason', 'attempt');
  end if;
  if coalesce(p_event->>'currency', '') <> v_attempt.currency then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'currency');
  end if;
  begin
    insert into public.payment_events (account, event_id, received_at) values (p_account, p_event->>'id', v_now);
  exception when unique_violation then
    return jsonb_build_object('status', 200, 'ok', true, 'duplicate', true);   -- el mismo aviso llegó a la vez
  end;
  select * into v_order from public.orders where id = v_attempt.order_id for update;

  if v_type = 'payment.authorized' then
    if v_order.payment = 'pending' then
      update public.orders set payment = 'authorized' where id = v_order.id;
      update public.payment_attempts set status = 'authorized' where id = v_attempt.id;
      perform public.order_note(v_order.id, v_now, 'authorized');
    end if;
  elsif v_type = 'payment.failed' then
    if v_order.payment in ('pending', 'authorized') then
      update public.orders set payment = 'failed' where id = v_order.id;
      update public.payment_attempts set status = 'failed' where id = v_attempt.id;
      perform public.order_note(v_order.id, v_now, 'failed', jsonb_build_object('reason', coalesce(p_event->>'reason', '')));
    end if;
  elsif v_type = 'payment.captured' then
    v_amt := (p_event->>'amountMinor')::int;
    if v_amt is distinct from v_attempt.amount_minor then
      perform public.order_note(v_order.id, v_now, 'amount-mismatch', jsonb_build_object('got', v_amt));
      update public.orders set preparation = 'conciliation' where id = v_order.id;
    elsif v_order.payment not in ('captured', 'partially_refunded', 'refunded') then
      update public.orders set payment = 'captured' where id = v_order.id;
      update public.payment_attempts set status = 'captured' where id = v_attempt.id;
      perform public.order_note(v_order.id, v_now, 'captured');
      -- ¿plaza? bloquear las filas de stock de esta orden en orden estable (sin interbloqueos)
      perform 1 from public.order_item_stock s
        where s.restaurant_id = v_order.restaurant_id
          and s.item_id in (select l->>'id' from jsonb_array_elements(v_order.lines) l)
        order by s.item_id for update;
      select coalesce(jsonb_agg(l->>'id'), '[]') into v_short
        from jsonb_array_elements(v_order.lines) l
        join public.order_item_stock s on s.restaurant_id = v_order.restaurant_id and s.item_id = l->>'id'
        where s.units < (l->>'qty')::int;
      v_why := case when v_order.cancelled then 'cancelled'
                    when v_now > v_order.expires_at then 'expired'
                    when jsonb_array_length(v_short) > 0 then 'stock' end;
      if v_why is not null then
        update public.orders set preparation = 'conciliation' where id = v_order.id;
        perform public.order_note(v_order.id, v_now, 'conciliation', jsonb_build_object('why', v_why, 'items', v_short));
      else
        update public.order_item_stock s set units = s.units - (l->>'qty')::int
          from jsonb_array_elements(v_order.lines) l
          where s.restaurant_id = v_order.restaurant_id and s.item_id = l->>'id';
        update public.orders set preparation = 'pending' where id = v_order.id;
        insert into public.order_outbox (order_id) values (v_order.id);
        perform public.order_note(v_order.id, v_now, 'to-kitchen');
      end if;
    end if;
  elsif v_type = 'refund.succeeded' then
    v_amt := coalesce((p_event->>'amountMinor')::int, 0);
    if v_amt <= 0 or v_order.refunded_minor + v_amt > v_order.amount_minor then
      perform public.order_note(v_order.id, v_now, 'refund-rejected', jsonb_build_object('amt', v_amt));
      return jsonb_build_object('status', 422, 'ok', false, 'reason', 'refund-amount');
    end if;
    update public.orders set refunded_minor = refunded_minor + v_amt,
      payment = case when refunded_minor + v_amt = amount_minor then 'refunded' else 'partially_refunded' end
      where id = v_order.id;
    update public.payment_attempts a set status = o.payment from public.orders o where a.id = v_attempt.id and o.id = v_order.id;
    perform public.order_note(v_order.id, v_now, 'refunded', jsonb_build_object('amt', v_amt));
  else
    perform public.order_note(v_order.id, v_now, 'ignored', jsonb_build_object('type', v_type));
  end if;
  select * into v_order from public.orders where id = v_order.id;
  return jsonb_build_object('status', 200, 'ok', true, 'order', public.order_view(v_order));
end $$;

-- la página de «éxito»: solo consulta
create function public.orders_returned(p_ref text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.order_view(o) from public.orders o where o.ref = p_ref
$$;

-- cancelar no reembolsa: la devolución llega por aviso
create function public.orders_cancel(p_ref text, p_now timestamptz default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_order public.orders;
begin
  update public.orders set cancelled = true where ref = p_ref returning * into v_order;
  if not found then return null; end if;
  perform public.order_note(v_order.id, coalesce(p_now, now()), 'cancelled');
  return public.order_view(v_order);
end $$;

create function public.orders_history(p_ref text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('at', to_char(h.at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'what', h.what) || h.extra order by h.id), '[]')
  from public.order_history h join public.orders o on o.id = h.order_id where o.ref = p_ref
$$;

create function public.orders_outbox(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('type', x.type, 'orderId', o.id, 'ref', o.ref) order by x.id), '[]')
  from public.order_outbox x join public.orders o on o.id = x.order_id where o.restaurant_id = p_restaurant
$$;

revoke execute on function public.order_view(public.orders), public.order_note(uuid, timestamptz, text, jsonb),
  public.orders_create(uuid, text, text, text, jsonb, timestamptz), public.orders_apply_event(text, jsonb, timestamptz),
  public.orders_returned(text), public.orders_cancel(text, timestamptz), public.orders_history(text),
  public.orders_outbox(uuid) from public, anon, authenticated;
grant execute on function public.orders_create(uuid, text, text, text, jsonb, timestamptz),
  public.orders_apply_event(text, jsonb, timestamptz), public.orders_returned(text),
  public.orders_cancel(text, timestamptz), public.orders_history(text), public.orders_outbox(uuid) to service_role;

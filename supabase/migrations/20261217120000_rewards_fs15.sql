-- FS15 en el servidor: libro de puntos del club por restaurante (reglas básicas v1 del propietario, 16/12):
--   1 punto por euro pagado (redondeo hacia abajo, sin envío), 100 puntos = 5 €, caducan a los 12 meses,
--   máximo 200 por pedido, las devoluciones restan los puntos de esa parte. El saldo sale SIEMPRE del libro.
--   Un movimiento por (restaurante, cliente, programa, tipo, evento): repetir un evento no suma.
create table public.reward_moves (
  seq bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  program text not null default 'club',
  kind text not null check (kind in ('earn','reverse','redeem','expire')),
  event text not null,
  points integer not null,
  eligible_minor integer,
  rules text,
  expires_at timestamptz,
  at timestamptz not null default now(),
  unique (restaurant_id, user_id, program, kind, event)
);
create index reward_moves_user_idx on public.reward_moves (restaurant_id, user_id, program, seq);
alter table public.reward_moves enable row level security;
revoke all on public.reward_moves from anon, authenticated;

create function public.rewards_moves(p_restaurant uuid, p_user uuid, p_program text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'event', event, 'points', points, 'eligibleMinor', eligible_minor, 'rules', rules,
    'expiresAt', expires_at, 'at', at) order by seq), '[]')
  from public.reward_moves where restaurant_id = p_restaurant and user_id = p_user and program = p_program
$$;

create function public.rewards_put(p_restaurant uuid, p_user uuid, p_move jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.reward_moves (restaurant_id, user_id, program, kind, event, points, eligible_minor, rules, expires_at)
  values (p_restaurant, p_user, coalesce(p_move->>'program', 'club'), p_move->>'kind', p_move->>'event', (p_move->>'points')::integer,
          (p_move->>'eligibleMinor')::integer, p_move->>'rules', (p_move->>'expiresAt')::timestamptz)
  on conflict do nothing;
  return found;
end $$;

-- canje: comprobar saldo y escribir en la misma transacción (bloqueo por cliente): nunca saldo negativo
create function public.rewards_redeem(p_restaurant uuid, p_user uuid, p_program text, p_event text, p_points integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare bal integer;
begin
  if p_points is null or p_points <= 0 then return jsonb_build_object('ok', false, 'reason', 'points'); end if;
  perform pg_advisory_xact_lock(hashtext('rewards:' || p_restaurant::text || ':' || p_user::text));
  if exists (select 1 from public.reward_moves where restaurant_id = p_restaurant and user_id = p_user and program = p_program and kind = 'redeem' and event = p_event) then
    return jsonb_build_object('ok', true, 'repeat', true); end if;
  select coalesce(sum(points), 0) into bal from public.reward_moves where restaurant_id = p_restaurant and user_id = p_user and program = p_program;
  if bal < p_points then return jsonb_build_object('ok', false, 'reason', 'balance', 'balance', bal); end if;
  insert into public.reward_moves (restaurant_id, user_id, program, kind, event, points) values (p_restaurant, p_user, p_program, 'redeem', p_event, -p_points);
  return jsonb_build_object('ok', true, 'balance', bal - p_points);
end $$;

-- pedidos terminados del cliente (recogido o entregado), con lo pagado sin envío y lo devuelto
create function public.rewards_orders(p_restaurant uuid, p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('ref', o.ref, 'paidMinor', o.amount_minor, 'refundedMinor', o.refunded_minor,
    'deliveryMinor', coalesce((q.quote->'breakdown'->>'deliveryMinor')::integer, 0), 'at', o.created_at)), '[]')
  from public.orders o join public.kitchen_orders k on k.order_id = o.id left join public.quotes q on q.id = o.quote_id
  where o.restaurant_id = p_restaurant and o.customer_user_id = p_user and k.status in ('picked_up','delivered')
    and o.payment in ('captured','partially_refunded','refunded')
$$;

-- panel del local: saldo por cliente desde el mismo libro
create function public.rewards_local(p_restaurant uuid, p_program text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('customers', count(*) filter (where bal <> 0), 'points', coalesce(sum(bal), 0),
    'earned', (select coalesce(sum(points), 0) from public.reward_moves where restaurant_id = p_restaurant and program = p_program and kind = 'earn'),
    'redeemed', (select coalesce(-sum(points), 0) from public.reward_moves where restaurant_id = p_restaurant and program = p_program and kind = 'redeem'))
  from (select user_id, sum(points) bal from public.reward_moves where restaurant_id = p_restaurant and program = p_program group by user_id) t
$$;

revoke execute on function public.rewards_moves(uuid, uuid, text), public.rewards_put(uuid, uuid, jsonb), public.rewards_redeem(uuid, uuid, text, text, integer),
  public.rewards_orders(uuid, uuid), public.rewards_local(uuid, text) from public, anon, authenticated;
grant execute on function public.rewards_moves(uuid, uuid, text), public.rewards_put(uuid, uuid, jsonb), public.rewards_redeem(uuid, uuid, text, text, integer),
  public.rewards_orders(uuid, uuid), public.rewards_local(uuid, text) to service_role;

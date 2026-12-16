-- FS08 + FS12 en el servidor: equipo por sede y bandeja de cocina.
--   · staff_roles: rol de cada persona del equipo en cada sede ('*' = todas). El dueño del restaurante
--     (restaurant_projects.owner_id) es 'owner' en todas sin fila. Se lee en cada petición: revocar es inmediato.
--   · kitchen_orders: pedidos COBRADOS que llegan desde order_outbox (FS11), con versión para el control optimista.
--   · kitchen_events: secuencia por restaurante para recuperar el tiempo real tras un corte (since lastSeq).
--   · La autorización (commerce/access.mjs) y las vistas por rol (commerce/kitchen-board.mjs) se aplican en el
--     servidor; aquí, la transición es atómica por versión. Nada accesible desde el navegador.

create table public.staff_roles (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  location_id text not null default '*',
  role text not null check (role in ('owner','manager','editor','kitchen','attention')),
  granted_at timestamptz not null default now(),
  primary key (restaurant_id, user_id, location_id)
);

create table public.kitchen_orders (
  order_id uuid primary key references public.orders(id) on delete cascade,
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  location_id text not null,
  ref text not null,
  mode text not null check (mode in ('pickup','delivery')),
  status text not null default 'pending'
    check (status in ('pending','accepted','preparing','ready','picked_up','out_for_delivery','delivered','cancelled')),
  version integer not null default 1,
  promised_at timestamptz not null,
  business_date date not null,
  lines jsonb not null default '[]',
  contact jsonb not null default '{}',
  address jsonb,
  kitchen_note text not null default '',
  total_minor integer not null,
  currency text not null,
  created_at timestamptz not null default now()
);
create index kitchen_orders_board_idx on public.kitchen_orders (restaurant_id, location_id, promised_at);

create table public.kitchen_events (
  seq bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  location_id text not null,
  order_id uuid not null references public.orders(id) on delete cascade,
  type text not null,
  status text not null,
  version integer not null,
  actor uuid,
  at timestamptz not null default now()
);
create index kitchen_events_since_idx on public.kitchen_events (restaurant_id, location_id, seq);

alter table public.staff_roles enable row level security;
alter table public.kitchen_orders enable row level security;
alter table public.kitchen_events enable row level security;
revoke all on public.staff_roles, public.kitchen_orders, public.kitchen_events from anon, authenticated;

-- roles del usuario en el restaurante (el dueño, '*':'owner')
create function public.staff_actor(p_restaurant uuid, p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.restaurant_projects where id = p_restaurant and owner_id = p_user)
    then jsonb_build_object('*', 'owner')
    else coalesce((select jsonb_object_agg(location_id, role) from public.staff_roles
                   where restaurant_id = p_restaurant and user_id = p_user), '{}') end
$$;

-- pedidos cobrados pendientes de entrar en cocina, con lo que la bandeja necesita del presupuesto
create function public.kitchen_pending(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('orderId', o.id, 'ref', o.ref, 'totalMinor', o.amount_minor, 'currency', o.currency,
    'createdAt', to_char(o.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'quote', q.quote, 'body', q.body) order by x.id), '[]')
  from public.order_outbox x join public.orders o on o.id = x.order_id
  left join public.quotes q on q.id = o.quote_id
  where o.restaurant_id = p_restaurant and x.delivered_at is null
$$;

-- entrada en cocina: idempotente (una orden entra una vez) y marca el outbox como entregado
create function public.kitchen_ingest(p_restaurant uuid, p_rows jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare r jsonb; n integer := 0;
begin
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]')) loop
    insert into public.kitchen_orders (order_id, restaurant_id, location_id, ref, mode, promised_at, business_date,
      lines, contact, address, kitchen_note, total_minor, currency)
    select o.id, o.restaurant_id, r->>'locationId', o.ref, r->>'mode', (r->>'promisedAt')::timestamptz, (r->>'businessDate')::date,
      coalesce(r->'lines', '[]'), coalesce(r->'contact', '{}'), r->'address', coalesce(r->>'kitchenNote', ''), o.amount_minor, o.currency
    from public.orders o where o.id = (r->>'orderId')::uuid and o.restaurant_id = p_restaurant
    on conflict (order_id) do nothing;
    if found then
      n := n + 1;
      insert into public.kitchen_events (restaurant_id, location_id, order_id, type, status, version)
        values (p_restaurant, r->>'locationId', (r->>'orderId')::uuid, 'ingested', 'pending', 1);
    end if;
    update public.order_outbox set delivered_at = now() where order_id = (r->>'orderId')::uuid and delivered_at is null;
  end loop;
  return n;
end $$;

create function public.kitchen_get(p_restaurant uuid, p_order uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(k) from public.kitchen_orders k where k.order_id = p_order and k.restaurant_id = p_restaurant
$$;

-- PATCH: solo si la versión no cambió (dos personas a la vez: una gana, la otra 409)
create function public.kitchen_transition(p_restaurant uuid, p_order uuid, p_expected integer, p_to text, p_actor uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.kitchen_orders;
begin
  update public.kitchen_orders set status = p_to, version = version + 1
    where order_id = p_order and restaurant_id = p_restaurant and version = p_expected
    returning * into k;
  if not found then
    select * into k from public.kitchen_orders where order_id = p_order and restaurant_id = p_restaurant;
    if not found then return jsonb_build_object('status', 404, 'ok', false); end if;
    return jsonb_build_object('status', 409, 'ok', false, 'reason', 'version', 'version', k.version, 'status_', k.status);
  end if;
  insert into public.kitchen_events (restaurant_id, location_id, order_id, type, status, version, actor)
    values (p_restaurant, k.location_id, k.order_id, 'status', k.status, k.version, p_actor);
  return jsonb_build_object('status', 200, 'ok', true, 'order', to_jsonb(k));
end $$;

create function public.kitchen_list(p_restaurant uuid, p_location text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(to_jsonb(k) order by k.promised_at) from public.kitchen_orders k
                      where k.restaurant_id = p_restaurant and k.location_id = p_location), '[]'),
    'lastSeq', coalesce((select max(seq) from public.kitchen_events where restaurant_id = p_restaurant), 0))
$$;

create function public.kitchen_since(p_restaurant uuid, p_location text, p_seq bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('seq', e.seq, 'orderId', e.order_id, 'locationId', e.location_id, 'type', e.type,
    'status', e.status, 'version', e.version, 'actor', e.actor,
    'at', to_char(e.at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) order by e.seq), '[]')
  from public.kitchen_events e where e.restaurant_id = p_restaurant and e.location_id = p_location and e.seq > p_seq
$$;

revoke execute on function public.staff_actor(uuid, uuid), public.kitchen_pending(uuid), public.kitchen_ingest(uuid, jsonb),
  public.kitchen_get(uuid, uuid), public.kitchen_transition(uuid, uuid, integer, text, uuid),
  public.kitchen_list(uuid, text), public.kitchen_since(uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.staff_actor(uuid, uuid), public.kitchen_pending(uuid), public.kitchen_ingest(uuid, jsonb),
  public.kitchen_get(uuid, uuid), public.kitchen_transition(uuid, uuid, integer, text, uuid),
  public.kitchen_list(uuid, text), public.kitchen_since(uuid, text, bigint) to service_role;

-- F1 · «Pregúntale a tu restaurante» (lote F, 28/12/2026). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. Lee las ventas cobradas y guarda UNA cosa: los costes que escribe el dueño.
--
-- Los costes van en su propia tabla, y no en el proyecto, porque el proyecto se publica con la web
-- y un coste no puede acabar en una página pública.

create table public.owner_costs (
  restaurant_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  vat numeric(4,1) not null default 10 check (vat >= 0 and vat <= 30),
  costs jsonb not null default '{}' check (jsonb_typeof(costs) = 'object' and pg_column_size(costs) < 60000),
  updated_at timestamptz not null default now()
);
alter table public.owner_costs enable row level security;
revoke all on public.owner_costs from public, anon, authenticated;
grant select, insert, update, delete on public.owner_costs to service_role;

-- Ventas cobradas entre dos fechas, línea a línea, y clientes identificados sin decir quiénes son:
-- de cada uno solo sale el día de su primer pedido y el del siguiente.
create function public.owner_sales(p_restaurant uuid, p_from date, p_to date)
returns jsonb language sql stable security definer set search_path = '' as $$
  with paid as (
    select o.ref, o.customer_user_id u, o.amount_minor, o.refunded_minor, o.payment, o.currency, q.quote,
      coalesce(k.business_date, (o.created_at at time zone 'Europe/Madrid')::date) d
    from public.orders o
    left join public.kitchen_orders k on k.order_id = o.id
    left join public.quotes q on q.id = o.quote_id
    where o.restaurant_id = p_restaurant and o.payment in ('captured', 'partially_refunded', 'refunded')
  ), pos as (
    select business_date d, type, mapped from public.pos_events
    where restaurant_id = p_restaurant and type in ('sale', 'refund')
  ), people as (
    select u, min(d) first from paid where u is not null and payment <> 'refunded' group by u
  )
  select jsonb_build_object(
    'first', (select min(d) from (select d from paid union all select d from pos where type = 'sale') x),
    'currency', coalesce((select max(currency) from paid), 'EUR'),
    'online', coalesce((select jsonb_agg(jsonb_build_object('d', d, 'ref', ref, 'total', amount_minor, 'refunded', refunded_minor,
        'known', u is not null, 'lines', coalesce(quote->'lines', '[]')) order by d, ref) from paid where d between p_from and p_to), '[]'),
    'pos', coalesce((select jsonb_agg(jsonb_build_object('d', d, 'type', type, 'e', mapped)) from pos where d between p_from and p_to), '[]'),
    'people', coalesce((select jsonb_agg(jsonb_build_object('first', p.first, 'next',
        (select min(e.d) from paid e where e.u = p.u and e.d > p.first and e.payment <> 'refunded')) order by p.first)
      from people p where p.first between p_to - 180 and p_to), '[]'),
    'costs', coalesce((select jsonb_build_object('vat', vat, 'costs', costs, 'updatedAt', updated_at) from public.owner_costs where restaurant_id = p_restaurant),
      jsonb_build_object('vat', 10, 'costs', '{}'::jsonb)))
$$;

-- Guarda los costes que cambian. Un coste vacío (null) se borra; el resto se queda como estaba.
create function public.owner_costs_set(p_restaurant uuid, p_vat numeric, p_costs jsonb)
returns jsonb language sql security definer set search_path = '' as $$
  insert into public.owner_costs as c (restaurant_id, vat, costs) values (p_restaurant, p_vat, jsonb_strip_nulls(p_costs))
  on conflict (restaurant_id) do update set vat = excluded.vat, costs = jsonb_strip_nulls(c.costs || p_costs), updated_at = now()
  returning jsonb_build_object('vat', c.vat, 'costs', c.costs, 'updatedAt', c.updated_at)
$$;

revoke all on function public.owner_sales(uuid, date, date), public.owner_costs_set(uuid, numeric, jsonb) from public, anon, authenticated;
grant execute on function public.owner_sales(uuid, date, date), public.owner_costs_set(uuid, numeric, jsonb) to service_role;

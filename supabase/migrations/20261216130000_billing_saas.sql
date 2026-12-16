-- Facturación del SaaS con Stripe (16/12/2026). Plan: docs/STRIPE-FACTURACION-SAAS.md
-- Aplicada con autorización del propietario solo en el sandbox restaurant-premium-sandbox.
-- Contrato: server/billing-store-memory.mjs. Solo el servidor (service_role) escribe; el
-- propietario del restaurante puede LEER el estado de su plan. Nada es público.

create table if not exists public.billing_restaurants (
  restaurant_id        uuid primary key references public.restaurant_projects(id) on delete cascade,
  customer_id          text,
  subscription_id      text unique,
  status               text,
  access               text not null default 'disabled' check (access in ('enabled','grace','pending','disabled')),
  plan                 text check (plan in ('basico','pro','premium')),
  price_id             text,
  trial_end            bigint,
  cancel_at_period_end boolean not null default false,
  updated_by_event     text,
  updated_at           timestamptz not null default statement_timestamp()
);

create table if not exists public.billing_operations (
  op_key        text primary key check (char_length(op_key) between 10 and 200),  -- también es la Idempotency-Key
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  params        jsonb not null,                                                   -- se reenvían idénticos en cada reintento
  result        jsonb,
  created_at    timestamptz not null default statement_timestamp()
);

create table if not exists public.billing_stripe_events (
  event_id     text primary key,                                                  -- un evento se aplica una vez
  processed_at timestamptz not null default statement_timestamp()
);

alter table public.billing_restaurants   enable row level security;
alter table public.billing_operations    enable row level security;
alter table public.billing_stripe_events enable row level security;

revoke all on public.billing_restaurants, public.billing_operations, public.billing_stripe_events from anon, authenticated;

-- El propietario ve el estado de SU plan (para el Studio). No ve operaciones ni eventos.
grant select on public.billing_restaurants to authenticated;
drop policy if exists billing_restaurants_owner_read on public.billing_restaurants;
create policy billing_restaurants_owner_read on public.billing_restaurants
  for select to authenticated
  using (exists (select 1 from public.restaurant_projects p
                 where p.id = billing_restaurants.restaurant_id and p.owner_id = (select auth.uid())));

-- applyBilling(): marca el evento y guarda el estado en UNA transacción.
-- Si el evento ya se procesó, la clave primaria lo rechaza y no cambia nada.
create or replace function public.billing_apply(p_restaurant uuid, p_snapshot jsonb, p_event text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.billing_stripe_events(event_id) values (p_event);
  insert into public.billing_restaurants as b (restaurant_id, customer_id, subscription_id, status, access, plan,
      price_id, trial_end, cancel_at_period_end, updated_by_event, updated_at)
  values (p_restaurant, p_snapshot->>'customerId', p_snapshot->>'subscriptionId', p_snapshot->>'status',
      p_snapshot->>'access', p_snapshot->>'plan', p_snapshot->>'priceId', (p_snapshot->>'trialEnd')::bigint,
      coalesce((p_snapshot->>'cancelAtPeriodEnd')::boolean,false), p_event, statement_timestamp())
  on conflict (restaurant_id) do update set
      customer_id = excluded.customer_id, subscription_id = excluded.subscription_id, status = excluded.status,
      access = excluded.access, plan = excluded.plan, price_id = excluded.price_id, trial_end = excluded.trial_end,
      cancel_at_period_end = excluded.cancel_at_period_end, updated_by_event = excluded.updated_by_event,
      updated_at = excluded.updated_at;
end $$;
revoke all on function public.billing_apply(uuid,jsonb,text) from public, anon, authenticated;
grant execute on function public.billing_apply(uuid,jsonb,text) to service_role;

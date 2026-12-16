-- CANDIDATO · Facturación del SaaS con Stripe (16/12/2026). NO APLICADO EN NINGUNA BASE.
-- Probar primero en una base desechable. Aplicarlo es una decisión del propietario.
-- Contrato: server/billing-store-memory.mjs. Ninguna tabla es legible desde el navegador:
-- solo el servidor (service role) escribe y lee; RLS activado sin políticas públicas.

create table if not exists billing_restaurants (
  restaurant_id   text primary key,
  customer_id     text,
  subscription_id text,
  status          text,
  access          text not null default 'disabled' check (access in ('enabled','grace','pending','disabled')),
  plan            text,
  price_id        text,
  trial_end       bigint,
  cancel_at_period_end boolean not null default false,
  updated_by_event text,
  updated_at      timestamptz not null default now()
);

create table if not exists billing_operations (
  op_key        text primary key,            -- checkout:<restaurante>:<request_key>, también Idempotency-Key
  restaurant_id text not null references billing_restaurants(restaurant_id),
  params        jsonb not null,              -- se reenvían idénticos en cada reintento
  result        jsonb,
  created_at    timestamptz not null default now()
);

create table if not exists billing_stripe_events (
  event_id     text primary key,             -- un evento se aplica una vez
  processed_at timestamptz not null default now()
);

alter table billing_restaurants enable row level security;
alter table billing_operations enable row level security;
alter table billing_stripe_events enable row level security;

-- applyBilling(): una transacción que inserta el evento y actualiza el restaurante.
create or replace function billing_apply(p_restaurant text, p_snapshot jsonb, p_event text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into billing_stripe_events(event_id) values (p_event);   -- falla si ya se procesó
  update billing_restaurants set
    customer_id = p_snapshot->>'customerId', subscription_id = p_snapshot->>'subscriptionId',
    status = p_snapshot->>'status', access = p_snapshot->>'access', plan = p_snapshot->>'plan',
    price_id = p_snapshot->>'priceId', trial_end = (p_snapshot->>'trialEnd')::bigint,
    cancel_at_period_end = coalesce((p_snapshot->>'cancelAtPeriodEnd')::boolean,false),
    updated_by_event = p_event, updated_at = now()
  where restaurant_id = p_restaurant;
  if not found then raise exception 'restaurant %', p_restaurant; end if;
end $$;
revoke all on function billing_apply(text,jsonb,text) from public, anon, authenticated;

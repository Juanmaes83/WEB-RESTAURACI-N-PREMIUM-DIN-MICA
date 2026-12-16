-- Connect (ficha 41 dentro de la ficha 05): cada restaurante cobra sus pedidos en SU cuenta de Stripe (cargos directos).
--   · connect_accounts: cuenta conectada de cada restaurante y si ya puede cobrar (card_payments activo).
--   · orders_payment_target: lo que el servidor necesita para abrir el pago de un intento y para validar un aviso:
--     restaurante, cuenta conectada, importe y moneda (nunca del navegador).
--   · El navegador del dueño solo LEE el estado de su cuenta (RLS por propietario); escribir es cosa del servidor.

create table public.connect_accounts (
  restaurant_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  account_id text not null unique check (account_id ~ '^acct_[A-Za-z0-9]+$'),
  charges_enabled boolean not null default false,
  details jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.connect_accounts enable row level security;
revoke all on public.connect_accounts from anon, authenticated;
grant select (restaurant_id, charges_enabled, updated_at) on public.connect_accounts to authenticated;
create policy connect_accounts_owner_read on public.connect_accounts for select to authenticated
  using (exists (select 1 from public.restaurant_projects p where p.id = restaurant_id and p.owner_id = (select auth.uid())));

create function public.connect_get(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('accountId', c.account_id, 'chargesEnabled', c.charges_enabled)
  from public.connect_accounts c where c.restaurant_id = p_restaurant
$$;

-- alta idempotente: una sola cuenta por restaurante (si ya hay otra, se devuelve la existente)
create function public.connect_put(p_restaurant uuid, p_account text, p_enabled boolean default null, p_details jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.connect_accounts;
begin
  insert into public.connect_accounts (restaurant_id, account_id, charges_enabled, details)
    values (p_restaurant, p_account, coalesce(p_enabled, false), coalesce(p_details, '{}'))
    on conflict (restaurant_id) do update set
      charges_enabled = coalesce(p_enabled, public.connect_accounts.charges_enabled),
      details = coalesce(p_details, public.connect_accounts.details), updated_at = now()
      where public.connect_accounts.account_id = excluded.account_id
    returning * into v;
  if not found then select * into v from public.connect_accounts where restaurant_id = p_restaurant; end if;
  return jsonb_build_object('accountId', v.account_id, 'chargesEnabled', v.charges_enabled);
end $$;

create function public.orders_payment_target(p_attempt text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('restaurantId', o.restaurant_id, 'accountId', c.account_id, 'chargesEnabled', c.charges_enabled,
    'amountMinor', a.amount_minor, 'currency', a.currency, 'ref', o.ref, 'payment', o.payment, 'refundedMinor', o.refunded_minor)
  from public.payment_attempts a join public.orders o on o.id = a.order_id
  left join public.connect_accounts c on c.restaurant_id = o.restaurant_id
  where a.id = p_attempt
$$;

revoke execute on function public.connect_get(uuid), public.connect_put(uuid, text, boolean, jsonb),
  public.orders_payment_target(text) from public, anon, authenticated;
grant execute on function public.connect_get(uuid), public.connect_put(uuid, text, boolean, jsonb),
  public.orders_payment_target(text) to service_role;

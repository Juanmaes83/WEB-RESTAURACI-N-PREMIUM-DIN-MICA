-- FS14 en el servidor: perfil del cliente por restaurante (decisiones del propietario, 16/12).
--   · Sesión con enlace por correo (Supabase Auth). El perfil es por restaurante: un cliente de dos locales tiene dos.
--   · Pedidos: orders.customer_user_id. Al entrar, se vinculan los pedidos cuyo correo de contacto coincide con el
--     correo VERIFICADO de la sesión.
--   · Consentimientos con registro (sync-saved, marketing-email, marketing-whatsapp).
--   · Derechos: exportar, rectificar, retirar consentimiento y borrar. Tras borrar quedan los pedidos con importe y
--     fecha, sin contacto ni notas. Anonimización automática a los 24 meses sin pedidos.
--   · Notas alimentarias: se quedan en el pedido; no hay campos de salud en el perfil.
alter table public.orders add column customer_user_id uuid references auth.users(id) on delete set null;
create index orders_customer_idx on public.orders (restaurant_id, customer_user_id);

create table public.customers (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  email text not null default '' check (char_length(email) <= 120),
  phone text not null default '' check (char_length(phone) <= 30),
  saved jsonb not null default '[]',
  consents jsonb not null default '{}',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);
create table public.customer_consent_log (
  seq bigint generated always as identity primary key,
  restaurant_id uuid not null, user_id uuid not null,
  purpose text not null check (purpose in ('sync-saved','marketing-email','marketing-whatsapp')),
  value boolean not null, at timestamptz not null default now()
);
alter table public.customers enable row level security;
alter table public.customer_consent_log enable row level security;
revoke all on public.customers, public.customer_consent_log from anon, authenticated;

-- entrar: crea el perfil si no existe y vincula pedidos con el mismo correo verificado
create function public.customer_enter(p_restaurant uuid, p_user uuid, p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  insert into public.customers (restaurant_id, user_id, email) values (p_restaurant, p_user, lower(p_email))
    on conflict (restaurant_id, user_id) do update set last_seen_at = now();
  with m as (
    update public.orders o set customer_user_id = p_user
    from public.quotes q
    where o.restaurant_id = p_restaurant and o.customer_user_id is null and q.id = o.quote_id
      and lower(q.body->'contact'->>'email') = lower(p_email) and p_email <> ''
    returning 1)
  select count(*) into n from m;
  return jsonb_build_object('ok', true, 'linked', n);
end $$;

create function public.customer_view(p_restaurant uuid, p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('profile', jsonb_build_object('name', c.name, 'email', c.email, 'phone', c.phone),
    'consents', c.consents, 'saved', c.saved, 'createdAt', c.created_at,
    'orders', coalesce((select jsonb_agg(jsonb_build_object('ref', o.ref, 'totalMinor', o.amount_minor, 'currency', o.currency,
        'payment', o.payment, 'at', to_char(o.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'lines', coalesce((select jsonb_agg(jsonb_build_object('id', l->>'id', 'kind', l->>'kind', 'name', l->>'name', 'qty', (l->>'qty')::int, 'unitMinor', (l->>'unitMinor')::int))
                           from jsonb_array_elements(q.quote->'lines') l), '[]')) order by o.created_at desc)
      from public.orders o left join public.quotes q on q.id = o.quote_id
      where o.restaurant_id = p_restaurant and o.customer_user_id = p_user), '[]'),
    'consentLog', coalesce((select jsonb_agg(jsonb_build_object('purpose', purpose, 'value', value, 'at', at) order by seq)
      from public.customer_consent_log where restaurant_id = p_restaurant and user_id = p_user), '[]'))
  from public.customers c where c.restaurant_id = p_restaurant and c.user_id = p_user
$$;

create function public.customer_update(p_restaurant uuid, p_user uuid, p_patch jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  update public.customers set
    name = case when p_patch ? 'name' then left(coalesce(p_patch->>'name', ''), 80) else name end,
    phone = case when p_patch ? 'phone' then left(coalesce(p_patch->>'phone', ''), 30) else phone end,
    saved = case when p_patch ? 'saved' and (consents->>'sync-saved')::boolean is true then p_patch->'saved' else saved end
  where restaurant_id = p_restaurant and user_id = p_user;
  if not found then return false; end if;
  for k in select jsonb_object_keys(coalesce(p_patch->'consents', '{}')) loop
    if k in ('sync-saved','marketing-email','marketing-whatsapp') then
      update public.customers set consents = consents || jsonb_build_object(k, (p_patch->'consents'->>k)::boolean)
        where restaurant_id = p_restaurant and user_id = p_user;
      insert into public.customer_consent_log (restaurant_id, user_id, purpose, value) values (p_restaurant, p_user, k, (p_patch->'consents'->>k)::boolean);
      if k = 'sync-saved' and (p_patch->'consents'->>k)::boolean is not true then
        update public.customers set saved = '[]' where restaurant_id = p_restaurant and user_id = p_user;
      end if;
    end if;
  end loop;
  return true;
end $$;

-- borrar: fuera el perfil y sus consentimientos; los pedidos quedan con importe y fecha, sin contacto ni notas
create function public.customer_erase(p_restaurant uuid, p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.quotes q set body = (q.body - 'contact' - 'address' - 'kitchenNote') || jsonb_build_object('contact', '{}'::jsonb),
    quote = q.quote - 'contact' - 'address'
  from public.orders o where o.quote_id = q.id and o.restaurant_id = p_restaurant and o.customer_user_id = p_user;
  update public.kitchen_orders k set contact = '{}', address = null, kitchen_note = ''
  from public.orders o where o.id = k.order_id and o.restaurant_id = p_restaurant and o.customer_user_id = p_user;
  update public.orders set customer_user_id = null where restaurant_id = p_restaurant and customer_user_id = p_user;
  get diagnostics n = row_count;
  delete from public.customer_consent_log where restaurant_id = p_restaurant and user_id = p_user;
  delete from public.customers where restaurant_id = p_restaurant and user_id = p_user;
  return jsonb_build_object('ok', true, 'ordersKept', n);
end $$;

-- 24 meses sin pedidos (ni actividad): se anonimiza igual que un borrado
create function public.customers_purge_inactive()
returns integer language plpgsql security definer set search_path = '' as $$
declare r record; n integer := 0;
begin
  for r in select c.restaurant_id, c.user_id from public.customers c
    where c.last_seen_at < now() - interval '24 months'
      and not exists (select 1 from public.orders o where o.restaurant_id = c.restaurant_id and o.customer_user_id = c.user_id
                      and o.created_at > now() - interval '24 months') loop
    perform public.customer_erase(r.restaurant_id, r.user_id); n := n + 1;
  end loop;
  return n;
end $$;

-- Studio: búsqueda y exportación (el permiso se comprueba en el servidor con commerce/access.mjs)
create function public.customers_search(p_restaurant uuid, p_q text, p_full boolean)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(case when p_full then jsonb_build_object('name', c.name, 'email', c.email, 'phone', c.phone,
      'orders', (select count(*) from public.orders o where o.restaurant_id = c.restaurant_id and o.customer_user_id = c.user_id),
      'marketingEmail', coalesce((c.consents->>'marketing-email')::boolean, false), 'since', c.created_at)
    else jsonb_build_object('name', c.name, 'email', c.email,
      'orders', (select count(*) from public.orders o where o.restaurant_id = c.restaurant_id and o.customer_user_id = c.user_id)) end
    order by c.last_seen_at desc), '[]')
  from (select * from public.customers where restaurant_id = p_restaurant
        and (coalesce(p_q, '') = '' or name ilike '%' || p_q || '%' or email ilike '%' || p_q || '%')
        order by last_seen_at desc limit case when p_full then 5000 else 50 end) c
$$;

revoke execute on function public.customer_enter(uuid, uuid, text), public.customer_view(uuid, uuid), public.customer_update(uuid, uuid, jsonb),
  public.customer_erase(uuid, uuid), public.customers_purge_inactive(), public.customers_search(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.customer_enter(uuid, uuid, text), public.customer_view(uuid, uuid), public.customer_update(uuid, uuid, jsonb),
  public.customer_erase(uuid, uuid), public.customers_purge_inactive(), public.customers_search(uuid, text, boolean) to service_role;

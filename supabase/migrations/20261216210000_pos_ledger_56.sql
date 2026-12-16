-- Ficha 56 en el servidor: libro de avisos del TPV y de reservas externas por restaurante.
--   · pos_connections: un enlace por restaurante (origen, tabla de traducción de ids y secreto HMAC).
--     El secreto solo lo lee el servidor; al dueño se le muestra una vez al crearlo.
--   · pos_events: un aviso por (restaurante, source, eventId). Repetido idéntico = duplicado (200);
--     repetido distinto = conflicto (409) y NO se sobrescribe. Importes en céntimos.
--   · La validación, la traducción y la conciliación con el cierre Z son las de integrations/pos-ledger.mjs.
create table public.pos_connections (
  restaurant_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  source text not null check (source ~ '^(tpv|reservas):[a-z0-9-]+$'),
  secret text not null,
  mapping jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.pos_events (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  source text not null,
  event_id text not null,
  type text not null check (type in ('sale','refund','reservation')),
  business_date date not null,
  total_minor integer,
  raw jsonb not null,
  mapped jsonb not null,
  received_at timestamptz not null default now(),
  primary key (restaurant_id, source, event_id)
);
create index pos_events_day_idx on public.pos_events (restaurant_id, business_date);

alter table public.pos_connections enable row level security;
alter table public.pos_events enable row level security;
revoke all on public.pos_connections, public.pos_events from anon, authenticated;

create function public.pos_connection(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select to_jsonb(c) from public.pos_connections c where c.restaurant_id = p_restaurant
$$;

create function public.pos_connect(p_restaurant uuid, p_source text, p_secret text, p_mapping jsonb)
returns jsonb language sql security definer set search_path = '' as $$
  insert into public.pos_connections (restaurant_id, source, secret, mapping)
    values (p_restaurant, p_source, p_secret, coalesce(p_mapping, '{}'))
  on conflict (restaurant_id) do update set source = excluded.source,
    secret = coalesce(nullif(excluded.secret, ''), public.pos_connections.secret),
    mapping = excluded.mapping, updated_at = now()
  returning jsonb_build_object('source', source, 'mapping', mapping, 'updatedAt', updated_at)
$$;

create function public.pos_ingest(p_restaurant uuid, p_raw jsonb, p_mapped jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare prev jsonb;
begin
  insert into public.pos_events (restaurant_id, source, event_id, type, business_date, total_minor, raw, mapped)
    values (p_restaurant, p_raw->>'source', p_raw->>'eventId', p_raw->>'type', (p_raw->>'businessDate')::date,
            (p_raw->>'total')::integer, p_raw, p_mapped)
  on conflict do nothing;
  if found then return jsonb_build_object('status', 200, 'ok', true, 'stored', true); end if;
  select raw into prev from public.pos_events
    where restaurant_id = p_restaurant and source = p_raw->>'source' and event_id = p_raw->>'eventId';
  if prev = p_raw then return jsonb_build_object('status', 200, 'ok', true, 'duplicate', true); end if;
  return jsonb_build_object('status', 409, 'ok', false, 'reason', 'conflict');
end $$;

create function public.pos_day(p_restaurant uuid, p_date date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('raw', raw, 'e', mapped) order by received_at), '[]')
  from public.pos_events where restaurant_id = p_restaurant and (business_date = p_date or (type = 'sale' and business_date between p_date - 90 and p_date))
$$;

revoke execute on function public.pos_connection(uuid), public.pos_connect(uuid, text, text, jsonb),
  public.pos_ingest(uuid, jsonb, jsonb), public.pos_day(uuid, date) from public, anon, authenticated;
grant execute on function public.pos_connection(uuid), public.pos_connect(uuid, text, text, jsonb),
  public.pos_ingest(uuid, jsonb, jsonb), public.pos_day(uuid, date) to service_role;

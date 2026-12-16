-- FS10 · Presupuesto en el servidor (ficha 05). Mismo contrato que commerce/quote.mjs (tests/fs10-quote.mjs).
--   · El precio lo calcula el servidor (Node, server/quotes.mjs) con la carta PUBLICADA del restaurante
--     (restaurant_preview_publications) y el mismo código que pinta la carta; aquí se guarda y se confirma.
--   · Confirmar es UNA operación: franja con aforo (bloqueo de fila), cupón de usos limitados (bloqueo por código),
--     alta en order_quotes (lo que FS11 cobra) y resultado guardado: repetir la confirmación devuelve lo mismo.
--   · Nada accesible desde el navegador: RLS sin políticas; funciones solo para service_role.

create table public.quotes (
  id text primary key check (length(id) between 3 and 80),
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  body jsonb not null,
  quote jsonb not null,
  expires_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'confirmed')),
  result jsonb,
  created_at timestamptz not null default now()
);
create index quotes_restaurant_idx on public.quotes (restaurant_id, created_at desc);

create table public.quote_slot_bookings (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  location_id text not null,
  slot timestamptz not null,
  booked integer not null default 0 check (booked >= 0),
  primary key (restaurant_id, location_id, slot)
);

create table public.coupon_redemptions (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  code text not null,
  quote_id text not null references public.quotes(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  primary key (restaurant_id, code, quote_id)
);

alter table public.quotes enable row level security;
alter table public.quote_slot_bookings enable row level security;
alter table public.coupon_redemptions enable row level security;
revoke all on public.quotes, public.quote_slot_bookings, public.coupon_redemptions from anon, authenticated;

-- todo lo que el cálculo necesita, en una lectura: versión publicada, ocupación futura y canjes
create function public.quotes_context(p_restaurant uuid, p_now timestamptz default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'publication', (select jsonb_build_object('version', p.draft_version, 'snapshot', p.snapshot)
                      from public.restaurant_preview_publications p where p.project_id = p_restaurant
                      order by p.draft_version desc limit 1),
    'bookings', coalesce((select jsonb_agg(jsonb_build_object('locationId', b.location_id,
                   'slot', to_char(b.slot at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'booked', b.booked))
                 from public.quote_slot_bookings b
                 where b.restaurant_id = p_restaurant and b.slot >= coalesce(p_now, now()) - interval '1 day'), '[]'),
    'redemptions', coalesce((select jsonb_object_agg(r.code, r.n) from (select code, count(*) n from public.coupon_redemptions
                   where restaurant_id = p_restaurant group by code) r), '{}'))
$$;

create function public.quotes_save(p_restaurant uuid, p_id text, p_body jsonb, p_quote jsonb, p_expires timestamptz)
returns void language sql security definer set search_path = '' as $$
  insert into public.quotes (id, restaurant_id, body, quote, expires_at) values (p_id, p_restaurant, p_body, p_quote, p_expires)
  on conflict (id) do update set quote = excluded.quote
    where public.quotes.status = 'open' and public.quotes.restaurant_id = excluded.restaurant_id
$$;

create function public.quotes_get(p_restaurant uuid, p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('body', q.body, 'quote', q.quote, 'status', q.status, 'result', q.result,
    'expiresAt', to_char(q.expires_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
  from public.quotes q where q.id = p_id and q.restaurant_id = p_restaurant
$$;

-- POST /api/quotes/{id}/confirm, ya recalculado y aceptado por el cliente (digest igual)
create function public.quotes_confirm(p_restaurant uuid, p_id text, p_location text, p_slot timestamptz,
  p_capacity integer, p_coupon text, p_max_uses integer, p_total integer, p_currency text, p_mode text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_quote public.quotes;
  v_booked integer;
  v_used integer;
  v_result jsonb;
begin
  select * into v_quote from public.quotes where id = p_id and restaurant_id = p_restaurant for update;
  if not found then
    return jsonb_build_object('status', 404, 'ok', false, 'reason', 'not-found');
  end if;
  if v_quote.status = 'confirmed' then
    return v_quote.result;                                     -- repetir no duplica
  end if;
  -- franja: bloquear su fila (o crearla) y comprobar el aforo
  insert into public.quote_slot_bookings (restaurant_id, location_id, slot, booked)
    values (p_restaurant, p_location, p_slot, 0) on conflict do nothing;
  select booked into v_booked from public.quote_slot_bookings
    where restaurant_id = p_restaurant and location_id = p_location and slot = p_slot for update;
  if v_booked >= p_capacity then
    return jsonb_build_object('status', 409, 'ok', false, 'reason', 'slot-full');
  end if;
  -- cupón de usos limitados: un canje a la vez por código
  if coalesce(p_coupon, '') <> '' then
    perform pg_advisory_xact_lock(hashtext(p_restaurant::text || '|coupon|' || p_coupon));
    if coalesce(p_max_uses, 0) > 0 then
      select count(*) into v_used from public.coupon_redemptions where restaurant_id = p_restaurant and code = p_coupon;
      if v_used >= p_max_uses then
        return jsonb_build_object('status', 409, 'ok', false, 'reason', 'coupon-used');
      end if;
    end if;
    insert into public.coupon_redemptions (restaurant_id, code, quote_id) values (p_restaurant, p_coupon, p_id);
  end if;
  update public.quote_slot_bookings set booked = booked + 1
    where restaurant_id = p_restaurant and location_id = p_location and slot = p_slot;
  insert into public.order_quotes (id, restaurant_id, total_minor, currency) values (p_id, p_restaurant, p_total, p_currency);
  v_result := jsonb_build_object('status', 200, 'ok', true, 'confirmation', jsonb_build_object('quoteId', p_id,
    'totalMinor', p_total, 'currency', p_currency,
    'slot', to_char(p_slot at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'mode', p_mode));
  update public.quotes set status = 'confirmed', result = v_result where id = p_id;
  return v_result;
end $$;

revoke execute on function public.quotes_context(uuid, timestamptz), public.quotes_save(uuid, text, jsonb, jsonb, timestamptz),
  public.quotes_get(uuid, text), public.quotes_confirm(uuid, text, text, timestamptz, integer, text, integer, integer, text, text)
  from public, anon, authenticated;
grant execute on function public.quotes_context(uuid, timestamptz), public.quotes_save(uuid, text, jsonb, jsonb, timestamptz),
  public.quotes_get(uuid, text), public.quotes_confirm(uuid, text, text, timestamptz, integer, text, integer, integer, text, text)
  to service_role;

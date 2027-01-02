-- C47 · rondas de mesa (2/1/2027). Una persona abre la ronda, los demás añaden lo suyo y quien la abrió paga todo junto.
--   · Dos rondas de la misma mesa no se mezclan: cada línea es de una sola ronda, y cada persona está en una sola ronda sin pagar.
--   · Mientras se paga, la ronda está quieta: nadie añade ni quita. Si no se paga en 15 minutos, se abre sola.
--   · «Pagada» no lo dice el navegador: lo dice el pedido cobrado de su presupuesto (public.orders).
--   · Aquí no hay precios. Del cliente solo queda el nombre que escribe, y se borra al día siguiente.
-- CANDIDATA. Va después de restaurant_qr_codes.sql, restaurant_table_calls.sql y de los pedidos (orders_fs11). Solo la usa el servidor.

create table public.restaurant_table_rounds (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  code text not null references public.restaurant_qr_codes(code) on delete cascade,
  n integer not null check (n > 0),
  host_key text not null check (host_key ~ '^[0-9a-f]{64}$'),
  paying_at timestamptz,
  quotes text[] not null default '{}',
  created_at timestamptz not null default now(),
  touched_at timestamptz not null default now()
);
create index restaurant_table_rounds_code_idx on public.restaurant_table_rounds (code, touched_at desc);
create index restaurant_table_rounds_project_idx on public.restaurant_table_rounds (project_id);
create table public.restaurant_table_round_guests (
  id bigint generated always as identity primary key,
  round_id bigint not null references public.restaurant_table_rounds(id) on delete cascade,
  guest_key text not null check (guest_key ~ '^[0-9a-f]{64}$'),
  name text not null check (char_length(name) between 1 and 40),
  lines jsonb not null default '[]' check (jsonb_typeof(lines) = 'array'),
  units integer not null default 0 check (units >= 0),
  sent jsonb not null default '{}',   -- lo suyo que iba en cada presupuesto: si se paga uno viejo, lo añadido después no se da por pedido
  removed boolean not null default false,
  unique (round_id, guest_key)
);
alter table public.restaurant_table_rounds enable row level security;
alter table public.restaurant_table_round_guests enable row level security;
revoke all on public.restaurant_table_rounds, public.restaurant_table_round_guests from public, anon, authenticated;

/* el presupuesto cobrado de una ronda; null si aún no se ha cobrado ninguno */
create function public.round_bill(r public.restaurant_table_rounds) returns text language sql stable set search_path = '' as $$
  select o.quote_id from public.orders o where o.restaurant_id = r.project_id and o.quote_id = any (r.quotes)
    and o.payment in ('authorized', 'captured', 'partially_refunded', 'refunded') order by o.created_at, o.id limit 1 $$;
create function public.round_paid(r public.restaurant_table_rounds) returns boolean language sql stable set search_path = '' as $$ select public.round_bill(r) is not null $$;
create function public.round_state(r public.restaurant_table_rounds, p_now timestamptz) returns text language sql stable set search_path = '' as $$
  select case when public.round_paid(r) then 'paid' when r.paying_at > p_now - interval '15 minutes' then 'paying' else 'open' end $$;

/* lo que ve un móvil: las rondas abiertas de su mesa y, entera, la suya. Los platos de las demás no se cuentan */
create function public.round_view(p_restaurant uuid, p_code text, p_key text, p_now timestamptz default now())
returns jsonb language sql stable security definer set search_path = '' as $$
  with vivas as (select r.*, public.round_state(r, p_now) as st, public.round_bill(r) as bill from public.restaurant_table_rounds r join public.restaurant_qr_codes q on q.code = r.code and q.retired_at is null
      where r.project_id = p_restaurant and r.code = p_code and r.touched_at > p_now - interval '3 hours'),
    mia as (select v.* from vivas v join public.restaurant_table_round_guests g on g.round_id = v.id and g.guest_key = p_key and not g.removed order by (v.st <> 'paid') desc, v.id desc limit 1)
  select jsonb_build_object(
    'rondas', coalesce((select jsonb_agg(jsonb_build_object('id', v.id::text, 'n', v.n, 'state', v.st,
        'host', (select g.name from public.restaurant_table_round_guests g where g.round_id = v.id and g.guest_key = v.host_key),
        'gente', (select count(*) from public.restaurant_table_round_guests g where g.round_id = v.id and not g.removed)) order by v.id) from vivas v where v.st <> 'paid'), '[]'),
    'mia', (select jsonb_build_object('id', m.id::text, 'n', m.n, 'state', m.st, 'manda', m.host_key = p_key,
        'host', (select g.name from public.restaurant_table_round_guests g where g.round_id = m.id and g.guest_key = m.host_key),
        'gente', (select jsonb_agg(jsonb_build_object('id', g.id::text, 'name', g.name, 'lines', case when m.bill is null then g.lines else coalesce(g.sent -> m.bill, '[]') end, 'yo', g.guest_key = p_key, 'paga', g.guest_key = m.host_key) order by g.id)
          from public.restaurant_table_round_guests g where g.round_id = m.id and not g.removed)) from mia m))
$$;

/* la ronda, cerrada con llave mientras se toca; null si no es de esa mesa, está retirada o caducó */
create function public.round_lock(p_restaurant uuid, p_code text, p_id bigint, p_now timestamptz) returns public.restaurant_table_rounds language plpgsql set search_path = '' as $$
declare r public.restaurant_table_rounds;
begin
  select x.* into r from public.restaurant_table_rounds x join public.restaurant_qr_codes q on q.code = x.code and q.retired_at is null
    where x.id = p_id and x.project_id = p_restaurant and x.code = p_code and x.touched_at > p_now - interval '3 hours' for update of x;
  return r;
end $$;
/* ¿está ya en otra ronda sin pagar de esta mesa? */
create function public.round_other(p_code text, p_key text, p_id bigint, p_now timestamptz) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.restaurant_table_rounds r join public.restaurant_table_round_guests g on g.round_id = r.id and g.guest_key = p_key and not g.removed
    where r.code = p_code and r.id is distinct from p_id and r.touched_at > p_now - interval '3 hours' and not public.round_paid(r)) $$;

create function public.round_open(p_restaurant uuid, p_code text, p_key text, p_name text, p_max integer, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare x bigint; k integer;
begin
  perform 1 from public.restaurant_qr_codes where code = p_code and project_id = p_restaurant and retired_at is null for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'mesa'); end if;
  delete from public.restaurant_table_rounds where project_id = p_restaurant and touched_at < p_now - interval '1 day';
  if public.round_other(p_code, p_key, null, p_now) then return jsonb_build_object('ok', false, 'reason', 'otra'); end if;
  if (select count(*) from public.restaurant_table_rounds r where r.code = p_code and r.touched_at > p_now - interval '3 hours' and not public.round_paid(r)) >= p_max then
    return jsonb_build_object('ok', false, 'reason', 'muchas'); end if;
  select coalesce(max(n), 0) + 1 into k from public.restaurant_table_rounds where code = p_code and touched_at > p_now - interval '3 hours';
  insert into public.restaurant_table_rounds (project_id, code, n, host_key, created_at, touched_at) values (p_restaurant, p_code, k, p_key, p_now, p_now) returning id into x;
  insert into public.restaurant_table_round_guests (round_id, guest_key, name) values (x, p_key, p_name);
  return jsonb_build_object('ok', true, 'id', x::text);
end $$;

/* entrar en la ronda o cambiar lo mío: llega mi lista entera, así repetirla no suma dos veces */
create function public.round_put(p_restaurant uuid, p_code text, p_id bigint, p_key text, p_name text, p_lines jsonb, p_units integer, p_people integer, p_max integer, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.restaurant_table_rounds; g public.restaurant_table_round_guests;
begin
  perform 1 from public.restaurant_qr_codes where code = p_code and project_id = p_restaurant for update;
  r := public.round_lock(p_restaurant, p_code, p_id, p_now);
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if public.round_state(r, p_now) <> 'open' then return jsonb_build_object('ok', false, 'reason', public.round_state(r, p_now)); end if;
  select * into g from public.restaurant_table_round_guests where round_id = r.id and guest_key = p_key;
  if g.removed then return jsonb_build_object('ok', false, 'reason', 'fuera'); end if;
  if g.id is null then
    if public.round_other(p_code, p_key, r.id, p_now) then return jsonb_build_object('ok', false, 'reason', 'otra'); end if;
    if (select count(*) from public.restaurant_table_round_guests where round_id = r.id and not removed) >= p_people then return jsonb_build_object('ok', false, 'reason', 'llena'); end if;
  end if;
  if p_units + coalesce((select sum(units) from public.restaurant_table_round_guests where round_id = r.id and not removed and guest_key <> p_key), 0) > p_max then
    return jsonb_build_object('ok', false, 'reason', 'tope', 'max', p_max); end if;
  insert into public.restaurant_table_round_guests (round_id, guest_key, name, lines, units) values (r.id, p_key, p_name, p_lines, p_units)
    on conflict (round_id, guest_key) do update set name = excluded.name, lines = excluded.lines, units = excluded.units;
  update public.restaurant_table_rounds set touched_at = p_now, paying_at = null where id = r.id;
  return jsonb_build_object('ok', true);
end $$;

/* salir de la ronda. Si sale quien la abrió, se borra entera. p_guest: a quién saca quien la abrió */
create function public.round_leave(p_restaurant uuid, p_code text, p_id bigint, p_key text, p_guest bigint default null, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.restaurant_table_rounds;
begin
  r := public.round_lock(p_restaurant, p_code, p_id, p_now);
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if public.round_state(r, p_now) <> 'open' then return jsonb_build_object('ok', false, 'reason', public.round_state(r, p_now)); end if;
  if p_guest is not null then
    if r.host_key <> p_key then return jsonb_build_object('ok', false, 'reason', 'manda'); end if;
    update public.restaurant_table_round_guests set removed = true, lines = '[]', units = 0 where id = p_guest and round_id = r.id and guest_key <> r.host_key;
  elsif r.host_key = p_key and r.quotes <> '{}' then return jsonb_build_object('ok', false, 'reason', 'pago');
  elsif r.host_key = p_key then delete from public.restaurant_table_rounds where id = r.id;
  else delete from public.restaurant_table_round_guests where round_id = r.id and guest_key = p_key and not removed;
  end if;
  return jsonb_build_object('ok', true);
end $$;

/* quien la abrió va a pagar: la ronda se queda quieta y devuelve lo que se cobra. Repetir mientras se paga da lo mismo */
create function public.round_pay(p_restaurant uuid, p_code text, p_id bigint, p_key text, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.restaurant_table_rounds;
begin
  r := public.round_lock(p_restaurant, p_code, p_id, p_now);
  if r.id is null then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if r.host_key <> p_key then return jsonb_build_object('ok', false, 'reason', 'manda'); end if;
  if public.round_paid(r) then return jsonb_build_object('ok', false, 'reason', 'paid'); end if;
  update public.restaurant_table_rounds set paying_at = p_now, touched_at = p_now where id = r.id;
  return jsonb_build_object('ok', true, 'n', r.n, 'host', (select name from public.restaurant_table_round_guests where round_id = r.id and guest_key = r.host_key),
    'gente', (select jsonb_agg(jsonb_build_object('name', g.name, 'lines', g.lines) order by g.id) from public.restaurant_table_round_guests g where g.round_id = r.id and not g.removed));
end $$;
/* el presupuesto de esa ronda (p_quote), o volver a abrirla (sin él) */
create function public.round_set(p_restaurant uuid, p_code text, p_id bigint, p_key text, p_quote text default null, p_now timestamptz default now())
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.restaurant_table_rounds;
begin
  r := public.round_lock(p_restaurant, p_code, p_id, p_now);
  if r.id is null or r.host_key <> p_key then return jsonb_build_object('ok', false, 'reason', 'gone'); end if;
  if public.round_paid(r) then return jsonb_build_object('ok', false, 'reason', 'paid'); end if;
  if p_quote is null then update public.restaurant_table_rounds set paying_at = null, touched_at = p_now where id = r.id;
  elsif r.paying_at is null then return jsonb_build_object('ok', false, 'reason', 'open');
  else
    update public.restaurant_table_rounds set quotes = quotes || p_quote where id = r.id;
    update public.restaurant_table_round_guests set sent = sent || jsonb_build_object(p_quote, lines) where round_id = r.id and not removed;
  end if;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.round_bill(public.restaurant_table_rounds), public.round_paid(public.restaurant_table_rounds), public.round_state(public.restaurant_table_rounds, timestamptz), public.round_lock(uuid, text, bigint, timestamptz), public.round_other(text, text, bigint, timestamptz),
  public.round_view(uuid, text, text, timestamptz), public.round_open(uuid, text, text, text, integer, timestamptz), public.round_put(uuid, text, bigint, text, text, jsonb, integer, integer, integer, timestamptz),
  public.round_leave(uuid, text, bigint, text, bigint, timestamptz), public.round_pay(uuid, text, bigint, text, timestamptz), public.round_set(uuid, text, bigint, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.round_view(uuid, text, text, timestamptz), public.round_open(uuid, text, text, text, integer, timestamptz), public.round_put(uuid, text, bigint, text, text, jsonb, integer, integer, integer, timestamptz),
  public.round_leave(uuid, text, bigint, text, bigint, timestamptz), public.round_pay(uuid, text, bigint, text, timestamptz), public.round_set(uuid, text, bigint, text, text, timestamptz) to service_role;

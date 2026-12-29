-- CANDIDATA (29/12/2026, sin aplicar en ninguna base). Lo que Open Food Facts ya nos ha contestado, para no preguntarlo dos veces.
--   · Común a todos los locales: su límite (15 lecturas por minuto) es del servidor entero, no de cada local.
--   · Solo el código de barras y los datos públicos del producto. Ni el local, ni la persona, ni la hora de cada consulta por local.
--   · Se guarda la respuesta tal cual, no la ficha: si mañana la leemos mejor, sirve la que ya hay.
--   · Tabla aparte, sin mezclar con las cartas de los locales: los datos son ODbL y se cita la fuente en pantalla.
--   · Nada accesible desde el navegador.
create table public.product_lookups (
  code text primary key check (code ~ '^[0-9]{8,14}$'),
  product jsonb check (product is null or (jsonb_typeof(product) = 'object' and length(product::text) <= 20000)),  -- null = no está
  checked_at timestamptz not null default now()
);
create table public.product_lookup_calls (      -- las salidas del último minuto, para no pasarnos del límite
  id bigint generated always as identity primary key,
  at timestamptz not null
);
create index product_lookup_calls_at_idx on public.product_lookup_calls (at);

alter table public.product_lookups enable row level security;
alter table public.product_lookup_calls enable row level security;
revoke all on public.product_lookups, public.product_lookup_calls from public, anon, authenticated;

-- ¿Lo tenemos? {hit, product}. Si no, {hit:false, go, old}: go = hay sitio para preguntar fuera (y ya queda contado); old = lo antiguo, por si fuera no contestan.
-- Lo encontrado vale 180 días. Lo que no estaba, 3: ese catálogo lo rellena la gente y puede aparecer.
create function public.product_lookup_open(p_code text, p_limit integer default 12)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.product_lookups; v_now timestamptz := clock_timestamp(); v_go boolean := false;
begin
  if p_code is null or p_code !~ '^[0-9]{8,14}$' then raise exception 'code' using errcode = '22023'; end if;
  select * into r from public.product_lookups where code = p_code;
  if r.code is not null and r.checked_at > v_now - (case when r.product is null then interval '3 days' else interval '180 days' end) then
    return jsonb_build_object('hit', true, 'product', r.product);
  end if;
  perform pg_advisory_xact_lock(hashtextextended('product_lookup', 0));  -- dos móviles a la vez no se saltan la cuenta
  v_now := clock_timestamp();
  delete from public.product_lookup_calls where at <= v_now - interval '1 minute';
  if (select count(*) from public.product_lookup_calls) < p_limit then
    insert into public.product_lookup_calls(at) values (v_now); v_go := true;
  end if;
  return jsonb_build_object('hit', false, 'go', v_go, 'old', r.product);
end $$;

create function public.product_lookup_save(p_code text, p_product jsonb default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.product_lookups(code, product, checked_at) values (p_code, nullif(p_product, 'null'::jsonb), clock_timestamp())
  on conflict (code) do update set product = excluded.product, checked_at = excluded.checked_at;
$$;

revoke all on function public.product_lookup_open(text, integer), public.product_lookup_save(text, jsonb) from public, anon, authenticated;
grant execute on function public.product_lookup_open(text, integer), public.product_lookup_save(text, jsonb) to service_role;

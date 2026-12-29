-- CANDIDATA (29/12/2026, sin aplicar en ninguna base). Envío de los pedidos web cobrados al TPV del local.
--   · Cola propia: order_outbox (FS11) la consume la cocina y se da por entregada al entrar allí.
--   · Una fila por hecho: la venta (seq 0) y cada devolución (seq = acumulado devuelto). Clave única: no se repiten.
--   · 'doubt' = se envió y el TPV no contestó. No se sabe si hay tique: nunca se reintenta solo salvo que el
--     adaptador garantice que repetir no duplica (lo decide server/pos-out.mjs).
--   · La devolución espera a que la venta esté en el TPV. Solo entran pedidos cobrados DESPUÉS de encenderlo.
--   · Sin datos del cliente. Nada accesible desde el navegador.
create table public.pos_out_settings (
  restaurant_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  enabled boolean not null default false,
  adapter text not null check (adapter ~ '^[a-z0-9-]{1,40}$'),
  since timestamptz not null default now(),
  checked_at timestamptz,                         -- última ronda: se atiende primero a quien lleva más sin mirar
  alerted_at timestamptz,                         -- último correo al dueño
  updated_at timestamptz not null default now()
);

create table public.pos_out (
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  adapter text not null,
  kind text not null check (kind in ('sale','refund')),
  seq integer not null default 0 check (seq >= 0),
  amount_minor integer not null check (amount_minor >= 0),
  status text not null default 'pending' check (status in ('pending','sending','retry','sent','manual','doubt','blocked','stopped')),
  uncertain boolean not null default false,
  attempts integer not null default 0,
  next_at timestamptz not null default now(),
  token uuid,
  lease_until timestamptz,
  external_id text,
  reason text,
  detail jsonb not null default '{}',
  alerted_at timestamptz,                         -- ya se avisó al dueño de este problema
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, adapter, kind, seq)
);
create index pos_out_due_idx on public.pos_out (restaurant_id, status, next_at);

create table public.pos_out_log (                  -- qué pasó con cada envío, y quién lo resolvió a mano
  id bigint generated always as identity primary key,
  out_id bigint not null references public.pos_out(id) on delete cascade,
  at timestamptz not null default now(),
  what text not null,
  actor uuid,
  extra jsonb not null default '{}'
);
create index pos_out_log_idx on public.pos_out_log (out_id, id);

alter table public.pos_out_settings enable row level security;
alter table public.pos_out enable row level security;
alter table public.pos_out_log enable row level security;
revoke all on public.pos_out_settings, public.pos_out, public.pos_out_log from public, anon, authenticated;

create function public.pos_out_state(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('enabled', s.enabled, 'adapter', s.adapter, 'since', s.since)
  from public.pos_out_settings s where s.restaurant_id = p_restaurant
$$;

-- encender (o cambiar de adaptador) pone el contador a cero: lo cobrado antes no se manda
create function public.pos_out_configure(p_restaurant uuid, p_enabled boolean, p_adapter text)
returns jsonb language sql security definer set search_path = '' as $$
  insert into public.pos_out_settings as s (restaurant_id, enabled, adapter) values (p_restaurant, p_enabled, p_adapter)
  on conflict (restaurant_id) do update set enabled = excluded.enabled, adapter = excluded.adapter, updated_at = now(),
    since = case when excluded.enabled and (not s.enabled or s.adapter <> excluded.adapter) then now() else s.since end
  returning jsonb_build_object('enabled', s.enabled, 'adapter', s.adapter, 'since', s.since)
$$;

-- ¿a qué restaurante pertenece este pedido, si tiene el envío encendido?
create function public.pos_out_target(p_ref text)
returns uuid language sql stable security definer set search_path = '' as $$
  select o.restaurant_id from public.orders o join public.pos_out_settings s on s.restaurant_id = o.restaurant_id
  where o.ref = p_ref and s.enabled
$$;

-- pedidos cobrados y devoluciones → cola. Repetirla no añade nada.
create function public.pos_out_sync(p_restaurant uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare s public.pos_out_settings; n integer; m integer;
begin
  perform pg_advisory_xact_lock(hashtext('pos_out|' || p_restaurant::text));
  select * into s from public.pos_out_settings where restaurant_id = p_restaurant and enabled;
  if not found then return 0; end if;
  insert into public.pos_out (restaurant_id, order_id, adapter, kind, amount_minor)
    select o.restaurant_id, o.id, s.adapter, 'sale', o.amount_minor
    from public.order_outbox x join public.orders o on o.id = x.order_id
    where o.restaurant_id = p_restaurant and x.created_at >= s.since and o.amount_minor > 0
    order by x.id
  on conflict do nothing;
  get diagnostics n = row_count;
  insert into public.pos_out (restaurant_id, order_id, adapter, kind, seq, amount_minor)
    select o.restaurant_id, o.id, s.adapter, 'refund', o.refunded_minor, o.refunded_minor - d.done
    from public.pos_out v join public.orders o on o.id = v.order_id
    cross join lateral (select coalesce(sum(r.amount_minor), 0)::integer done from public.pos_out r
      where r.order_id = o.id and r.adapter = s.adapter and r.kind = 'refund') d
    where v.restaurant_id = p_restaurant and v.adapter = s.adapter and v.kind = 'sale' and o.refunded_minor > d.done
  on conflict do nothing;
  get diagnostics m = row_count;
  return n + m;
end $$;

-- coge UN envío. Dos procesos a la vez nunca cogen el mismo. Un 'sending' caducado vuelve como dudoso.
create function public.pos_out_claim(p_restaurant uuid, p_lease integer default 60)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.pos_out;
begin
  select x.* into v from public.pos_out x join public.pos_out_settings s on s.restaurant_id = x.restaurant_id
    where x.restaurant_id = p_restaurant and s.enabled and s.adapter = x.adapter
      and ((x.status in ('pending','retry') and x.next_at <= now()) or (x.status = 'sending' and x.lease_until < now()))
      and (x.kind = 'sale' or not exists (select 1 from public.pos_out b where b.order_id = x.order_id and b.adapter = x.adapter
        and (b.kind = 'sale' or b.seq < x.seq) and b.id <> x.id and b.status not in ('sent','manual')))
    order by x.id for update of x skip locked limit 1;
  if not found then return null; end if;
  update public.pos_out set uncertain = v.uncertain or v.status = 'sending', status = 'sending', attempts = v.attempts + 1,
    token = gen_random_uuid(), lease_until = now() + make_interval(secs => p_lease), updated_at = now()
    where id = v.id returning * into v;
  return (select jsonb_build_object('id', v.id, 'token', v.token, 'kind', v.kind, 'seq', v.seq, 'amountMinor', v.amount_minor,
      'uncertain', v.uncertain, 'attempts', v.attempts, 'ageSeconds', extract(epoch from now() - v.created_at)::integer,
      'ref', o.ref, 'totalMinor', o.amount_minor, 'currency', o.currency,
      'paidAt', (select x.created_at from public.order_outbox x where x.order_id = o.id),
      'saleExternalId', (select b.external_id from public.pos_out b where b.order_id = o.id and b.adapter = v.adapter and b.kind = 'sale'),
      'quote', jsonb_build_object('mode', q.quote->'mode', 'lines', q.quote->'lines', 'breakdown', q.quote->'breakdown', 'locationId', q.quote->'locationId'))
    from public.orders o left join public.quotes q on q.id = o.quote_id where o.id = v.order_id);
end $$;

-- resultado. Con otra ficha (token) no se escribe. Un «sí» que llega tarde resuelve la duda.
create function public.pos_out_finish(p_id bigint, p_token uuid, p_status text, p_external text default null,
  p_reason text default null, p_detail jsonb default '{}', p_wait integer default 0)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('sent','retry','doubt','blocked','stopped') then raise exception 'estado'; end if;
  update public.pos_out set status = p_status, external_id = coalesce(p_external, external_id), reason = p_reason, detail = coalesce(p_detail, '{}'),
      uncertain = case when p_status in ('sent','blocked') then false else uncertain or p_status = 'doubt' or coalesce((p_detail->>'uncertain')::boolean, false) end,
      next_at = now() + make_interval(secs => coalesce(p_wait, 0)), lease_until = null, updated_at = now(),
      alerted_at = case when p_status in ('doubt','blocked','stopped') then null else alerted_at end
    where id = p_id and token = p_token and (status = 'sending' or (status = 'doubt' and p_status = 'sent'));
  if not found then return false; end if;
  insert into public.pos_out_log (out_id, what, extra) values (p_id, p_status, jsonb_strip_nulls(jsonb_build_object('external', p_external, 'reason', p_reason)));
  return true;
end $$;

-- una persona decide: 'again' (no está en el TPV, volver a enviar) o 'done' (ya está, con su número si lo tiene)
create function public.pos_out_resolve(p_restaurant uuid, p_id bigint, p_action text, p_external text default null, p_actor uuid default null)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_action not in ('again','done') then return false; end if;
  update public.pos_out set status = case when p_action = 'done' then 'manual' else 'pending' end, uncertain = false, token = null,
      external_id = case when p_action = 'done' then nullif(left(trim(coalesce(p_external, '')), 80), '') else external_id end,
      reason = null, detail = '{}', attempts = 0, next_at = now(), updated_at = now(), alerted_at = null,
      created_at = case when p_action = 'again' then now() else created_at end
    where id = p_id and restaurant_id = p_restaurant and status in ('doubt','blocked','stopped');
  if not found then return false; end if;
  insert into public.pos_out_log (out_id, what, actor, extra) values (p_id, p_action, p_actor, jsonb_strip_nulls(jsonb_build_object('external', p_external)));
  return true;
end $$;

-- al emparejar un producto se desbloquea todo lo que esperaba por un código
create function public.pos_out_unblock(p_restaurant uuid)
returns integer language sql security definer set search_path = '' as $$
  with u as (update public.pos_out set status = 'pending', reason = null, detail = '{}', next_at = now(), updated_at = now()
    where restaurant_id = p_restaurant and status = 'blocked' and reason = 'codes' returning id),
  l as (insert into public.pos_out_log (out_id, what) select id, 'unblocked' from u)
  select count(*)::integer from u
$$;

-- la ronda: el siguiente local con el envío encendido, o nulo. De uno en uno: si la ronda se corta, los demás van primero
-- en la siguiente. Dos rondas a la vez no cogen el mismo. p_only: los que admite el servidor (nulo = todos)
create function public.pos_out_round(p_only jsonb default null)
returns uuid language sql security definer set search_path = '' as $$
  update public.pos_out_settings set checked_at = now() where restaurant_id = (
    select restaurant_id from public.pos_out_settings where enabled and (coalesce(jsonb_typeof(p_only), 'null') = 'null' or p_only ? restaurant_id::text)
      and (checked_at is null or checked_at < now() - interval '2 minutes')
    order by checked_at nulls first, restaurant_id limit 1 for update skip locked)
  returning restaurant_id
$$;

-- aviso al dueño: lo que necesita a una persona, o espera demasiado, y aún no se ha avisado. Como mucho un correo por hora
create function public.pos_out_alert_claim(p_restaurant uuid, p_late integer default 1800)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.pos_out_settings; stamp timestamptz := clock_timestamp(); items jsonb;
begin
  select * into s from public.pos_out_settings where restaurant_id = p_restaurant and enabled for update;
  if not found or s.alerted_at > now() - interval '1 hour' then return null; end if;
  with u as (update public.pos_out x set alerted_at = stamp where x.restaurant_id = p_restaurant and x.adapter = s.adapter and x.alerted_at is null
      and (x.status in ('doubt','blocked','stopped') or (x.status in ('pending','retry','sending') and x.created_at < now() - make_interval(secs => p_late)))
      returning x.id, x.order_id, x.kind, x.amount_minor, x.status)
  select jsonb_agg(jsonb_build_object('ref', o.ref, 'kind', u.kind, 'amountMinor', u.amount_minor, 'waiting', u.status in ('pending','retry','sending')) order by u.id)
    into items from u join public.orders o on o.id = u.order_id;
  if items is null then return null; end if;
  update public.pos_out_settings set alerted_at = stamp where restaurant_id = p_restaurant;
  return (select jsonb_build_object('email', a.email, 'name', p.name, 'items', items, 'stamp', stamp)
    from public.restaurant_projects p left join auth.users a on a.id = p.owner_id where p.id = p_restaurant);
end $$;

-- el correo no salió: la próxima ronda vuelve a avisar de lo mismo
create function public.pos_out_alert_undo(p_restaurant uuid, p_stamp timestamptz)
returns void language sql security definer set search_path = '' as $$
  update public.pos_out set alerted_at = null where restaurant_id = p_restaurant and alerted_at = p_stamp;
  update public.pos_out_settings set alerted_at = null where restaurant_id = p_restaurant and alerted_at = p_stamp;
$$;

create function public.pos_out_list(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  with mine as (
    select x.*, o.ref from public.pos_out x join public.orders o on o.id = x.order_id
    join public.pos_out_settings s on s.restaurant_id = x.restaurant_id and s.adapter = x.adapter
    where x.restaurant_id = p_restaurant
  ), row as (
    select m.id, m.status, m.updated_at, jsonb_build_object('id', m.id, 'ref', m.ref, 'kind', m.kind, 'amountMinor', m.amount_minor, 'status', m.status,
      'reason', m.reason, 'detail', m.detail, 'externalId', m.external_id, 'attempts', m.attempts, 'at', m.updated_at) j from mine m
  )
  select jsonb_build_object(
    'sent', (select count(*) from mine where status in ('sent','manual')),
    'queue', (select count(*) from mine where status in ('pending','retry','sending')),
    'oldestSeconds', (select extract(epoch from now() - min(created_at))::integer from mine where status in ('pending','retry','sending')),
    'attentionTotal', (select count(*) from mine where status in ('doubt','blocked','stopped')),
    'attention', coalesce((select jsonb_agg(j order by id) from (select * from row where status in ('doubt','blocked','stopped') order by id limit 50) a), '[]'),
    'recent', coalesce((select jsonb_agg(j order by updated_at desc, id desc) from (select * from row where status in ('sent','manual') order by updated_at desc, id desc limit 10) b), '[]'))
$$;

do $$ declare f text; begin
  foreach f in array array['pos_out_state(uuid)','pos_out_configure(uuid,boolean,text)','pos_out_target(text)','pos_out_sync(uuid)','pos_out_claim(uuid,integer)',
    'pos_out_finish(bigint,uuid,text,text,text,jsonb,integer)','pos_out_resolve(uuid,bigint,text,text,uuid)','pos_out_unblock(uuid)','pos_out_list(uuid)',
    'pos_out_round(jsonb)','pos_out_alert_claim(uuid,integer)','pos_out_alert_undo(uuid,timestamptz)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- F57 · Compras y mermas (2/1/2027). CANDIDATA: no aplicada en ninguna base.
-- · Lo que entra (con lo que costó, si se sabe) y lo que se tira (con su motivo). Privado: fuera del proyecto, que se publica con la web.
-- · Solo lo lee y lo escribe el servidor, después de comprobar quién pide. Quitar un apunte no lo borra: deja de contar y queda quién lo quitó.
-- · No depende de owner_recipes.sql: sin la despensa funciona igual, pero lo tirado sin compra apuntada no tiene precio.
-- · Reversión: borrar las tres funciones y la tabla. Los precios ya llevados a la despensa se quedan en owner_recipes.
begin;
create table public.restaurant_stock_log (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('in', 'out')),
  day date not null,
  name text not null check (char_length(name) between 1 and 60),
  unit text not null check (unit in ('kg', 'l', 'ud')),
  qty numeric(8,3) not null check (qty > 0),
  paid_minor integer check (paid_minor between 0 and 10000000),
  supplier text not null default '' check (char_length(supplier) <= 60),
  reason text not null default '' check (reason in ('', 'caducado', 'cocina', 'vuelto', 'sobra', 'roto')),
  actor uuid references auth.users(id) on delete set null,
  actor_role text not null check (actor_role in ('owner', 'manager', 'kitchen')),
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  voided_by uuid references auth.users(id) on delete set null,
  primary key (project_id, id),
  check ((kind = 'in' and reason = '') or (kind = 'out' and reason <> '' and paid_minor is null and supplier = ''))
);
create index restaurant_stock_log_day on public.restaurant_stock_log (project_id, day) where voided_at is null;
create index restaurant_stock_log_actor on public.restaurant_stock_log (actor);
create index restaurant_stock_log_voided_by on public.restaurant_stock_log (voided_by);
alter table public.restaurant_stock_log enable row level security;
revoke all on public.restaurant_stock_log from public, anon, authenticated;

create function public.stock_log_read(p_restaurant uuid, p_from date)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tipo', x.kind, 'dia', to_char(x.day, 'YYYY-MM-DD'), 'nombre', x.name, 'unidad', x.unit, 'cantidad', x.qty,
      'pagado', x.paid_minor, 'proveedor', x.supplier, 'motivo', x.reason, 'quien', x.actor, 'rol', x.actor_role,
      'at', to_char(x.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')) order by x.day desc, x.created_at desc, x.id), '[]'::jsonb)
  from (select * from public.restaurant_stock_log l where l.project_id = p_restaurant and l.voided_at is null and l.day >= p_from
        order by l.day desc, l.created_at desc, l.id limit 6000) x;
$$;

/* p_id lo pone quien apunta: si la red falla y se repite, no se apunta dos veces. Con el mismo p_id y otros datos, no se acepta */
create function public.stock_log_add(p_restaurant uuid, p_id uuid, p_kind text, p_day date, p_name text, p_unit text, p_qty numeric, p_supplier text, p_reason text, p_actor uuid, p_role text, p_paid integer default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare x public.restaurant_stock_log;
begin
  perform 1 from public.restaurant_projects p where p.id = p_restaurant for update;
  if not found then return null; end if;
  select * into x from public.restaurant_stock_log l where l.project_id = p_restaurant and l.id = p_id;
  if found then
    if x.voided_at is null and (x.kind, x.name, x.unit, x.qty, x.supplier, x.reason) = (p_kind, p_name, p_unit, p_qty, p_supplier, p_reason) and x.paid_minor is not distinct from p_paid and x.actor is not distinct from p_actor
      then return jsonb_build_object('ok', true); end if;
    return jsonb_build_object('error', 'changed');
  end if;
  if (select count(*) from public.restaurant_stock_log l where l.project_id = p_restaurant and l.day = p_day) >= 400 then return jsonb_build_object('error', 'full'); end if;
  insert into public.restaurant_stock_log (project_id, id, kind, day, name, unit, qty, paid_minor, supplier, reason, actor, actor_role)
    values (p_restaurant, p_id, p_kind, p_day, p_name, p_unit, p_qty, p_paid, p_supplier, p_reason, p_actor, p_role);
  return jsonb_build_object('ok', true);
end
$$;

create function public.stock_log_void(p_restaurant uuid, p_id uuid, p_actor uuid, p_any boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare x public.restaurant_stock_log;
begin
  select * into x from public.restaurant_stock_log l where l.project_id = p_restaurant and l.id = p_id for update;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  if x.voided_at is not null then return jsonb_build_object('ok', true); end if;
  if not p_any and x.actor is distinct from p_actor then return jsonb_build_object('error', 'other'); end if;
  update public.restaurant_stock_log l set voided_at = now(), voided_by = p_actor where l.project_id = p_restaurant and l.id = p_id;
  return jsonb_build_object('ok', true);
end
$$;

revoke all on function public.stock_log_read(uuid, date), public.stock_log_add(uuid, uuid, text, date, text, text, numeric, text, text, uuid, text, integer), public.stock_log_void(uuid, uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.stock_log_read(uuid, date), public.stock_log_add(uuid, uuid, text, date, text, text, numeric, text, text, uuid, text, integer), public.stock_log_void(uuid, uuid, uuid, boolean) to service_role;
commit;

-- M08 · Mesa que pide ayuda (llamar al camarero y pedir la cuenta). CANDIDATA, en rama, sin fusionar.
-- Requiere restaurant_qr_codes.sql (M03) aplicada antes. No se aplica a Producción.
--
-- · Nuevo destino del QR: 'mesa' (pantalla de mesa: carta, llamar, pedir la cuenta y opinar). Es el
--   único destino que lleva el código de la mesa en la URL: sin él no se sabe qué mesa llama.
-- · Un aviso abierto como mucho por mesa y tipo (índice único parcial): pulsar otra vez no crea otro.
--   Si lleva más de 3 minutos sin atender, la segunda pulsación lo reitera UNA vez (reminded_at).
-- · Estados solo hacia delante: enviado → en_camino → atendido, con hora de cada paso (disparador).
-- · Sin datos del cliente. El personal (dueño) ve y avanza los avisos de sus locales (RLS).

alter table public.restaurant_qr_settings drop constraint restaurant_qr_settings_destination_check;
alter table public.restaurant_qr_settings add constraint restaurant_qr_settings_destination_check
  check (destination in ('carta', 'opinion', 'cuenta', 'mesa'));
alter table public.restaurant_qr_codes drop constraint restaurant_qr_codes_destination_check;
alter table public.restaurant_qr_codes add constraint restaurant_qr_codes_destination_check
  check (destination in ('carta', 'opinion', 'cuenta', 'mesa'));

create table public.restaurant_table_calls (
  id bigint generated always as identity primary key,
  code text not null references public.restaurant_qr_codes(code) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  kind text not null check (kind in ('camarero', 'cuenta')),
  status text not null default 'enviado' check (status in ('enviado', 'en_camino', 'atendido')),
  created_at timestamptz not null default now(),
  reminded_at timestamptz,
  on_way_at timestamptz,
  done_at timestamptz
);
create unique index restaurant_table_calls_open_idx on public.restaurant_table_calls (code, kind) where status <> 'atendido';
create index restaurant_table_calls_project_idx on public.restaurant_table_calls (project_id, created_at desc);

create function public.restaurant_table_calls_forward()
returns trigger language plpgsql set search_path = '' as $$
declare
  rank_old int := array_position(array['enviado', 'en_camino', 'atendido'], old.status);
  rank_new int := array_position(array['enviado', 'en_camino', 'atendido'], new.status);
begin
  if rank_new < rank_old then raise exception 'estado hacia atrás' using errcode = '22023'; end if;
  if new.status = 'en_camino' and old.status = 'enviado' then new.on_way_at := now(); end if;
  if new.status = 'atendido' and old.status <> 'atendido' then
    new.done_at := now();
    new.on_way_at := coalesce(new.on_way_at, old.on_way_at, now());
  end if;
  return new;
end
$$;
create trigger restaurant_table_calls_forward before update on public.restaurant_table_calls
  for each row execute function public.restaurant_table_calls_forward();

alter table public.restaurant_table_calls enable row level security;
revoke all on public.restaurant_table_calls from public, anon, authenticated;
grant select on public.restaurant_table_calls to authenticated;
grant update (status) on public.restaurant_table_calls to authenticated;

create policy restaurant_table_calls_own on public.restaurant_table_calls
  for all to authenticated
  using (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  )
  with check (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );

/* el cliente pulsa: crea el aviso o devuelve el abierto (y lo reitera una vez pasados 3 minutos) */
create function public.restaurant_table_call(p_code text, p_restaurant uuid, p_kind text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c public.restaurant_qr_codes;
  t public.restaurant_table_calls;
  fresh boolean := false;
begin
  if p_code is null or p_code !~ '^[0-9a-f]{16}$' or p_kind not in ('camarero', 'cuenta') then return null; end if;
  -- una mesa retirada no llama (su QR ya abre la carta)
  select * into c from public.restaurant_qr_codes where code = p_code and project_id = p_restaurant and retired_at is null;
  if not found then return null; end if;
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = c.project_id) then return null; end if;
  insert into public.restaurant_table_calls (code, project_id, kind) values (c.code, c.project_id, p_kind)
    on conflict (code, kind) where status <> 'atendido' do nothing
    returning * into t;
  fresh := found;
  if not fresh then
    update public.restaurant_table_calls set reminded_at = now()
      where code = c.code and kind = p_kind and status <> 'atendido'
        and reminded_at is null and created_at < now() - interval '3 minutes'
      returning * into t;
    if not found then
      select * into t from public.restaurant_table_calls where code = c.code and kind = p_kind and status <> 'atendido';
    end if;
  end if;
  return jsonb_build_object('id', t.id, 'kind', t.kind, 'status', t.status, 'label', c.label,
    'fresh', fresh, 'reminded', t.reminded_at is not null,
    'waitingSeconds', greatest(0, extract(epoch from now() - t.created_at))::int);
end
$$;

/* lo que ve el cliente en su móvil: los avisos abiertos de su mesa */
create function public.restaurant_table_status(p_code text, p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when c.code is null then null else jsonb_build_object('label', c.label, 'calls',
    coalesce((select jsonb_agg(jsonb_build_object('kind', t.kind, 'status', t.status,
        'waitingSeconds', greatest(0, extract(epoch from now() - t.created_at))::int) order by t.created_at)
      from public.restaurant_table_calls t where t.code = c.code and t.status <> 'atendido'), '[]'::jsonb)) end
  from (select 1) one
  left join public.restaurant_qr_codes c on c.code = p_code and c.project_id = p_restaurant
    and c.retired_at is null and p_code ~ '^[0-9a-f]{16}$';
$$;

revoke all on function public.restaurant_table_call(text, uuid, text) from public, anon, authenticated;
revoke all on function public.restaurant_table_status(text, uuid) from public, anon, authenticated;
revoke all on function public.restaurant_table_calls_forward() from public, anon, authenticated;
grant execute on function public.restaurant_table_call(text, uuid, text) to service_role;
grant execute on function public.restaurant_table_status(text, uuid) to service_role;

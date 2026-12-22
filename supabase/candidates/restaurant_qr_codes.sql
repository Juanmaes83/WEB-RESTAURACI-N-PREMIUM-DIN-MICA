-- M03 · QR dinámico por mesa y local. CANDIDATA: no está en supabase/migrations/ y no se aplica a
-- Producción. Se adelanta en rama por decisión de Juan del 21/12/2026, sin fusionar.
--
-- · restaurant_qr_codes: un código por mesa (o por hoja A4). El papel lleva /q.html?c=<código>&r=<local>.
--   El código no cambia nunca; lo que cambia es el destino.
-- · restaurant_qr_settings: destino por defecto del local. Cada mesa puede tener el suyo.
-- · Destinos cerrados (carta, opinion, cuenta): páginas propias del local, nunca una URL libre
--   (sin redirecciones abiertas). Si no hay destino, la carta.
-- · restaurant_qr_scans: un registro por escaneo (local, mesa, destino, hora). Sin datos del cliente.
-- · Los códigos no se borran desde el panel: los ya impresos deben seguir funcionando. Si se borra el
--   local, se borran en cascada.
-- · Código: 16 caracteres hexadecimales (64 bits), puestos por la base (22/12, Lote B).
-- · Retirar una mesa no la borra: retired_at. Su QR impreso sigue abriendo, pero siempre la carta del local,
--   y su nombre queda libre para otra mesa. Se puede recuperar.
-- · Tope del registro de escaneos (22/12, Lote B): como mucho 30 por código cada 10 minutos y 5000 por local
--   al día. Pasado el tope, o si el registro falla, el QR abre igual: solo deja de anotarse el escaneo.
-- · restaurant_qr_resolve(código, local): solo service_role (POST /api/quotes action 'qr'). Si el local no
--   coincide con el del código, no resuelve ni registra escaneo (el papel lleva los dos).

create table public.restaurant_qr_settings (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  destination text not null default 'carta' check (destination in ('carta', 'opinion', 'cuenta')),
  updated_at timestamptz not null default now()
);

create table public.restaurant_qr_codes (
  code text primary key default substr(md5(gen_random_uuid()::text), 1, 16) check (code ~ '^[0-9a-f]{16}$'),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 40),
  destination text check (destination in ('carta', 'opinion', 'cuenta')),
  created_at timestamptz not null default now(),
  retired_at timestamptz
);
create index restaurant_qr_codes_project_idx on public.restaurant_qr_codes (project_id);
-- el nombre solo se reserva entre las mesas activas: retirar «Mesa 4» deja crear otra «Mesa 4»
create unique index restaurant_qr_codes_label_active on public.restaurant_qr_codes (project_id, label) where retired_at is null;

create table public.restaurant_qr_scans (
  id bigint generated always as identity primary key,
  code text not null references public.restaurant_qr_codes(code) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  destination text not null,
  scanned_at timestamptz not null default now()
);
create index restaurant_qr_scans_project_idx on public.restaurant_qr_scans (project_id, scanned_at desc);
create index restaurant_qr_scans_code_idx on public.restaurant_qr_scans (code, scanned_at desc);

alter table public.restaurant_qr_settings enable row level security;
alter table public.restaurant_qr_codes enable row level security;
alter table public.restaurant_qr_scans enable row level security;
revoke all on public.restaurant_qr_settings, public.restaurant_qr_codes, public.restaurant_qr_scans from public, anon, authenticated;

-- el dueño: lee y cambia lo suyo; no elige el código ni toca los escaneos
grant select, delete on public.restaurant_qr_settings to authenticated;
grant insert (project_id, destination) on public.restaurant_qr_settings to authenticated;
-- project_id también: el «upsert» de PostgREST (on_conflict) lo reescribe con el mismo valor; la política
-- impide moverlo a un local ajeno.
grant update (project_id, destination, updated_at) on public.restaurant_qr_settings to authenticated;
grant select on public.restaurant_qr_codes to authenticated;
grant insert (project_id, label, destination) on public.restaurant_qr_codes to authenticated;
grant update (label, destination, retired_at) on public.restaurant_qr_codes to authenticated;
grant select on public.restaurant_qr_scans to authenticated;

create policy restaurant_qr_settings_own on public.restaurant_qr_settings
  for all to authenticated
  using (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  )
  with check (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );

create policy restaurant_qr_codes_own on public.restaurant_qr_codes
  for all to authenticated
  using (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  )
  with check (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );

create policy restaurant_qr_scans_own on public.restaurant_qr_scans
  for select to authenticated
  using (
    not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
    and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid()))
  );

create function public.restaurant_qr_resolve(p_code text, p_restaurant uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  c public.restaurant_qr_codes;
  d text;
  logged boolean := false;
begin
  if p_code is null or p_code !~ '^[0-9a-f]{16}$' then return null; end if;
  select * into c from public.restaurant_qr_codes where code = p_code and project_id = p_restaurant;
  if not found then return null; end if;
  -- mesa retirada: el papel sigue sirviendo, siempre para la carta
  d := case when c.retired_at is not null then 'carta' else coalesce(c.destination,
                (select s.destination from public.restaurant_qr_settings s where s.project_id = c.project_id),
                'carta') end;
  -- tope del registro: pasado el tope o ante un fallo, no se anota, pero el QR resuelve igual
  begin
    if (select count(*) from public.restaurant_qr_scans s
          where s.code = c.code and s.scanned_at > now() - interval '10 minutes') < 30
       and (select count(*) from public.restaurant_qr_scans s
          where s.project_id = c.project_id and s.scanned_at > now() - interval '1 day') < 5000 then
      insert into public.restaurant_qr_scans (code, project_id, destination) values (c.code, c.project_id, d);
      logged := true;
    end if;
  exception when others then
    logged := false;
  end;
  return jsonb_build_object(
    'projectId', c.project_id, 'label', c.label, 'destination', d, 'retired', c.retired_at is not null, 'logged', logged,
    'published', exists (select 1 from public.restaurant_preview_publications p where p.project_id = c.project_id));
end
$$;

revoke all on function public.restaurant_qr_resolve(text, uuid) from public, anon, authenticated;
grant execute on function public.restaurant_qr_resolve(text, uuid) to service_role;

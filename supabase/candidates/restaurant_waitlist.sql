-- C05 · Lista de espera por QR con aviso (M17). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
--
-- · El local la abre cuando está completo (cerrada por defecto). El QR de la puerta lleva a espera.html?r=<local>.
-- · El cliente se apunta con nombre o alias y personas. NO se guarda teléfono ni correo: el aviso de «mesa lista»
--   lo ve en su propio móvil, en la página abierta. Un canal de aviso real (con consentimiento) es decisión de Juan.
-- · Sin duplicados: reintentar con la misma clave del navegador devuelve el mismo apunte (índice único parcial).
-- · Posición APROXIMADA y honesta: cuántos van delante; ninguna hora garantizada.
-- · Una mesa liberada se ofrece a UNA sola persona a la vez (índice único parcial por mesa ofrecida).
--   La oferta tiene minutos de gracia visibles; si no llega, el equipo marca «no vino» en un toque y la mesa queda libre.
-- · Estados: esperando → ofrecida → (va) → sentada | no vino; esperando o ofrecida → se fue (el cliente lo deja).
-- · Medición: mesas rellenadas desde la lista = apuntes que acaban «sentada».

create table public.restaurant_waitlist_settings (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  open boolean not null default false,
  grace_minutes integer not null default 5 check (grace_minutes between 2 and 30),
  max_party integer not null default 8 check (max_party between 1 and 20),
  updated_at timestamptz not null default now()
);

create table public.restaurant_waitlist (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  ticket uuid not null unique default gen_random_uuid(),
  client_key text not null check (client_key ~ '^[A-Za-z0-9_-]{16,64}$'),
  guest text not null check (char_length(btrim(guest)) between 1 and 60),
  party integer not null check (party between 1 and 20),
  status text not null default 'waiting' check (status in ('waiting', 'offered', 'coming', 'seated', 'absent', 'left')),
  offered_table text check (offered_table is null or char_length(btrim(offered_table)) between 1 and 60),
  offer_until timestamptz,
  created_at timestamptz not null default now(),
  status_at timestamptz not null default now()
);
create unique index restaurant_waitlist_key_idx on public.restaurant_waitlist (project_id, client_key)
  where status in ('waiting', 'offered', 'coming');
create unique index restaurant_waitlist_offer_idx on public.restaurant_waitlist (project_id, offered_table)
  where status in ('offered', 'coming');
create index restaurant_waitlist_queue_idx on public.restaurant_waitlist (project_id, created_at) where status = 'waiting';

create function public.restaurant_waitlist_flow()
returns trigger language plpgsql set search_path = '' as $$
declare
  grace integer;
begin
  if new.status is distinct from old.status then
    if not ((old.status = 'waiting' and new.status in ('offered', 'left', 'absent'))
         or (old.status = 'offered' and new.status in ('coming', 'seated', 'absent', 'left'))
         or (old.status = 'coming' and new.status in ('seated', 'absent'))) then
      raise exception 'cambio no permitido en la lista: % → %', old.status, new.status using errcode = '22023';
    end if;
    if new.status = 'offered' then
      if new.offered_table is null then raise exception 'ofrecer exige la mesa' using errcode = '22023'; end if;
      select s.grace_minutes into grace from public.restaurant_waitlist_settings s where s.project_id = new.project_id;
      new.offer_until := now() + make_interval(mins => coalesce(grace, 5));
    end if;
    new.status_at := now();
  elsif new.offered_table is distinct from old.offered_table then
    raise exception 'la mesa se asigna al ofrecer' using errcode = '22023';
  end if;
  return new;
end
$$;
create trigger restaurant_waitlist_flow before update on public.restaurant_waitlist
  for each row execute function public.restaurant_waitlist_flow();

alter table public.restaurant_waitlist_settings enable row level security;
alter table public.restaurant_waitlist enable row level security;
revoke all on public.restaurant_waitlist_settings, public.restaurant_waitlist from public, anon, authenticated;
grant select, insert, update on public.restaurant_waitlist_settings to authenticated;
grant select on public.restaurant_waitlist to authenticated;
grant update (status, offered_table) on public.restaurant_waitlist to authenticated;

create policy restaurant_waitlist_settings_own on public.restaurant_waitlist_settings for all to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy restaurant_waitlist_own on public.restaurant_waitlist for all to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));

/* lo que ve el cliente de su apunte: estado, posición aproximada y, si hay oferta, mesa y minutos que le quedan */
create function public.restaurant_waitlist_view(w public.restaurant_waitlist)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ticket', w.ticket, 'status', w.status, 'guest', w.guest, 'party', w.party,
    'ahead', case when w.status = 'waiting' then (select count(*) from public.restaurant_waitlist o
       where o.project_id = w.project_id and o.status = 'waiting' and (o.created_at, o.id) < (w.created_at, w.id))::int end,
    'table', case when w.status in ('offered', 'coming') then w.offered_table end,
    'graceSeconds', case when w.status in ('offered', 'coming') then greatest(0, extract(epoch from w.offer_until - now()))::int end);
$$;

/* el cliente se apunta (o recupera su apunte si reintenta con la misma clave) */
create function public.restaurant_waitlist_join(p_restaurant uuid, p_key text, p_guest text, p_party integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.restaurant_waitlist_settings;
  w public.restaurant_waitlist;
begin
  if p_key is null or p_key !~ '^[A-Za-z0-9_-]{16,64}$' then return jsonb_build_object('error', 'key'); end if;
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  select * into w from public.restaurant_waitlist
    where project_id = p_restaurant and client_key = p_key and status in ('waiting', 'offered', 'coming');
  if found then return public.restaurant_waitlist_view(w) || jsonb_build_object('fresh', false); end if;
  select * into s from public.restaurant_waitlist_settings where project_id = p_restaurant;
  if not found or not s.open then return jsonb_build_object('error', 'closed'); end if;
  if p_party is null or p_party < 1 or p_party > s.max_party then return jsonb_build_object('error', 'party', 'maxParty', s.max_party); end if;
  if p_guest is null or char_length(btrim(p_guest)) not between 1 and 60 then return jsonb_build_object('error', 'guest'); end if;
  if (select count(*) from public.restaurant_waitlist where project_id = p_restaurant and status = 'waiting') >= 60 then
    return jsonb_build_object('error', 'full');
  end if;
  insert into public.restaurant_waitlist (project_id, client_key, guest, party) values (p_restaurant, p_key, btrim(p_guest), p_party)
    on conflict (project_id, client_key) where status in ('waiting', 'offered', 'coming') do nothing
    returning * into w;
  if not found then
    select * into w from public.restaurant_waitlist
      where project_id = p_restaurant and client_key = p_key and status in ('waiting', 'offered', 'coming');
    return public.restaurant_waitlist_view(w) || jsonb_build_object('fresh', false);
  end if;
  return public.restaurant_waitlist_view(w) || jsonb_build_object('fresh', true);
end
$$;

create function public.restaurant_waitlist_status(p_ticket uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.restaurant_waitlist_view(w) from public.restaurant_waitlist w where w.ticket = p_ticket;
$$;

/* el cliente responde: «voy» a una oferta, o «ya no vengo» */
create function public.restaurant_waitlist_answer(p_ticket uuid, p_answer text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  w public.restaurant_waitlist;
begin
  select * into w from public.restaurant_waitlist where ticket = p_ticket for update;
  if not found then return null; end if;
  if p_answer = 'confirm' and w.status = 'offered' then
    update public.restaurant_waitlist set status = 'coming' where id = w.id returning * into w;
  elsif p_answer = 'leave' and w.status in ('waiting', 'offered') then
    update public.restaurant_waitlist set status = 'left' where id = w.id returning * into w;
  elsif not (p_answer = 'confirm' and w.status = 'coming') then
    return public.restaurant_waitlist_view(w) || jsonb_build_object('error', 'state');
  end if;
  return public.restaurant_waitlist_view(w);
end
$$;

revoke all on function public.restaurant_waitlist_flow(), public.restaurant_waitlist_view(public.restaurant_waitlist),
  public.restaurant_waitlist_join(uuid, text, text, integer), public.restaurant_waitlist_status(uuid),
  public.restaurant_waitlist_answer(uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_waitlist_join(uuid, text, text, integer), public.restaurant_waitlist_status(uuid),
  public.restaurant_waitlist_answer(uuid, text) to service_role;

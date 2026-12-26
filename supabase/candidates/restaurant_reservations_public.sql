-- M17 · Reserva pública desde la web del local (26/12/2026). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
-- Va DESPUÉS de restaurant_reservations.sql (el libro): las solicitudes de la web entran en ese mismo libro.
--
-- · El cliente pide mesa en reservar.html?r=<local>. La reserva NACE PENDIENTE (canal «web», sin mesa) y el local la
--   confirma en el panel «Reservas» del Studio, que ya existe. Los caminos de estado y el historial son los del libro.
-- · Franjas del local: las horas que el dueño abre a la web y el CUPO POR FRANJA (cuántas reservas pueden coincidir).
--   Cerrado por defecto. Cupo por defecto prudente: 2.
-- · Regla del libro reutilizada: una reserva ocupa 90 MINUTOS (decisión de Juan, 21/12). Una franja admite una reserva
--   más solo si coinciden menos reservas activas (pendiente, confirmada o sentados; de cualquier canal) que el cupo, con
--   el mismo solape que el trigger del libro, también pasada la medianoche (23:30 cuenta para la 00:30 del día siguiente).
--   Un candado por local hace que dos solicitudes a la vez no superen el cupo.
-- · Contacto: nombre y UN teléfono o correo, con consentimiento explícito SOLO para el aviso de esa reserva.
--   Va aparte del libro (que sigue sin teléfono ni correo) y se BORRA cuando la reserva termina (cancelada, completada
--   o no vino); queda la fecha del consentimiento. ESTE TRAMO NO MANDA NINGÚN AVISO: el canal está por decidir.
-- · Idempotente: cada solicitud lleva una clave del navegador; reintentar o pulsar dos veces devuelve la misma reserva.
-- · Sin prepago, sin cobros y sin texto legal (M16 no entra).

create table public.restaurant_reservation_settings (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  open boolean not null default false,
  slots text[] not null default array['13:30', '14:00', '14:30', '20:30', '21:00', '21:30']
    check (cardinality(slots) between 1 and 48
       and array_to_string(slots, ',') ~ '^([01][0-9]|2[0-3]):[0-5][0-9](,([01][0-9]|2[0-3]):[0-5][0-9])*$'),
  per_slot integer not null default 2 check (per_slot between 1 and 40),
  max_party integer not null default 6 check (max_party between 1 and 20),
  days_ahead integer not null default 30 check (days_ahead between 1 and 90),
  updated_at timestamptz not null default now()
);

create table public.restaurant_reservation_requests (
  reservation_id bigint primary key references public.restaurant_reservations(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  client_key text not null check (client_key ~ '^[A-Za-z0-9_-]{16,64}$'),
  contact_kind text check (contact_kind in ('phone', 'email')),
  contact text check (contact is null or char_length(contact) between 5 and 120),
  consent_scope text not null default 'aviso-de-esta-reserva' check (consent_scope = 'aviso-de-esta-reserva'),
  consent_at timestamptz not null,
  erased_at timestamptz,
  created_at timestamptz not null default now(),
  unique (project_id, client_key),
  check ((contact is null) = (contact_kind is null)),
  check ((contact is null) = (erased_at is not null))
);
create index restaurant_reservation_requests_project_idx on public.restaurant_reservation_requests (project_id);

alter table public.restaurant_reservation_settings enable row level security;
alter table public.restaurant_reservation_requests enable row level security;
revoke all on public.restaurant_reservation_settings, public.restaurant_reservation_requests from public, anon, authenticated;
grant select, insert, update on public.restaurant_reservation_settings to authenticated;
grant select on public.restaurant_reservation_requests to authenticated;

create policy restaurant_reservation_settings_own on public.restaurant_reservation_settings for all to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
/* el dueño ve el contacto para atender esa reserva; nadie lo escribe a mano: lo pone la función de la web */
create policy restaurant_reservation_requests_own on public.restaurant_reservation_requests for select to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));

/* el contacto dura lo que dura la reserva: al terminar se borra (queda la fecha del consentimiento) */
create function public.restaurant_reservation_requests_erase()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status in ('cancelled', 'completed', 'no-show') and new.status is distinct from old.status then
    update public.restaurant_reservation_requests set contact = null, contact_kind = null, erased_at = now()
     where reservation_id = new.id and contact is not null;
  end if;
  return null;
end
$$;
create trigger restaurant_reservation_requests_erase after update on public.restaurant_reservations
  for each row execute function public.restaurant_reservation_requests_erase();

/* reservas activas que coinciden con una franja: la misma regla de 90 minutos y la medianoche del trigger del libro */
create function public.restaurant_reservation_overlapping(p_restaurant uuid, p_day date, p_time time)
returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.restaurant_reservations r
   where r.project_id = p_restaurant and r.location_id = 'principal'
     and r.status in ('pending', 'confirmed', 'seated')
     and r.day between p_day - 1 and p_day + 1
     and (r.day + r.at_time) < (p_day + p_time) + interval '90 minutes'
     and (p_day + p_time) < (r.day + r.at_time) + interval '90 minutes';
$$;

/* lo que ve el cliente de su solicitud: nunca el contacto */
create function public.restaurant_reservation_public_view(p_id bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', r.ref, 'day', r.day, 'time', to_char(r.at_time, 'HH24:MI'), 'party', r.party,
                            'guest', r.guest, 'status', r.status)
    from public.restaurant_reservations r where r.id = p_id;
$$;

/* franjas de un día con su disponibilidad (sin cifras de ocupación) */
create function public.restaurant_reservation_slots(p_restaurant uuid, p_day date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s public.restaurant_reservation_settings;
  today date := (now() at time zone 'Europe/Madrid')::date;
  clock time := (now() at time zone 'Europe/Madrid')::time;
begin
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  select * into s from public.restaurant_reservation_settings where project_id = p_restaurant;
  if not found or not s.open then return jsonb_build_object('error', 'closed'); end if;
  if p_day is null or p_day < today or p_day > today + s.days_ahead then
    return jsonb_build_object('error', 'day', 'firstDay', today, 'lastDay', today + s.days_ahead);
  end if;
  return jsonb_build_object('day', p_day, 'firstDay', today, 'lastDay', today + s.days_ahead, 'maxParty', s.max_party,
    'slots', (select coalesce(jsonb_agg(jsonb_build_object('time', t,
                'available', not (p_day = today and t::time <= clock)
                             and public.restaurant_reservation_overlapping(p_restaurant, p_day, t::time) < s.per_slot) order by t), '[]'::jsonb)
                from unnest(s.slots) as t));
end
$$;

/* el cliente pide mesa (o recupera su solicitud si reintenta con la misma clave) */
create function public.restaurant_reservation_book(p_restaurant uuid, p_key text, p_day date, p_time text, p_party integer,
  p_guest text, p_contact_kind text, p_contact text, p_consent boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.restaurant_reservation_settings;
  q public.restaurant_reservation_requests;
  today date := (now() at time zone 'Europe/Madrid')::date;
  clock time := (now() at time zone 'Europe/Madrid')::time;
  new_id bigint;
begin
  if p_key is null or p_key !~ '^[A-Za-z0-9_-]{16,64}$' then return jsonb_build_object('error', 'key'); end if;
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  /* un candado por local: el doble clic y dos clientes a la vez esperan su turno (clave y cupo) */
  perform pg_advisory_xact_lock(hashtextextended(p_restaurant::text || '|reserva-web', 17));
  select * into q from public.restaurant_reservation_requests where project_id = p_restaurant and client_key = p_key;
  if found then return public.restaurant_reservation_public_view(q.reservation_id) || jsonb_build_object('fresh', false); end if;
  select * into s from public.restaurant_reservation_settings where project_id = p_restaurant;
  if not found or not s.open then return jsonb_build_object('error', 'closed'); end if;
  if p_party is null or p_party < 1 or p_party > s.max_party then return jsonb_build_object('error', 'party', 'maxParty', s.max_party); end if;
  if p_guest is null or char_length(btrim(p_guest)) not between 1 and 100 then return jsonb_build_object('error', 'guest'); end if;
  if p_contact_kind is null or p_contact is null
     or not ((p_contact_kind = 'phone' and p_contact ~ '^\+?[0-9]{9,15}$')
          or (p_contact_kind = 'email' and char_length(p_contact) <= 120 and p_contact ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')) then
    return jsonb_build_object('error', 'contact');
  end if;
  if p_consent is not true then return jsonb_build_object('error', 'consent'); end if;
  if p_day is null or p_day < today or p_day > today + s.days_ahead then return jsonb_build_object('error', 'day'); end if;
  if p_time is null or not (p_time = any (s.slots)) then return jsonb_build_object('error', 'slot'); end if;
  if p_day = today and p_time::time <= clock then return jsonb_build_object('error', 'past'); end if;
  if public.restaurant_reservation_overlapping(p_restaurant, p_day, p_time::time) >= s.per_slot then
    return jsonb_build_object('error', 'full');
  end if;
  insert into public.restaurant_reservations (project_id, channel, day, at_time, party, table_label, guest, notes, status)
    values (p_restaurant, 'web', p_day, p_time::time, p_party, '', btrim(p_guest), '', 'pending') returning id into new_id;
  insert into public.restaurant_reservation_requests (reservation_id, project_id, client_key, contact_kind, contact, consent_at)
    values (new_id, p_restaurant, p_key, p_contact_kind, p_contact, now());
  return public.restaurant_reservation_public_view(new_id) || jsonb_build_object('fresh', true);
end
$$;

/* el cliente vuelve a la página y ve en qué quedó su solicitud (pendiente, confirmada…) con su clave */
create function public.restaurant_reservation_lookup(p_restaurant uuid, p_key text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.restaurant_reservation_public_view(q.reservation_id)
    from public.restaurant_reservation_requests q where q.project_id = p_restaurant and q.client_key = p_key;
$$;

revoke all on function public.restaurant_reservation_requests_erase(),
  public.restaurant_reservation_overlapping(uuid, date, time), public.restaurant_reservation_public_view(bigint),
  public.restaurant_reservation_slots(uuid, date),
  public.restaurant_reservation_book(uuid, text, date, text, integer, text, text, text, boolean),
  public.restaurant_reservation_lookup(uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_reservation_slots(uuid, date),
  public.restaurant_reservation_book(uuid, text, date, text, integer, text, text, text, boolean),
  public.restaurant_reservation_lookup(uuid, text) to service_role;

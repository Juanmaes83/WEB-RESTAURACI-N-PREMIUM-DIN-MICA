-- M17 · Libro de reservas en la base (piedra C05/C06, material de #290). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. SIN cobros: la señal sigue siendo simulada (prepayment.js).
--
-- · Lo lleva el equipo del local desde Studio (dueño, por RLS): web, teléfono, sin reserva y marketplace en un solo libro.
-- · Sin huecos dobles: una mesa se ocupa 90 MINUTOS (decisión de Juan, 21/12). Dos reservas ACTIVAS (pendiente,
--   confirmada o sentados) de la misma mesa no pueden solaparse, también pasada la medianoche. Lo comprueba el
--   trigger con un candado por mesa (dos altas a la vez no se cuelan). Las canceladas y los no-shows liberan la mesa.
--   El índice único parcial queda como segunda red para la misma hora exacta.
-- · Estados solo por caminos válidos, con historial automático de cada cambio:
--     pendiente → confirmada | cancelada;  confirmada → sentados | cancelada | no-show;  sentados → completada.
--   Cancelada, completada y no-show son finales.
-- · Datos mínimos: nombre o alias y notas operativas (sin datos de salud, lo dice el formulario). Ni teléfono ni correo.

create table public.restaurant_reservations (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  ref text not null default 'R-' || upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  location_id text not null default 'principal' check (char_length(btrim(location_id)) between 1 and 40),
  channel text not null check (channel in ('web', 'phone', 'walkin', 'marketplace')),
  day date not null,
  at_time time not null,
  party integer not null check (party between 1 and 40),
  table_label text not null default '' check (char_length(table_label) <= 60),
  guest text not null check (char_length(btrim(guest)) between 1 and 100),
  notes text not null default '' check (char_length(notes) <= 300),
  status text not null default 'confirmed'
    check (status in ('pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no-show')),
  created_at timestamptz not null default now(),
  status_at timestamptz not null default now(),
  unique (project_id, ref)
);
create unique index restaurant_reservations_table_slot_idx
  on public.restaurant_reservations (project_id, location_id, table_label, day, at_time)
  where table_label <> '' and status in ('pending', 'confirmed', 'seated');
create index restaurant_reservations_day_idx on public.restaurant_reservations (project_id, day, at_time);

create table public.restaurant_reservation_events (
  id bigint generated always as identity primary key,
  reservation_id bigint not null references public.restaurant_reservations(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  status text not null,
  at timestamptz not null default now()
);
create index restaurant_reservation_events_res_idx on public.restaurant_reservation_events (reservation_id, id);

create function public.restaurant_reservations_flow()
returns trigger language plpgsql set search_path = '' as $$
declare
  hit record;
begin
  if tg_op = 'INSERT' then
    if new.status not in ('pending', 'confirmed') then raise exception 'una reserva nace pendiente o confirmada' using errcode = '22023'; end if;
    new.status_at := now();
    if new.table_label <> '' then
      /* candado por mesa: dos altas simultáneas de la misma mesa esperan su turno */
      perform pg_advisory_xact_lock(hashtextextended(new.project_id::text || '|' || new.location_id || '|' || new.table_label, 17));
      select r.guest, r.day, r.at_time into hit
        from public.restaurant_reservations r
       where r.project_id = new.project_id and r.location_id = new.location_id and r.table_label = new.table_label
         and r.status in ('pending', 'confirmed', 'seated')
         and r.day between new.day - 1 and new.day + 1
         and (r.day + r.at_time) < (new.day + new.at_time) + interval '90 minutes'
         and (new.day + new.at_time) < (r.day + r.at_time) + interval '90 minutes'
       limit 1;
      if found then
        raise exception 'mesa ocupada: % ya tiene reserva el % a las % (la mesa se ocupa 90 minutos)',
          new.table_label, hit.day, to_char(hit.at_time, 'HH24:MI') using errcode = '23P01';
      end if;
    end if;
    return new;
  end if;
  if new.status is distinct from old.status then
    if not ((old.status = 'pending' and new.status in ('confirmed', 'cancelled'))
         or (old.status = 'confirmed' and new.status in ('seated', 'cancelled', 'no-show'))
         or (old.status = 'seated' and new.status = 'completed')) then
      raise exception 'cambio de estado no permitido: % → %', old.status, new.status using errcode = '22023';
    end if;
    new.status_at := now();
  end if;
  return new;
end
$$;
create trigger restaurant_reservations_flow before insert or update on public.restaurant_reservations
  for each row execute function public.restaurant_reservations_flow();

/* historial: lo escribe la base, no el navegador */
create function public.restaurant_reservations_log()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.restaurant_reservation_events (reservation_id, project_id, status) values (new.id, new.project_id, new.status);
  end if;
  return null;
end
$$;
create trigger restaurant_reservations_log after insert or update on public.restaurant_reservations
  for each row execute function public.restaurant_reservations_log();

alter table public.restaurant_reservations enable row level security;
alter table public.restaurant_reservation_events enable row level security;
revoke all on public.restaurant_reservations, public.restaurant_reservation_events from public, anon, authenticated;
grant select on public.restaurant_reservations, public.restaurant_reservation_events to authenticated;
grant insert (project_id, location_id, channel, day, at_time, party, table_label, guest, notes, status)
  on public.restaurant_reservations to authenticated;
grant update (status, notes) on public.restaurant_reservations to authenticated;
revoke all on function public.restaurant_reservations_flow(), public.restaurant_reservations_log() from public, anon, authenticated;

create policy restaurant_reservations_own on public.restaurant_reservations for all to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy restaurant_reservation_events_own on public.restaurant_reservation_events for select to authenticated
  using (not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
         and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = (select auth.uid())));

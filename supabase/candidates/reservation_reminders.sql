-- C7 · Recordatorio de reserva (30/12/2026). CANDIDATA: no aplicada en ninguna base. Requiere restaurant_reservations.sql y restaurant_reservations_public.sql.
-- · NO ENVÍA NADA. Lleva la cuenta de qué recordatorio tocaría y cuándo. Ninguna función devuelve el teléfono ni el correo.
-- · Un recordatorio por reserva CONFIRMADA que dejó contacto. Se prepara al confirmarla, no antes.
-- · Si la reserva se cancela, se sienta, termina o no vino, su recordatorio se quita en el mismo momento.
-- · Nunca entre las 22:00 y las 10:00: se adelanta a las 20:00. Si esa hora ya pasó, no se prepara.
-- · El cliente puede cancelar su reserva con la misma clave con la que la pidió.
begin;
alter table public.restaurant_reservation_settings
  add column remind boolean not null default false,
  add column remind_hours integer not null default 24 check (remind_hours in (3, 24, 48));

create table public.restaurant_reservation_reminders (
  reservation_id bigint primary key references public.restaurant_reservations(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  kind text not null check (kind in ('phone', 'email')),
  due_at timestamptz not null,
  state text not null default 'waiting' check (state in ('waiting', 'simulated', 'removed')),
  state_at timestamptz not null default now()
);
create index restaurant_reservation_reminders_due_idx on public.restaurant_reservation_reminders (project_id, state, due_at);
alter table public.restaurant_reservation_reminders enable row level security;
revoke all on public.restaurant_reservation_reminders from public, anon, authenticated;

/* cuándo toca, en la hora del local */
create function public.restaurant_reminder_due(p_day date, p_time time, p_hours integer)
returns timestamptz language sql stable set search_path = '' as $$
  select (case when t::time < time '10:00' then (t::date - 1) + time '20:00'
               when t::time >= time '22:00' then t::date + time '20:00' else t end) at time zone 'Europe/Madrid'
    from (select (p_day + p_time) - make_interval(hours => p_hours) as t) x;
$$;

/* deja el recordatorio de una reserva como debe estar ahora mismo */
create function public.restaurant_reminder_plan(p_reservation bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_kind text; v_due timestamptz; v_project uuid;
begin
  select q.contact_kind, public.restaurant_reminder_due(r.day, r.at_time, s.remind_hours), r.project_id into v_kind, v_due, v_project
    from public.restaurant_reservations r
    join public.restaurant_reservation_requests q on q.reservation_id = r.id and q.contact is not null
    join public.restaurant_reservation_settings s on s.project_id = r.project_id and s.remind
   where r.id = p_reservation and r.status = 'confirmed' and (r.day + r.at_time) at time zone 'Europe/Madrid' > now();
  if v_due > now() then
    insert into public.restaurant_reservation_reminders as m (reservation_id, project_id, kind, due_at) values (p_reservation, v_project, v_kind, v_due)
      on conflict (reservation_id) do update set due_at = excluded.due_at, kind = excluded.kind, state = 'waiting', state_at = now()
      where m.state <> 'simulated' and (m.state <> 'waiting' or m.due_at <> excluded.due_at);
  else
    /* si su hora ya había llegado, habría salido: se apunta así, no como quitado */
    update public.restaurant_reservation_reminders set state = case when due_at <= now() then 'simulated' else 'removed' end, state_at = now()
     where reservation_id = p_reservation and state = 'waiting';
  end if;
end
$$;

create function public.restaurant_reminder_on_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then perform public.restaurant_reminder_plan(new.id); end if;
  return null;
end
$$;
create trigger restaurant_reminder_on_status after update on public.restaurant_reservations
  for each row execute function public.restaurant_reminder_on_status();

/* el panel del dueño: primero pasa a «simulado» lo que ya tocaba, y luego lo cuenta */
create function public.restaurant_reminder_panel(p_restaurant uuid, p_user uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_projects p where p.id = p_restaurant and p.owner_id = p_user) then return null; end if;
  update public.restaurant_reservation_reminders set state = 'simulated', state_at = now()
   where project_id = p_restaurant and state = 'waiting' and due_at <= now();
  return (select jsonb_build_object('on', coalesce((select s.remind from public.restaurant_reservation_settings s where s.project_id = p_restaurant), false),
    'hours', coalesce((select s.remind_hours from public.restaurant_reservation_settings s where s.project_id = p_restaurant), 24),
    'waiting', (select count(*)::int from public.restaurant_reservation_reminders m where m.project_id = p_restaurant and m.state = 'waiting'),
    'next', coalesce((select jsonb_agg(x.j order by x.due_at) from (select m.due_at, public.restaurant_reminder_row(m.reservation_id) j
       from public.restaurant_reservation_reminders m where m.project_id = p_restaurant and m.state = 'waiting' order by m.due_at limit 20) x), '[]'::jsonb),
    'last', coalesce((select jsonb_agg(x.j order by x.state_at desc) from (select m.state_at, public.restaurant_reminder_row(m.reservation_id) j
       from public.restaurant_reservation_reminders m where m.project_id = p_restaurant and m.state <> 'waiting' and m.state_at > now() - interval '14 days'
       order by m.state_at desc limit 20) x), '[]'::jsonb)));
end
$$;
create function public.restaurant_reminder_row(p_reservation bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', r.ref, 'day', r.day, 'time', to_char(r.at_time, 'HH24:MI'), 'party', r.party, 'guest', r.guest,
    'status', r.status, 'kind', m.kind, 'dueAt', m.due_at, 'state', m.state)
    from public.restaurant_reservation_reminders m join public.restaurant_reservations r on r.id = m.reservation_id where m.reservation_id = p_reservation;
$$;

create function public.restaurant_reminder_save(p_restaurant uuid, p_user uuid, p_on boolean, p_hours integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_id bigint;
begin
  if not exists (select 1 from public.restaurant_projects p where p.id = p_restaurant and p.owner_id = p_user) then return null; end if;
  /* lo que ya tocaba con el ajuste de antes habría salido: se apunta antes de cambiar nada */
  perform public.restaurant_reminder_panel(p_restaurant, p_user);
  if p_on is null or p_hours is null or p_hours not in (3, 24, 48) then return jsonb_build_object('error', 'hours'); end if;
  insert into public.restaurant_reservation_settings as s (project_id, remind, remind_hours) values (p_restaurant, p_on, p_hours)
    on conflict (project_id) do update set remind = excluded.remind, remind_hours = excluded.remind_hours, updated_at = now();
  /* las reservas ya confirmadas siguen el ajuste nuevo */
  for v_id in select r.id from public.restaurant_reservations r where r.project_id = p_restaurant and r.status = 'confirmed'
    and r.day >= (now() at time zone 'Europe/Madrid')::date - 1 order by r.id loop
    perform public.restaurant_reminder_plan(v_id);
  end loop;
  return public.restaurant_reminder_panel(p_restaurant, p_user);
end
$$;

/* el cliente cancela la suya. Repetirlo contesta lo mismo; una ya sentada, terminada o pasada no se toca */
create function public.restaurant_reservation_cancel(p_restaurant uuid, p_key text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r public.restaurant_reservations;
begin
  if p_key is null or p_key !~ '^[A-Za-z0-9_-]{16,64}$' then return null; end if;
  select b.* into r from public.restaurant_reservations b join public.restaurant_reservation_requests q on q.reservation_id = b.id
   where q.project_id = p_restaurant and q.client_key = p_key for update of b;
  if not found then return null; end if;
  if r.status <> 'cancelled' then
    if r.status not in ('pending', 'confirmed') or (r.day + r.at_time) at time zone 'Europe/Madrid' <= now() then return jsonb_build_object('error', 'inactive'); end if;
    update public.restaurant_reservations set status = 'cancelled' where id = r.id;
  end if;
  return public.restaurant_reservation_public_view(r.id);
end
$$;

revoke all on function public.restaurant_reminder_due(date, time, integer), public.restaurant_reminder_plan(bigint), public.restaurant_reminder_on_status(),
  public.restaurant_reminder_row(bigint), public.restaurant_reminder_panel(uuid, uuid), public.restaurant_reminder_save(uuid, uuid, boolean, integer),
  public.restaurant_reservation_cancel(uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_reminder_panel(uuid, uuid), public.restaurant_reminder_save(uuid, uuid, boolean, integer),
  public.restaurant_reservation_cancel(uuid, text) to service_role;
commit;

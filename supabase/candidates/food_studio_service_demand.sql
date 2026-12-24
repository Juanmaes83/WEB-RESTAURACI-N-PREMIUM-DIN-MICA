-- Servicios en desarrollo (23/12/2026, orden de Juan). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
--
-- Mide la demanda de servicios que Food Studio aún no ofrece, y solo de dos formas:
-- · clic: el profesional pulsa «Contacta con nuestro equipo técnico» en una ficha. Se guarda el servicio y la hora.
--   Nada más: ni usuario, ni local, ni IP, ni huella del navegador.
-- · contacto: el profesional, con su sesión, marca el consentimiento y envía. Se guarda su usuario (el equipo le escribe
--   al correo de su cuenta), el local solo si es el dueño, una nota opcional y la hora del consentimiento.
--   Un contacto por usuario y servicio (repetir actualiza la nota). Se borra a los 180 días.
-- · Solo el servidor (service_role) escribe y lee. Ni anon ni authenticated tienen acceso.
-- · Para leerla: select * from public.service_demand_summary();

create table public.food_studio_service_demand (
  id uuid primary key default gen_random_uuid(),
  service text not null check (service ~ '^[a-z0-9-]{3,40}$'),
  kind text not null check (kind in ('clic','contacto')),
  user_id uuid references auth.users(id) on delete cascade,
  project_id uuid references public.restaurant_projects(id) on delete set null,
  note text check (note is null or char_length(note) <= 500),
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint food_studio_service_demand_shape check (
    (kind = 'clic' and user_id is null and project_id is null and note is null and consent_at is null)
    or (kind = 'contacto' and user_id is not null and consent_at is not null)
  )
);
create unique index food_studio_service_demand_contact_once
  on public.food_studio_service_demand (user_id, service) where kind = 'contacto';

alter table public.food_studio_service_demand enable row level security;
revoke all on table public.food_studio_service_demand from public, anon, authenticated;

create function public.service_demand_add(p_service text, p_kind text, p_user uuid default null,
                                          p_project uuid default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.food_studio_service_demand where kind = 'contacto' and created_at < now() - interval '180 days';
  if p_kind = 'clic' then
    insert into public.food_studio_service_demand (service, kind) values (p_service, 'clic');
    return jsonb_build_object('status', 201, 'ok', true);
  end if;
  if p_kind <> 'contacto' or p_user is null then
    return jsonb_build_object('status', 422, 'ok', false, 'reason', 'invalid');
  end if;
  insert into public.food_studio_service_demand (service, kind, user_id, project_id, note, consent_at)
  values (p_service, 'contacto', p_user, p_project, nullif(btrim(p_note), ''), now())
  on conflict (user_id, service) where kind = 'contacto' do update
    set note = coalesce(excluded.note, public.food_studio_service_demand.note),
        project_id = coalesce(excluded.project_id, public.food_studio_service_demand.project_id),
        consent_at = now();
  return jsonb_build_object('status', 201, 'ok', true);
end $$;

create function public.service_demand_summary()
returns table (service text, clics bigint, contactos bigint)
language sql stable security definer set search_path = '' as $$
  select d.service, count(*) filter (where d.kind = 'clic'), count(*) filter (where d.kind = 'contacto')
  from public.food_studio_service_demand d group by d.service order by 2 desc, 1
$$;

revoke all on function public.service_demand_add(text, text, uuid, uuid, text), public.service_demand_summary()
  from public, anon, authenticated;
grant execute on function public.service_demand_add(text, text, uuid, uuid, text), public.service_demand_summary()
  to service_role;

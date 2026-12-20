-- Dominio y hosting · fase 0: web publicada visible en público y enrutado por dominio (modo de prueba).
-- · restaurant_site_hosts: dominio → restaurante. mode 'test' (fase 0) o 'live' (cuando se compren dominios, fase 3).
-- · site_for_host y site_publication: solo service_role (middleware y /api/quotes action 'site').
--   Solo sale la ÚLTIMA versión PUBLICADA; nunca el borrador.
create table public.restaurant_site_hosts (
  host text primary key check (host = lower(host) and host ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$' and host !~ '^www\.'),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  mode text not null default 'test' check (mode in ('test', 'live')),
  created_at timestamptz not null default now()
);
create index restaurant_site_hosts_project_idx on public.restaurant_site_hosts (project_id);
alter table public.restaurant_site_hosts enable row level security;
revoke all on public.restaurant_site_hosts from public, anon, authenticated;

create function public.site_for_host(p_host text)
returns uuid language sql stable security definer set search_path = '' as $$
  select h.project_id from public.restaurant_site_hosts h
  where h.host = regexp_replace(lower(split_part(coalesce(p_host, ''), ':', 1)), '^www\.', '')
    and exists (select 1 from public.restaurant_preview_publications p where p.project_id = h.project_id)
$$;

create function public.site_publication(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('projectId', p.project_id, 'version', p.draft_version, 'snapshot', p.snapshot)
  from public.restaurant_preview_publications p where p.project_id = p_restaurant
  order by p.draft_version desc limit 1
$$;

revoke all on function public.site_for_host(text), public.site_publication(uuid) from public, anon, authenticated;
grant execute on function public.site_for_host(text), public.site_publication(uuid) to service_role;

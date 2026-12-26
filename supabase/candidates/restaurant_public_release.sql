-- 05. Solo ensayo aislado. Activación exclusiva del operador por local.
create table public.restaurant_public_release (
  project_id uuid primary key references public.restaurant_projects(id),
  publication_id uuid not null references public.restaurant_preview_publications(id),
  enabled boolean not null default false
);
alter table public.restaurant_public_release enable row level security;
revoke all on public.restaurant_public_release from public, anon, authenticated;

-- Nunca devolver el snapshot, rutas privadas, contactos ni campos de ensayo.
create function public.restaurant_public_menu(local_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('revision', p.draft_version, 'dishes',
    coalesce((
      select jsonb_agg(jsonb_build_object('name', d->>'name', 'price', d->>'price') order by pos)
      from jsonb_array_elements(p.snapshot #> '{menu,dishes}') with ordinality as items(d,pos)
      where jsonb_typeof(d->'name')='string'
        and jsonb_typeof(d->'price') in ('number','string')
    ), '[]'::jsonb))
  from public.restaurant_public_release r
  join public.restaurant_preview_publications p
    on p.id=r.publication_id and p.project_id=r.project_id
  where r.enabled and r.project_id=local_id
$$;
revoke all on function public.restaurant_public_menu(uuid) from public, anon, authenticated;
grant execute on function public.restaurant_public_menu(uuid) to anon, authenticated;

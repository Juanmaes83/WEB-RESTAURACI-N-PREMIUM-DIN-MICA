-- C45 · «Quién ve qué»: el equipo entra en el Studio del ordenador, cada uno con lo suyo. CANDIDATO: no está en ninguna base.
-- Usa los papeles que ya existen (staff_roles, los mismos del Studio del móvil y de la cocina). No crea una segunda lista de personas
-- y no necesita restaurant_project_roles_reviewed. Todo se suma: ninguna regla de hoy cambia. Se puede repetir.
-- Dueño: igual que siempre. Encargado: edita y borra. Editor: edita, sin tocar nombre, marca ni reseñas y sin borrar platos.
-- Cocina y atención: abren una copia sin existencias ni lotes, y no guardan nada. Publicar sigue siendo solo del dueño.
-- Ver docs/QUIEN-VE-QUE.md

create or replace function public.studio_papel(p_project uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then null
    when exists (select 1 from public.restaurant_projects where id = p_project and owner_id = auth.uid()) then 'owner'
    else (select role from public.staff_roles where restaurant_id = p_project and user_id = auth.uid() and role <> 'owner'
          order by array_position(array['manager','editor','kitchen','attention'], role) limit 1) end
$$;

drop policy if exists restaurant_projects_select_equipo on public.restaurant_projects;
create policy restaurant_projects_select_equipo on public.restaurant_projects
  for select to authenticated using ((select public.studio_papel(id)) in ('manager','editor'));

drop policy if exists restaurant_projects_update_equipo on public.restaurant_projects;
create policy restaurant_projects_update_equipo on public.restaurant_projects
  for update to authenticated using ((select public.studio_papel(id)) in ('manager','editor'))
  with check ((select public.studio_papel(id)) in ('manager','editor'));

-- Lo que un editor no puede tocar se queda como estaba, aunque la petición venga hecha a mano.
create or replace function public.studio_papel_guarda()
returns trigger language plpgsql security definer set search_path = '' as $$
declare papel text; ficha jsonb;
begin
  -- el servidor (Studio del móvil) ya decide por su cuenta y no trae sesión de persona
  if auth.uid() is null or old.owner_id = auth.uid() then return new; end if;
  papel := public.studio_papel(old.id);
  if papel is distinct from 'editor' then return new; end if;
  if exists (select 1 from jsonb_array_elements(old.snapshot #> '{menu,dishes}') a
             where a->>'id' is not null and not exists (
               select 1 from jsonb_array_elements(case when jsonb_typeof(new.snapshot #> '{menu,dishes}') = 'array'
                 then new.snapshot #> '{menu,dishes}' else '[]' end) b where b->>'id' = a->>'id')) then
    raise exception using errcode = '42501', message = 'An editor cannot delete dishes';
  end if;
  new.name := old.name;
  new.snapshot := jsonb_set(new.snapshot, '{brand}', coalesce(old.snapshot->'brand', '{}'));
  if jsonb_typeof(new.snapshot->'modules') = 'object' then
    foreach papel in array array['brandKit','reviews'] loop
      ficha := old.snapshot->'modules'->papel;
      new.snapshot := case when ficha is null then new.snapshot #- array['modules', papel]
        else jsonb_set(new.snapshot, array['modules', papel], ficha) end;
    end loop;
  end if;
  return new;
end;
$$;
drop trigger if exists restaurant_projects_papel on public.restaurant_projects;
create trigger restaurant_projects_papel before update on public.restaurant_projects
  for each row execute function public.studio_papel_guarda();

-- Las fotos privadas del borrador: las ve todo el equipo; las sube quien edita.
drop policy if exists restaurant_draft_objects_read_equipo on storage.objects;
create policy restaurant_draft_objects_read_equipo on storage.objects
  for select to authenticated using (
    bucket_id = 'restaurant-drafts'
    and case when name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f-]{36}$'
      then public.studio_papel((storage.foldername(name))[1]::uuid) is not null else false end);
drop policy if exists restaurant_draft_objects_create_equipo on storage.objects;
create policy restaurant_draft_objects_create_equipo on storage.objects
  for insert to authenticated with check (
    bucket_id = 'restaurant-drafts'
    and case when name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f-]{36}$'
      then public.studio_papel((storage.foldername(name))[1]::uuid) in ('manager','editor') else false end);

-- Abrir y listar para todo el equipo. Cocina y atención no reciben existencias, avisos ni lotes de la bodega.
create or replace function public.restaurant_studio_open(p_project uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare papel text := public.studio_papel(p_project); p public.restaurant_projects; s jsonb;
begin
  if papel is null then return null; end if;
  select * into p from public.restaurant_projects where id = p_project;
  s := p.snapshot;
  if papel in ('kitchen','attention') and jsonb_typeof(s #> '{modules,cellar,wines}') = 'array' then
    s := jsonb_set(s, '{modules,cellar,wines}', (select coalesce(jsonb_agg(case when jsonb_typeof(w) = 'object'
      then w - 'stock' - 'low' - 'lots' else w end order by n), '[]')
      from jsonb_array_elements(s #> '{modules,cellar,wines}') with ordinality x(w, n)));
  end if;
  return jsonb_build_object('role', papel, 'id', p.id, 'owner_id', p.owner_id, 'name', p.name, 'version', p.version, 'snapshot', s);
end;
$$;

create or replace function public.restaurant_studio_places()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'created_at', x.created_at, 'updated_at', x.updated_at,
    'role', public.studio_papel(x.id)) order by x.updated_at desc), '[]')
  from (select p.* from public.restaurant_projects p
        where exists (select 1 from public.staff_roles s where s.restaurant_id = p.id and s.user_id = auth.uid())
          and not coalesce((auth.jwt()->>'is_anonymous')::boolean, false)
        order by p.updated_at desc limit 50) x
$$;

revoke all on function public.studio_papel(uuid), public.studio_papel_guarda(), public.restaurant_studio_open(uuid),
  public.restaurant_studio_places() from public, anon, authenticated;
grant execute on function public.studio_papel(uuid), public.restaurant_studio_open(uuid), public.restaurant_studio_places() to authenticated;

-- Reversión de restaurant_project_roles_reviewed.up.sql. Devuelve el sandbox al estado de los migrations
-- 20261209185643 y 20261209190000. Se pierden las filas de miembros, el historial de revisiones y published_by.
-- Antes de ejecutarla, ningún miembro conserva acceso: quedan solo los propietarios.
create or replace function public.restaurant_publish_preview(target_id uuid, expected_version integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  draft public.restaurant_projects%rowtype;
  publication_id uuid;
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then
    raise exception using errcode = '42501', message = 'A restaurant account is required';
  end if;

  select * into draft from public.restaurant_projects
    where id = target_id and owner_id = auth.uid()
    for update;
  if not found then
    raise exception using errcode = '42501', message = 'Restaurant project unavailable';
  end if;

  select id into publication_id from public.restaurant_preview_publications
    where project_id = target_id and draft_version = expected_version;
  if found then return publication_id; end if;
  if draft.version <> expected_version then
    raise exception using errcode = '40001', message = 'Restaurant draft version conflict';
  end if;

  if exists (
    select 1
      from (
        select value->>'cloudPath' as path from pg_catalog.jsonb_each(draft.snapshot->'media')
        union all
        select value->>'cloudPath' as path from pg_catalog.jsonb_array_elements(draft.snapshot #> '{menu,dishes}')
      ) refs
      where refs.path is not null and (
        pg_catalog.split_part(refs.path, '/', 1) <> target_id::text
        or not exists (
          select 1 from storage.objects o where o.bucket_id = 'restaurant-drafts' and o.name = refs.path
        )
      )
  ) then
    raise exception using errcode = '22023', message = 'Published media must exist in the restaurant project';
  end if;

  insert into public.restaurant_preview_publications (project_id, draft_version, snapshot)
    values (target_id, expected_version, draft.snapshot || '{"status":"published"}'::jsonb)
    returning id into publication_id;
  return publication_id;
end;
$$;
alter table public.restaurant_preview_publications drop column published_by;

drop policy restaurant_draft_objects_create on storage.objects;
create policy restaurant_draft_objects_create on storage.objects
  for insert to authenticated with check (
    bucket_id = 'restaurant-drafts'
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}$'
    and exists (
      select 1 from public.restaurant_projects p
      where p.id::text = (storage.foldername(objects.name))[1]
    )
  );

drop policy restaurant_project_members_read on public.restaurant_project_members;
drop policy restaurant_projects_select_member on public.restaurant_projects;
drop policy restaurant_projects_update_editor on public.restaurant_projects;
create policy restaurant_projects_select_own on public.restaurant_projects
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
  );
create policy restaurant_projects_update_own on public.restaurant_projects
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
  )
  with check (
    owner_id = (select auth.uid())
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
  );

drop function public.restaurant_set_project_member(uuid,uuid,text);
drop function public.restaurant_can_publish(uuid);
drop function public.restaurant_can_edit(uuid);
drop function public.restaurant_can_read(uuid);
drop table public.restaurant_project_members;

drop trigger restaurant_log_revision on public.restaurant_projects;
drop function public.restaurant_log_revision();
drop table public.restaurant_revision_log;

-- Reviewed candidate · applied ONLY to sandbox 'Restaurant Preview' (rvkfzqdyjclfmnxwmuga) on 21/12/2026 as
-- migration restaurant_project_roles_reviewed. NOT applied to Production.
-- Equivale a candidates/restaurant_revision_log.sql + candidates/restaurant_project_roles.sql, en ese orden
-- (el historial primero: su política lee restaurant_projects y hereda así los permisos de lectura).
-- Revisado el 21/12/2026 contra el esquema real del sandbox: nombres de políticas, función de publicación y
-- columnas coinciden con los migrations 20261209185643 y 20261209190000. Reversión: .down.sql.
-- Aplicar como una sola migración con nombre; antes, copia del esquema y ensayo en PGlite (tests/restaurant-roles-migration-pg.mjs).

create table public.restaurant_revision_log (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  version integer not null,
  actor_id uuid,
  changed_at timestamptz not null default statement_timestamp(),
  menu_changed boolean not null,
  modules_changed boolean not null,
  primary key(project_id,version)
);
alter table public.restaurant_revision_log enable row level security;
revoke all on table public.restaurant_revision_log from public, anon, authenticated;
grant select on table public.restaurant_revision_log to authenticated;
create policy revision_owner on public.restaurant_revision_log for select to authenticated
  using (exists (select 1 from public.restaurant_projects p where p.id=project_id));

-- Capture the session identity, never an identity from the submitted snapshot.
-- Maintenance outside Auth has a NULL actor. Never store customer data or entire snapshots.
create function public.restaurant_log_revision() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.restaurant_revision_log(project_id,version,actor_id,menu_changed,modules_changed)
    values(new.id,new.version,auth.uid(),
      tg_op='INSERT' or new.snapshot->'menu' is distinct from old.snapshot->'menu',
      tg_op='INSERT' or new.snapshot->'modules' is distinct from old.snapshot->'modules');
  return new;
end;
$$;
revoke all on function public.restaurant_log_revision() from public, anon, authenticated;
create trigger restaurant_log_revision after insert or update on public.restaurant_projects
  for each row execute function public.restaurant_log_revision();

create table public.restaurant_project_members (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('editor','publisher','editor_publisher')),
  added_at timestamptz not null default statement_timestamp(),
  added_by uuid not null references auth.users(id),
  primary key (project_id,user_id)
);
alter table public.restaurant_project_members enable row level security;
revoke all on table public.restaurant_project_members from public, anon, authenticated;
grant select on table public.restaurant_project_members to authenticated;

create function public.restaurant_can_read(target_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((auth.jwt()->>'is_anonymous')::boolean,false) and exists (
    select 1 from public.restaurant_projects p
    where p.id=target_id and (
      p.owner_id=auth.uid() or exists (
        select 1 from public.restaurant_project_members m
        where m.project_id=p.id and m.user_id=auth.uid()
      )
    )
  )
$$;
create function public.restaurant_can_edit(target_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((auth.jwt()->>'is_anonymous')::boolean,false) and exists (
    select 1 from public.restaurant_projects p
    where p.id=target_id and (
      p.owner_id=auth.uid() or exists (
        select 1 from public.restaurant_project_members m
        where m.project_id=p.id and m.user_id=auth.uid()
          and m.role in ('editor','editor_publisher')
      )
    )
  )
$$;
create function public.restaurant_can_publish(target_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((auth.jwt()->>'is_anonymous')::boolean,false) and exists (
    select 1 from public.restaurant_projects p
    where p.id=target_id and (
      p.owner_id=auth.uid() or exists (
        select 1 from public.restaurant_project_members m
        where m.project_id=p.id and m.user_id=auth.uid()
          and m.role in ('publisher','editor_publisher')
      )
    )
  )
$$;
revoke all on function public.restaurant_can_read(uuid) from public,anon;
revoke all on function public.restaurant_can_edit(uuid) from public,anon;
revoke all on function public.restaurant_can_publish(uuid) from public,anon;
grant execute on function public.restaurant_can_read(uuid) to authenticated;
grant execute on function public.restaurant_can_edit(uuid) to authenticated;
grant execute on function public.restaurant_can_publish(uuid) to authenticated;

drop policy restaurant_projects_select_own on public.restaurant_projects;
drop policy restaurant_projects_update_own on public.restaurant_projects;
create policy restaurant_projects_select_member on public.restaurant_projects
  for select to authenticated using (
    (owner_id=auth.uid() and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false))
    or public.restaurant_can_read(id)
  );
create policy restaurant_projects_update_editor on public.restaurant_projects
  for update to authenticated
  using (
    (owner_id=auth.uid() and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false))
    or public.restaurant_can_edit(id)
  )
  with check (
    (owner_id=auth.uid() and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false))
    or public.restaurant_can_edit(id)
  );

create policy restaurant_project_members_read on public.restaurant_project_members
  for select to authenticated
  using (public.restaurant_can_read(project_id));

create function public.restaurant_set_project_member(target_id uuid,target_user_id uuid,target_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) or not exists (
    select 1 from public.restaurant_projects p where p.id=target_id and p.owner_id=auth.uid()
  ) then
    raise exception using errcode='42501',message='Only the restaurant owner can manage members';
  end if;
  if target_user_id=auth.uid() then
    raise exception using errcode='22023',message='The owner role cannot be replaced';
  end if;
  if target_role is null then
    delete from public.restaurant_project_members
      where project_id=target_id and user_id=target_user_id;
  elsif target_role in ('editor','publisher','editor_publisher') then
    insert into public.restaurant_project_members(project_id,user_id,role,added_by)
      values(target_id,target_user_id,target_role,auth.uid())
      on conflict(project_id,user_id) do update
        set role=excluded.role,added_at=statement_timestamp(),added_by=auth.uid();
  else
    raise exception using errcode='22023',message='Invalid restaurant role';
  end if;
end;
$$;
revoke all on function public.restaurant_set_project_member(uuid,uuid,text) from public,anon;
grant execute on function public.restaurant_set_project_member(uuid,uuid,text) to authenticated;

-- Editors may upload draft media. Publishers receive read access through the existing
-- project and storage read policies but cannot create objects.
drop policy restaurant_draft_objects_create on storage.objects;
create policy restaurant_draft_objects_create on storage.objects
  for insert to authenticated with check (
    bucket_id='restaurant-drafts'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and case
      when name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
      then public.restaurant_can_edit((storage.foldername(objects.name))[1]::uuid)
      else false
    end
  );
alter table public.restaurant_preview_publications
  add column published_by uuid references auth.users(id);

create or replace function public.restaurant_publish_preview(target_id uuid,expected_version integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  draft public.restaurant_projects%rowtype;
  publication_id uuid;
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
      or not public.restaurant_can_publish(target_id) then
    raise exception using errcode='42501',message='Publishing permission is required';
  end if;
  select * into draft from public.restaurant_projects where id=target_id for update;
  if not found then
    raise exception using errcode='42501',message='Restaurant project unavailable';
  end if;
  select id into publication_id from public.restaurant_preview_publications
    where project_id=target_id and draft_version=expected_version;
  if found then return publication_id; end if;
  if draft.version<>expected_version then
    raise exception using errcode='40001',message='Restaurant draft version conflict';
  end if;
  if exists (
    select 1 from (
      select value->>'cloudPath' as path from pg_catalog.jsonb_each(draft.snapshot->'media')
      union all
      select value->>'cloudPath' as path from pg_catalog.jsonb_array_elements(draft.snapshot #> '{menu,dishes}')
    ) refs
    where refs.path is not null and (
      pg_catalog.split_part(refs.path,'/',1)<>target_id::text
      or not exists (
        select 1 from storage.objects o
        where o.bucket_id='restaurant-drafts' and o.name=refs.path
      )
    )
  ) then
    raise exception using errcode='22023',message='Published media must exist in the restaurant project';
  end if;
  insert into public.restaurant_preview_publications(project_id,draft_version,snapshot,published_by)
    values(target_id,expected_version,draft.snapshot || '{"status":"published"}'::jsonb,auth.uid())
    returning id into publication_id;
  return publication_id;
end;
$$;

-- Disposable database only. Supabase Auth and Storage are simulated in this transaction.
begin;
create role anon;
create role authenticated;
create schema auth;
create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb
$$;
grant usage on schema auth,storage to authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant select,insert on storage.objects to authenticated;
create function storage.foldername(text) returns text[] language sql immutable as $$
  select string_to_array($1,'/')
$$;
\ir ../migrations/20261209185643_restaurant_projects_draft_ownership.sql
\ir ../migrations/20261209190000_restaurant_preview_publications.sql
\ir ../candidates/restaurant_revision_log.sql
\ir ../candidates/restaurant_project_roles.sql

insert into auth.users values
 ('00000000-0000-4000-8000-000000000001'),
 ('00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000003'),
 ('00000000-0000-4000-8000-000000000004');
set local role authenticated;
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$
declare
  project uuid;
  subject_id uuid;
  payload jsonb := '{"schemaVersion":5,"brand":{},"content":{},"media":{},"menu":{"dishes":[{"price":"18"}]},"motion":{},"productDetail":{},"modules":{},"experiences":{},"seoGeo":{},"publish":{},"extensions":{}}';
begin
  insert into public.restaurant_projects(name,snapshot) values('Demo',payload) returning id into project;
  perform public.restaurant_set_project_member(project,'00000000-0000-4000-8000-000000000002','editor');
  perform public.restaurant_set_project_member(project,'00000000-0000-4000-8000-000000000003','publisher');

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
  insert into storage.objects(bucket_id,name) values ('restaurant-drafts',project::text||'/00000000-0000-4000-8000-000000000005');
  if not exists(select 1 from storage.objects) then raise exception 'Missing editor media'; end if;
  begin
    insert into storage.objects values ('restaurant-drafts',project::text || '/' || repeat('-',36));
    raise exception 'Invalid media name accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.restaurant_set_project_member(project,auth.uid(),'editor_publisher');
    raise exception 'Editor escalated own role';
  exception when insufficient_privilege then null;
  end;
  update public.restaurant_projects set version=2,
    snapshot=jsonb_set(jsonb_set(snapshot,'{menu,dishes,0}',
      '{"price":"19","allergens":["milk"]}'),'{modules,order}','{"unavailable":["dish-01"]}') where id=project;
  if not found then raise exception 'Editor could not update'; end if;
  if not exists(
    select 1 from public.restaurant_revision_log
    where project_id=project and version=2
      and actor_id='00000000-0000-4000-8000-000000000002' and menu_changed and modules_changed and changed_at is not null
  ) then raise exception 'Editor audit missing'; end if;
  begin
    perform public.restaurant_publish_preview(project,2);
    raise exception 'Editor published without permission';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',true);
  if not exists(select 1 from public.restaurant_projects where id=project) then
    raise exception 'Publisher cannot read';
  end if;
  update public.restaurant_projects set version=3 where id=project;
  if found then raise exception 'Publisher edited draft'; end if;
  if not exists(select 1 from storage.objects) then raise exception 'Publisher missing media'; end if;
  begin
    insert into storage.objects values ('restaurant-drafts',project::text||'/00000000-0000-4000-8000-000000000006');
    raise exception 'Publisher uploaded media';
  exception when insufficient_privilege then null;
  end;
  perform public.restaurant_publish_preview(project,2);
  if not exists(
    select 1 from public.restaurant_preview_publications
    where project_id=project and draft_version=2
      and published_by='00000000-0000-4000-8000-000000000003'
  ) then raise exception 'Publisher identity missing'; end if;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000004',true);
  if exists(select 1 from public.restaurant_projects where id=project)
     or exists(select 1 from public.restaurant_revision_log where project_id=project)
     or exists(select 1 from public.restaurant_project_members where project_id=project) then
    raise exception 'Outsider read restaurant data';
  end if;
  if exists(select 1 from storage.objects) then raise exception 'Outsider read media'; end if;
  begin
    perform public.restaurant_set_project_member(project,'00000000-0000-4000-8000-000000000004','editor');
    raise exception 'Outsider managed roles';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
  perform set_config('request.jwt.claims','{"is_anonymous":true}',true);
  if exists(select 1 from public.restaurant_projects) or exists(select 1 from storage.objects)
     or public.restaurant_can_publish(project) or public.restaurant_can_edit(project) then
    raise exception 'Anonymous session retained access';
  end if;
  begin
    perform public.restaurant_set_project_member(project,'00000000-0000-4000-8000-000000000002',null);
    raise exception 'Anonymous session changed membership';
  exception when insufficient_privilege then null;
  end;
  -- Con una sesión anónima no basta con llevar el identificador de alguien del equipo.
  for subject_id in select unnest(array[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid
  ]) loop
    perform set_config('request.jwt.claim.sub',subject_id::text,true);
    if public.restaurant_can_read(project) or public.restaurant_can_edit(project) or public.restaurant_can_publish(project)
       or exists(select 1 from public.restaurant_projects where id=project)
       or exists(select 1 from public.restaurant_project_members where project_id=project)
       or exists(select 1 from storage.objects) then
      raise exception 'Anonymous session retained access for %',subject_id;
    end if;
  end loop;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
  perform set_config('request.jwt.claims','{"is_anonymous":false}',true);
  perform public.restaurant_set_project_member(project,'00000000-0000-4000-8000-000000000002',null);
  if exists(select 1 from public.restaurant_project_members
    where project_id=project and user_id='00000000-0000-4000-8000-000000000002') then
    raise exception 'Editor revocation failed';
  end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
  if exists(select 1 from storage.objects) or exists(select 1 from public.restaurant_projects)
    or exists(select 1 from public.restaurant_revision_log) or public.restaurant_can_edit(project)
    or public.restaurant_can_publish(project) then raise exception 'Revoked editor retained access'; end if;
  update public.restaurant_projects set version=3 where id=project;
  if found then raise exception 'Revoked editor updated project'; end if;
end;
$$;
rollback;

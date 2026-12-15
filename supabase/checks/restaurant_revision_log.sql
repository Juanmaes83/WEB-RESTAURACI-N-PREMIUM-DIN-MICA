-- Disposable database only. Supabase Auth and Storage are simulated in this transaction.
begin;
create role anon;
create role authenticated;
create schema auth;
create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select current_setting('request.jwt.claim.sub',true)::uuid
$$;
create function auth.jwt() returns jsonb language sql stable as $$
  select '{"is_anonymous":false}'::jsonb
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
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$
declare
  project uuid;
  payload jsonb := '{"schemaVersion":5,"brand":{},"content":{},"media":{},"menu":{"dishes":[{"price":"18"}]},"motion":{},"productDetail":{},"modules":{},"experiences":{},"seoGeo":{},"publish":{},"extensions":{}}';
begin
  insert into public.restaurant_projects(name,snapshot) values ('Demo',payload) returning id into project;
  update public.restaurant_projects set version=2,snapshot=jsonb_set(snapshot,'{menu,dishes,0,price}','"19"') where id=project;
  if (select count(*) from public.restaurant_revision_log where project_id=project)<>2 or
    not exists(select 1 from public.restaurant_revision_log where version=2 and actor_id=auth.uid()
      and menu_changed and not modules_changed and changed_at is not null) then
    raise exception 'Missing or incorrect audit entry';
  end if;
  begin
    delete from public.restaurant_revision_log;
    raise exception 'Client changed history';
  exception when insufficient_privilege then null;
  end;
  perform public.restaurant_publish_preview(project,2);
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
  if exists(select from public.restaurant_revision_log) then raise exception 'Cross-account history'; end if;
  begin
    perform public.restaurant_publish_preview(project,2);
    raise exception 'Non-owner published a draft';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;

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

\ir ../candidates/restaurant_public_release.sql
insert into auth.users values ('00000000-0000-4000-8000-000000000001');
set local role authenticated;
select set_config('request.jwt.claims','{"is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
insert into public.restaurant_projects(name,snapshot)
select label, '{"schemaVersion":5,"brand":{},"content":{},"media":{},"menu":{"dishes":[{"name":"Sopa","price":"18","note":"privado"}]},"motion":{},"productDetail":{},"modules":{},"experiences":{},"seoGeo":{},"publish":{},"extensions":{}}'
from (values ('Uno'),('Dos')) as locales(label);
select id as local_id, public.restaurant_publish_preview(id,1) as first_id
from public.restaurant_projects where name='Uno' \gset
select id as other_id from public.restaurant_projects where name='Dos' \gset
update public.restaurant_projects set version=2,
  snapshot=jsonb_set(snapshot,'{menu,dishes,0,price}','"22"') where id=:'local_id';
select public.restaurant_publish_preview(:'local_id',2) as second_id \gset
reset role;
insert into public.restaurant_public_release(project_id,publication_id)
values (:'local_id',:'first_id');
create function pg_temp.verify_menu(target uuid, expected jsonb) returns void language plpgsql as $$
begin
  if current_user <> 'anon' or public.restaurant_public_menu(target) is distinct from expected then
    raise exception 'Unexpected menu';
  end if;
end $$;
set local role anon;
select pg_temp.verify_menu(:'local_id',null);
do $$
begin
  if has_table_privilege('public.restaurant_projects','select')
    or has_table_privilege('public.restaurant_preview_publications','select')
    or has_table_privilege('public.restaurant_revision_log','select')
    or has_table_privilege('public.restaurant_public_release','insert,update,delete,select')
    then raise exception 'Excess anonymous permissions'; end if;
end $$;
reset role;
update public.restaurant_public_release set enabled=true;
\set original '{"revision":1,"dishes":[{"name":"Sopa","price":"18"}]}'
set local role anon;
select pg_temp.verify_menu(:'local_id',:'original');
select pg_temp.verify_menu(:'other_id',null);
reset role;
update public.restaurant_public_release set publication_id=:'second_id';
set local role anon;
select pg_temp.verify_menu(:'local_id','{"revision":2,"dishes":[{"name":"Sopa","price":"22"}]}');
reset role;
update public.restaurant_public_release set publication_id=:'first_id';
set local role anon;
select pg_temp.verify_menu(:'local_id',:'original');
reset role;
update public.restaurant_public_release set enabled=false;
set local role anon;
select pg_temp.verify_menu(:'local_id',null);
rollback;

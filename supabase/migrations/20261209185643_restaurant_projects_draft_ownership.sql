-- Draft projects owned by the authenticated account.
-- A client compares against version N and requests version N + 1 on write.
create table public.restaurant_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  version integer not null default 1 check (version >= 1),
  snapshot jsonb not null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp()
);

create index restaurant_projects_owner_updated_idx
  on public.restaurant_projects (owner_id, updated_at desc, id);

alter table public.restaurant_projects enable row level security;

-- Remove default Data API grants, then grant the columns needed by the editor.
revoke all on public.restaurant_projects from public, anon, authenticated;
grant select on public.restaurant_projects to authenticated;
grant insert (name, snapshot) on public.restaurant_projects to authenticated;
grant update (name, snapshot, version) on public.restaurant_projects to authenticated;

create policy restaurant_projects_select_own on public.restaurant_projects
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
  );

create policy restaurant_projects_insert_own on public.restaurant_projects
  for insert to authenticated
  with check (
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

create function public.restaurant_projects_validate_draft()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  namespace text;
begin
  if tg_op = 'UPDATE' then
    if new.version <> old.version + 1 then
      raise exception using
        errcode = '40001',
        message = 'Restaurant draft version conflict';
    end if;
    if new.id <> old.id or new.owner_id <> old.owner_id or new.created_at <> old.created_at then
      raise exception using
        errcode = '22023',
        message = 'Restaurant draft identity is immutable';
    end if;
  end if;

  new.name := btrim(new.name);
  new.updated_at := pg_catalog.statement_timestamp();

  if new.snapshot is null
      or pg_catalog.jsonb_typeof(new.snapshot) is distinct from 'object'
      or new.snapshot->'schemaVersion' is distinct from '5'::jsonb
      or new.snapshot ? 'config'
      or pg_catalog.octet_length(new.snapshot::text) > 1048576 then
    raise exception using
      errcode = '22023',
      message = 'Expected a canonical schema v5 draft of at most 1 MiB';
  end if;

  foreach namespace in array array[
    'brand', 'content', 'media', 'menu', 'motion', 'productDetail',
    'modules', 'experiences', 'seoGeo', 'publish', 'extensions'
  ] loop
    if pg_catalog.jsonb_typeof(new.snapshot->namespace) is distinct from 'object' then
      raise exception using
        errcode = '22023',
        message = 'Invalid restaurant draft namespace: ' || namespace;
    end if;
  end loop;

  if pg_catalog.jsonb_typeof(new.snapshot #> '{menu,dishes}') is distinct from 'array' then
    raise exception using errcode = '22023', message = 'Expected menu.dishes as an array';
  end if;

  -- Draft identity, ownership and revision are authoritative in the row.
  new.snapshot := new.snapshot || pg_catalog.jsonb_build_object(
    'projectId', new.id,
    'ownerId', new.owner_id,
    'name', new.name,
    'status', 'draft',
    'version', new.version,
    'createdAt', new.created_at,
    'updatedAt', new.updated_at
  );
  return new;
end;
$$;

revoke all on function public.restaurant_projects_validate_draft() from public, anon, authenticated;

create trigger restaurant_projects_validate_draft
  before insert or update on public.restaurant_projects
  for each row execute function public.restaurant_projects_validate_draft();

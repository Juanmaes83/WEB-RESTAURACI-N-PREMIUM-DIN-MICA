-- Apply only to the dedicated Restaurant Preview sandbox.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('restaurant-drafts', 'restaurant-drafts', false, 52428800,
        array['image/jpeg','image/png','image/webp','image/avif','image/gif','video/mp4','video/webm']);

-- Projects, published snapshots and draft media all remain account-scoped in Preview.
-- Objects are append-only because published versions may still reference them.
create policy restaurant_draft_objects_read on storage.objects
  for select to authenticated using (
    bucket_id = 'restaurant-drafts'
    and exists (
      select 1 from public.restaurant_projects p
      where p.id::text = (storage.foldername(objects.name))[1]
    )
  );

create policy restaurant_draft_objects_create on storage.objects
  for insert to authenticated with check (
    bucket_id = 'restaurant-drafts'
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}$'
    and exists (
      select 1 from public.restaurant_projects p
      where p.id::text = (storage.foldername(objects.name))[1]
    )
  );

create table public.restaurant_preview_publications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  draft_version integer not null,
  snapshot jsonb not null,
  published_at timestamptz not null default statement_timestamp(),
  unique (project_id, draft_version)
);

alter table public.restaurant_preview_publications enable row level security;
revoke all on public.restaurant_preview_publications from public, anon, authenticated;
grant select on public.restaurant_preview_publications to authenticated;

create policy restaurant_preview_publications_read on public.restaurant_preview_publications
  for select to authenticated using (
    exists (select 1 from public.restaurant_projects p where p.id = project_id)
  );

-- Copy the exact saved revision. Repeating the request for that revision returns
-- the same publication, including after a lost response.
create function public.restaurant_publish_preview(target_id uuid, expected_version integer)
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

revoke all on function public.restaurant_publish_preview(uuid, integer) from public, anon, authenticated;
grant execute on function public.restaurant_publish_preview(uuid, integer) to authenticated;

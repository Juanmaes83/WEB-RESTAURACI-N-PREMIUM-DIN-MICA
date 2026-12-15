-- Candidate only. Validate on a disposable database before promoting to migrations.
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

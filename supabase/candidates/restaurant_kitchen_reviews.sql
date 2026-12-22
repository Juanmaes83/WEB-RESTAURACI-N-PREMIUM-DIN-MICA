-- Only for disposable acceptance databases. No changes to the publication RPC.
create table public.restaurant_kitchen_reviews (
  seq bigint generated always as identity primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  draft_version integer not null check (draft_version>0),
  dish_id text not null check (length(btrim(dish_id)) between 1 and 150),
  actor_id uuid not null default auth.uid() references auth.users(id),
  reviewed_at timestamptz not null default clock_timestamp(),
  approved boolean not null,
  allergens text[] not null,
  traces text[] not null,
  diets text[] not null,
  check (array_position(allergens,null) is null and array_position(traces,null) is null and array_position(diets,null) is null),
  check (allergens || traces <@ array['Gluten','Crustáceos','Huevos','Pescado','Cacahuetes','Soja','Leche','Frutos de cáscara','Apio','Mostaza','Sésamo','Sulfitos','Altramuces','Moluscos']),
  check (diets <@ array['Vegetariana','Vegana'])
);
create index kitchen_reviews_latest on public.restaurant_kitchen_reviews(project_id,draft_version,dish_id,seq desc);
alter table public.restaurant_kitchen_reviews enable row level security;
revoke all on public.restaurant_kitchen_reviews from public,anon,authenticated;
grant insert(project_id,draft_version,dish_id,approved,allergens,traces,diets) on public.restaurant_kitchen_reviews to authenticated;
grant select on public.restaurant_kitchen_reviews to authenticated;
create policy kitchen_review_owner_read on public.restaurant_kitchen_reviews for select to authenticated using (
  exists(select 1 from public.restaurant_projects p where p.id=project_id and p.owner_id=auth.uid())
);
create policy kitchen_review_owner_write on public.restaurant_kitchen_reviews for insert to authenticated with check (
  actor_id=auth.uid() and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
  and exists (
    select 1 from public.restaurant_projects p
    where p.id=project_id and p.owner_id=auth.uid() and p.version=draft_version
      and (select count(*)=1 and bool_and(not approved or
        coalesce(nullif(btrim(d->>'ingredients'),''),nullif(btrim(d->>'recipe'),'')) is not null)
        from jsonb_array_elements(p.snapshot #> '{menu,dishes}') d where d->>'id'=dish_id)
  )
);
-- Select the last decision before filtering. A withdrawal must supersede approval.
create function public.restaurant_kitchen_public(p_project uuid,p_version integer)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',r.dish_id,'date',r.reviewed_at,'contains',r.allergens,'traces',r.traces,'diets',r.diets)
    order by r.dish_id) filter(where r.approved),'[]'::jsonb)
  from (
    select distinct on (dish_id) dish_id,approved,reviewed_at,allergens,traces,diets
    from public.restaurant_kitchen_reviews
    where project_id=p_project and draft_version=p_version and exists (
      select 1 from public.restaurant_preview_publications p
      where p.project_id=p_project and p.draft_version=p_version)
    order by dish_id,seq desc
  ) r
$$;
revoke all on function public.restaurant_kitchen_public(uuid,integer) from public,anon,authenticated;
grant execute on function public.restaurant_kitchen_public(uuid,integer) to service_role;

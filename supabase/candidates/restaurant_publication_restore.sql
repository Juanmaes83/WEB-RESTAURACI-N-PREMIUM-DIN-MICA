-- V6 · Volver a una versión anterior de la web (30/12/2026). CANDIDATA: no se aplica a Producción sin orden de Juan.
--
-- Volver atrás es publicar otra vez, con número nuevo, lo que se publicó aquel día. Así todo lo que lee «la última publicada»
-- (la web, el precio del pedido, los QR, la carta de cocina) cambia a la vez, y no hace falta tocar ninguna función que ya existe.
-- · El borrador no se toca: conserva lo que el local tenía a medias. Solo avanza su número, para no chocar con la versión recuperada.
-- · Lo agotado hoy sigue agotado: esa lista es del día, no de la versión.
-- · Nada se borra: la versión retirada sigue en la lista y se puede volver a ella.
-- · Puede quien puede publicar: el dueño y, si están los permisos del equipo, quien los tenga.
create table public.restaurant_publication_restores (
  publication_id uuid primary key references public.restaurant_preview_publications(id) on delete cascade,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  source_id uuid not null references public.restaurant_preview_publications(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default statement_timestamp()
);
create index restaurant_publication_restores_project_idx on public.restaurant_publication_restores (project_id);
alter table public.restaurant_publication_restores enable row level security;
revoke all on public.restaurant_publication_restores from public, anon, authenticated;
grant select (publication_id, project_id, source_id, created_at) on public.restaurant_publication_restores to authenticated;
create policy restaurant_publication_restores_read on public.restaurant_publication_restores
  for select to authenticated using (exists (select 1 from public.restaurant_projects p where p.id = project_id));

-- p_live: la publicada que tenía delante quien pulsa. p_draft: el número de su borrador. Si algo se movió, no se hace nada.
create function public.restaurant_publication_restore(p_project uuid, p_source uuid, p_live uuid, p_draft integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  draft public.restaurant_projects%rowtype;
  live public.restaurant_preview_publications%rowtype;
  source public.restaurant_preview_publications%rowtype;
  allowed boolean;
  next_snapshot jsonb;
  sold_out jsonb;
  created uuid;
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then
    raise exception using errcode = '42501', message = 'A restaurant account is required';
  end if;
  select * into draft from public.restaurant_projects where id = p_project for update;
  allowed := found and draft.owner_id = auth.uid();
  if not allowed and draft.id is not null and to_regprocedure('public.restaurant_can_publish(uuid)') is not null then
    execute 'select public.restaurant_can_publish($1)' into allowed using p_project;
  end if;
  if allowed is not true then
    raise exception using errcode = '42501', message = 'Restaurant project unavailable';
  end if;

  select * into source from public.restaurant_preview_publications where id = p_source and project_id = p_project;
  if not found then return jsonb_build_object('result', 'missing'); end if;
  select * into live from public.restaurant_preview_publications where project_id = p_project order by draft_version desc limit 1;
  -- la misma orden dos veces (se cortó la respuesta): ya está hecho
  if exists (select 1 from public.restaurant_publication_restores r where r.publication_id = live.id and r.source_id = p_source) and live.id <> p_live then
    return jsonb_build_object('result', 'done', 'publication', live.id, 'version', live.draft_version, 'draft', draft.version, 'repeat', true);
  end if;
  if live.id <> p_live then return jsonb_build_object('result', 'live'); end if;
  if live.id = p_source then return jsonb_build_object('result', 'same'); end if;
  if draft.version <> p_draft then return jsonb_build_object('result', 'draft'); end if;

  -- dos números: uno es la versión recuperada; el otro, el borrador, que sigue pudiéndose publicar
  update public.restaurant_projects set version = version + 1 where id = p_project;
  update public.restaurant_projects set version = version + 1 where id = p_project;

  sold_out := live.snapshot #> '{modules,order,unavailable}';
  next_snapshot := source.snapshot;
  if jsonb_typeof(next_snapshot #> '{modules,order}') = 'object' then
    next_snapshot := jsonb_set(next_snapshot, '{modules,order,unavailable}', coalesce(sold_out, '[]'));
  elsif jsonb_typeof(sold_out) = 'array' and jsonb_array_length(sold_out) > 0 then
    next_snapshot := jsonb_set(next_snapshot, '{modules,order}', jsonb_build_object('unavailable', sold_out));
  end if;
  insert into public.restaurant_preview_publications (project_id, draft_version, snapshot)
    values (p_project, draft.version + 1, next_snapshot || jsonb_build_object('status', 'published', 'version', draft.version + 1))
    returning id into created;
  insert into public.restaurant_publication_restores (publication_id, project_id, source_id, actor_id)
    values (created, p_project, p_source, auth.uid());
  return jsonb_build_object('result', 'done', 'publication', created, 'version', draft.version + 1, 'draft', draft.version + 2);
end;
$$;
revoke all on function public.restaurant_publication_restore(uuid, uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.restaurant_publication_restore(uuid, uuid, uuid, integer) to authenticated;

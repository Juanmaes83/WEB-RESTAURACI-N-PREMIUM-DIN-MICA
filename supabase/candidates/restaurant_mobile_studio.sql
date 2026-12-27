-- Studio móvil (27/12/2026). CANDIDATA: no se aplica a Producción sin orden de Juan.
--
-- El móvil edita el MISMO borrador que el ordenador (restaurant_projects), con el mismo número de versión.
-- · El navegador no llama a estas funciones: solo el servidor (service_role), que comprueba sesión y rol.
-- · Un registro por envío: quién, con qué rol, qué había y qué hay. Con eso se deshace.
-- · Repetir el mismo envío (mala conexión) no lo aplica dos veces: el identificador lo pone el móvil.
-- · Sin datos de clientes: solo contenido de la web.

create table public.restaurant_mobile_log (
  op uuid primary key,
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  role text not null check (role in ('owner','manager','editor')),
  kind text not null check (kind in ('cambio','deshacer','publicar')),
  version integer not null check (version >= 1),
  changes jsonb not null default '[]' check (jsonb_typeof(changes) = 'array' and octet_length(changes::text) <= 262144),
  undoes uuid references public.restaurant_mobile_log(op) on delete set null,
  created_at timestamptz not null default now()
);
create index restaurant_mobile_log_project_idx on public.restaurant_mobile_log (project_id, created_at desc);
create unique index restaurant_mobile_log_undoes_idx on public.restaurant_mobile_log (undoes) where undoes is not null;
alter table public.restaurant_mobile_log enable row level security;
revoke all on public.restaurant_mobile_log from public, anon, authenticated;

/* locales de una cuenta: los suyos y los de su equipo */
create function public.restaurant_mobile_places(p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name) order by x.updated_at desc), '[]')
  from (select p.id, p.name, p.updated_at from public.restaurant_projects p
        where p.owner_id = p_user or exists (select 1 from public.staff_roles s where s.restaurant_id = p.id and s.user_id = p_user)
        order by p.updated_at desc limit 50) x
$$;

/* el borrador, lo publicado y, si el envío ya entró, su versión */
create function public.restaurant_mobile_open(p_project uuid, p_op uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', p.name, 'version', p.version, 'updatedAt', p.updated_at, 'snapshot', p.snapshot,
    'done', (select l.version from public.restaurant_mobile_log l where l.op = p_op and l.project_id = p.id),
    'published', (select jsonb_build_object('id', x.id, 'version', x.draft_version, 'at', x.published_at)
      from public.restaurant_preview_publications x where x.project_id = p.id order by x.draft_version desc limit 1))
  from public.restaurant_projects p where p.id = p_project
$$;

create function public.restaurant_mobile_save(p_project uuid, p_actor uuid, p_role text, p_op uuid, p_expected integer,
  p_snapshot jsonb, p_name text, p_changes jsonb, p_media jsonb default '[]', p_undoes uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  cur integer;
  prev public.restaurant_mobile_log;
begin
  select version into cur from public.restaurant_projects where id = p_project for update;
  if not found then return null; end if;
  select * into prev from public.restaurant_mobile_log where op = p_op;
  if found then
    if prev.project_id <> p_project or prev.actor_id is distinct from p_actor then return jsonb_build_object('result', 'op'); end if;
    return jsonb_build_object('result', 'same', 'version', prev.version);
  end if;
  if p_undoes is not null and exists (select 1 from public.restaurant_mobile_log where undoes = p_undoes) then
    return jsonb_build_object('result', 'undone');
  end if;
  if cur <> p_expected then return jsonb_build_object('result', 'conflict', 'version', cur); end if;
  if exists (select 1 from jsonb_array_elements_text(p_media) m(path)
      where split_part(m.path, '/', 1) <> p_project::text
        or not exists (select 1 from storage.objects o where o.bucket_id = 'restaurant-drafts' and o.name = m.path)) then
    return jsonb_build_object('result', 'media');
  end if;
  update public.restaurant_projects set snapshot = p_snapshot, name = p_name, version = version + 1 where id = p_project;
  insert into public.restaurant_mobile_log(op, project_id, actor_id, role, kind, version, changes, undoes)
    values (p_op, p_project, p_actor, p_role, case when p_undoes is null then 'cambio' else 'deshacer' end, cur + 1, p_changes, p_undoes);
  delete from public.restaurant_mobile_log where project_id = p_project
    and op in (select op from public.restaurant_mobile_log where project_id = p_project order by created_at desc offset 300);
  return jsonb_build_object('result', 'saved', 'version', cur + 1);
end $$;

/* apunta en el registro una publicación hecha desde el móvil */
create function public.restaurant_mobile_published(p_project uuid, p_actor uuid, p_role text, p_op uuid, p_version integer)
returns jsonb language sql volatile security definer set search_path = '' as $$
  with x as (insert into public.restaurant_mobile_log(op, project_id, actor_id, role, kind, version)
    values (p_op, p_project, p_actor, p_role, 'publicar', p_version) on conflict (op) do nothing returning 1)
  select jsonb_build_object('ok', true, 'new', exists (select 1 from x))
$$;

create function public.restaurant_mobile_changes(p_project uuid, p_op uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('op', l.op, 'kind', l.kind, 'role', l.role, 'actor', l.actor_id, 'email', u.email, 'version', l.version,
    'changes', l.changes, 'at', l.created_at, 'undone', exists (select 1 from public.restaurant_mobile_log b where b.undoes = l.op)) order by l.created_at desc), '[]')
  from (select * from public.restaurant_mobile_log where project_id = p_project and (p_op is null or op = p_op) order by created_at desc limit 40) l
  left join auth.users u on u.id = l.actor_id
$$;

revoke all on function public.restaurant_mobile_places(uuid), public.restaurant_mobile_open(uuid, uuid),
  public.restaurant_mobile_save(uuid, uuid, text, uuid, integer, jsonb, text, jsonb, jsonb, uuid),
  public.restaurant_mobile_published(uuid, uuid, text, uuid, integer), public.restaurant_mobile_changes(uuid, uuid) from public, anon, authenticated;
grant execute on function public.restaurant_mobile_places(uuid), public.restaurant_mobile_open(uuid, uuid),
  public.restaurant_mobile_save(uuid, uuid, text, uuid, integer, jsonb, text, jsonb, jsonb, uuid),
  public.restaurant_mobile_published(uuid, uuid, text, uuid, integer), public.restaurant_mobile_changes(uuid, uuid) to service_role;

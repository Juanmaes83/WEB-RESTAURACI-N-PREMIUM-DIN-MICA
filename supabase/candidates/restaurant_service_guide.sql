-- F36 · Guía de servicio para el equipo (1/1/2027). CANDIDATA: no aplicada en ninguna base.
-- · Qué hace y qué cuenta el equipo en cada plato. Privada: fuera del proyecto, porque el proyecto se publica con la web.
-- · Solo la lee el servidor, después de comprobar que quien pide es del equipo de ese local.
begin;
create table public.restaurant_service_guide (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  dish_id text not null check (char_length(dish_id) between 1 and 160),
  serve text not null default '' check (char_length(serve) <= 240),
  tell text not null default '' check (char_length(tell) <= 400),
  watch text not null default '' check (char_length(watch) <= 160),
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (project_id, dish_id)
);
alter table public.restaurant_service_guide enable row level security;
revoke all on public.restaurant_service_guide from public, anon, authenticated;

create function public.service_guide_read(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.dish_id, 'sirve', g.serve, 'cuenta', g.tell, 'ojo', g.watch, 'version', g.version) order by g.dish_id), '[]'::jsonb)
    from public.restaurant_service_guide g where g.project_id = p_restaurant;
$$;

/* p_expected: la versión que tenía delante quien escribe (0 = nadie había escrito). Vaciar los tres textos deja la ficha en blanco, sin perder la cuenta de versiones */
create function public.service_guide_save(p_restaurant uuid, p_dish text, p_serve text, p_tell text, p_watch text, p_expected integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v integer;
begin
  perform 1 from public.restaurant_projects p where p.id = p_restaurant for update;
  if not found then return null; end if;
  select g.version into v from public.restaurant_service_guide g where g.project_id = p_restaurant and g.dish_id = p_dish;
  if coalesce(v, 0) is distinct from p_expected then return jsonb_build_object('error', 'changed'); end if;
  if v is null and (select count(*) from public.restaurant_service_guide g where g.project_id = p_restaurant) >= 600 then return jsonb_build_object('error', 'full'); end if;
  insert into public.restaurant_service_guide as g (project_id, dish_id, serve, tell, watch) values (p_restaurant, p_dish, p_serve, p_tell, p_watch)
    on conflict (project_id, dish_id) do update set serve = excluded.serve, tell = excluded.tell, watch = excluded.watch, version = g.version + 1, updated_at = now();
  return jsonb_build_object('ok', true);
end
$$;

revoke all on function public.service_guide_read(uuid), public.service_guide_save(uuid, text, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.service_guide_read(uuid), public.service_guide_save(uuid, text, text, text, text, integer) to service_role;
commit;

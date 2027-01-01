-- F58 · Lo que deja cada plato: las recetas con su precio de compra (1/1/2027). CANDIDATA. Va después de owner_insights.sql.
--
-- · Los costes siguen en owner_costs: es la única verdad del coste, y de ahí lee «Pregúntale a tu restaurante».
-- · Aquí se guarda de dónde sale el coste cuando se hace con receta: los ingredientes y las cantidades. Nunca va en el proyecto, que se publica con la web.
-- · Dos aparatos a la vez: quien guarda sobre una versión vieja recibe «conflict» y no pisa nada.
-- · Solo el servidor la lee y la escribe, después de comprobar que pide el dueño.
-- · Reversión: borrar las dos funciones y la tabla. Los costes ya calculados se quedan en owner_costs.

create table public.owner_recipes (
  restaurant_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  book jsonb not null default '{}' check (jsonb_typeof(book) = 'object' and pg_column_size(book) < 400000),
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.owner_recipes enable row level security;
revoke all on public.owner_recipes from public, anon, authenticated;
grant select, insert, update, delete on public.owner_recipes to service_role;

create function public.owner_recipes_get(p_restaurant uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'vat', coalesce((select vat from public.owner_costs where restaurant_id = p_restaurant), 10),
    'costs', coalesce((select costs from public.owner_costs where restaurant_id = p_restaurant), '{}'::jsonb),
    'book', coalesce((select book from public.owner_recipes where restaurant_id = p_restaurant), '{}'::jsonb),
    'revision', coalesce((select revision from public.owner_recipes where restaurant_id = p_restaurant), 0))
$$;

-- las recetas y los costes se guardan juntos o no se guarda nada
create function public.owner_recipes_set(p_restaurant uuid, p_revision integer, p_vat numeric, p_costs jsonb, p_book jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r integer;
begin
  -- la fila del local pone en fila a dos que guardan a la vez, también la primera vez
  perform 1 from public.restaurant_projects where id = p_restaurant for update;
  if not found then return null; end if;
  select revision into r from public.owner_recipes where restaurant_id = p_restaurant;
  if coalesce(r, 0) is distinct from p_revision then return jsonb_build_object('error', 'conflict', 'revision', coalesce(r, 0)); end if;
  insert into public.owner_recipes as o (restaurant_id, book) values (p_restaurant, p_book)
    on conflict (restaurant_id) do update set book = excluded.book, revision = o.revision + 1, updated_at = now();
  perform public.owner_costs_set(p_restaurant, p_vat, p_costs);
  return public.owner_recipes_get(p_restaurant);
end $$;

revoke all on function public.owner_recipes_get(uuid), public.owner_recipes_set(uuid, integer, numeric, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.owner_recipes_get(uuid), public.owner_recipes_set(uuid, integer, numeric, jsonb, jsonb) to service_role;

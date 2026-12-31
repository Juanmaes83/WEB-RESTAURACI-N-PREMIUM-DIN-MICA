-- C46 · agotar un plato al momento, sin volver a publicar la web (31/12/2026).
--   · dish_soldout: qué se ha acabado y hasta cuándo. until nulo = hasta que alguien lo devuelva. Se suma a lo agotado en la carta publicada: nunca lo quita.
--   · Nadie la lee ni la escribe desde el navegador: solo el servidor, que comprueba antes el papel de quien pide.
-- CANDIDATA: no se aplica en ninguna base sin el sí de Juan. Se puede repetir.
create table if not exists public.dish_soldout(
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  dish_id text not null check (char_length(dish_id) between 1 and 160),
  until timestamptz,
  actor uuid,
  at timestamptz not null default now(),
  primary key (restaurant_id, dish_id));
alter table public.dish_soldout enable row level security;
revoke all on public.dish_soldout from public, anon, authenticated;
grant select, insert, update, delete on public.dish_soldout to service_role;

create or replace function public.dish_soldout_now(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', dish_id, 'until', until) order by dish_id), '[]'::jsonb)
  from public.dish_soldout where restaurant_id = p_restaurant and (until is null or until > now())
$$;

create or replace function public.dish_soldout_set(p_restaurant uuid, p_dish text, p_out boolean, p_until timestamptz default null, p_actor uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_out is null or p_dish is null or char_length(p_dish) not between 1 and 160 then return jsonb_build_object('status', 422, 'ok', false, 'reason', 'dish'); end if;
  delete from public.dish_soldout where restaurant_id = p_restaurant and until <= now();
  if p_out then
    if (select count(*) from public.dish_soldout where restaurant_id = p_restaurant) >= 600 then return jsonb_build_object('status', 409, 'ok', false, 'reason', 'full'); end if;
    insert into public.dish_soldout(restaurant_id, dish_id, until, actor) values (p_restaurant, p_dish, p_until, p_actor)
      on conflict (restaurant_id, dish_id) do update set until = excluded.until, actor = excluded.actor, at = now();
  else delete from public.dish_soldout where restaurant_id = p_restaurant and dish_id = p_dish; end if;
  return jsonb_build_object('status', 200, 'ok', true);
end $$;

revoke execute on function public.dish_soldout_now(uuid), public.dish_soldout_set(uuid, text, boolean, timestamptz, uuid) from public, anon, authenticated;
grant execute on function public.dish_soldout_now(uuid), public.dish_soldout_set(uuid, text, boolean, timestamptz, uuid) to service_role;

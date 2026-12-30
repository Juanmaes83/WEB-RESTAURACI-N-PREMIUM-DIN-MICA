-- C6 · Ruleta, rasca y gana y sorteo (29/12/2026). CANDIDATA, en rama. No está aplicada en ningún sitio.
--
-- · El servidor manda la tirada; la base decide si queda premio y lo escribe, con el juego bloqueado: dos personas a la vez
--   no se llevan la última unidad.
-- · Las reglas se copian aquí con la primera jugada y ya no cambian. Lo que el local edite después vale para el siguiente juego.
-- · Una jugada por persona y día (o una papeleta por sorteo): lo impide la clave única. Repetir la llamada devuelve la misma jugada.
-- · Si la persona borra su cuenta, la jugada queda sin dueño: hace falta para saber cuántos premios se han dado.
-- · La semilla del sorteo no sale de la base hasta que se sortea. Su huella, sí.
create table public.restaurant_games (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  game text not null check (game ~ '^j-[a-z0-9]{8}$'),
  rules jsonb not null,
  seed text not null check (seed ~ '^[0-9a-f]{64}$'),
  seal text not null check (seal ~ '^[0-9a-f]{64}$'),
  drawn_at timestamptz,
  result jsonb,
  created_at timestamptz not null default now(),
  primary key (project_id, game)
);
create table public.restaurant_game_plays (
  id bigint generated always as identity primary key,
  project_id uuid not null,
  game text not null,
  user_id uuid references auth.users(id) on delete set null,
  event text not null check (event = 'sorteo' or event ~ '^dia:\d{4}-\d{2}-\d{2}$'),
  ticket text not null check (ticket ~ '^[A-HJ-NP-Z2-9]{8}$'),
  roll integer check (roll between 0 and 9999),
  prize text check (prize ~ '^p[1-6]$'),
  until timestamptz,
  given_at timestamptz,
  given_by uuid,
  at timestamptz not null default now(),
  foreign key (project_id, game) references public.restaurant_games(project_id, game) on delete cascade,
  unique (project_id, game, user_id, event),
  unique (project_id, ticket)
);
create index restaurant_game_plays_prize_idx on public.restaurant_game_plays (project_id, game, prize) where prize is not null;
create index restaurant_game_plays_user_idx on public.restaurant_game_plays (project_id, user_id);
alter table public.restaurant_games enable row level security;
alter table public.restaurant_game_plays enable row level security;
revoke all on public.restaurant_games, public.restaurant_game_plays from anon, authenticated;

create function public.restaurant_game_lock(p_restaurant uuid, p_game text)
returns void language sql security definer set search_path = '' as $$
  select pg_advisory_xact_lock(hashtext('juego:' || p_restaurant::text || ':' || p_game))
$$;

-- cuántas unidades de cada premio ya tienen dueño
create function public.restaurant_game_taken(p_restaurant uuid, p_game text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(prize, n), '{}') from (select prize, count(*) n from public.restaurant_game_plays
    where project_id = p_restaurant and game = p_game and prize is not null group by prize) t
$$;

-- lo que ve una persona: las reglas congeladas (o nada, si aún no ha jugado nadie) y lo suyo
create function public.restaurant_game_state(p_restaurant uuid, p_game text, p_user uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'rules', g.rules, 'seal', g.seal, 'drawnAt', g.drawn_at, 'result', g.result,
    'taken', public.restaurant_game_taken(p_restaurant, p_game),
    'players', (select count(*) from public.restaurant_game_plays where project_id = p_restaurant and game = p_game),
    'given', (select coalesce(jsonb_object_agg(prize, n), '{}') from (select prize, count(*) n from public.restaurant_game_plays
      where project_id = p_restaurant and game = p_game and given_at is not null group by prize) t),
    'plays', (select coalesce(jsonb_agg(jsonb_build_object('event', event, 'ticket', ticket, 'prize', prize, 'at', at) order by id), '[]')
      from public.restaurant_game_plays where project_id = p_restaurant and game = p_game and user_id = p_user))
  from (select 1) one left join public.restaurant_games g on g.project_id = p_restaurant and g.game = p_game
$$;

create function public.restaurant_game_play(p_restaurant uuid, p_game text, p_user uuid, p_event text, p_ticket text, p_rules jsonb, p_seed text, p_seal text, p_until timestamptz, p_roll integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.restaurant_games; mine public.restaurant_game_plays; pr jsonb; upto integer := 0; won text; used integer;
begin
  perform public.restaurant_game_lock(p_restaurant, p_game);
  insert into public.restaurant_games (project_id, game, rules, seed, seal) values (p_restaurant, p_game, p_rules, p_seed, p_seal) on conflict do nothing;
  select * into g from public.restaurant_games where project_id = p_restaurant and game = p_game;
  select * into mine from public.restaurant_game_plays where project_id = p_restaurant and game = p_game and user_id = p_user and event = p_event;
  if found then return jsonb_build_object('ok', true, 'repeat', true, 'ticket', mine.ticket, 'prize', mine.prize); end if;
  if g.drawn_at is not null then return jsonb_build_object('ok', false, 'reason', 'over'); end if;
  if g.rules->>'kind' <> 'sorteo' then
    if p_roll is null then return jsonb_build_object('ok', false, 'reason', 'roll'); end if;
    for pr in select value from jsonb_array_elements(g.rules->'prizes') loop
      upto := upto + (pr->>'chance')::integer * 100;
      if p_roll < upto then won := pr->>'id'; exit; end if;
    end loop;
    if won is not null then
      select count(*) into used from public.restaurant_game_plays where project_id = p_restaurant and game = p_game and prize = won;
      if used >= (pr->>'stock')::integer then won := null; end if;
    end if;
  end if;
  insert into public.restaurant_game_plays (project_id, game, user_id, event, ticket, roll, prize, until)
    values (p_restaurant, p_game, p_user, p_event, p_ticket, case when g.rules->>'kind' = 'sorteo' then null else p_roll end, won, case when won is null then null else p_until end);
  return jsonb_build_object('ok', true, 'repeat', false, 'ticket', p_ticket, 'prize', won);
end $$;

-- para sortear: la semilla y las papeletas con dueño. Solo lo llama el servidor
create function public.restaurant_game_tickets(p_restaurant uuid, p_game text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rules', g.rules, 'seed', g.seed, 'seal', g.seal, 'drawnAt', g.drawn_at, 'result', g.result,
    'tickets', (select coalesce(jsonb_agg(ticket order by ticket), '[]') from public.restaurant_game_plays where project_id = p_restaurant and game = p_game and user_id is not null))
  from public.restaurant_games g where g.project_id = p_restaurant and g.game = p_game
$$;
-- se sortea una sola vez: la segunda llamada devuelve el primer resultado
create function public.restaurant_game_draw(p_restaurant uuid, p_game text, p_result jsonb, p_until timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.restaurant_games; w jsonb;
begin
  perform public.restaurant_game_lock(p_restaurant, p_game);
  select * into g from public.restaurant_games where project_id = p_restaurant and game = p_game for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'empty'); end if;
  if g.drawn_at is not null then return jsonb_build_object('ok', true, 'repeat', true, 'result', g.result); end if;
  if (p_result->>'total')::integer <> (select count(*) from public.restaurant_game_plays where project_id = p_restaurant and game = p_game and user_id is not null) then
    return jsonb_build_object('ok', false, 'reason', 'changed'); end if;
  for w in select value from jsonb_array_elements(p_result->'winners') loop
    update public.restaurant_game_plays set prize = w->>'prize', until = p_until where project_id = p_restaurant and game = p_game and ticket = w->>'ticket';
  end loop;
  update public.restaurant_games set drawn_at = now(), result = p_result where project_id = p_restaurant and game = p_game;
  return jsonb_build_object('ok', true, 'repeat', false, 'result', p_result);
end $$;

-- los premios de una persona, de cualquier juego de este local: siguen siendo suyos aunque el juego se apague
create function public.restaurant_game_prizes(p_restaurant uuid, p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('ticket', p.ticket, 'name', x.value->>'name', 'nameEn', x.value->>'nameEn', 'until', p.until, 'givenAt', p.given_at, 'at', p.at) order by p.id desc), '[]')
  from public.restaurant_game_plays p join public.restaurant_games g on g.project_id = p.project_id and g.game = p.game
    cross join lateral jsonb_array_elements(g.rules->'prizes') x
  where p.project_id = p_restaurant and p.user_id = p_user and p.prize = x.value->>'id'
$$;
create function public.restaurant_game_give(p_restaurant uuid, p_user uuid, p_ticket text, p_by uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.restaurant_game_plays;
begin
  select * into r from public.restaurant_game_plays where project_id = p_restaurant and user_id = p_user and ticket = p_ticket and prize is not null for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'prize'); end if;
  if r.given_at is not null then return jsonb_build_object('ok', true, 'repeat', true); end if;
  if r.until <= now() then return jsonb_build_object('ok', false, 'reason', 'late'); end if;
  update public.restaurant_game_plays set given_at = now(), given_by = p_by where id = r.id;
  return jsonb_build_object('ok', true, 'repeat', false);
end $$;

-- quien borra su perfil deja de estar en las jugadas
create function public.restaurant_games_forget() returns trigger language plpgsql security definer set search_path = '' as $$
begin update public.restaurant_game_plays set user_id = null where project_id = old.restaurant_id and user_id = old.user_id; return null; end $$;
create trigger customers_forget_games after delete on public.customers for each row execute function public.restaurant_games_forget();

revoke execute on function public.restaurant_game_lock(uuid, text), public.restaurant_game_taken(uuid, text), public.restaurant_game_state(uuid, text, uuid),
  public.restaurant_game_play(uuid, text, uuid, text, text, jsonb, text, text, timestamptz, integer), public.restaurant_game_tickets(uuid, text),
  public.restaurant_game_draw(uuid, text, jsonb, timestamptz), public.restaurant_game_prizes(uuid, uuid), public.restaurant_game_give(uuid, uuid, text, uuid),
  public.restaurant_games_forget() from public, anon, authenticated;
grant execute on function public.restaurant_game_state(uuid, text, uuid), public.restaurant_game_play(uuid, text, uuid, text, text, jsonb, text, text, timestamptz, integer),
  public.restaurant_game_tickets(uuid, text), public.restaurant_game_draw(uuid, text, jsonb, timestamptz), public.restaurant_game_prizes(uuid, uuid),
  public.restaurant_game_give(uuid, uuid, text, uuid) to service_role;

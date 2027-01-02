-- B33 · Propuestas de una fiesta: versiones y aceptación (2/1/2027). CANDIDATA, en rama, sin aplicar. Va después de restaurant_party_quotes.sql.
-- Aceptar no cobra, no reserva mesa y no guarda ni un dato del cliente: solo el día y la hora en que se dijo que sí.
-- Lo ya guardado no cambia: un presupuesto antiguo es la versión 1 de sí mismo.
-- Todo o nada: va en una transacción. Se puede repetir: la segunda vez no cambia nada. Marcha atrás: restaurant_party_proposals_rollback.sql
-- Orden, bloqueo y qué mirar antes y después: docs/BODAS-PROPUESTAS.md
begin;
/* si otra consulta tiene cogida la tabla, se rinde a los 3 s en vez de hacer cola y parar los presupuestos */
set local lock_timeout = '3s';
set local statement_timeout = '30s';
do $$ begin
  if to_regclass('public.restaurant_party_quotes') is null then raise exception 'Falta restaurant_party_quotes.sql: aplícala antes'; end if;
end $$;
alter table public.restaurant_party_quotes
  add column if not exists root_id text check (root_id ~ '^f_[A-Za-z0-9_-]{16,40}$'),
  add column if not exists version integer not null default 1 check (version between 1 and 20),
  add column if not exists accepted_at timestamptz;
create unique index if not exists restaurant_party_quotes_version_idx on public.restaurant_party_quotes (project_id, coalesce(root_id, id), version);
/* una propuesta, un solo sí */
create unique index if not exists restaurant_party_quotes_accepted_idx on public.restaurant_party_quotes (project_id, coalesce(root_id, id)) where accepted_at is not null;

/* la de siempre (restaurant_party_quotes.sql), con un cambio: lo aceptado no se limpia */
create or replace function public.restaurant_party_quote_save(p_restaurant uuid, p_id text, p_quote jsonb, p_expires timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  /* los caducados hace más de 90 días se borran solos; una propuesta aceptada, no: la fiesta puede ser el año que viene */
  delete from public.restaurant_party_quotes where project_id = p_restaurant and accepted_at is null and expires_at < now() - interval '90 days';
  if (select count(*) from public.restaurant_party_quotes where project_id = p_restaurant and created_at > now() - interval '1 hour') >= 300 then return jsonb_build_object('error', 'many'); end if;
  insert into public.restaurant_party_quotes (id, project_id, quote, expires_at) values (p_id, p_restaurant, p_quote, p_expires);
  return jsonb_build_object('id', p_id);
end $$;

/* en qué punto está: su versión, la última que hay y si ya se ha aceptado alguna */
create or replace function public.restaurant_party_proposal_state(p_restaurant uuid, p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('version', q.version, 'last', l.version, 'lastId', l.id, 'acceptedId', a.id, 'acceptedAt', a.accepted_at)
  from public.restaurant_party_quotes q
  cross join lateral (select x.id, x.version from public.restaurant_party_quotes x where x.project_id = q.project_id and coalesce(x.root_id, x.id) = coalesce(q.root_id, q.id) order by x.version desc limit 1) l
  left join lateral (select x.id, x.accepted_at from public.restaurant_party_quotes x where x.project_id = q.project_id and coalesce(x.root_id, x.id) = coalesce(q.root_id, q.id) and x.accepted_at is not null limit 1) a on true
  where q.project_id = p_restaurant and q.id = p_id;
$$;

create or replace function public.restaurant_party_proposal_save(p_restaurant uuid, p_id text, p_quote jsonb, p_expires timestamptz, p_from text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare root text; n integer; r jsonb;
begin
  select coalesce(q.root_id, q.id) into root from public.restaurant_party_quotes q where q.project_id = p_restaurant and q.id = p_from;
  if root is null then return jsonb_build_object('error', 'quote'); end if;
  /* guardar y aceptar a la vez: primero uno y luego el otro */
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_restaurant::text || root, 0));
  if exists (select 1 from public.restaurant_party_quotes q where q.project_id = p_restaurant and coalesce(q.root_id, q.id) = root and q.accepted_at is not null) then return jsonb_build_object('error', 'accepted'); end if;
  select max(q.version) + 1 into n from public.restaurant_party_quotes q where q.project_id = p_restaurant and coalesce(q.root_id, q.id) = root;
  if n is null then return jsonb_build_object('error', 'quote'); end if;
  if n > 20 then return jsonb_build_object('error', 'versions'); end if;
  r := public.restaurant_party_quote_save(p_restaurant, p_id, p_quote, p_expires);
  if r is null or r ? 'error' then return r; end if;
  update public.restaurant_party_quotes set root_id = root, version = n where project_id = p_restaurant and id = p_id;
  return jsonb_build_object('id', p_id, 'version', n);
end $$;

/* p_total: lo que el cliente ha visto. Si no es lo guardado, no vale */
create or replace function public.restaurant_party_proposal_accept(p_restaurant uuid, p_id text, p_total bigint)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare q public.restaurant_party_quotes; root text; done public.restaurant_party_quotes;
begin
  select * into q from public.restaurant_party_quotes x where x.project_id = p_restaurant and x.id = p_id;
  if q.id is null then return jsonb_build_object('error', 'quote'); end if;
  root := coalesce(q.root_id, q.id);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_restaurant::text || root, 0));
  select * into done from public.restaurant_party_quotes x where x.project_id = p_restaurant and coalesce(x.root_id, x.id) = root and x.accepted_at is not null;
  /* dos toques, o dos móviles: el mismo sí, con la hora del primero */
  if done.id = p_id then return jsonb_build_object('acceptedAt', done.accepted_at); end if;
  if done.id is not null then return jsonb_build_object('error', 'accepted'); end if;
  if q.expires_at <= now() then return jsonb_build_object('error', 'expired'); end if;
  if exists (select 1 from public.restaurant_party_quotes x where x.project_id = p_restaurant and coalesce(x.root_id, x.id) = root and x.version > q.version) then return jsonb_build_object('error', 'newer'); end if;
  if p_total is null or (q.quote->>'totalMinor')::bigint is distinct from p_total then return jsonb_build_object('error', 'changed'); end if;
  update public.restaurant_party_quotes set accepted_at = now() where project_id = p_restaurant and id = p_id returning * into q;
  return jsonb_build_object('acceptedAt', q.accepted_at);
end $$;

/* lo que ve el dueño en el Studio: una fila por propuesta, la aceptada o la última. Nadie más */
create or replace function public.restaurant_party_proposals(p_project uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false) and exists (select 1 from public.restaurant_projects p where p.id = p_project and p.owner_id = (select auth.uid())) then
    coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'version', f.version, 'people', f.quote->'people', 'room', f.quote->'room', 'menu', f.quote->'menuName', 'totalMinor', f.quote->'totalMinor', 'createdAt', f.created_at, 'expiresAt', f.expires_at, 'acceptedAt', f.accepted_at) order by f.accepted_at desc nulls last, f.created_at desc)
      from (select * from (select distinct on (coalesce(q.root_id, q.id)) q.* from public.restaurant_party_quotes q where q.project_id = p_project order by coalesce(q.root_id, q.id), (q.accepted_at is not null) desc, q.version desc) u order by u.accepted_at desc nulls last, u.created_at desc limit 40) f), '[]'::jsonb) end;
$$;
revoke all on function public.restaurant_party_proposal_state(uuid, text), public.restaurant_party_proposal_save(uuid, text, jsonb, timestamptz, text), public.restaurant_party_proposal_accept(uuid, text, bigint), public.restaurant_party_proposals(uuid) from public, anon, authenticated;
grant execute on function public.restaurant_party_proposal_state(uuid, text), public.restaurant_party_proposal_save(uuid, text, jsonb, timestamptz, text), public.restaurant_party_proposal_accept(uuid, text, bigint) to service_role;
grant execute on function public.restaurant_party_proposals(uuid) to authenticated;
commit;

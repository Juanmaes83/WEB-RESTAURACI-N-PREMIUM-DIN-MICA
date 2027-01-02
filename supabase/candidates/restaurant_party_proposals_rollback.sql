-- B33 · Marcha atrás de restaurant_party_proposals.sql (2/1/2027). CANDIDATA, sin aplicar. Solo si hay que deshacerla.
-- Deja la tabla y las funciones como las dejó restaurant_party_quotes.sql. Los presupuestos y sus enlaces siguen; se pierden la versión y el día en que se aceptó.
-- Por eso se niega si hay alguna propuesta aceptada. Para perderlas a sabiendas, antes, en la misma sesión:  set b33.borrar_aceptadas = 'si';
-- Todo o nada, y se puede repetir.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';
do $$ declare n bigint; begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'restaurant_party_quotes' and column_name = 'accepted_at') then return; end if;
  execute 'select count(*) from public.restaurant_party_quotes where accepted_at is not null' into n;
  if n > 0 and coalesce(current_setting('b33.borrar_aceptadas', true), '') <> 'si' then raise exception 'Hay % propuestas aceptadas y se perdería cuándo. Guárdalas antes', n; end if;
end $$;
drop function if exists public.restaurant_party_proposals(uuid);
drop function if exists public.restaurant_party_proposal_accept(uuid, text, bigint);
drop function if exists public.restaurant_party_proposal_save(uuid, text, jsonb, timestamptz, text);
drop function if exists public.restaurant_party_proposal_state(uuid, text);
/* la limpieza, como estaba: letra por letra la de restaurant_party_quotes.sql */
create or replace function public.restaurant_party_quote_save(p_restaurant uuid, p_id text, p_quote jsonb, p_expires timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  /* los caducados hace más de 90 días se borran solos */
  delete from public.restaurant_party_quotes where project_id = p_restaurant and expires_at < now() - interval '90 days';
  if (select count(*) from public.restaurant_party_quotes where project_id = p_restaurant and created_at > now() - interval '1 hour') >= 300 then return jsonb_build_object('error', 'many'); end if;
  insert into public.restaurant_party_quotes (id, project_id, quote, expires_at) values (p_id, p_restaurant, p_quote, p_expires);
  return jsonb_build_object('id', p_id);
end $$;
drop index if exists public.restaurant_party_quotes_accepted_idx;
drop index if exists public.restaurant_party_quotes_version_idx;
alter table public.restaurant_party_quotes drop column if exists accepted_at, drop column if exists version, drop column if exists root_id;
commit;

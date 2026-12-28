-- D2 · Tu fiesta, antes de pagarla (28/12/2026). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
-- Guarda el presupuesto que el servidor calculó con la carta publicada (M13), con su fecha de caducidad, para poder volver a él con un
-- enlace. No es una reserva ni un pedido: no toca mesas, no cobra y no guarda ni un dato del cliente.
create table public.restaurant_party_quotes (
  id text primary key check (id ~ '^f_[A-Za-z0-9_-]{16,40}$'),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  quote jsonb not null check (jsonb_typeof(quote) = 'object' and pg_column_size(quote) < 20000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index restaurant_party_quotes_expiry_idx on public.restaurant_party_quotes (project_id, expires_at);
alter table public.restaurant_party_quotes enable row level security;
revoke all on public.restaurant_party_quotes from public, anon, authenticated;

create function public.restaurant_party_quote_save(p_restaurant uuid, p_id text, p_quote jsonb, p_expires timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then return null; end if;
  /* los caducados hace más de 90 días se borran solos */
  delete from public.restaurant_party_quotes where project_id = p_restaurant and expires_at < now() - interval '90 days';
  if (select count(*) from public.restaurant_party_quotes where project_id = p_restaurant and created_at > now() - interval '1 hour') >= 300 then return jsonb_build_object('error', 'many'); end if;
  insert into public.restaurant_party_quotes (id, project_id, quote, expires_at) values (p_id, p_restaurant, p_quote, p_expires);
  return jsonb_build_object('id', p_id);
end $$;
create function public.restaurant_party_quote_get(p_restaurant uuid, p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('quote', q.quote, 'expiresAt', q.expires_at) from public.restaurant_party_quotes q where q.project_id = p_restaurant and q.id = p_id;
$$;
revoke all on function public.restaurant_party_quote_save(uuid, text, jsonb, timestamptz), public.restaurant_party_quote_get(uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_party_quote_save(uuid, text, jsonb, timestamptz), public.restaurant_party_quote_get(uuid, text) to service_role;

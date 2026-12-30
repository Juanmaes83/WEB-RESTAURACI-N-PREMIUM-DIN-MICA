-- C34 · E2 y E3 · El organizador, la llegada y lo que va unido al evento (30/12/2026). CANDIDATA, en rama. No se aplica a Producción.
-- Va encima de restaurant_invitations.sql, que tiene que estar aplicada antes.
--
-- · Cada evento puede tener dos enlaces más: el de quien lo organiza (solo mira) y el de la puerta (marca quién llega).
--   La llave de cada uno la crea el navegador del dueño. Aquí solo queda su huella: perdida la llave, se hace otra y la vieja deja de valer.
-- · Quien organiza ve nombres, cuántos y platos. Nunca las alergias ni que alguien las tenga.
-- · La puerta ve nombres, cuántos y una señal de alergia sin el texto. Vale hasta el día siguiente.
-- · Cocina: platos y alergias para preparar la comida, con el nombre solo de quien tiene alergia. Ni acompañantes, ni transporte, ni cuidados. Vale hasta el día siguiente.
-- · Llegadas: el día del evento y el siguiente, por si acaba de madrugada. Cada marca lleva su hora y gana la última, así
--   dos móviles o una cola sin cobertura no se pisan, y repetir una marca no cambia nada.
-- · A quien aparece sin haber contestado se le apunta en la puerta: no cuenta como respuesta, ni para el aforo, ni para cocina.
-- · Unido al evento (links): presupuesto, libro y si sale en la pantalla del local. No reserva, no cobra y no envía nada.

alter table public.restaurant_invitations add column links jsonb not null default '{}' check (jsonb_typeof(links) = 'object' and pg_column_size(links) < 1000);
alter table public.restaurant_invitation_replies
  add column arrived integer not null default 0 check (arrived between 0 and 20),
  add column arrived_at timestamptz,
  add column door boolean not null default false;

create table public.restaurant_invitation_keys (
  invitation_id uuid not null references public.restaurant_invitations(id) on delete cascade,
  role text not null check (role in ('organizer', 'door', 'kitchen')),
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (invitation_id, role)
);
alter table public.restaurant_invitation_keys enable row level security;
revoke all on public.restaurant_invitation_keys from public, anon, authenticated;

/* lo mismo que antes (respuestas y enlaces de familia), y además las llaves de esos eventos */
create or replace function public.restaurant_invitation_purge(p_project uuid) returns void language sql volatile security definer set search_path = '' as $$
  delete from public.restaurant_invitation_replies r using public.restaurant_invitations i
   where i.id = r.invitation_id and i.project_id = p_project and i.event_on < public.restaurant_invitation_today() - 30;
  delete from public.restaurant_invitation_units u using public.restaurant_invitations i
   where i.id = u.invitation_id and i.project_id = p_project and i.event_on < public.restaurant_invitation_today() - 30;
  delete from public.restaurant_invitation_keys k using public.restaurant_invitations i
   where i.id = k.invitation_id and i.project_id = p_project and i.event_on < public.restaurant_invitation_today() - 30;
$$;

/* ---- el dueño ---- */
create or replace function public.restaurant_invitation_list(p_project uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  perform public.restaurant_invitation_purge(p_project);
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'content', i.content, 'event', i.event_on, 'closes', i.closes_on, 'capacity', i.capacity, 'status', i.status, 'personal', i.personal_only, 'links', i.links, 'seating', i.seating,
      'keys', (select coalesce(jsonb_object_agg(k.role, true), '{}'::jsonb) from public.restaurant_invitation_keys k where k.invitation_id = i.id),
      'units', (select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'label', u.label, 'seats', u.seats, 'revoked', u.revoked, 'answer', a.coming, 'people', case when a.coming then 1 + a.extra end) order by u.label, u.id), '[]'::jsonb)
        from public.restaurant_invitation_units u left join public.restaurant_invitation_replies a on a.invitation_id = u.invitation_id and a.key_hash = u.key_hash where u.invitation_id = i.id),
      'replies', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'coming', r.coming, 'extra', r.extra, 'diet', r.diet, 'guests', r.guests, 'picks', r.picks, 'needs', r.needs, 'ride', r.ride, 'song', r.song, 'arrived', r.arrived, 'door', r.door,
        'unit', (select u.label from public.restaurant_invitation_units u where u.invitation_id = i.id and u.key_hash = r.key_hash)) order by r.created_at), '[]'::jsonb)
        from public.restaurant_invitation_replies r where r.invitation_id = i.id)) order by i.event_on desc, i.created_at desc)
    from public.restaurant_invitations i where i.project_id = p_project), '[]'::jsonb);
end $$;

/* p_key_hash nulo: ese enlace deja de valer. Uno nuevo sustituye al anterior */
create function public.restaurant_invitation_key(p_project uuid, p_id uuid, p_role text, p_key_hash text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.restaurant_invitation_owner(p_project) or not exists (select 1 from public.restaurant_invitations where id = p_id and project_id = p_project) then return null; end if;
  if p_role is null or p_role not in ('organizer', 'door', 'kitchen') then return jsonb_build_object('error', 'role'); end if;
  if p_key_hash is null then delete from public.restaurant_invitation_keys where invitation_id = p_id and role = p_role; return jsonb_build_object('done', 'off'); end if;
  if p_key_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('error', 'key'); end if;
  insert into public.restaurant_invitation_keys (invitation_id, role, key_hash) values (p_id, p_role, p_key_hash)
    on conflict (invitation_id, role) do update set key_hash = excluded.key_hash, created_at = now();
  return jsonb_build_object('done', 'on');
end $$;

/* lo que va unido: {quote, book, screen}. Lo que no se nombra se queda como estaba; un nulo lo suelta */
create function public.restaurant_invitation_link(p_project uuid, p_id uuid, p_links jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare l jsonb;
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  if p_links is null or jsonb_typeof(p_links) <> 'object' or exists (select 1 from jsonb_object_keys(p_links) k where k not in ('quote', 'book', 'screen'))
     or (jsonb_typeof(p_links->'quote') is distinct from 'null' and p_links ? 'quote' and coalesce(p_links->>'quote', '') !~ '^f_[A-Za-z0-9_-]{16,40}$')
     or (jsonb_typeof(p_links->'book') is distinct from 'null' and p_links ? 'book' and coalesce(p_links->>'book', '') !~ '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$')
     or (p_links ? 'screen' and jsonb_typeof(p_links->'screen') <> 'boolean') then return jsonb_build_object('error', 'form'); end if;
  update public.restaurant_invitations set links = jsonb_strip_nulls(links || p_links), updated_at = now() where id = p_id and project_id = p_project returning links into l;
  if not found then return null; end if;
  return jsonb_build_object('links', l);
end $$;

/* ---- los dos enlaces (solo a través del servidor) ---- */
/* las alergias solo van a cocina. La puerta sabe si hay una; quien organiza, ni eso */
create function public.restaurant_invitation_board(p_restaurant uuid, p_id uuid, p_role text, p_key_hash text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations; hoy date := public.restaurant_invitation_today();
begin
  perform public.restaurant_invitation_purge(p_restaurant);
  select v.* into i from public.restaurant_invitations v join public.restaurant_invitation_keys k on k.invitation_id = v.id and k.role = p_role and k.key_hash = p_key_hash
    where v.id = p_id and v.project_id = p_restaurant;
  if not found then return null; end if;
  if i.event_on < hoy - (case when p_role = 'organizer' then 30 else 1 end) then return jsonb_build_object('error', 'expired'); end if;
  return jsonb_build_object('content', i.content, 'event', i.event_on, 'closes', i.closes_on, 'capacity', i.capacity, 'now', (extract(epoch from now()) * 1000)::bigint,
    'open', i.status = 'open' and i.closes_on >= hoy, 'day', case when hoy < i.event_on then 'before' when hoy <= i.event_on + 1 then 'open' else 'after' end,
    'links', case p_role when 'organizer' then i.links else '{}'::jsonb end,
    /* a quien organiza, qué familias faltan por contestar: el nombre que él mismo puso, nunca su enlace */
    'units', case p_role when 'organizer' then (select coalesce(jsonb_agg(jsonb_build_object('label', u.label, 'seats', u.seats, 'answer', a.coming) order by u.label), '[]'::jsonb)
      from public.restaurant_invitation_units u left join public.restaurant_invitation_replies a on a.invitation_id = u.invitation_id and a.key_hash = u.key_hash where u.invitation_id = i.id and (not u.revoked or a.coming is not null)) else '[]'::jsonb end,
    'replies', (select coalesce(jsonb_agg(case p_role
        when 'door' then jsonb_build_object('id', r.id, 'name', r.name, 'coming', r.coming, 'extra', r.extra, 'arrived', r.arrived, 'tables', case when r.coming then public.restaurant_invitation_tables(i.seating, r.id, r.extra) else '[]'::jsonb end, 'at', (extract(epoch from r.arrived_at) * 1000)::bigint, 'door', r.door, 'alert', r.diet <> '' or exists (select 1 from jsonb_array_elements(r.guests) g where g->>'diet' <> ''))
        when 'kitchen' then jsonb_build_object('name', case when r.diet <> '' or exists (select 1 from jsonb_array_elements(r.guests) g where g->>'diet' <> '') then r.name else '' end, 'tables', case when r.coming then public.restaurant_invitation_tables(i.seating, r.id, r.extra) else '[]'::jsonb end, 'coming', true, 'extra', r.extra, 'diet', r.diet, 'picks', r.picks,
          'guests', (select coalesce(jsonb_agg(case when g->>'diet' <> '' then g else g - 'name' || '{"name":""}'::jsonb end order by n), '[]'::jsonb) from jsonb_array_elements(r.guests) with ordinality x(g, n)))
        else jsonb_build_object('id', r.id, 'tables', case when r.coming then public.restaurant_invitation_tables(i.seating, r.id, r.extra) else '[]'::jsonb end, 'name', r.name, 'coming', r.coming, 'extra', r.extra, 'picks', r.picks, 'arrived', r.arrived, 'door', r.door, 'ride', r.ride, 'song', r.song,
          'guests', (select coalesce(jsonb_agg(g - 'diet' order by n), '[]'::jsonb) from jsonb_array_elements(r.guests) with ordinality x(g, n))) end order by r.created_at), '[]'::jsonb)
      from public.restaurant_invitation_replies r where r.invitation_id = i.id and (p_role <> 'kitchen' or (r.coming and not r.door))));
end $$;

/* p_marks: [{id, n, at, name?}]. Con name, alguien que no había contestado: el id lo crea la puerta, así reenviarlo no lo apunta dos veces */
create function public.restaurant_invitation_arrive(p_restaurant uuid, p_id uuid, p_key_hash text, p_marks jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare i public.restaurant_invitations; m jsonb; hoy date := public.restaurant_invitation_today(); cuando timestamptz; quien uuid; cuantos integer; nombre text; sitio integer;
begin
  if p_marks is null or jsonb_typeof(p_marks) <> 'array' or jsonb_array_length(p_marks) > 50 then return jsonb_build_object('error', 'form'); end if;
  select v.* into i from public.restaurant_invitations v join public.restaurant_invitation_keys k on k.invitation_id = v.id and k.role = 'door' and k.key_hash = p_key_hash
    where v.id = p_id and v.project_id = p_restaurant for update of v;
  if not found then return null; end if;
  if hoy < i.event_on then return jsonb_build_object('error', 'early'); end if;
  if hoy > i.event_on + 1 then return jsonb_build_object('error', 'expired'); end if;
  select 600 - count(*) into sitio from public.restaurant_invitation_replies where invitation_id = i.id;
  for m in select * from jsonb_array_elements(p_marks) loop
    if jsonb_typeof(m) <> 'object' or coalesce(m->>'id', '') !~ '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' or coalesce(m->>'n', '') !~ '^\d{1,2}$' or coalesce(m->>'at', '') !~ '^\d{12,14}$' then return jsonb_build_object('error', 'form'); end if;
    quien := (m->>'id')::uuid; cuantos := (m->>'n')::integer; nombre := btrim(coalesce(m->>'name', ''));
    if cuantos > 20 or char_length(nombre) > 60 then return jsonb_build_object('error', 'form'); end if;
    /* un reloj adelantado no puede ganar para siempre */
    cuando := least(to_timestamp((m->>'at')::double precision / 1000), now());
    update public.restaurant_invitation_replies set arrived = cuantos, arrived_at = cuando where id = quien and invitation_id = i.id and (arrived_at is null or arrived_at <= cuando);
    if nombre <> '' and not exists (select 1 from public.restaurant_invitation_replies where id = quien) then
      if sitio < 1 then return jsonb_build_object('error', 'many'); end if;
      insert into public.restaurant_invitation_replies (id, invitation_id, key_hash, name, coming, arrived, arrived_at, door)
        values (quien, i.id, encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')), 'hex'), nombre, false, cuantos, cuando, true);
      sitio := sitio - 1;
    end if;
  end loop;
  return jsonb_build_object('saved', true);
end $$;

/* los eventos de hoy que el dueño quiso enseñar en la pantalla del local. Solo lo que ya va en la invitación; ni invitados ni enlace */
create function public.restaurant_invitation_screen(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('content', i.content, 'event', i.event_on) order by i.content->>'time', i.created_at), '[]'::jsonb)
    from public.restaurant_invitations i where i.project_id = p_restaurant and i.event_on = public.restaurant_invitation_today() and i.links->'screen' = 'true'::jsonb;
$$;

revoke all on function public.restaurant_invitation_key(uuid, uuid, text, text), public.restaurant_invitation_link(uuid, uuid, jsonb), public.restaurant_invitation_board(uuid, uuid, text, text),
  public.restaurant_invitation_arrive(uuid, uuid, text, jsonb), public.restaurant_invitation_screen(uuid) from public, anon, authenticated;
grant execute on function public.restaurant_invitation_key(uuid, uuid, text, text), public.restaurant_invitation_link(uuid, uuid, jsonb) to authenticated;
grant execute on function public.restaurant_invitation_board(uuid, uuid, text, text), public.restaurant_invitation_arrive(uuid, uuid, text, jsonb), public.restaurant_invitation_screen(uuid) to service_role;

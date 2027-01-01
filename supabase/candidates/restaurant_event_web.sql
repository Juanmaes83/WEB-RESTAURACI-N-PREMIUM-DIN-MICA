-- C49, fase 2 · La web viva del evento: qué partes lleva y quién puede leerla (31/12/2026). CANDIDATA. Va después de restaurant_invitations.sql y restaurant_invitation_day.sql.
--
-- · Una fila por invitación, con dos copias: el borrador y lo publicado. Los invitados solo ven lo publicado.
-- · Aquí no hay invitados, ni fotos, ni textos: solo qué partes se enseñan, a qué hora empieza y acaba, y si hace falta el enlace de cada familia.
-- · Dos personas editando: quien guarda sobre una versión vieja recibe «conflict» y no pisa nada.
-- · «Solo con el enlace de cada familia» se cumple aquí, no en la página: vale también para la invitación de siempre, con la web retirada
--   o con el módulo apagado. Retirar la web no abre lo que estaba cerrado; solo lo abre volver a publicar.
-- · Reversión: borrar las dos funciones nuevas restaurant_invitation_get y restaurant_invitation_reply y devolver su nombre a las «_base».

create table public.restaurant_event_web (
  invitation_id uuid primary key references public.restaurant_invitations(id) on delete cascade,
  draft jsonb not null, live jsonb,
  audience text not null default 'link' check (audience in ('link', 'family')),
  revision integer not null default 1, live_revision integer,
  published_at timestamptz, published_by uuid, updated_at timestamptz not null default now()
);
alter table public.restaurant_event_web enable row level security;
revoke all on public.restaurant_event_web from public, anon, authenticated, service_role;

/* lista cerrada: ni HTML, ni direcciones, ni nombres que no estén aquí */
create function public.restaurant_event_web_ok(c jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(c) = 'object' and pg_column_size(c) < 1000
    and c - 'schema' - 'audience' - 'start' - 'end' - 'blocks' = '{}'::jsonb and c->'schema' = '1'::jsonb
    and jsonb_typeof(c->'audience') = 'string' and c->>'audience' in ('link', 'family')
    and jsonb_typeof(c->'start') = 'string' and c->>'start' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    and jsonb_typeof(c->'end') = 'string' and c->>'end' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and c->>'start' <> c->>'end'
    and case when jsonb_typeof(c->'blocks') = 'array' then
      not exists (select 1 from jsonb_array_elements(c->'blocks') b where jsonb_typeof(b) <> 'string' or b #>> '{}' not in ('program', 'guide', 'myTable', 'camera', 'voice', 'album', 'book'))
      and jsonb_array_length(c->'blocks') = (select count(distinct b) from jsonb_array_elements(c->'blocks') b) else false end, false);
$$;

create function public.restaurant_event_web_list(p_project uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.restaurant_invitation_owner(p_project) then coalesce((select jsonb_object_agg(w.invitation_id, jsonb_build_object('draft', w.draft, 'live', w.live, 'audience', w.audience, 'revision', w.revision,
    'changed', w.live is not null and w.live is distinct from w.draft, 'published', w.published_at))
    from public.restaurant_event_web w join public.restaurant_invitations i on i.id = w.invitation_id where i.project_id = p_project), '{}'::jsonb) end;
$$;

/* save: guarda el borrador · publish: guarda y enseña · retire: deja de enseñarse y conserva el borrador. p_revision: la que estaba mirando quien guarda; 0 si aún no había */
create function public.restaurant_event_web_set(p_project uuid, p_id uuid, p_action text, p_revision integer, p_config jsonb default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare w public.restaurant_event_web; i public.restaurant_invitations;
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  /* la invitación se coge primero: así dos primeras veces a la vez van en fila */
  select * into i from public.restaurant_invitations where id = p_id and project_id = p_project for update;
  if not found then return null; end if;
  if p_action is null or p_action not in ('save', 'publish', 'retire') or (p_action <> 'retire' and not public.restaurant_event_web_ok(p_config)) then return '{"error":"form"}'::jsonb; end if;
  select * into w from public.restaurant_event_web where invitation_id = p_id for update;
  if coalesce(w.revision, 0) is distinct from p_revision then return jsonb_build_object('error', 'conflict', 'revision', coalesce(w.revision, 0)); end if;
  if p_action = 'retire' then
    if w.live is null then return '{"error":"form"}'::jsonb; end if;
    update public.restaurant_event_web set live = null, live_revision = null, revision = revision + 1, updated_at = now() where invitation_id = p_id returning * into w;
  else
    /* sin ningún enlace de familia en uso, «solo familias» dejaría fuera a todos */
    if p_action = 'publish' and p_config->>'audience' = 'family' and not exists (select 1 from public.restaurant_invitation_units u where u.invitation_id = p_id and not u.revoked) then return '{"error":"units"}'::jsonb; end if;
    insert into public.restaurant_event_web (invitation_id, draft) values (p_id, p_config)
      on conflict (invitation_id) do update set draft = excluded.draft, revision = public.restaurant_event_web.revision + 1, updated_at = now() returning * into w;
    if p_action = 'publish' then
      update public.restaurant_event_web set live = draft, audience = draft->>'audience', live_revision = revision, published_at = now(), published_by = (select auth.uid()) where invitation_id = p_id returning * into w;
    end if;
  end if;
  return jsonb_build_object('revision', w.revision, 'live', w.live is not null);
end $$;

/* la lectura y la respuesta de siempre, con la puerta delante */
alter function public.restaurant_invitation_get(uuid, uuid, text) rename to restaurant_invitation_get_base;
alter function public.restaurant_invitation_reply(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb) rename to restaurant_invitation_reply_base;

create function public.restaurant_invitation_get(p_restaurant uuid, p_id uuid, p_key_hash text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r jsonb; w public.restaurant_event_web; b text;
begin
  r := public.restaurant_invitation_get_base(p_restaurant, p_id, p_key_hash);
  if r is null then return null; end if;
  select * into w from public.restaurant_event_web where invitation_id = p_id;
  if not found then return r; end if;
  /* ni el título, ni el sitio, ni la fecha: solo que hace falta el enlace propio */
  if w.audience = 'family' and coalesce(left(p_key_hash, 1), '') <> 'p' then return '{"family":true}'::jsonb; end if;
  if w.live is null then return r; end if;
  if w.live->'blocks' ? 'book' then select links->>'book' into b from public.restaurant_invitations where id = p_id; end if;
  return r || jsonb_build_object('web', w.live || jsonb_build_object('revision', w.live_revision) || case when b is null then '{}'::jsonb else jsonb_build_object('book', b) end);
end $$;

create function public.restaurant_invitation_reply(p_restaurant uuid, p_id uuid, p_key_hash text, p_name text, p_coming boolean, p_extra integer, p_diet text, p_consent boolean, p_picks jsonb default '[]', p_guests jsonb default '[]', p_more jsonb default '{}')
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if coalesce(left(p_key_hash, 1), '') <> 'p' and exists (select 1 from public.restaurant_event_web w join public.restaurant_invitations i on i.id = w.invitation_id where w.invitation_id = p_id and i.project_id = p_restaurant and w.audience = 'family') then return '{"error":"personal"}'::jsonb; end if;
  return public.restaurant_invitation_reply_base(p_restaurant, p_id, p_key_hash, p_name, p_coming, p_extra, p_diet, p_consent, p_picks, p_guests, p_more);
end $$;

/* fase 3 · la pantalla de UNA celebración: la que dice su enlace, nunca «la de hoy». Solo con la web publicada y la casilla «Enseñarlo ese día».
   Ni respuestas ni nombres de invitados. De las mesas, solo nombre, forma y sillas (B53), y solo si el dueño ya deja que cada invitado vea la suya y la web no es solo para familias.
   El servidor aún quita el programa si la web es solo para familias */
create or replace function public.restaurant_event_web_screen(p_restaurant uuid, p_id uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('content', i.content, 'event', i.event_on, 'web', w.live || jsonb_build_object('audience', w.audience, 'revision', w.live_revision),
      'tables', case when w.audience = 'link' and i.seating->'shown' = 'true'::jsonb then (select coalesce(jsonb_agg(jsonb_build_object('name', t->>'name', 'shape', t->>'shape', 'seats', t->'seats') order by n), '[]'::jsonb) from jsonb_array_elements(i.seating->'tables') with ordinality x(t, n)) else '[]'::jsonb end)
    from public.restaurant_invitations i join public.restaurant_event_web w on w.invitation_id = i.id
    where i.id = p_id and i.project_id = p_restaurant and w.live is not null and i.links->'screen' = 'true'::jsonb;
$$;

revoke all on function public.restaurant_event_web_ok(jsonb), public.restaurant_event_web_screen(uuid, uuid), public.restaurant_event_web_list(uuid), public.restaurant_event_web_set(uuid, uuid, text, integer, jsonb),
  public.restaurant_invitation_get(uuid, uuid, text), public.restaurant_invitation_reply(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb),
  public.restaurant_invitation_get_base(uuid, uuid, text), public.restaurant_invitation_reply_base(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.restaurant_event_web_list(uuid), public.restaurant_event_web_set(uuid, uuid, text, integer, jsonb) to authenticated;
grant execute on function public.restaurant_event_web_screen(uuid, uuid), public.restaurant_invitation_get(uuid, uuid, text), public.restaurant_invitation_reply(uuid, uuid, text, text, boolean, integer, text, boolean, jsonb, jsonb, jsonb) to service_role;

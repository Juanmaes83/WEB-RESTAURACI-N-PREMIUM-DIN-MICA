-- B65 · El brindis a la vez (1/1/2027). CANDIDATA. Va después de restaurant_event_web.sql.
--
-- · Una sola hora por fiesta: la pone la base, no el navegador de quien pulsa. Solo el dueño, solo con la web publicada y solo el día de la fiesta (o su madrugada).
-- · No hay invitados ni mensajes: nadie recibe un aviso. Lo enseñan la tele y los móviles que ya tienen la web abierta.
-- · Reversión: volver a crear list, screen y get como están en restaurant_event_web.sql, borrar restaurant_event_web_toast y la columna toast_at.

alter table public.restaurant_event_web add column toast_at timestamptz;

/* p_seconds: dentro de cuánto, de 1 a 10 minutos; 0 lo cancela. Devuelve cuánto falta, para no depender del reloj de quien pulsa */
create function public.restaurant_event_web_toast(p_project uuid, p_id uuid, p_seconds integer) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare w public.restaurant_event_web; e date; hoy date := public.restaurant_invitation_today();
begin
  if not public.restaurant_invitation_owner(p_project) then return null; end if;
  select i.event_on into e from public.restaurant_invitations i where i.id = p_id and i.project_id = p_project;
  if not found then return null; end if;
  if p_seconds is null or (p_seconds <> 0 and p_seconds not between 60 and 600) then return '{"error":"form"}'::jsonb; end if;
  select * into w from public.restaurant_event_web where invitation_id = p_id for update;
  if not found then return null; end if;
  if p_seconds = 0 then
    /* lo que ya ha sonado no se cancela */
    update public.restaurant_event_web set toast_at = null where invitation_id = p_id and toast_at > clock_timestamp();
    return '{"in":null}'::jsonb;
  end if;
  if w.live is null or e not in (hoy, hoy - 1) then return '{"error":"day"}'::jsonb; end if;
  if w.toast_at > clock_timestamp() then return jsonb_build_object('error', 'busy', 'in', extract(epoch from w.toast_at - clock_timestamp())); end if;
  update public.restaurant_event_web set toast_at = clock_timestamp() + make_interval(secs => p_seconds) where invitation_id = p_id;
  return jsonb_build_object('in', p_seconds);
end $$;

/* lo mismo que en restaurant_event_web.sql, con la hora del brindis */
create or replace function public.restaurant_event_web_list(p_project uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.restaurant_invitation_owner(p_project) then coalesce((select jsonb_object_agg(w.invitation_id, jsonb_build_object('draft', w.draft, 'live', w.live, 'audience', w.audience, 'revision', w.revision,
    'changed', w.live is not null and w.live is distinct from w.draft, 'published', w.published_at, 'toast', case when w.toast_at > clock_timestamp() then extract(epoch from w.toast_at - clock_timestamp()) end))
    from public.restaurant_event_web w join public.restaurant_invitations i on i.id = w.invitation_id where i.project_id = p_project), '{}'::jsonb) end;
$$;
create or replace function public.restaurant_event_web_screen(p_restaurant uuid, p_id uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('content', i.content, 'event', i.event_on, 'web', w.live || jsonb_build_object('audience', w.audience, 'revision', w.live_revision, 'toast', w.toast_at),
      'tables', case when w.audience = 'link' and i.seating->'shown' = 'true'::jsonb then (select coalesce(jsonb_agg(jsonb_build_object('name', t->>'name', 'shape', t->>'shape', 'seats', t->'seats') order by n), '[]'::jsonb) from jsonb_array_elements(i.seating->'tables') with ordinality x(t, n)) else '[]'::jsonb end)
    from public.restaurant_invitations i join public.restaurant_event_web w on w.invitation_id = i.id
    where i.id = p_id and i.project_id = p_restaurant and w.live is not null and i.links->'screen' = 'true'::jsonb;
$$;
create or replace function public.restaurant_invitation_get(p_restaurant uuid, p_id uuid, p_key_hash text default null)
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
  return r || jsonb_build_object('web', w.live || jsonb_build_object('revision', w.live_revision, 'toast', w.toast_at) || case when b is null then '{}'::jsonb else jsonb_build_object('book', b) end);
end $$;

revoke all on function public.restaurant_event_web_toast(uuid, uuid, integer) from public, anon, authenticated, service_role;
grant execute on function public.restaurant_event_web_toast(uuid, uuid, integer) to authenticated;

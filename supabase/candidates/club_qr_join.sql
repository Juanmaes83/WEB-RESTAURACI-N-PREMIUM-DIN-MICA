-- M06 · Alta al club desde el QR de la mesa (piedra C08, tramo 2, 26/12/2026). CANDIDATA, en rama, sin fusionar.
-- No se aplica a Producción. Depende de la candidata de M03 (supabase/candidates/restaurant_qr_codes.sql).
--
-- · Alta en un paso, sin cuenta: un nombre (o apodo) y, si quiere, un contacto (correo o teléfono).
--   Sin contacto, el miembro se reconoce por su código de socio, que la página guarda en el navegador.
-- · Consentimiento para comunicaciones aparte y nunca por defecto. Sin él, el alta vale igual; con él, queda
--   registrado con la versión del texto que se enseñó. Solo se admite con un contacto. Esta candidata no envía nada.
-- · Idempotente: el mismo reintento (request_id) devuelve el mismo miembro; el mismo contacto no crea otro.
--   El contacto no se devuelve nunca, ni se cambia el miembro que ya existía.
-- · Solo desde un QR de ese mismo local (una mesa retirada sigue sirviendo, como en M03), con el local publicado. Tope: 300 altas por local y día.
-- · Solo service_role (POST /api/quotes action 'club-join', con CLUB_ALTA_QR_TEST). Nadie más lee la tabla.

create table public.club_qr_members (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  member_code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 12))
    check (member_code ~ '^[0-9A-F]{12}$'),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  contact text not null default '' check (char_length(contact) <= 120),
  contact_kind text not null default '' check (contact_kind in ('', 'email', 'phone')),
  comms_consent boolean not null default false,
  request_id uuid not null,
  qr_code text references public.restaurant_qr_codes(code) on delete set null,
  created_at timestamptz not null default now(),
  check ((contact = '') = (contact_kind = '')),
  check (comms_consent = false or contact <> ''),
  constraint club_qr_members_request unique (restaurant_id, request_id)
);
-- un contacto, un miembro por local
create unique index club_qr_members_contact on public.club_qr_members (restaurant_id, contact) where contact <> '';
create index club_qr_members_day on public.club_qr_members (restaurant_id, created_at desc);

create table public.club_qr_consent_log (
  seq bigint generated always as identity primary key,
  member_id uuid not null references public.club_qr_members(id) on delete cascade,
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  purpose text not null check (purpose = 'club-comms'),
  value boolean not null,
  text_version text not null check (char_length(text_version) between 1 and 60),
  source text not null default 'qr' check (source = 'qr'),
  at timestamptz not null default now()
);

alter table public.club_qr_members enable row level security;
alter table public.club_qr_consent_log enable row level security;
revoke all on public.club_qr_members, public.club_qr_consent_log from public, anon, authenticated;

create function public.club_qr_join(p_restaurant uuid, p_code text, p_request uuid, p_name text, p_contact text,
                                    p_consent boolean, p_text_version text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  m public.club_qr_members;
  nm text := btrim(coalesce(p_name, ''));
  c text := btrim(coalesce(p_contact, ''));
  k text := '';
  cname text;
  tries integer := 0;
begin
  if p_restaurant is null or p_request is null then return jsonb_build_object('ok', false, 'reason', 'request'); end if;
  -- reintento de la misma petición: la misma respuesta, sin crear nada
  select * into m from public.club_qr_members where restaurant_id = p_restaurant and request_id = p_request;
  if found then
    return jsonb_build_object('ok', true, 'joined', true, 'repeat', true, 'code', m.member_code, 'name', m.name);
  end if;
  -- solo desde un QR de este mismo local (retirado también: su papel sigue abriendo), con el local publicado
  if coalesce(p_code, '') !~ '^[0-9a-f]{16}$'
     or not exists (select 1 from public.restaurant_qr_codes q
                    where q.code = p_code and q.project_id = p_restaurant)
     or not exists (select 1 from public.restaurant_preview_publications p where p.project_id = p_restaurant) then
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  if char_length(nm) not between 1 and 40 then return jsonb_build_object('ok', false, 'reason', 'name'); end if;
  if c <> '' then
    if position('@' in c) > 0 then
      c := lower(c); k := 'email';
      if char_length(c) > 120 or c !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
        return jsonb_build_object('ok', false, 'reason', 'contact');
      end if;
    else
      c := regexp_replace(c, '[[:space:]().-]', '', 'g'); k := 'phone';
      if c ~ '^00' then c := '+' || substr(c, 3); end if;
      if c ~ '^[6789][0-9]{8}$' then c := '+34' || c; end if;   -- móvil o fijo español sin prefijo
      if c !~ '^\+[0-9]{8,15}$' then return jsonb_build_object('ok', false, 'reason', 'contact'); end if;
    end if;
  end if;
  if p_consent is true and c = '' then return jsonb_build_object('ok', false, 'reason', 'consent-contact'); end if;
  if p_consent is true and char_length(coalesce(p_text_version, '')) not between 1 and 60 then
    return jsonb_build_object('ok', false, 'reason', 'request');
  end if;
  if (select count(*) from public.club_qr_members x
        where x.restaurant_id = p_restaurant and x.created_at > now() - interval '1 day') >= 300 then
    return jsonb_build_object('ok', false, 'reason', 'busy');
  end if;
  -- el mismo contacto no crea otro miembro, ni cambia el que ya hay
  if c <> '' and exists (select 1 from public.club_qr_members x where x.restaurant_id = p_restaurant and x.contact = c) then
    return jsonb_build_object('ok', true, 'joined', false, 'reason', 'contact-exists');
  end if;
  loop
    begin
      insert into public.club_qr_members (restaurant_id, name, contact, contact_kind, comms_consent, request_id, qr_code)
        values (p_restaurant, nm, c, k, p_consent is true, p_request, p_code)
        returning * into m;
      exit;
    exception when unique_violation then
      get stacked diagnostics cname = constraint_name;
      -- dos peticiones a la vez: la otra ganó
      if cname = 'club_qr_members_request' then
        select * into m from public.club_qr_members where restaurant_id = p_restaurant and request_id = p_request;
        return jsonb_build_object('ok', true, 'joined', true, 'repeat', true, 'code', m.member_code, 'name', m.name);
      elsif cname = 'club_qr_members_contact' then
        return jsonb_build_object('ok', true, 'joined', false, 'reason', 'contact-exists');
      end if;
      -- código de socio repetido (azar): otro intento
      tries := tries + 1;
      if tries >= 3 then raise; end if;
    end;
  end loop;
  if m.comms_consent then
    insert into public.club_qr_consent_log (member_id, restaurant_id, purpose, value, text_version)
      values (m.id, p_restaurant, 'club-comms', true, p_text_version);
  end if;
  return jsonb_build_object('ok', true, 'joined', true, 'repeat', false, 'code', m.member_code, 'name', m.name);
end
$$;

-- salir del club con el código de socio: se borra el miembro y su registro de consentimiento
create function public.club_qr_forget(p_restaurant uuid, p_member_code text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from public.club_qr_members where restaurant_id = p_restaurant and member_code = upper(coalesce(p_member_code, ''));
  return found;
end
$$;

revoke all on function public.club_qr_join(uuid, text, uuid, text, text, boolean, text) from public, anon, authenticated;
revoke all on function public.club_qr_forget(uuid, text) from public, anon, authenticated;
grant execute on function public.club_qr_join(uuid, text, uuid, text, text, boolean, text) to service_role;
grant execute on function public.club_qr_forget(uuid, text) to service_role;

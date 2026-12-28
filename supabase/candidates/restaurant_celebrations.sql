-- D1 · El Libro de tu Celebración (28/12/2026). CANDIDATA, en rama, sin fusionar. No se aplica a Producción.
--
-- · El dueño prepara un libro con las fotos y dedicatorias de una celebración y lo entrega con DOS cosas: un enlace y un código.
--   El enlace solo no abre nada. El código no se guarda: solo su huella, con sal.
-- · Cinco códigos malos seguidos cierran la puerta 15 minutos. Abrir da un pase de 2 horas; sin pase no se ve ni una foto.
-- · Las fotos viven en esta tabla, no en un almacén con direcciones públicas: cada una se pide con el pase, y se comprueba que
--   es de ese libro y de ese local.
-- · Cerrar el libro (o cambiar el código, o que caduque) corta los pases en el acto, también a quien lo tenga abierto.
-- · Borrar el libro borra sus fotos. Cada foto exige que el dueño declare que tiene permiso para usarla.
-- · Sin avisos, sin cobros y sin datos de contacto.

create table public.restaurant_celebrations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  content jsonb not null check (jsonb_typeof(content) = 'object' and pg_column_size(content) < 60000),
  code_salt text not null, code_hash text not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  expires_at timestamptz not null,
  tries integer not null default 0, locked_until timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index restaurant_celebrations_project_idx on public.restaurant_celebrations (project_id, created_at desc);

create table public.restaurant_celebration_photos (
  id uuid primary key default gen_random_uuid(),
  celebration_id uuid not null references public.restaurant_celebrations(id) on delete cascade,
  slot text not null check (slot ~ '^[a-z0-9]{1,12}$'),
  mime text not null check (mime in ('image/webp', 'image/jpeg')),
  bytes bytea not null check (octet_length(bytes) between 100 and 700000),
  permission_at timestamptz not null default now(),
  unique (celebration_id, slot)
);

create table public.restaurant_celebration_passes (
  pass_hash text primary key,
  celebration_id uuid not null references public.restaurant_celebrations(id) on delete cascade,
  expires_at timestamptz not null
);
create index restaurant_celebration_passes_book_idx on public.restaurant_celebration_passes (celebration_id);

alter table public.restaurant_celebrations enable row level security;
alter table public.restaurant_celebration_photos enable row level security;
alter table public.restaurant_celebration_passes enable row level security;
revoke all on public.restaurant_celebrations, public.restaurant_celebration_photos, public.restaurant_celebration_passes from public, anon, authenticated;

create function public.restaurant_celebration_owner(p_project uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false)
     and exists (select 1 from public.restaurant_projects p where p.id = p_project and p.owner_id = (select auth.uid()));
$$;
create function public.restaurant_celebration_print(p_salt text, p_code text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(p_salt || ':' || upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex');
$$;

/* ---- el dueño ---- */
/* p_code vacío en una edición = el código de antes sigue valiendo */
create function public.restaurant_celebration_save(p_project uuid, p_id uuid default null, p_content jsonb default null, p_code text default null, p_days integer default 90)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare b public.restaurant_celebrations; salt text; clean text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if not public.restaurant_celebration_owner(p_project) then return null; end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' or pg_column_size(p_content) >= 60000 then return jsonb_build_object('error', 'content'); end if;
  if p_days is null or p_days not between 1 and 365 then return jsonb_build_object('error', 'days'); end if;
  if clean <> '' and char_length(clean) not between 8 and 20 then return jsonb_build_object('error', 'code'); end if;
  if p_id is null then
    if clean = '' then return jsonb_build_object('error', 'code'); end if;
    if (select count(*) from public.restaurant_celebrations where project_id = p_project) >= 200 then return jsonb_build_object('error', 'many'); end if;
    salt := replace(gen_random_uuid()::text, '-', '');
    insert into public.restaurant_celebrations (project_id, content, code_salt, code_hash, expires_at)
      values (p_project, p_content, salt, public.restaurant_celebration_print(salt, clean), now() + make_interval(days => p_days)) returning * into b;
  else
    select * into b from public.restaurant_celebrations where id = p_id and project_id = p_project for update;
    if not found then return null; end if;
    if clean <> '' then
      salt := replace(gen_random_uuid()::text, '-', '');
      update public.restaurant_celebrations set code_salt = salt, code_hash = public.restaurant_celebration_print(salt, clean), tries = 0, locked_until = null where id = b.id;
      delete from public.restaurant_celebration_passes where celebration_id = b.id;
    end if;
    update public.restaurant_celebrations set content = p_content, expires_at = now() + make_interval(days => p_days), updated_at = now() where id = b.id returning * into b;
  end if;
  return jsonb_build_object('id', b.id, 'status', b.status, 'expiresAt', b.expires_at);
end $$;

create function public.restaurant_celebration_photo_put(p_project uuid, p_id uuid, p_slot text, p_mime text, p_data text, p_permission boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare raw bytea;
begin
  if not public.restaurant_celebration_owner(p_project) then return null; end if;
  if p_permission is not true then return jsonb_build_object('error', 'permission'); end if;
  if not exists (select 1 from public.restaurant_celebrations where id = p_id and project_id = p_project) then return null; end if;
  if p_mime not in ('image/webp', 'image/jpeg') or p_slot !~ '^[a-z0-9]{1,12}$' or char_length(coalesce(p_data, '')) > 960000 then return jsonb_build_object('error', 'photo'); end if;
  begin raw := decode(p_data, 'base64'); exception when others then return jsonb_build_object('error', 'photo'); end;
  if octet_length(raw) not between 100 and 700000 then return jsonb_build_object('error', 'photo'); end if;
  /* el archivo es lo que dice ser */
  if not (p_mime = 'image/jpeg' and substring(raw from 1 for 3) = '\xffd8ff'::bytea
       or p_mime = 'image/webp' and substring(raw from 1 for 4) = 'RIFF'::bytea and substring(raw from 9 for 4) = 'WEBP'::bytea) then return jsonb_build_object('error', 'photo'); end if;
  if (select count(*) from public.restaurant_celebration_photos where celebration_id = p_id and slot <> p_slot) >= 12 then return jsonb_build_object('error', 'many'); end if;
  insert into public.restaurant_celebration_photos (celebration_id, slot, mime, bytes) values (p_id, p_slot, p_mime, raw)
    on conflict (celebration_id, slot) do update set mime = excluded.mime, bytes = excluded.bytes, permission_at = now();
  return jsonb_build_object('slot', p_slot);
end $$;

create function public.restaurant_celebration_list(p_project uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.restaurant_celebration_owner(p_project) then coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'content', b.content,
      'status', case when b.status = 'open' and b.expires_at <= now() then 'expired' else b.status end, 'expiresAt', b.expires_at,
      'photos', (select coalesce(jsonb_agg(p.slot order by p.slot), '[]'::jsonb) from public.restaurant_celebration_photos p where p.celebration_id = b.id)) order by b.created_at desc)
    from public.restaurant_celebrations b where b.project_id = p_project), '[]'::jsonb) end;
$$;

/* el dueño ve sus propias fotos para retocar el libro */
create function public.restaurant_celebration_photo_own(p_project uuid, p_id uuid, p_slot text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.restaurant_celebration_owner(p_project) then (select jsonb_build_object('mime', f.mime, 'data', replace(encode(f.bytes, 'base64'), E'\n', ''))
    from public.restaurant_celebration_photos f join public.restaurant_celebrations b on b.id = f.celebration_id
    where b.project_id = p_project and b.id = p_id and f.slot = p_slot) end;
$$;

/* p_what: close · reopen · delete · photo (quita una foto) */
create function public.restaurant_celebration_manage(p_project uuid, p_id uuid, p_what text, p_slot text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.restaurant_celebration_owner(p_project) or not exists (select 1 from public.restaurant_celebrations where id = p_id and project_id = p_project) then return null; end if;
  if p_what = 'close' then
    update public.restaurant_celebrations set status = 'closed', updated_at = now() where id = p_id;
    delete from public.restaurant_celebration_passes where celebration_id = p_id;
  elsif p_what = 'reopen' then update public.restaurant_celebrations set status = 'open', tries = 0, locked_until = null, updated_at = now() where id = p_id;
  elsif p_what = 'delete' then delete from public.restaurant_celebrations where id = p_id;
  elsif p_what = 'photo' then delete from public.restaurant_celebration_photos where celebration_id = p_id and slot = p_slot;
  else return jsonb_build_object('error', 'what'); end if;
  return jsonb_build_object('done', p_what);
end $$;

/* ---- quien recibe el libro (solo a través del servidor) ---- */
/* un libro que no existe, de otro local, cerrado o caducado contesta lo mismo que un código malo: no se da ninguna pista.
   Solo con el código bueno se explica que está cerrado o caducado. */
create function public.restaurant_celebration_open(p_restaurant uuid, p_id uuid, p_code text, p_pass_hash text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare b public.restaurant_celebrations;
begin
  select * into b from public.restaurant_celebrations where id = p_id and project_id = p_restaurant for update;
  if not found then return jsonb_build_object('error', 'code'); end if;
  if b.locked_until > now() then return jsonb_build_object('error', 'wait', 'seconds', ceil(extract(epoch from b.locked_until - now()))::int); end if;
  if b.code_hash <> public.restaurant_celebration_print(b.code_salt, p_code) then
    update public.restaurant_celebrations set tries = case when tries >= 4 then 0 else tries + 1 end,
      locked_until = case when tries >= 4 then now() + interval '15 minutes' end where id = b.id;
    return jsonb_build_object('error', 'code');
  end if;
  update public.restaurant_celebrations set tries = 0, locked_until = null where id = b.id;
  if b.status <> 'open' then return jsonb_build_object('error', 'closed'); end if;
  if b.expires_at <= now() then return jsonb_build_object('error', 'expired'); end if;
  if p_pass_hash is null or p_pass_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('error', 'pass'); end if;
  delete from public.restaurant_celebration_passes where expires_at <= now();
  insert into public.restaurant_celebration_passes (pass_hash, celebration_id, expires_at) values (p_pass_hash, b.id, least(now() + interval '2 hours', b.expires_at));
  return jsonb_build_object('content', b.content, 'photos', (select coalesce(jsonb_agg(slot order by slot), '[]'::jsonb) from public.restaurant_celebration_photos where celebration_id = b.id));
end $$;

/* p_slot vacío: solo pregunta si el pase sigue valiendo */
create function public.restaurant_celebration_photo(p_restaurant uuid, p_id uuid, p_pass_hash text, p_slot text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare f public.restaurant_celebration_photos;
begin
  if not exists (select 1 from public.restaurant_celebration_passes s join public.restaurant_celebrations b on b.id = s.celebration_id
     where s.pass_hash = p_pass_hash and s.expires_at > now() and b.id = p_id and b.project_id = p_restaurant and b.status = 'open' and b.expires_at > now()) then
    return jsonb_build_object('error', 'pass'); end if;
  if p_slot is null then return jsonb_build_object('valid', true); end if;
  select * into f from public.restaurant_celebration_photos where celebration_id = p_id and slot = p_slot;
  if not found then return jsonb_build_object('error', 'photo'); end if;
  return jsonb_build_object('mime', f.mime, 'data', replace(encode(f.bytes, 'base64'), E'\n', ''));
end $$;

revoke all on function public.restaurant_celebration_owner(uuid), public.restaurant_celebration_print(text, text),
  public.restaurant_celebration_save(uuid, uuid, jsonb, text, integer), public.restaurant_celebration_photo_put(uuid, uuid, text, text, text, boolean),
  public.restaurant_celebration_list(uuid), public.restaurant_celebration_photo_own(uuid, uuid, text), public.restaurant_celebration_manage(uuid, uuid, text, text),
  public.restaurant_celebration_open(uuid, uuid, text, text), public.restaurant_celebration_photo(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.restaurant_celebration_save(uuid, uuid, jsonb, text, integer), public.restaurant_celebration_photo_put(uuid, uuid, text, text, text, boolean),
  public.restaurant_celebration_list(uuid), public.restaurant_celebration_photo_own(uuid, uuid, text), public.restaurant_celebration_manage(uuid, uuid, text, text) to authenticated;
grant execute on function public.restaurant_celebration_open(uuid, uuid, text, text), public.restaurant_celebration_photo(uuid, uuid, text, text) to service_role;

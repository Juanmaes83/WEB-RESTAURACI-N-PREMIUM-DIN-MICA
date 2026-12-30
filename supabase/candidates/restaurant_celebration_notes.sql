-- EX11 · Dedicatorias de los invitados en el libro (30/12/2026). CANDIDATA, en rama. No está aplicada en ningún sitio.
-- Va después de restaurant_celebrations.sql.
--
-- · Quien ha abierto el libro con su código puede dejar una dedicatoria, si el dueño lo ha permitido en ese libro (content.guests).
-- · Nadie más la ve hasta que el dueño la acepta. Aceptar la pasa al libro; quitar la borra. En los dos casos sale de esta tabla.
-- · Solo texto, nombre y trazos de una firma. Sin contacto, sin fotos y sin avisos. Borrar el libro borra las que esperan.

create table public.restaurant_celebration_notes (
  id uuid primary key default gen_random_uuid(),
  celebration_id uuid not null references public.restaurant_celebrations(id) on delete cascade,
  pass_hash text not null,
  body text not null check (char_length(body) between 1 and 600),
  author text not null check (char_length(author) between 1 and 60),
  firma text not null default '' check (char_length(firma) <= 3600 and firma ~ '^(|\d{1,3},\d{1,3}([ |]\d{1,3},\d{1,3})*)$'),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index restaurant_celebration_notes_book_idx on public.restaurant_celebration_notes (celebration_id, created_at);
alter table public.restaurant_celebration_notes enable row level security;
revoke all on public.restaurant_celebration_notes from public, anon, authenticated;

/* ---- el invitado (solo a través del servidor, con el pase del libro abierto) ---- */
create function public.restaurant_celebration_note_leave(p_restaurant uuid, p_id uuid, p_pass_hash text, p_body text, p_author text, p_firma text, p_consent boolean)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare b public.restaurant_celebrations;
begin
  select * into b from public.restaurant_celebrations where id = p_id and project_id = p_restaurant for update;
  if not found or b.status <> 'open' or b.expires_at <= now() or not exists (select 1 from public.restaurant_celebration_passes s
     where s.pass_hash = p_pass_hash and s.celebration_id = p_id and s.expires_at > now()) then return jsonb_build_object('error', 'pass'); end if;
  if b.content->'guests' is distinct from 'true'::jsonb then return jsonb_build_object('error', 'off'); end if;
  if p_consent is not true then return jsonb_build_object('error', 'consent'); end if;
  /* si se cortó la respuesta y la manda otra vez, no se duplica */
  if exists (select 1 from public.restaurant_celebration_notes where celebration_id = p_id and pass_hash = p_pass_hash and body = p_body and author = p_author) then return jsonb_build_object('left', true); end if;
  if (select count(*) from public.restaurant_celebration_notes where celebration_id = p_id) >= 100
     or (select count(*) from public.restaurant_celebration_notes where celebration_id = p_id and pass_hash = p_pass_hash) >= 5 then return jsonb_build_object('error', 'many'); end if;
  begin
    insert into public.restaurant_celebration_notes (celebration_id, pass_hash, body, author, firma) values (p_id, p_pass_hash, p_body, p_author, coalesce(p_firma, ''));
  exception when check_violation or not_null_violation then return jsonb_build_object('error', 'form'); end;
  return jsonb_build_object('left', true);
end $$;

/* ---- el dueño ---- */
create function public.restaurant_celebration_notes(p_project uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.restaurant_celebration_owner(p_project) then coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'book', n.celebration_id, 'text', n.body, 'author', n.author, 'firma', n.firma, 'at', n.created_at) order by n.created_at, n.id)
    from public.restaurant_celebration_notes n join public.restaurant_celebrations b on b.id = n.celebration_id where b.project_id = p_project), '[]'::jsonb) end;
$$;

/* p_what: add (pasa al libro) · drop (se borra) */
create function public.restaurant_celebration_note_decide(p_project uuid, p_note uuid, p_what text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare n public.restaurant_celebration_notes; b public.restaurant_celebrations; c jsonb;
begin
  if not public.restaurant_celebration_owner(p_project) then return null; end if;
  if p_what is null or p_what not in ('add', 'drop') then return jsonb_build_object('error', 'what'); end if;
  select bk.* into b from public.restaurant_celebrations bk join public.restaurant_celebration_notes x on x.celebration_id = bk.id where x.id = p_note and bk.project_id = p_project for update of bk;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  select * into n from public.restaurant_celebration_notes where id = p_note for update;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  if p_what = 'add' then
    c := jsonb_set(b.content, '{dedications}', coalesce(b.content->'dedications', '[]'::jsonb) || jsonb_build_array(
      jsonb_build_object('text', n.body, 'author', n.author) || case when n.firma = '' then '{}'::jsonb else jsonb_build_object('firma', n.firma) end));
    if jsonb_array_length(c->'dedications') > 60 or pg_column_size(c) >= 58000 then return jsonb_build_object('error', 'full'); end if;
    update public.restaurant_celebrations set content = c, updated_at = now() where id = b.id;
  end if;
  delete from public.restaurant_celebration_notes where id = n.id;
  return jsonb_build_object('done', p_what);
end $$;

revoke all on function public.restaurant_celebration_note_leave(uuid, uuid, text, text, text, text, boolean), public.restaurant_celebration_notes(uuid), public.restaurant_celebration_note_decide(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.restaurant_celebration_note_leave(uuid, uuid, text, text, text, text, boolean) to service_role;
grant execute on function public.restaurant_celebration_notes(uuid), public.restaurant_celebration_note_decide(uuid, uuid, text) to authenticated;

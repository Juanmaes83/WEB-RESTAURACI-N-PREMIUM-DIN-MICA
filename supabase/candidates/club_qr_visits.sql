-- C38 · Los socios del QR suman visitas (30/12/2026). CANDIDATA, sin aplicar en ningún sitio. Ver docs/SOCIOS-DEL-QR.md
-- Depende de club_qr_join.sql (la tabla de socios) y de la migración rewards_fs15 (el libro de puntos y sellos).
--
-- · Un socio del QR no tiene cuenta, y reward_moves pide una. Sus sellos van aquí, con la MISMA forma, hasta que entre en «Mi cuenta».
-- · Al entrar y pulsar «Pasar mis visitas», sus movimientos pasan a reward_moves y se borran de aquí: nunca cuentan dos veces.
--   Un día sellado en los dos sitios queda en uno (la clave única del libro).
-- · Un socio solo se une a una cuenta. Con otra, se rechaza.
-- · Al borrar esa cuenta se borran también sus fichas de socio.
-- · Solo service_role.

alter table public.club_qr_members add column user_id uuid references auth.users(id) on delete cascade;
create index club_qr_members_user on public.club_qr_members (restaurant_id, user_id) where user_id is not null;

create table public.club_qr_moves (
  seq bigint generated always as identity primary key,
  member_id uuid not null references public.club_qr_members(id) on delete cascade,
  kind text not null check (kind in ('earn','reverse','redeem','expire')),
  event text not null,
  points integer not null,
  rules text,
  expires_at timestamptz,
  at timestamptz not null default now(),
  unique (member_id, kind, event)
);
alter table public.club_qr_moves enable row level security;
revoke all on public.club_qr_moves from public, anon, authenticated;

-- la ficha, por su código (el cliente) o por su número interno (el código firmado que lee el local). El contacto no sale nunca
create function public.club_qr_member(p_restaurant uuid, p_code text default null, p_member uuid default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'name', m.name, 'user', m.user_id)
  from public.club_qr_members m
  where m.restaurant_id = p_restaurant and (m.id = p_member or (p_member is null and m.member_code = upper(p_code)))
$$;

create function public.club_qr_moves(p_restaurant uuid, p_member uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('kind', v.kind, 'event', v.event, 'points', v.points, 'rules', v.rules,
    'expiresAt', v.expires_at, 'at', v.at) order by v.seq), '[]')
  from public.club_qr_moves v join public.club_qr_members m on m.id = v.member_id
  where m.restaurant_id = p_restaurant and m.id = p_member
$$;

-- unir, sellar y canjear se turnan por la fila del socio: un sello no puede caer en una ficha que ya pasó a una cuenta
create function public.club_qr_put(p_restaurant uuid, p_member uuid, p_move jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.club_qr_members where restaurant_id = p_restaurant and id = p_member and user_id is null for update;
  if not found then return false; end if;
  insert into public.club_qr_moves (member_id, kind, event, points, rules, expires_at)
  values (p_member, p_move->>'kind', p_move->>'event', (p_move->>'points')::integer, p_move->>'rules', (p_move->>'expiresAt')::timestamptz)
  on conflict do nothing;
  return found;
end $$;

create function public.club_qr_redeem(p_restaurant uuid, p_member uuid, p_event text, p_points integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare bal integer;
begin
  if p_points is null or p_points <= 0 then return jsonb_build_object('ok', false, 'reason', 'points'); end if;
  perform 1 from public.club_qr_members where restaurant_id = p_restaurant and id = p_member and user_id is null for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'linked'); end if;
  if exists (select 1 from public.club_qr_moves where member_id = p_member and kind = 'redeem' and event = p_event) then
    return jsonb_build_object('ok', true, 'repeat', true); end if;
  select coalesce(sum(points), 0) into bal from public.club_qr_moves where member_id = p_member;
  if bal < p_points then return jsonb_build_object('ok', false, 'reason', 'balance', 'balance', bal); end if;
  insert into public.club_qr_moves (member_id, kind, event, points) values (p_member, 'redeem', p_event, -p_points);
  return jsonb_build_object('ok', true, 'balance', bal - p_points);
end $$;

-- pasar las visitas de un socio a la cuenta de quien trae su código
create function public.club_qr_link(p_restaurant uuid, p_code text, p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.club_qr_members; n integer;
begin
  if not exists (select 1 from public.customers where restaurant_id = p_restaurant and user_id = p_user) then
    return jsonb_build_object('ok', false, 'reason', 'no-profile'); end if;
  select * into m from public.club_qr_members where restaurant_id = p_restaurant and member_code = upper(coalesce(p_code, '')) for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no-member'); end if;
  if m.user_id = p_user then return jsonb_build_object('ok', true, 'repeat', true, 'visits', 0); end if;
  if m.user_id is not null then return jsonb_build_object('ok', false, 'reason', 'linked'); end if;
  perform pg_advisory_xact_lock(hashtext('rewards:' || p_restaurant::text || ':' || p_user::text));
  -- un día sellado en los dos sitios vale uno: del socio no pasa ni ese sello ni lo que lo quitó
  with ya as (select event from public.reward_moves where restaurant_id = p_restaurant and user_id = p_user and program = 'sellos' and kind = 'earn')
  insert into public.reward_moves (restaurant_id, user_id, program, kind, event, points, rules, expires_at, at)
    select p_restaurant, p_user, 'sellos', v.kind, v.event, v.points, v.rules, v.expires_at, v.at
    from public.club_qr_moves v where v.member_id = m.id and not (v.kind <> 'redeem' and v.event in (select event from ya))
    order by v.seq
  on conflict do nothing;
  select count(*) into n from public.club_qr_moves where member_id = m.id and kind = 'earn';
  delete from public.club_qr_moves where member_id = m.id;
  update public.club_qr_members set user_id = p_user where id = m.id;
  return jsonb_build_object('ok', true, 'repeat', false, 'visits', n);
end $$;

create function public.customers_forget_qr() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.club_qr_members where restaurant_id = old.restaurant_id and user_id = old.user_id;
  return old;
end $$;
create trigger customers_forget_qr after delete on public.customers for each row execute function public.customers_forget_qr();

revoke all on function public.club_qr_member(uuid, text, uuid), public.club_qr_moves(uuid, uuid), public.club_qr_put(uuid, uuid, jsonb),
  public.club_qr_redeem(uuid, uuid, text, integer), public.club_qr_link(uuid, text, uuid), public.customers_forget_qr() from public, anon, authenticated;
grant execute on function public.club_qr_member(uuid, text, uuid), public.club_qr_moves(uuid, uuid), public.club_qr_put(uuid, uuid, jsonb),
  public.club_qr_redeem(uuid, uuid, text, integer), public.club_qr_link(uuid, text, uuid) to service_role;

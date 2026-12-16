-- Avisos por correo (Resend): un registro por pedido y tipo para no enviar dos veces el mismo aviso.
--   confirmation: al cobrarse el pedido (servicio, con enlace de seguimiento).
--   review: al recoger o entregar, SOLO si el cliente aceptó recibir la petición de opinión (contact.reviewConsent).
--   No se guarda el correo aquí: se lee del presupuesto en el momento de enviar.
create table public.order_notifications (
  order_id uuid not null references public.orders(id) on delete cascade,
  kind text not null check (kind in ('confirmation','review')),
  status text not null default 'pending' check (status in ('pending','sent','failed','skipped')),
  detail text not null default '',
  created_at timestamptz not null default now(),
  primary key (order_id, kind)
);
alter table public.order_notifications enable row level security;
revoke all on public.order_notifications from anon, authenticated;

-- reclama el aviso (idempotente) y devuelve lo necesario para escribirlo
create function public.notify_claim(p_ref text, p_kind text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.orders; q jsonb; pub jsonb;
begin
  select * into o from public.orders where ref = p_ref;
  if not found then return jsonb_build_object('claimed', false, 'reason', 'not-found'); end if;
  insert into public.order_notifications (order_id, kind) values (o.id, p_kind) on conflict do nothing;
  if not found then return jsonb_build_object('claimed', false, 'reason', 'already'); end if;
  select body into q from public.quotes where id = o.quote_id;
  select snapshot into pub from public.restaurant_preview_publications where project_id = o.restaurant_id order by draft_version desc limit 1;
  return jsonb_build_object('claimed', true, 'ref', o.ref, 'restaurantId', o.restaurant_id, 'totalMinor', o.amount_minor, 'currency', o.currency,
    'email', coalesce(q->'contact'->>'email', ''), 'name', coalesce(q->'contact'->>'name', ''),
    'reviewConsent', coalesce((q->'contact'->>'reviewConsent')::boolean, false), 'snapshot', pub);
end $$;

create function public.notify_done(p_ref text, p_kind text, p_status text, p_detail text)
returns void language sql security definer set search_path = '' as $$
  update public.order_notifications n set status = p_status, detail = left(coalesce(p_detail, ''), 200)
  from public.orders o where o.ref = p_ref and n.order_id = o.id and n.kind = p_kind
$$;

revoke execute on function public.notify_claim(text, text), public.notify_done(text, text, text, text) from public, anon, authenticated;
grant execute on function public.notify_claim(text, text), public.notify_done(text, text, text, text) to service_role;

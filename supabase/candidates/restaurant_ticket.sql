-- Solo ensayo aislado. Requiere restaurant_reservations_public.sql.
begin;
alter table public.restaurant_reservation_settings
  add column ticket_mode text not null default 'attendance' check (ticket_mode in ('attendance','booking'));
alter table public.restaurant_reservation_requests add column ticket_ack text
  check (ticket_ack in ('attendance','booking'));

-- p_expected solo detecta que el modo ha cambiado desde que se dibujó la entrada.
create function public.restaurant_ticket(p_restaurant uuid,p_key text,p_expected text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r public.restaurant_reservations;
  mode text;
  ack text;
  look jsonb;
begin
  if p_key is null or p_key !~ '^[A-Za-z0-9_-]{16,64}$' then return null; end if;
  select ticket_mode into mode from public.restaurant_reservation_settings
    where project_id=p_restaurant and exists (select 1 from public.restaurant_preview_publications where project_id=p_restaurant)
    for share;
  if not found then return null; end if;
  select b.* into r from public.restaurant_reservations b
    join public.restaurant_reservation_requests q on q.reservation_id=b.id and q.project_id=b.project_id
    where b.project_id=p_restaurant and q.client_key=p_key and b.channel='web' for update of b;
  if not found then return null; end if;
  if r.status not in ('pending','confirmed') or r.day+r.at_time <= (clock_timestamp() at time zone 'Europe/Madrid')
    then return jsonb_build_object('error','inactive'); end if;
  select ticket_ack into ack from public.restaurant_reservation_requests where reservation_id=r.id;
  if p_expected is not null then
    if ack is null then
      if r.status<>'pending' or mode<>p_expected then return jsonb_build_object('error','changed'); end if;
      if mode='booking' then
        update public.restaurant_reservations set status='confirmed' where id=r.id;
        r.status:='confirmed';
      end if;
      update public.restaurant_reservation_requests set ticket_ack=mode where reservation_id=r.id;
      ack:=mode;
    elsif ack<>p_expected then return jsonb_build_object('error','changed');
    end if;
  end if;
  -- Aspecto de la entrada, de lo último que el local ha publicado. El servidor solo deja pasar los campos conocidos.
  select jsonb_build_object('style',p.snapshot #> '{modules,entrada}','accent',p.snapshot #>> '{brand,accent}') into look
    from public.restaurant_preview_publications p where p.project_id=p_restaurant order by p.draft_version desc limit 1;
  return jsonb_build_object('ref',r.ref,'mode',mode,'ack',ack,'status',r.status,'look',look);
end
$$;
revoke all on function public.restaurant_ticket(uuid,text,text) from public,anon,authenticated;
grant execute on function public.restaurant_ticket(uuid,text,text) to service_role;
commit;

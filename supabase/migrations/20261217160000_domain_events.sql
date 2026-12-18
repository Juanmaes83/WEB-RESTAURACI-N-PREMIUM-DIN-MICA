-- Solo ensayos. Los avisos se registran al completar todos los pasos.
create table public.domain_test_events (
  event_id text primary key,
  domain_id uuid not null references public.domains(id),
  processed_at timestamptz not null default now()
);
alter table public.domain_test_events enable row level security;
revoke all on public.domain_test_events from public,anon,authenticated,service_role;

create function public.domain_test_event(p_event text,p_project uuid,p_order uuid,
  p_session text,p_subscription text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  d public.domains;
  actor uuid;
  result jsonb;
  host_arg text;
  ref_arg text;
begin
  if p_event is null or p_event !~ '^evt_[a-zA-Z0-9_]+$'
    or p_session is null or p_session !~ '^cs_test_'
    or p_subscription is null or p_subscription !~ '^sub_' then
    return '{"status":400}';
  end if;
  select owner_id into actor from public.restaurant_projects where id=p_project for share;
  select * into d from public.domains where id=p_order and project_id=p_project
    and mode='test' and stripe_test and checkout_ref=p_session for update;
  if not found or actor is null then return '{"status":503}'; end if;
  if d.stripe_subscription_ref is not null and d.stripe_subscription_ref<>p_subscription then
    return '{"status":409}';
  end if;
  if exists(select from public.domain_test_events where event_id=p_event and domain_id=d.id)
    then return '{"status":200}'; end if;
  if d.status='pending' then host_arg:=p_session; ref_arg:=p_subscription; end if;
  -- Transacción local sin red. Registro y asociación son ficticios.
  for i in 1..10 loop
    result:=public.domain_demo(p_project,actor,'advance',p_id=>d.id,
      p_host=>host_arg,p_ref=>ref_arg,p_active=>true);
    host_arg:=null;
    ref_arg:=null;
    case result->>'state'
      when 'next' then continue;
      when 'create','lookup' then ref_arg:=d.id::text;
      when 'check-dns' then host_arg:='dns:'||d.host;
      when 'check-ssl' then host_arg:='ssl:'||d.host;
      when 'check-attachment' then host_arg:=d.host;
      when 'simulated' then
        insert into public.domain_test_events(event_id,domain_id) values(p_event,d.id);
        return '{"status":200}';
      else raise exception 'Revisar operación de prueba';
    end case;
  end loop;
  raise exception 'Operación incompleta';
end $$;
revoke all on function public.domain_test_event(text,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.domain_test_event(text,uuid,uuid,text,text) to service_role;

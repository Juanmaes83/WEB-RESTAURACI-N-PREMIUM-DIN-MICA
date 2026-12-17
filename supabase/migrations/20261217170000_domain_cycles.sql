-- Solo ensayo. Los importes de coste y saldo son ficticios, en céntimos.
create table public.domain_demo_budget(
  id boolean primary key check(id), balance integer not null check(balance>=0),
  unit_cost integer not null check(unit_cost>0)
);
insert into public.domain_demo_budget values(true,10000,1000);
alter table public.domain_demo_budget enable row level security;
revoke all on public.domain_demo_budget from public,anon,authenticated,service_role;

create function public.domain_cycle(p_project uuid,p_user uuid,p_id uuid,p_enable boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.domains;
begin
  perform 1 from public.restaurant_projects where id=p_project and owner_id=p_user for share;
  if not found then return '{"status":403}'; end if;
  select * into d from public.domains where project_id=p_project and id=p_id
    and mode='test' and status='active' for update;
  if not found or d.expires_at is null or d.expires_at<=clock_timestamp() or p_enable is null then
    return '{"status":409,"reason":"closed"}';
  end if;
  if d.demo_renew<>p_enable then
    update public.domains set demo_renew=p_enable where id=p_id;
    if not p_enable then
      insert into public.provisioning_logs(domain_id,step,operation_id,attempt,outcome)
        values(p_id,'cancel',gen_random_uuid(),1,'succeeded');
    end if;
  end if;
  return jsonb_build_object('status',200,'renew',p_enable);
end $$;

-- Reloj de ensayo para el proceso interno. Sin acceso desde el navegador.
create function public.domain_tick(p_now timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  b public.domain_demo_budget;
  d public.domains;
  renewed integer:=0;
  closed integer:=0;
  alerts jsonb:='[]';
begin
  if p_now is null or not isfinite(p_now) then raise exception 'Fecha inválida'; end if;
  select * into strict b from public.domain_demo_budget where id for update;
  for d in select * from public.domains where mode='test' and status='active'
    order by expires_at,id for update loop
    if d.expires_at<=p_now then
      if d.demo_renew and b.balance>=b.unit_cost and d.expires_at+interval '1 year'>p_now then
        b.balance:=b.balance-b.unit_cost;
        update public.domains set expires_at=d.expires_at+interval '1 year' where id=d.id;
        insert into public.provisioning_logs(domain_id,step,operation_id,attempt,outcome)
          values(d.id,'renew',gen_random_uuid(),1,'succeeded');
        renewed:=renewed+1;
      else
        -- La baja comercial no libera el nombre en el registrador.
        update public.domains set status='cancelled',demo_renew=false where id=d.id;
        closed:=closed+1;
        alerts:=alerts||jsonb_build_object('domain',d.id,'kind',case when d.demo_renew then 'review' else 'ended' end);
        continue;
      end if;
    elsif d.expires_at<=p_now+interval '30 days' then
      alerts:=alerts||jsonb_build_object('domain',d.id,'kind','expiry');
    end if;
    if d.demo_tls_until is null or d.demo_tls_until<=p_now+interval '14 days' then
      alerts:=alerts||jsonb_build_object('domain',d.id,'kind','ssl');
    end if;
  end loop;
  update public.domain_demo_budget set balance=b.balance where id;
  return jsonb_build_object('renewed',renewed,'closed',closed,'lowBalance',b.balance<2*b.unit_cost,'alerts',alerts);
end $$;
revoke all on function public.domain_cycle(uuid,uuid,uuid,boolean),public.domain_tick(timestamptz) from public,anon,authenticated;
grant execute on function public.domain_cycle(uuid,uuid,uuid,boolean),public.domain_tick(timestamptz) to service_role;

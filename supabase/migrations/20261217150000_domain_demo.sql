-- No se eliminan reservas en caso de conflicto con datos antiguos.
create unique index domains_exclusive_test on public.domains(host)
  where mode='test' and status <> 'expired';

alter table public.domain_contacts add column demo_profile text check (demo_profile in ('company','individual')),
  add column demo_tax_id text, add unique(project_id,demo_profile);

alter table public.domains add column stripe_test boolean not null default false,
  add column checkout_ref text unique;
alter table public.domains add column demo_credit integer not null default 0, add column demo_debt integer not null default 0, add column demo_unpaid integer not null default 0, add column demo_renew boolean not null default false,
  add column demo_tls_until timestamptz;
-- El servidor obtiene p_user de Auth en cada petición. Solo simulación.
create function public.domain_demo(p_project uuid,p_user uuid,p_action text,
  p_host text default null,p_contact uuid default null,p_request uuid default null,
  p_id uuid default null,p_fail text default null,p_ref text default null,p_active boolean default false,p_profile text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  d public.domains;
  step_name text;
  attempt_no integer;
  failed boolean;
begin
  perform 1 from public.restaurant_projects where id=p_project and owner_id=p_user for share;
  if not found then return '{"status":403,"reason":"owner"}'; end if;

  if p_action='list' then
    return jsonb_build_object('status',200,'items',coalesce((
      select jsonb_agg(jsonb_build_object('id',id,'host',host,'state',case when status='configured' and exists(
        select from public.provisioning_logs l where l.domain_id=domains.id and l.step='attach' and l.outcome='succeeded'
      ) then 'certificate' else status end,'stripe',stripe_test,
        'creditCents',demo_credit,'debtCents',demo_debt,'unpaid',demo_unpaid,'renew',demo_renew,'until',expires_at,'sslUntil',demo_tls_until) order by created_at desc)
      from public.domains where project_id=p_project and mode='test'
        and status<>'expired'
        and (status<>'pending' or expires_at is null or expires_at>clock_timestamp())
    ),'[]'::jsonb));
  end if;
  if p_action in ('quote','reserve','stripe-reserve') then
    update public.domains set status='expired'
      where mode='test' and host=p_host and status='pending'
        and expires_at<=clock_timestamp();
    if p_action='quote' then
      if exists(select from public.domains where mode='test' and host=p_host and status<>'expired')
      then return '{"status":409,"reason":"taken"}'; end if;
      return '{"status":200,"state":"free"}';
    end if;
    if p_contact is null then
      if p_profile is null or p_profile not in ('company','individual') then
        return '{"status":422,"reason":"holder"}';
      end if;
      insert into public.domain_contacts(project_id,holder,email,demo_profile,demo_tax_id)
        values(p_project,case p_profile when 'company' then 'Marea Demo SL' else 'Alex Demo' end,
          p_profile||'@example.invalid',p_profile,
          case p_profile when 'company' then 'DEMO-SL' else 'DEMO-AUT' end)
        on conflict (project_id,demo_profile) do nothing;
      select id into p_contact from public.domain_contacts where project_id=p_project and demo_profile=p_profile;
    elsif not exists(select from public.domain_contacts where id=p_contact and project_id=p_project and demo_profile is null) then
      return '{"status":403,"reason":"contact"}';
    end if;
    perform 1 from public.domain_contacts where id=p_contact and project_id=p_project for share;
    if not found then return '{"status":403,"reason":"contact"}'; end if;
    insert into public.domains(project_id,contact_id,host,request_id,annual_cents,monthly_cents,expires_at,mode,stripe_test)
      values(p_project,p_contact,p_host,p_request,2500,1500,clock_timestamp()+interval '15 minutes','test',p_action='stripe-reserve')
      on conflict do nothing returning * into d;
    if not found then
      select * into d from public.domains where mode='test' and project_id=p_project
        and stripe_test=(p_action='stripe-reserve') and request_id=p_request and host=p_host and contact_id=p_contact for update;
      if not found then return '{"status":409,"reason":"taken"}'; end if;
    end if;
  elsif p_action='advance' then
    select * into d from public.domains where id=p_id and project_id=p_project and mode='test' for update;
    if not found then return '{"status":404,"reason":"missing"}'; end if;
  else return '{"status":422,"reason":"action"}';
  end if;
  if d.status='pending' and d.expires_at<=clock_timestamp() then
    update public.domains set status='expired' where id=d.id;
    d.status:='expired';
  end if;
  if d.status in ('expired','cancelled') then return '{"status":409,"reason":"closed"}'; end if;
  if p_action in ('reserve','stripe-reserve') then
    return jsonb_build_object('status',200,'id',d.id,'state',d.status,'until',d.expires_at);
  end if;

  if d.status='pending' and d.stripe_test then
    if d.checkout_ref is null and p_host is null then
      if d.created_at<clock_timestamp()-interval '23 hours' then return '{"status":409,"reason":"review"}'; end if;
      update public.domains set expires_at=null where id=d.id;
      return jsonb_build_object('state','checkout','host',d.host);
    end if;
    if d.checkout_ref is null and p_host like 'cs_test_%' then
      update public.domains set checkout_ref=p_host where id=d.id;
      return '{"status":200,"state":"saved"}';
    end if;
    if p_host is distinct from d.checkout_ref or p_active is not true or p_ref is null then
      return jsonb_build_object('state','verify','session',d.checkout_ref);
    end if;
    update public.domains set stripe_subscription_ref=p_ref where id=d.id;
  end if;
  -- Un paso por transacción. Ninguna llamada a proveedores.
  step_name:=case d.status when 'pending' then 'payment' when 'paid' then 'register'
    when 'registered' then 'dns' when 'configured' then
      case when exists(select from public.provisioning_logs where domain_id=d.id and step='attach'
        and outcome='succeeded') then 'ssl' else 'attach' end end;
  if step_name is null then return '{"status":200,"state":"simulated"}'; end if;
  if step_name='register' then
    if p_host is not null then return '{"status":409,"reason":"review"}'; end if;
    if not exists(select from public.provisioning_logs where domain_id=d.id and step='register' and outcome='started') then
      insert into public.provisioning_logs(domain_id,step,operation_id,attempt,outcome)
        values(d.id,'register',d.request_id,1,'started');
      return jsonb_build_object('state','create','host',d.host,'operation',d.id,'holder',d.contact_id);
    end if;
    if p_ref is null then
      return jsonb_build_object('state','lookup','host',d.host,'operation',d.id,'holder',d.contact_id,'ref',d.registrar_ref);
    end if;
    if d.registrar_ref is not null and d.registrar_ref<>p_ref then
      return '{"status":409,"state":"unknown"}';
    end if;
    update public.domains set registrar_ref=p_ref where id=d.id;
    if p_active is not true then return '{"status":200,"state":"registration-pending"}'; end if;
  end if;
  -- p_host solo procede del lector de respuesta del servidor al avanzar.
  if step_name in ('dns','ssl') and p_host is distinct from (step_name||':'||d.host) then
    return jsonb_build_object('status',200,'state','check-'||step_name,'host',d.host);
  end if;
  if step_name='attach' and p_host is distinct from d.host then
    return jsonb_build_object('status',200,'state','check-attachment','host',d.host);
  end if;
  select count(*)+1 into attempt_no from public.provisioning_logs where domain_id=d.id and step=step_name;
  failed:=coalesce(p_fail=step_name,false) and attempt_no=1;
  insert into public.provisioning_logs(domain_id,step,operation_id,attempt,outcome)
    values(d.id,step_name,d.request_id,attempt_no,case when failed then 'failed' else 'succeeded' end);
  if failed then return jsonb_build_object('status',200,'state','retry','failed',step_name); end if;
  update public.domains set expires_at=case when step_name='ssl' then now()+interval '1 year' end,
    demo_tls_until=case when step_name='ssl' then now()+interval '90 days' end,status=case step_name
    when 'payment' then 'paid' when 'register' then 'registered' when 'ssl' then 'active'
    else 'configured' end where id=d.id;
  return jsonb_build_object('status',200,'completed',step_name,'state',case when step_name='ssl' then 'simulated' else 'next' end);
end $$;
revoke all on function public.domain_demo(uuid,uuid,text,text,uuid,uuid,uuid,text,text,boolean,text) from public,anon,authenticated;
grant execute on function public.domain_demo(uuid,uuid,text,text,uuid,uuid,uuid,text,text,boolean,text) to service_role;

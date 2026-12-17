-- El servidor ha consultado a Stripe en modo de prueba antes de llamar.
create function public.domain_checkout_expired(p_project uuid,p_order uuid,p_session text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.domains;
begin
  if p_session is null or p_session !~ '^cs_test_[a-zA-Z0-9_]+$' then
    return '{"status":400}';
  end if;
  select * into d from public.domains where project_id=p_project and id=p_order
    and mode='test' and stripe_test and checkout_ref=p_session for update;
  if not found or d.stripe_subscription_ref is not null then return '{"status":409,"reason":"review"}'; end if;
  if d.status='expired' then return '{"status":200,"duplicate":true}'; end if;
  if d.status<>'pending' or exists(select from public.provisioning_logs where domain_id=p_order)
    then return '{"status":409,"reason":"review"}'; end if;
  update public.domains set status='expired',expires_at=clock_timestamp() where id=d.id;
  return '{"status":200,"expired":true}';
end $$;
revoke all on function public.domain_checkout_expired(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.domain_checkout_expired(uuid,uuid,text) to service_role;

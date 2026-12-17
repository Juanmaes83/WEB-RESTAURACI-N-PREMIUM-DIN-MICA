-- Instantánea de mensualidades de prueba, sin datos de facturación personales.
create table public.domain_test_invoices(
 invoice_ref text primary key,
 domain_id uuid not null references public.domains(id),
 paid boolean not null
);
create index domain_unpaid on public.domain_test_invoices(domain_id) where not paid;
alter table public.domain_test_invoices enable row level security;
revoke all on public.domain_test_invoices from public,anon,authenticated,service_role;

create function public.domain_invoice(p_order uuid,p_project uuid,p_subscription text,p_invoice text,p_paid boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.domains where id=p_order and project_id=p_project and stripe_test
   and mode='test' and stripe_subscription_ref=p_subscription for update;
 if not found then return '{"status":503}'; end if;
 insert into public.domain_test_invoices as old(invoice_ref,domain_id,paid)
   values(p_invoice,p_order,p_paid)
   on conflict(invoice_ref) do update set paid=old.paid or excluded.paid
     where old.domain_id=excluded.domain_id;
 if not found then return '{"status":409}'; end if;
 update public.domains set demo_unpaid=(select count(*) from public.domain_test_invoices
   where domain_id=p_order and not paid) where id=p_order;
 return '{"status":200}';
end $$;
revoke all on function public.domain_invoice(uuid,uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.domain_invoice(uuid,uuid,text,text,boolean) to service_role;

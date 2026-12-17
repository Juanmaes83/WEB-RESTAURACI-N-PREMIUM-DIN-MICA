-- Instantánea de mensualidades de prueba, sin datos de facturación personales.
create table public.domain_test_invoices(
 invoice_ref text primary key,
 domain_id uuid not null references public.domains(id),
 credited integer not null default 0 check(credited between 0 and amount),
 amount integer not null check(amount between 1 and 1500),
 voided boolean not null,
 paid boolean not null,
 check(not (paid and voided))
);
create index domain_unpaid on public.domain_test_invoices(domain_id) where not paid and not voided;
alter table public.domain_test_invoices enable row level security;
revoke all on public.domain_test_invoices from public,anon,authenticated,service_role;

create function public.domain_invoice(p_order uuid,p_project uuid,p_subscription text,p_invoice text,p_paid boolean,p_amount integer default 1500,p_voided boolean default false,p_received integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.domains where id=p_order and project_id=p_project and stripe_test
   and mode='test' and stripe_subscription_ref=p_subscription for update;
 if not found then return '{"status":503}'; end if;
 if p_paid and p_received is not null and p_received<>p_amount-coalesce((
   select credited from public.domain_test_invoices where invoice_ref=p_invoice and domain_id=p_order
 ),0) then return '{"status":409}'; end if;
 insert into public.domain_test_invoices as old(invoice_ref,domain_id,paid,amount,voided)
   values(p_invoice,p_order,p_paid,p_amount,p_voided)
   on conflict(invoice_ref) do update set paid=old.paid or excluded.paid,voided=old.voided or excluded.voided
     where old.domain_id=excluded.domain_id and old.amount=excluded.amount
     and not (old.credited>0 and excluded.voided)
     and not (old.voided and excluded.paid or old.paid and excluded.voided);
 if not found then return '{"status":409}'; end if;
 update public.domains set (demo_unpaid,demo_debt)=(select count(*),coalesce(sum(amount-credited),0) from public.domain_test_invoices
   where domain_id=p_order and credited<amount and not paid and not voided) where id=p_order;
 return '{"status":200}';
end $$;
revoke all on function public.domain_invoice(uuid,uuid,text,text,boolean,integer,boolean,integer) from public,anon,authenticated;
grant execute on function public.domain_invoice(uuid,uuid,text,text,boolean,integer,boolean,integer) to service_role;

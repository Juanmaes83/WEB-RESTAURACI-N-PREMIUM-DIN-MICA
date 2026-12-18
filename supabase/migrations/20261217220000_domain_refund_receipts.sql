-- Solo conciliación de pruebas. No ordena reembolsos.
alter table public.domain_test_invoices add column payment_ref text unique;
create table public.domain_test_refunds(
 refund_ref text primary key,
 invoice_ref text not null references public.domain_test_invoices(invoice_ref),
 amount integer not null check(amount between 1 and 1500),
 created_at timestamptz not null default now()
);
create index domain_refund_invoice on public.domain_test_refunds(invoice_ref);
alter table public.domain_test_refunds enable row level security;
revoke all on public.domain_test_refunds from public,anon,authenticated,service_role;

create function public.domain_payment_receipt(p_project uuid,p_order uuid,p_invoice text,
 p_payment text,p_amount integer,p_refund text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare inv public.domain_test_invoices;
begin
 if p_amount is null or p_amount not between 1 and 1500 or p_payment is null
   or p_payment !~ '^pi_[a-zA-Z0-9_]{1,100}$' then return '{"status":422}'; end if;
 perform 1 from public.domains where project_id=p_project and id=p_order
   and mode='test' and stripe_test and stripe_subscription_ref is not null for update;
 if not found then return '{"status":404}'; end if;
 select * into inv from public.domain_test_invoices
   where invoice_ref=p_invoice and domain_id=p_order for update;
 if not found or not inv.paid or inv.voided then return '{"status":409}'; end if;
 if p_refund is null then
   if inv.amount-inv.credited<>p_amount or (inv.payment_ref is not null and inv.payment_ref<>p_payment)
     then return '{"status":409}'; end if;
   update public.domain_test_invoices set payment_ref=p_payment where invoice_ref=p_invoice;
   return '{"status":200}';
 end if;
 if p_refund !~ '^re_[a-zA-Z0-9_]{1,100}$' or inv.payment_ref is distinct from p_payment
   then return '{"status":409}'; end if;
 if exists(select from public.domain_test_refunds where refund_ref=p_refund and invoice_ref=p_invoice and amount=p_amount)
   then return '{"status":200,"duplicate":true}'; end if;
 if p_amount+(select coalesce(sum(amount),0) from public.domain_test_refunds where invoice_ref=p_invoice)>inv.amount-inv.credited
   then return '{"status":409}'; end if;
 insert into public.domain_test_refunds(refund_ref,invoice_ref,amount) values(p_refund,p_invoice,p_amount)
   on conflict do nothing;
 if not found then return '{"status":409}'; end if;
 return '{"status":200,"recorded":true}';
exception when unique_violation then return '{"status":409}';
end $$;
revoke all on function public.domain_payment_receipt(uuid,uuid,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.domain_payment_receipt(uuid,uuid,text,text,integer,text) to service_role;

-- Notas internas de ensayo. No se emiten documentos fiscales ni se envía dinero.
create table public.domain_test_credits(
 note_ref text primary key,
 invoice_ref text not null references public.domain_test_invoices(invoice_ref),
 amount integer not null check(amount between 1 and 1500),
 created_at timestamptz not null default now()
);
create index domain_credit_invoice on public.domain_test_credits(invoice_ref);
alter table public.domain_test_credits enable row level security;
revoke all on public.domain_test_credits from public,anon,authenticated,service_role;

create function public.domain_credit(p_project uuid,p_order uuid,p_invoice text,p_note text,p_amount integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare inv public.domain_test_invoices;
begin
 if p_amount is null or p_amount not between 1 and 1500 or p_note is null or p_note !~ '^cn_[a-zA-Z0-9_]{1,90}$' then
   return '{"status":422}';
 end if;
 perform 1 from public.domains where id=p_order and project_id=p_project and stripe_test and mode='test' for update;
 if not found then return '{"status":404}'; end if;
 select * into inv from public.domain_test_invoices where invoice_ref=p_invoice and domain_id=p_order for update;
 if not found then return '{"status":404}'; end if;
 if exists(select from public.domain_test_credits where note_ref=p_note and invoice_ref=p_invoice and amount=p_amount)
 then return '{"status":200,"duplicate":true}'; end if;
 if inv.voided or inv.paid or inv.credited+p_amount>inv.amount then return '{"status":409}'; end if;
 insert into public.domain_test_credits(note_ref,invoice_ref,amount) values(p_note,p_invoice,p_amount)
   on conflict do nothing;
 if not found then return '{"status":409}'; end if;
 update public.domain_test_invoices set credited=credited+p_amount where invoice_ref=p_invoice;
 update public.domains set demo_credit=demo_credit+p_amount,
   (demo_unpaid,demo_debt)=(select count(*),coalesce(sum(amount-credited),0) from public.domain_test_invoices
     where domain_id=p_order and not voided and not paid and credited<amount)
   where id=p_order;
 return '{"status":200}';
end $$;
revoke all on function public.domain_credit(uuid,uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.domain_credit(uuid,uuid,text,text,integer) to service_role;

-- Fase 1. Sin acceso directo de clientes ni altas en restaurant_site_hosts.
create table public.domain_contacts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.restaurant_projects(id) on delete restrict,
  holder text not null check (length(btrim(holder)) between 1 and 150),
  email text not null check (length(email)<=254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  provider_contact_ref text,
  created_at timestamptz not null default now(),
  unique(project_id,id)
);
create table public.domains (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.restaurant_projects(id) on delete restrict,
  contact_id uuid not null,
  foreign key(project_id,contact_id) references public.domain_contacts(project_id,id),
  host text not null check (host ~ '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.](es|com)$' and host !~ '^xn--'),
  mode text not null default 'test' check (mode in ('test','live')),
  status text not null default 'pending' check (status in ('pending','paid','registered','configured','active','cancelled','expired')),
  request_id uuid not null,
  annual_cents integer not null check (annual_cents>0),
  monthly_cents integer not null check (monthly_cents>0),
  stripe_subscription_ref text,
  registrar_ref text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique(project_id,mode,request_id),
  unique(mode,stripe_subscription_ref),
  unique(mode,registrar_ref)
);
-- Una baja comercial no libera automáticamente el dominio en el registrador.
create unique index domains_reserved on public.domains(mode,host) where status not in ('expired','pending');
create index domains_contact on public.domains(project_id,contact_id);
create table public.provisioning_logs (
  domain_id uuid not null references public.domains(id) on delete restrict,
  step text not null check (step in ('payment','register','dns','attach','ssl','renew','cancel')),
  operation_id uuid not null,
  attempt integer not null check (attempt>0),
  outcome text not null check (outcome in ('started','failed','succeeded')),
  created_at timestamptz not null default now(),
  primary key(domain_id,step,operation_id,attempt,outcome)
);
create unique index provisioning_once on public.provisioning_logs(domain_id,step,operation_id) where outcome='succeeded';
alter table public.domain_contacts enable row level security;
alter table public.domains enable row level security;
alter table public.provisioning_logs enable row level security;
revoke all on public.domain_contacts,public.domains,public.provisioning_logs from public,anon,authenticated,service_role;
grant select,insert,update on public.domain_contacts,public.domains to service_role;
grant select,insert on public.provisioning_logs to service_role;

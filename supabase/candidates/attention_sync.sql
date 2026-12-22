-- Proyección de Atención, sin crear identidades de Auth ni permisos comerciales.
create table public.attention_people (
 restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
 workspace_id uuid not null, contact_id uuid not null, evidence_id uuid not null,
 decision_at timestamptz not null, granted boolean not null,
 display_name text, email text,
 primary key(restaurant_id,workspace_id,contact_id),
 check(granted or (display_name is null and email is null))
);
create table public.attention_receipts (
 restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
 workspace_id uuid not null, event_id uuid not null,
 primary key(restaurant_id,workspace_id,event_id)
);
alter table public.attention_people enable row level security;
alter table public.attention_receipts enable row level security;
revoke all on public.attention_people,public.attention_receipts from public,anon,authenticated,service_role;

create function public.attention_receive(p_restaurant uuid,p_event jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 w uuid := (p_event->>'workspace')::uuid;
 c uuid := (p_event->>'contact')::uuid;
 e uuid := (p_event->>'id')::uuid;
 dt timestamptz := (p_event->>'at')::timestamptz;
 kind text := p_event->>'kind';
begin
 if w is null or c is null or e is null or dt is null or dt>now()+interval '1 minute'
   or kind is null or kind not in ('grant','revoke','complaint') then return '{"status":422}'; end if;
 if kind='complaint' then
   if dt < now()-interval '180 days' or coalesce(length(trim(p_event->>'message')),0) not between 10 and 960
     then return '{"status":422}'; end if;
   -- El recibo y la queja se confirman juntos. El borrado del buzón no reactiva el evento.
   insert into public.attention_receipts values(p_restaurant,w,e) on conflict do nothing;
   if not found then return '{"status":200,"duplicate":true}'; end if;
   insert into public.contact_messages(restaurant_id,subject,message,consent_at,sender_hash,created_at)
     values(p_restaurant,'otro','Queja · Atención 24/7 — '||(p_event->>'message'),dt,'attention',dt);
 else
   if kind='grant' and (dt<now()-interval '24 months' or p_event->>'consent' is distinct from 'studio-profile-v1')
     then return '{"status":422}'; end if;
   insert into public.attention_people as old
   values(p_restaurant,w,c,e,dt,kind='grant',
     case when kind='grant' then left(p_event->>'name',80) end,
     case when kind='grant' then left(p_event->>'email',120) end)
   on conflict(restaurant_id,workspace_id,contact_id) do update set
    evidence_id=e,decision_at=dt,granted=excluded.granted,display_name=excluded.display_name,email=excluded.email
   where dt>old.decision_at or (dt=old.decision_at and not excluded.granted and old.granted);
   if not found then return '{"status":200,"unchanged":true}'; end if;
 end if;
 return '{"status":200,"applied":true}';
end $$;

create function public.attention_search(p_restaurant uuid,p_q text,p_workspace uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('name',a.display_name,'email',a.email,
   'source','attention','orders',0)), '[]'::jsonb)
 from (select display_name,email from public.attention_people
   where restaurant_id=p_restaurant and workspace_id=p_workspace and granted and decision_at>now()-interval '24 months'
    and (p_q='' or display_name ilike '%'||p_q||'%' or email ilike '%'||p_q||'%')
   order by decision_at desc limit 50) a
$$;
revoke all on function public.attention_receive(uuid,jsonb),public.attention_search(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.attention_receive(uuid,jsonb),public.attention_search(uuid,text,uuid) to service_role;

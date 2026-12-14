-- Integration checks. Run only on a fresh PostgreSQL/Supabase test database
-- with the migration applied. Test transactions never leave synthetic users or projects.
begin;

insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","is_anonymous":false}', true);

do $$
declare
  payload jsonb := '{
    "schemaVersion": 5, "ownerId": "00000000-0000-4000-8000-000000000002",
    "projectId": "forged", "version": 999, "status": "published",
    "brand":{"name":"LÚMINA"}, "content":{}, "media":{},
    "menu":{"dishes":[]}, "motion":{"orbitalStyle":"elegant"},
    "productDetail":{}, "modules":{}, "experiences":{}, "seoGeo":{},
    "publish":{}, "extensions":{}
  }';
  saved public.restaurant_projects;
begin
  insert into public.restaurant_projects(name,snapshot) values (' LÚMINA ',payload)
    returning * into saved;

  if saved.owner_id <> auth.uid() or saved.name <> 'LÚMINA' or saved.version <> 1
      or saved.snapshot->>'projectId' <> saved.id::text
      or saved.snapshot->>'ownerId' <> auth.uid()::text
      or saved.snapshot->>'status' <> 'draft'
      or (saved.snapshot->>'version')::integer <> 1 then
    raise exception 'Server did not establish draft identity';
  end if;

  insert into public.restaurant_projects(name,snapshot) values ('MAREA',payload);
  if (select count(*) from public.restaurant_projects) <> 2 then
    raise exception 'Owner should see both projects';
  end if;

  update public.restaurant_projects
    set snapshot = jsonb_set(payload,'{motion,orbitalStyle}','"depth-carousel"'), version = 2
    where id = saved.id and version = 1;

  if not found or (select snapshot #>> '{motion,orbitalStyle}' from public.restaurant_projects where id = saved.id) <> 'depth-carousel' then
    raise exception 'Versioned save did not preserve the requested Motion';
  end if;
  if (select snapshot #>> '{motion,orbitalStyle}' from public.restaurant_projects where name = 'MAREA') <> 'elegant' then
    raise exception 'Saving LÚMINA modified MAREA';
  end if;

  begin
    update public.restaurant_projects set version=2, snapshot=payload where id=saved.id;
    raise exception 'Stale writer was accepted';
  exception when serialization_failure then null;
  end;

  begin
    update public.restaurant_projects set owner_id='00000000-0000-4000-8000-000000000002' where id=saved.id;
    raise exception 'Owner could be reassigned';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.restaurant_projects(name,snapshot)
      values ('Invalid',jsonb_set(payload,'{schemaVersion}','4'));
    raise exception 'Wrong schema accepted';
  exception when invalid_parameter_value then null;
  end;

  begin
    insert into public.restaurant_projects(name,snapshot)
      values ('Invalid',jsonb_set(payload,'{menu,dishes}','{}'));
    raise exception 'Invalid menu accepted';
  exception when invalid_parameter_value then null;
  end;

  begin
    delete from public.restaurant_projects where id=saved.id;
    raise exception 'Delete was exposed before the product has a delete flow';
  exception when insufficient_privilege then null;
  end;

  perform set_config('test.restaurant_project', saved.id::text, true);
  perform set_config('test.restaurant_payload', payload::text, true);
end;
$$;

select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","is_anonymous":false}',true);

do $$
begin
  if exists (select 1 from public.restaurant_projects) then
    raise exception 'Another account can read private drafts';
  end if;
  update public.restaurant_projects set version=3, name='forged'
    where id=current_setting('test.restaurant_project')::uuid;
  if found then
    raise exception 'Another account can edit a private draft';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","is_anonymous":true}',true);

do $$
begin
  if exists (select 1 from public.restaurant_projects) then
    raise exception 'Anonymous sign-in can read a private draft';
  end if;
  begin
    insert into public.restaurant_projects(name,snapshot) values ('Anonymous',current_setting('test.restaurant_payload')::jsonb);
    raise exception 'Anonymous sign-in can create a private draft';
  exception when insufficient_privilege then null;
  end;
end;
$$;

set local role anon;

do $$
begin
  begin
    perform id from public.restaurant_projects;
    raise exception 'Unauthenticated role can read drafts';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;

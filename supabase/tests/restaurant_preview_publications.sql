begin;
insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"is_anonymous":false}', true);

do $$
declare
  payload jsonb := '{
    "schemaVersion":5,"brand":{},"content":{},"media":{},"menu":{"dishes":[]},
    "motion":{"orbitalStyle":"depth-carousel"},"productDetail":{},"modules":{},
    "experiences":{},"seoGeo":{},"publish":{},"extensions":{}
  }';
  lumina uuid;
  marea uuid;
  published uuid;
  media_path text;
begin
  insert into public.restaurant_projects (name, snapshot) values ('LÚMINA', payload)
    returning id into lumina;
  insert into public.restaurant_projects (name, snapshot) values ('MAREA', payload)
    returning id into marea;
  media_path := lumina::text || '/00000000-0000-4000-8000-000000000003';
  insert into storage.objects (bucket_id, name) values ('restaurant-drafts', media_path);
  update public.restaurant_projects
    set snapshot = jsonb_set(payload, '{media,hero}', jsonb_build_object('cloudPath', media_path)), version = 2
    where id = lumina;

  published := public.restaurant_publish_preview(lumina, 2);
  if published <> public.restaurant_publish_preview(lumina, 2) then
    raise exception 'Publishing the same version must be idempotent';
  end if;
  perform public.restaurant_publish_preview(marea, 1);
  update public.restaurant_projects set version = 3,
    snapshot = jsonb_set(payload, '{motion,orbitalStyle}', '"elegant"') where id = lumina;
  if (select snapshot #>> '{motion,orbitalStyle}' from public.restaurant_preview_publications where id = published)
      is distinct from 'depth-carousel' or
     (select snapshot #>> '{media,hero,cloudPath}' from public.restaurant_preview_publications where id = published)
      is distinct from media_path then
    raise exception 'Editing the draft changed a published version';
  end if;

  begin
    perform public.restaurant_publish_preview(lumina, 1);
    raise exception 'Stale version was published';
  exception when serialization_failure then null;
  end;

  update public.restaurant_projects set version = 2,
    snapshot = jsonb_set(payload, '{media,hero}', jsonb_build_object('cloudPath', media_path))
    where id = marea;
  begin
    perform public.restaurant_publish_preview(marea, 2);
    raise exception 'A media reference from the other project was published';
  exception when invalid_parameter_value then null;
  end;
  if (select count(*) from public.restaurant_preview_publications) <> 2 then
    raise exception 'Expected one published version per restaurant';
  end if;

  perform set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
  if exists (select 1 from public.restaurant_preview_publications)
     or exists (select 1 from storage.objects where name = media_path) then
    raise exception 'Another account can read private publications or media';
  end if;
  begin
    perform public.restaurant_publish_preview(lumina, 3);
    raise exception 'Another account can publish the draft';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into storage.objects (bucket_id, name) values
      ('restaurant-drafts', lumina::text || '/00000000-0000-4000-8000-000000000004');
    raise exception 'Another account can upload to the project';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;

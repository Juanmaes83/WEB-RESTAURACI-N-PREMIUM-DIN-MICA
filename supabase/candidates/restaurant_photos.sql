-- «Mis fotos» en la cuenta (29/12/2026). CANDIDATA: no se aplica a Producción sin orden de Juan.
--
-- Las fotos ya tienen sitio: el bucket privado restaurant-drafts, con el nombre <proyecto>/<foto>. Aquí solo va el índice:
-- qué se ve en cada una, en qué categoría está y si el local la ha quitado. Así se ven las mismas fotos en todos sus aparatos.
-- · Quien no puede editar el proyecto no apunta ni cambia nada; quien no puede verlo, no ve nada.
-- · Quitar una foto NO borra el archivo: una web ya publicada puede estar usándola. Se marca con deleted_at.
-- · Sin datos de clientes.
begin;

create table public.restaurant_photos (
  project_id uuid not null references public.restaurant_projects(id) on delete cascade,
  id uuid not null,
  category text not null default 'platos' check (category in ('platos','cocina','interior','exterior','equipo','productores')),
  alt text not null default '' check (char_length(alt) <= 140),
  name text not null default 'foto.webp' check (char_length(name) between 1 and 160),
  w integer not null check (w between 1 and 1600),
  h integer not null check (h between 1 and 1600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (project_id, id)
);

/* la hora la pone el servidor, y nadie cambia de sitio una foto */
create function public.restaurant_photos_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.project_id <> old.project_id or new.id <> old.id then
    raise exception using errcode = '22023', message = 'A photo cannot move';
  end if;
  new.created_at := old.created_at;
  new.updated_at := clock_timestamp();
  return new;
end $$;
create trigger restaurant_photos_touch before update on public.restaurant_photos
  for each row execute function public.restaurant_photos_touch();

alter table public.restaurant_photos enable row level security;
revoke all on public.restaurant_photos from public, anon, authenticated;
grant select on public.restaurant_photos to authenticated;
grant insert (project_id, id, category, alt, name, w, h) on public.restaurant_photos to authenticated;
grant update (category, alt, deleted_at) on public.restaurant_photos to authenticated;

/* ver: quien ya ve el proyecto (lo deciden sus propias reglas) */
create policy restaurant_photos_read on public.restaurant_photos for select to authenticated
  using (exists (select 1 from public.restaurant_projects p where p.id = project_id));

/* escribir: el dueño; si los permisos por persona están puestos, también quien puede editar (nunca quien solo publica) */
do $$
declare
  puede text := case when to_regprocedure('public.restaurant_can_edit(uuid)') is not null
    then 'public.restaurant_can_edit(project_id)'
    else 'not coalesce((auth.jwt()->>''is_anonymous'')::boolean, false) and exists (select 1 from public.restaurant_projects p where p.id = project_id and p.owner_id = auth.uid())' end;
begin
  /* solo se apunta una foto cuyo archivo ya está subido */
  execute format('create policy restaurant_photos_create on public.restaurant_photos for insert to authenticated with check (%s and exists (select 1 from storage.objects o where o.bucket_id = ''restaurant-drafts'' and o.name = project_id::text || ''/'' || restaurant_photos.id::text))', puede);
  execute format('create policy restaurant_photos_change on public.restaurant_photos for update to authenticated using (%s) with check (%s)', puede, puede);
end $$;

commit;

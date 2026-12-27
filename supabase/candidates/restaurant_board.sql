-- Momentos · Pizarra en vivo (27/12/2026). CANDIDATA: no se aplica a Producción sin orden de Juan.
--
-- El dueño cambia el menú del día desde su móvil y los clientes que miran la web lo ven cambiar.
-- · Tabla aparte y no una publicación nueva: publicar desde el móvil sacaría también lo que esté a medias en el Studio.
-- · Una fila por restaurante, con el día para el que vale. Pasado ese día no se enseña: un menú de ayer no es el de hoy.
-- · Sin datos de clientes. El navegador no toca la tabla: escribe y lee el servidor (service_role), que comprueba quién es.
-- · Repetir el mismo guardado no crea otra revisión; si otra persona ha cambiado la pizarra antes, se avisa y no se pisa.

create table public.restaurant_board (
  project_id uuid primary key references public.restaurant_projects(id) on delete cascade,
  day date not null,
  tz text not null default 'Europe/Madrid' check (char_length(tz) between 1 and 64),
  menu jsonb not null check (jsonb_typeof(menu) = 'object' and octet_length(menu::text) <= 4096),
  revision integer not null default 1 check (revision >= 1),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.restaurant_board enable row level security;
revoke all on public.restaurant_board from public, anon, authenticated;

/* guarda la pizarra de un día; p_expected es la revisión que tenía delante quien escribe (0 = ninguna) */
create function public.restaurant_board_save(p_project uuid, p_actor uuid, p_day date, p_tz text, p_menu jsonb, p_expected integer)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  b public.restaurant_board;
  result text := 'saved';
begin
  if not exists (select 1 from public.restaurant_projects where id = p_project) then return null; end if;
  insert into public.restaurant_board (project_id, day, tz, menu, updated_by)
    select p_project, p_day, p_tz, p_menu, p_actor where p_expected = 0
    on conflict (project_id) do nothing
    returning * into b;
  if not found then
    select * into b from public.restaurant_board where project_id = p_project for update;
    if not found then
      result := 'conflict';
    elsif b.day = p_day and b.menu = p_menu then
      result := 'same';
    elsif b.revision <> p_expected then
      result := 'conflict';
    else
      update public.restaurant_board
        set day = p_day, tz = p_tz, menu = p_menu, revision = revision + 1, updated_at = now(), updated_by = p_actor
        where project_id = p_project returning * into b;
    end if;
  end if;
  return jsonb_build_object('result', result, 'day', b.day, 'tz', b.tz, 'menu', b.menu,
    'revision', coalesce(b.revision, 0), 'updatedAt', b.updated_at);
end
$$;

/* lo que hay escrito; «published» dice si el local tiene web publicada (sin ella, el público no lee nada) */
create function public.restaurant_board_read(p_project uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'published', exists (select 1 from public.restaurant_preview_publications x where x.project_id = p.id),
    'day', b.day, 'tz', b.tz, 'menu', b.menu, 'revision', coalesce(b.revision, 0), 'updatedAt', b.updated_at)
  from public.restaurant_projects p left join public.restaurant_board b on b.project_id = p.id
  where p.id = p_project;
$$;

revoke all on function public.restaurant_board_save(uuid, uuid, date, text, jsonb, integer) from public, anon, authenticated;
revoke all on function public.restaurant_board_read(uuid) from public, anon, authenticated;
grant execute on function public.restaurant_board_save(uuid, uuid, date, text, jsonb, integer) to service_role;
grant execute on function public.restaurant_board_read(uuid) to service_role;

-- AR06 opcional. Aplicar solo en el ensayo tras M03, M08 y acciones.sql.
-- Cada mesa puede apuntar a una ficha del restaurante. El destino general no cambia.
alter table public.restaurant_qr_codes drop constraint restaurant_qr_codes_destination_check;
alter table public.restaurant_qr_codes add constraint restaurant_qr_codes_destination_check
  check (destination in ('carta','opinion','cuenta','mesa') or
    destination ~ '^accion:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$');

create function public.acciones_qr_opciones(p_restaurant uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug',a.slug,'titulo',a.titulo,'sede',a.location_id)
    order by a.titulo,a.slug),'[]')
  from public.acciones a join public.restaurant_projects p on p.id=a.restaurant_id
  where a.restaurant_id=p_restaurant and p.owner_id=(select auth.uid())
    and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false)
    and a.estado in ('programada','activa') and a.fin>now() and jsonb_typeof(a.datos->'ficha')='object'
$$;
revoke all on function public.acciones_qr_opciones(uuid) from public,anon;
grant execute on function public.acciones_qr_opciones(uuid) to authenticated;

create function public.acciones_qr_validar()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.destination like 'accion:%' and not exists (
    select 1 from public.acciones a where a.restaurant_id=new.project_id and a.slug::text=substr(new.destination,8)
      and a.estado in ('programada','activa') and a.fin>now() and jsonb_typeof(a.datos->'ficha')='object'
  ) then raise exception 'Ficha no disponible'; end if;
  return new;
end $$;
revoke all on function public.acciones_qr_validar() from public,anon,authenticated;
create trigger acciones_qr_destino before insert or update of destination,project_id on public.restaurant_qr_codes
for each row execute function public.acciones_qr_validar();

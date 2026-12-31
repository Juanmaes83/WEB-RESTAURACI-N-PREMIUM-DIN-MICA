-- C40 · Freno a altas y mensajes en avalancha, y borrado por plazo. Va después de acciones.sql. Se puede repetir.
-- Candidato para pgSandbox. No aplicar a bases compartidas. El freno guarda cuentas de veces: nunca una IP ni un dispositivo.
create table if not exists public.accion_freno(
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  cosa text not null check(cosa in ('alta','gesto','mensaje')), quien text not null check(length(quien) between 1 and 64),
  desde timestamptz not null, veces integer not null check(veces>0), primary key(restaurant_id,cosa,quien)
);
create table if not exists public.accion_frenadas(
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  dia date not null, cosa text not null, total integer not null check(total>0), primary key(restaurant_id,dia,cosa)
);
-- Una fila por acción ya limpiada: para no repetir y para poder enseñarlo.
create table if not exists public.accion_limpiadas(
  restaurant_id uuid not null, accion_id uuid not null, fecha timestamptz not null default clock_timestamp(), personas integer not null,
  primary key(restaurant_id,accion_id), foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create table if not exists public.accion_limpiezas(
  id bigint generated always as identity primary key, restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  fecha timestamptz not null default clock_timestamp(), sedes text[] not null, personas integer not null, conversaciones integer not null, mensajes integer not null
);
create index if not exists accion_limpiezas_local on public.accion_limpiezas(restaurant_id,fecha desc);
create index if not exists accion_avisos_conversacion on public.accion_avisos(conversacion,fecha);
alter table public.accion_freno enable row level security;
alter table public.accion_frenadas enable row level security;
alter table public.accion_limpiadas enable row level security;
alter table public.accion_limpiezas enable row level security;
revoke all on public.accion_freno,public.accion_frenadas,public.accion_limpiadas,public.accion_limpiezas from public,anon,authenticated,service_role;

-- Suma una vez a quien lo hace y otra al local entero. Devuelve cuántos segundos hay que esperar, o 0 si puede seguir.
create or replace function public.acciones_freno(p_restaurant uuid,p_cosa text,p_quien text,p_uno integer,p_uno_segundos integer,p_todos integer,p_todos_segundos integer)
returns integer language plpgsql security definer set search_path='' as $$
declare ahora timestamptz:=clock_timestamp(); f public.accion_freno%rowtype; x record;
begin
  if not exists(select from public.restaurant_projects where id=p_restaurant) then return 0; end if;
  -- Siempre en este orden: la persona y después el local. Quien ya está frenado no gasta el cupo de los demás.
  for x in select * from (values(1,p_quien,p_uno,p_uno_segundos),(2,'*',p_todos,p_todos_segundos)) v(n,quien,tope,segundos) order by n loop
    insert into public.accion_freno as y values(p_restaurant,p_cosa,x.quien,ahora,1)
      on conflict(restaurant_id,cosa,quien) do update set
        desde=case when y.desde<=ahora-make_interval(secs=>x.segundos) then ahora else y.desde end,
        veces=case when y.desde<=ahora-make_interval(secs=>x.segundos) then 1 else least(y.veces,1000000)+1 end
      returning * into f;
    if f.veces>x.tope then
      insert into public.accion_frenadas as z values(p_restaurant,(ahora at time zone 'UTC')::date,p_cosa,1)
        on conflict(restaurant_id,dia,cosa) do update set total=least(z.total,1000000)+1;
      return greatest(1,ceil(extract(epoch from f.desde+make_interval(secs=>x.segundos)-ahora))::integer);
    end if;
  end loop;
  return 0;
end $$;

-- Una foto puede borrarse por plazo sin que conste como retirada: así no cambia el resultado del concurso.
do $$ declare c text; begin
  for c in select conname from pg_constraint where conrelid='public.accion_obras'::regclass and contype='c'
      and pg_get_constraintdef(oid) ~ 'borrada' and pg_get_constraintdef(oid) ~ 'retirada' and pg_get_constraintdef(oid) !~ 'ruta' loop
    execute format('alter table public.accion_obras drop constraint %I',c); end loop;
end $$;

-- Qué acciones han cumplido el plazo. `espera` dice por qué una no se toca todavía.
create or replace function public.acciones_caducan(r uuid,sedes text[],p_dias integer)
returns table(id uuid,titulo text,sede text,zona text,cuando timestamptz,personas bigint,espera text) language sql stable set search_path='' as $$
  select a.id,a.titulo,a.location_id,a.zona,a.fin+make_interval(days=>p_dias),n.n,
    case when exists(select from public.accion_entregas e where e.restaurant_id=r and e.accion_id=a.id and e.estado='adjudicada') then 'premio'
      when a.estado in ('programada','activa') and coalesce(a.datos->'juego'->>'modo','') not in ('ruleta','rasca')
        and exists(select from public.accion_revision v where v.restaurant_id=r and v.accion_id=a.id and v.estado in ('valida','revision'))
        and not exists(select from public.accion_resoluciones s where s.restaurant_id=r and s.accion_id=a.id) then 'resultado' end
  from public.acciones a cross join lateral (select count(*) n from public.accion_revision v where v.restaurant_id=r and v.accion_id=a.id) n
  where a.restaurant_id=r and a.location_id=any(sedes) and a.tipo<>'promo' and a.fin is not null and a.estado<>'borrador' and n.n>0
    and not exists(select from public.accion_limpiadas l where l.restaurant_id=r and l.accion_id=a.id)
$$;

-- paso 'ver' solo cuenta. paso 'hacer' borra lo vencido y devuelve las fotos que hay que quitar del almacén.
create or replace function public.acciones_limpieza(p_restaurant uuid,p_user uuid,p_sites jsonb,p_paso text,p_dias_acciones integer,p_dias_charlas integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare roles jsonb:=public.staff_actor(p_restaurant,p_user); mis_sedes text[]; ahora timestamptz:=clock_timestamp(); x record;
  n_personas int:=0; charlas int:=0; textos int:=0; m int; vencidas uuid[];
begin
  select coalesce(array_agg(s),'{}') into mis_sedes from jsonb_array_elements_text(p_sites) s where coalesce(roles->>s,roles->>'*','') in ('owner','manager');
  if mis_sedes='{}' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  -- Un plazo raro no borra nada.
  if p_paso is null or p_paso not in ('ver','hacer') or coalesce(p_dias_acciones,0)<90 or coalesce(p_dias_charlas,0)<90 then
    return '{"status":422,"ok":false,"reason":"plazo"}'; end if;
  if p_paso='hacer' then
    for x in select * from public.acciones_caducan(p_restaurant,mis_sedes,p_dias_acciones) c where c.cuando<=ahora and c.espera is null order by c.cuando,c.id limit 20 loop
      -- Mismo bloqueo que participar, cerrar y entregar. Se vuelve a mirar con él puesto.
      perform 1 from public.acciones a where a.restaurant_id=p_restaurant and a.id=x.id for update skip locked;
      if not found or not exists(select from public.acciones_caducan(p_restaurant,mis_sedes,p_dias_acciones) c where c.id=x.id and c.cuando<=ahora and c.espera is null) then continue; end if;
      -- El acta usa la referencia de cada entrada, que no dice quién es. Se queda; lo que identifica a la persona, no.
      update public.accion_entradas set identidad=gen_random_uuid(),respuesta='—' where restaurant_id=p_restaurant and accion_id=x.id;
      update public.accion_observaciones o set original=jsonb_build_object('source',o.original->'source','postId',o.original->'postId',
        'commentId','borrado-'||o.id,'authorId','borrado-'||o.id,'text','—','alias','—') where o.restaurant_id=p_restaurant and o.accion_id=x.id;
      update public.accion_obras set identidad=gen_random_uuid() where restaurant_id=p_restaurant and accion_id=x.id;
      update public.accion_apoyos set identidad=gen_random_uuid() where restaurant_id=p_restaurant and accion_id=x.id;
      update public.accion_mensajes set destinatario='borrado',cuerpo='—',comentario='borrado-'||id where restaurant_id=p_restaurant and accion_id=x.id and estado in ('enviado','fallido');
      delete from public.accion_invitaciones where restaurant_id=p_restaurant and accion_id=x.id;
      insert into public.accion_limpiadas(restaurant_id,accion_id,personas) values(p_restaurant,x.id,x.personas);
      n_personas:=n_personas+x.personas;
    end loop;
    -- Quien pidió la baja o dio permiso conserva su ficha sin mensajes: si se borrara, se le podría volver a escribir.
    select coalesce(array_agg(id),'{}') into vencidas from (select c.id from public.accion_conversaciones c where c.restaurant_id=p_restaurant and c.location_id=any(mis_sedes)
      and c.cambiado<=ahora-make_interval(days=>p_dias_charlas) and not exists(select from public.accion_avisos a where a.conversacion=c.id and a.estado in ('pendiente','incierto'))
      and ((c.permiso is null and c.baja is null) or c.nombre<>'' or exists(select from public.accion_avisos a where a.conversacion=c.id))
      order by c.cambiado limit 500 for update skip locked) y;
    delete from public.accion_avisos where conversacion=any(vencidas);
    get diagnostics textos=row_count;
    update public.accion_conversaciones set nombre='' where id=any(vencidas) and (permiso is not null or baja is not null);
    delete from public.accion_conversaciones where id=any(vencidas) and permiso is null and baja is null;
    charlas:=cardinality(vencidas);
    delete from public.accion_freno where restaurant_id=p_restaurant and desde<ahora-interval '1 day';
    delete from public.accion_frenadas where restaurant_id=p_restaurant and dia<(ahora-interval '90 days')::date;
    if n_personas+charlas>0 then insert into public.accion_limpiezas(restaurant_id,sedes,personas,conversaciones,mensajes) values(p_restaurant,mis_sedes,n_personas,charlas,textos); end if;
  end if;
  return jsonb_build_object('status',200,'ok',true,
    'fotos',case when p_paso='hacer' then (select coalesce(jsonb_agg(jsonb_build_object('id',f.id,'ruta',f.ruta)),'[]') from (select o.id,o.ruta from public.accion_obras o
      join public.accion_limpiadas l on (l.restaurant_id,l.accion_id)=(o.restaurant_id,o.accion_id) join public.acciones a on (a.restaurant_id,a.id)=(o.restaurant_id,o.accion_id)
      where o.restaurant_id=p_restaurant and a.location_id=any(mis_sedes) and o.ruta is not null limit 200) f) else '[]' end,
    'frenadas',(select coalesce(jsonb_object_agg(cosa,n),'{}') from (select cosa,sum(total) n from public.accion_frenadas where restaurant_id=p_restaurant and dia>(ahora-interval '7 days')::date group by cosa) f),
    'proximas',(select coalesce(jsonb_agg(to_jsonb(c) order by c.cuando,c.id),'[]') from (select * from public.acciones_caducan(p_restaurant,mis_sedes,p_dias_acciones) y where y.cuando<=ahora+interval '60 days' or y.espera is not null and y.cuando<=ahora order by y.cuando limit 20) c),
    'charlas',(select count(*) from public.accion_conversaciones c where c.restaurant_id=p_restaurant and c.location_id=any(mis_sedes)
      and c.cambiado<=ahora+interval '30 days'-make_interval(days=>p_dias_charlas) and exists(select from public.accion_avisos a where a.conversacion=c.id)),
    'hechas',(select coalesce(jsonb_agg(jsonb_build_object('fecha',h.fecha,'personas',h.personas,'conversaciones',h.conversaciones) order by h.fecha desc),'[]')
      from (select * from public.accion_limpiezas z where z.restaurant_id=p_restaurant and z.sedes<@mis_sedes order by z.fecha desc limit 5) h));
end $$;
-- Se llama cuando el almacén ha confirmado que el archivo ya no está.
create or replace function public.acciones_foto_caducada(p_restaurant uuid,p_obras jsonb) returns void language sql security definer set search_path='' as $$
  update public.accion_obras o set ruta=null,borrada=clock_timestamp() where o.restaurant_id=p_restaurant and p_obras ? o.id::text and o.borrada is null
    and exists(select from public.accion_limpiadas l where l.restaurant_id=o.restaurant_id and l.accion_id=o.accion_id)
$$;
revoke all on function public.acciones_caducan(uuid,text[],integer) from public,anon,authenticated,service_role;
revoke all on function public.acciones_freno(uuid,text,text,integer,integer,integer,integer),public.acciones_limpieza(uuid,uuid,jsonb,text,integer,integer),
  public.acciones_foto_caducada(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_freno(uuid,text,text,integer,integer,integer,integer),public.acciones_limpieza(uuid,uuid,jsonb,text,integer,integer),
  public.acciones_foto_caducada(uuid,jsonb) to service_role;

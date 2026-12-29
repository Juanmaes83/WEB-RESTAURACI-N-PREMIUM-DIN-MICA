-- AR02 · Candidato para pgSandbox. No aplicar a bases compartidas.
create table public.acciones (
  restaurant_id uuid not null references public.restaurant_projects(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  slug uuid not null default gen_random_uuid(),
  owner_id uuid not null,
  created_at timestamptz not null default now(),
  datos jsonb not null,
  location_id text generated always as (datos->>'locationId') stored not null,
  tipo text generated always as (datos->>'tipo') stored not null check (tipo in ('promo','sorteo','concurso')),
  titulo text generated always as (datos->>'titulo') stored not null,
  zona text generated always as (datos->>'zona') stored not null,
  inicio timestamptz, fin timestamptz, check (fin>inicio),
  revision integer not null default 1 check (revision>0),
  estado text not null default 'borrador' check (estado in ('borrador','programada','activa','cancelada','archivada')),
  primary key (restaurant_id,id), unique (restaurant_id,slug)
);
create table public.accion_versiones (
  restaurant_id uuid not null, accion_id uuid not null, revision integer not null,
  datos jsonb not null, carta integer not null, activada timestamptz not null default now(),
  primary key (restaurant_id,accion_id,revision),
  foreign key (restaurant_id,accion_id) references public.acciones on delete cascade
);
create table public.accion_eventos (
  restaurant_id uuid not null, accion_id uuid not null, revision integer not null,
  actor uuid not null, op text not null, fecha timestamptz not null default now(), motivo text,
  primary key (restaurant_id,accion_id,revision),
  foreign key (restaurant_id,accion_id) references public.acciones on delete cascade
);
create table public.accion_operaciones (
  restaurant_id uuid not null, accion_id uuid not null, actor uuid not null,
  op text not null, clave text not null, huella text not null, respuesta jsonb not null,
  primary key (restaurant_id,actor,op,clave),
  foreign key (restaurant_id,accion_id) references public.acciones on delete cascade
);
-- C25 · Reserva histórica, independiente de los canjes de pedidos.
create table public.accion_cupones (
  restaurant_id uuid not null, accion_id uuid not null, codigo text not null,
  carta integer not null, inicio timestamptz not null, fin timestamptz not null,
  primary key (restaurant_id,codigo), unique (restaurant_id,accion_id),
  foreign key (restaurant_id,accion_id) references public.acciones on delete cascade
);
alter table public.accion_cupones enable row level security;
revoke all on public.accion_cupones from public, anon, authenticated, service_role;
alter table public.acciones enable row level security;
alter table public.accion_versiones enable row level security;
alter table public.accion_eventos enable row level security;
alter table public.accion_operaciones enable row level security;
revoke all on public.acciones, public.accion_versiones, public.accion_eventos, public.accion_operaciones
  from public, anon, authenticated, service_role;

-- AR06 · Solo la versión que se activó expresamente para la web.
create table public.accion_visitas (
  restaurant_id uuid not null, accion_id uuid not null, revision integer not null,
  dia date not null, origen text not null, contenido text not null, total bigint not null default 1,
  primary key (restaurant_id,accion_id,revision,dia,origen,contenido),
  foreign key (restaurant_id,accion_id,revision) references public.accion_versiones on delete cascade,
  check (origen in ('instagram','facebook','whatsapp','tiktok','google','youtube','mesa','web','desconocido')),
  check (contenido in ('anuncio','aviso','recordatorio','resultado','qr','desconocido'))
);
alter table public.accion_visitas enable row level security;
revoke all on public.accion_visitas from public, anon, authenticated, service_role;

-- AR07. Únicamente el servicio puede inscribir. El justificante nunca contiene la identidad.
create table public.accion_entradas (
  restaurant_id uuid not null, accion_id uuid not null, id uuid not null default gen_random_uuid(),
  revision integer not null, identidad uuid not null, fecha timestamptz not null,
  clave text not null check (clave ~ '^[A-Za-z0-9_-]{8,100}$'),
  respuesta text not null check (char_length(respuesta) between 1 and 500),
  origen text not null check (origen in ('instagram','facebook','whatsapp','tiktok','google','youtube','mesa','web','desconocido')),
  contenido text not null check (contenido in ('anuncio','aviso','recordatorio','resultado','qr','desconocido')),
  estado text not null default 'valida' check (estado in ('valida','revision','rechazada','cancelada')),
  motivo text,
  primary key (restaurant_id,accion_id,id),
  foreign key (restaurant_id,accion_id,revision) references public.accion_versiones on delete cascade,
  unique (restaurant_id,accion_id,identidad,clave)
);
create unique index accion_unica_valida on public.accion_entradas(restaurant_id,accion_id,identidad) where estado='valida';
alter table public.accion_entradas enable row level security;
revoke all on public.accion_entradas from public,anon,authenticated,service_role;

create function public.acciones_participar(p_restaurant uuid,p_slug uuid,p_user uuid,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  e public.accion_entradas%rowtype;
  instante timestamptz;
  codigo integer:=200;
  oculto constant jsonb:='{"status":404,"ok":false,"reason":"accion"}';
  conflicto constant jsonb:='{"status":409,"ok":false,"reason":"duplicada"}';
begin
  -- Mismo bloqueo que cancelar y archivar. Leer el reloj después de obtenerlo.
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug for update;
  if not found or a.estado not in ('activa','programada') or a.tipo='promo'
    or a.location_id is distinct from p_input->>'sede' or a.zona is distinct from p_input->>'zona'
    or not exists(select 1 from public.accion_versiones v where (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision)
      and jsonb_typeof(v.datos->'ficha')='object' and v.datos=a.datos)
    then return oculto; end if;
  if to_jsonb(a.revision) is distinct from p_input->'version'
    or (select max(draft_version) from public.restaurant_preview_publications where project_id=p_restaurant) is distinct from (p_input->>'carta')::integer
    then return '{"status":409,"ok":false,"reason":"version"}'; end if;
  if p_user is null or p_input->'aceptaBases' is distinct from 'true'::jsonb
    or jsonb_typeof(p_input->'respuesta') is distinct from 'string'
    or char_length(p_input->>'respuesta') not between 1 and 500 or p_input->>'respuesta' !~ '[^[:space:]]'
    or coalesce(p_input->>'clave','') !~ '^[A-Za-z0-9_-]{8,100}$'
    then return '{"status":422,"ok":false,"reason":"datos"}'; end if;
  select * into e from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id
    and identidad=p_user and clave=p_input->>'clave';
  if found then
    if (e.respuesta,e.origen,e.contenido,e.revision) is distinct from
      (p_input->>'respuesta',p_input->>'source',p_input->>'content',a.revision) then return conflicto; end if;
  else
    instante:=clock_timestamp();
    if a.inicio is null or a.fin is null or instante<a.inicio or instante>=a.fin then
      return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
    insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido)
      values(p_restaurant,a.id,a.revision,p_user,instante,p_input->>'clave',p_input->>'respuesta',p_input->>'source',p_input->>'content')
      on conflict do nothing returning * into e;
    if not found then return conflicto; end if;
    codigo:=201;
  end if;
  return jsonb_build_object('status',codigo,'ok',true,'entradaId',e.id,'estado',e.estado,'fecha',e.fecha);
end $$;
revoke all on function public.acciones_participar(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_participar(uuid,uuid,uuid,jsonb) to service_role;

-- Las fechas originales conservan el desplazamiento. Los índices temporales usan instantes.
create function public.acciones_studio(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  oper text:=p_input->>'op';
  key_req text:=p_input->>'clave';
  d jsonb:=p_input->'datos';
  a public.acciones%rowtype;
  prev public.accion_operaciones%rowtype;
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  sede text;
  perfil text;
  salida jsonb;
  items jsonb;
  instante timestamptz;
  oculto constant jsonb:='{"status":404,"ok":false,"reason":"accion"}';
  conflicto constant jsonb:='{"status":409,"ok":false,"reason":"revision"}';
begin
  if oper='listar' then
    select coalesce(jsonb_agg(ficha order by id),'[]') into items from (
      select x.id, jsonb_build_object('id',x.id,'locationId',x.location_id,'titulo',x.titulo,'tipo',x.tipo,
        'estado',x.estado,'revision',x.revision,'inicio',x.datos->>'inicio','fin',x.datos->>'fin') ficha
      from public.acciones x where x.restaurant_id=p_restaurant and p_sites ? x.location_id
        and coalesce(roles->>x.location_id,roles->>'*') in ('owner','manager','editor')
        and (p_input->>'cursor' is null or x.id>(p_input->>'cursor')::uuid)
      order by x.id limit 21
    ) as pagina;
    return jsonb_build_object('ok',true,'status',200,'items',items-20,
      'cursor',case when jsonb_array_length(items)>20 then items->19->>'id' end);
  end if;
  -- Orden único en escrituras: clave de petición, fila del restaurante, comprobación de permisos y revisión.
  if oper<>'ver' then
    perform pg_advisory_xact_lock(hashtextextended(concat_ws('/',p_restaurant,p_user,oper,key_req),0));
  end if;
  if oper='crear' then
    sede:=d->>'locationId';
  else
    select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid for update;
    if not found then return oculto; end if;
    sede:=a.location_id;
  end if;
  perfil:=coalesce(roles->>sede,roles->>'*','');
  if not (p_sites ? sede) or perfil not in ('owner','manager','editor') then return oculto; end if;
  if oper<>'ver' then
    if perfil='editor' and oper not in ('crear','guardar') then
      return '{"status":403,"ok":false,"reason":"role"}';
    end if;
    select * into prev from public.accion_operaciones where restaurant_id=p_restaurant and actor=p_user
      and op=oper and clave=key_req;
    if found then
      if prev.huella is distinct from p_input->>'huella' then
        return '{"status":409,"ok":false,"reason":"clave"}';
      end if;
      return prev.respuesta||'{"status":200}'::jsonb;
    end if;
    if oper<>'crear' and a.revision is distinct from (p_input->>'revision')::int then return conflicto; end if;
    if (p_input->>'carta')::int is distinct from
      (select max(draft_version) from public.restaurant_preview_publications where project_id=p_restaurant)
      then return '{"status":409,"ok":false,"reason":"carta"}'; end if;
    if p_input ? 'error' then return jsonb_build_object('status',422,'ok',false,'reason',p_input->>'error'); end if;
    instante:=clock_timestamp();
    if oper='crear' then
      insert into public.acciones(restaurant_id,owner_id,datos,inicio,fin)
        values (p_restaurant,p_user,d,nullif(d->>'inicio','')::timestamptz,nullif(d->>'fin','')::timestamptz)
        returning * into a;
    else
      if oper='guardar' and a.estado='borrador' and d->>'locationId'=sede then
        a.datos:=d;
        a.inicio:=nullif(d->>'inicio','')::timestamptz;
        a.fin:=nullif(d->>'fin','')::timestamptz;
      elsif oper='activar' and a.estado='borrador' and a.inicio is not null and a.fin>instante and a.datos=d then
        if a.tipo='promo' then
          insert into public.accion_cupones(restaurant_id,accion_id,codigo,carta,inicio,fin)
            values(p_restaurant,a.id,d->>'codigo',(p_input->>'carta')::int,a.inicio,a.fin)
            on conflict do nothing;
          if not found then return '{"status":409,"ok":false,"reason":"reservado"}'; end if;
        end if;
        a.estado:=case when a.inicio>instante then 'programada' else 'activa' end;
        insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
          values(p_restaurant,a.id,a.revision+1,a.datos,(p_input->>'carta')::int);
      elsif oper='cancelar' and a.estado in ('borrador','programada','activa') and length(p_input->>'motivo')>0 then
        update public.accion_entradas set estado='cancelada',motivo='accion_cancelada'
          where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision');
        a.estado:='cancelada';
      elsif oper='archivar' and (a.estado='cancelada' or (a.estado in ('programada','activa') and a.fin<=instante)) then
        if exists(select from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision'))
          then return '{"status":409,"ok":false,"reason":"entradas"}'; end if;
        a.estado:='archivada';
      else
        return '{"status":409,"ok":false,"reason":"estado"}';
      end if;
      update public.acciones x set datos=a.datos,inicio=a.inicio,fin=a.fin,estado=a.estado,revision=a.revision+1
        where x.restaurant_id=p_restaurant and x.id=a.id returning * into a;
    end if;
  end if;
  salida:=jsonb_build_object('status',case when oper='crear' then 201 else 200 end,'ok',true,'accionId',a.id,
    'revision',a.revision,'resultado',a.datos||jsonb_build_object('id',a.id,'estado',a.estado,'revision',a.revision,'slug',a.slug));
  if oper='ver' and a.datos ? 'ficha' then
    salida:=salida||jsonb_build_object('visitas',coalesce((
      select jsonb_agg(to_jsonb(t) order by t.origen,t.contenido) from (
        select origen,contenido,sum(total) as total from public.accion_visitas
        where restaurant_id=p_restaurant and accion_id=a.id group by origen,contenido
      ) t
    ),'[]'));
  end if;
  if oper<>'ver' then
    insert into public.accion_eventos(restaurant_id,accion_id,revision,actor,op,motivo)
      values(p_restaurant,a.id,a.revision,p_user,oper,p_input->>'motivo');
    insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
      values(p_restaurant,a.id,p_user,oper,key_req,p_input->>'huella',salida);
  end if;
  return salida;
end $$;
revoke all on function public.acciones_studio(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_studio(uuid,uuid,jsonb,jsonb) to service_role;

create function public.acciones_ficha(p_restaurant uuid,p_slug uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('datos',v.datos,'version',v.revision)
  from public.acciones a join public.accion_versiones v
    on (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision)
  where a.restaurant_id=p_restaurant and a.slug=p_slug and a.estado in ('programada','activa')
    and jsonb_typeof(v.datos->'ficha')='object'
$$;
create function public.acciones_visita(p_restaurant uuid,p_slug uuid,p_version integer,p_origen text,p_contenido text)
returns jsonb language sql security definer set search_path='' as $$
  insert into public.accion_visitas(restaurant_id,accion_id,revision,dia,origen,contenido)
    select restaurant_id,id,revision,(now() at time zone zona)::date,p_origen,p_contenido
    from public.acciones where restaurant_id=p_restaurant and slug=p_slug and revision=p_version
      and estado in ('programada','activa') and jsonb_typeof(datos->'ficha')='object'
  on conflict (restaurant_id,accion_id,revision,dia,origen,contenido)
    do update set total=public.accion_visitas.total+1
  returning 'true'::jsonb
$$;
revoke all on function public.acciones_ficha(uuid,uuid),public.acciones_visita(uuid,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function public.acciones_ficha(uuid,uuid),public.acciones_visita(uuid,uuid,integer,text,text) to service_role;

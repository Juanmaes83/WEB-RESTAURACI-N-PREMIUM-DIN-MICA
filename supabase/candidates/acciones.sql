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
  check (contenido in ('anuncio','aviso','recordatorio','resultado','qr','invitacion','respuesta','desconocido'))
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
  contenido text not null check (contenido in ('anuncio','aviso','recordatorio','resultado','qr','invitacion','respuesta','desconocido')),
  estado text not null default 'valida' check (estado in ('valida','revision','rechazada','cancelada')),
  motivo text,
  primary key (restaurant_id,accion_id,id),
  foreign key (restaurant_id,accion_id,revision) references public.accion_versiones on delete cascade,
  unique (restaurant_id,accion_id,identidad,clave)
);
create unique index accion_unica_valida on public.accion_entradas(restaurant_id,accion_id,identidad);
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
  modo text; bien integer;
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
  modo:=a.datos->'juego'->>'modo';
  if p_user is null or p_input->'aceptaBases' is distinct from 'true'::jsonb
    or jsonb_typeof(p_input->'respuesta') is distinct from 'string'
    or char_length(p_input->>'respuesta') not between 1 and 500 or p_input->>'respuesta' !~ '[^[:space:]]'
    or coalesce(p_input->>'clave','') !~ '^[A-Za-z0-9_-]{8,100}$'
    or (coalesce(a.datos->>'formato','texto')='foto')<>(p_input ? 'obra')
    or (coalesce(modo,'')='cuestionario')<>(p_input ? 'respuestas')
    then return '{"status":422,"ok":false,"reason":"datos"}'; end if;
  select * into e from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id
    and identidad=p_user and clave=p_input->>'clave';
  if found then
    if (e.respuesta,e.origen,e.contenido,e.revision,e.obra) is distinct from
      (p_input->>'respuesta',p_input->>'source',p_input->>'content',a.revision,(p_input->'obra'->>'id')::uuid) then return conflicto; end if;
  else
    instante:=clock_timestamp();
    if a.inicio is null or a.fin is null or instante<a.inicio or instante>=a.fin
      or exists(select 1 from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id) then
      return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
    if exists(select from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user) then
      return conflicto; end if;
    -- Cada inscripción reserva una jugada: nadie se apunta a una ruleta sin jugadas.
    if modo in ('ruleta','rasca') and (select count(*) from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id)
        >=(a.datos->'juego'->>'jugadas')::int then return '{"status":409,"ok":false,"reason":"agotado"}'; end if;
    if modo='cuestionario' then
      select count(*) filter(where p.value->'correcta'=p_input->'respuestas'->(p.n::int-1)) into bien
        from jsonb_array_elements(a.datos->'juego'->'preguntas') with ordinality p(value,n);
    end if;
    -- La foto subida solo sirve a su autor y en el último intento preparado.
    if p_input ? 'obra' then
      update public.accion_obras o set ruta=x.ruta,sha=x.sha,ancho=x.ancho,alto=x.alto,bytes=x.bytes,derechos=instante
        from jsonb_to_record(p_input->'obra') x(id uuid,intento uuid,ruta text,sha text,ancho integer,alto integer,bytes integer)
        where o.restaurant_id=p_restaurant and o.accion_id=a.id and o.identidad=p_user and o.id=x.id and o.intento=x.intento and o.sha is null;
      if not found then return '{"status":409,"ok":false,"reason":"obra"}'; end if;
    end if;
    insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido,obra,estado,motivo)
      values(p_restaurant,a.id,a.revision,p_user,instante,p_input->>'clave',p_input->>'respuesta',p_input->>'source',p_input->>'content',
        (p_input->'obra'->>'id')::uuid,case when p_input ? 'obra' then 'revision' when bien<(a.datos->'juego'->>'minimo')::int then 'rechazada' else 'valida' end,
        case when bien<(a.datos->'juego'->>'minimo')::int then 'cuestionario' end)
      returning * into e;
    if bien is not null then
      insert into public.accion_jugadas(restaurant_id,accion_id,entrada,fecha,respuestas,aciertos)
        values(p_restaurant,a.id,e.id,instante,p_input->'respuestas',bien);
    end if;
    codigo:=201;
  end if;
  return jsonb_build_object('status',codigo,'ok',true,'entradaId',e.id,'estado',e.estado,'fecha',e.fecha)
    ||case when modo='cuestionario' then jsonb_build_object('minimo',a.datos->'juego'->'minimo','aciertos',
      (select aciertos from public.accion_jugadas where restaurant_id=p_restaurant and accion_id=a.id and entrada=e.id)) else '{}' end;
end $$;
revoke all on function public.acciones_participar(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_participar(uuid,uuid,uuid,jsonb) to service_role;

-- Las fechas originales conservan el desplazamiento. Los índices temporales usan instantes.
-- AR08 · No hay usuario ficticio ni perfil comercial para una observación externa.
create table public.accion_lotes(
 restaurant_id uuid, accion_id uuid, lote uuid, revision int not null, fuente text not null,
 fecha timestamptz not null default now(), actor uuid not null, total int check(total between 1 and 5000),
 recibidas int not null default 0, reglas jsonb not null, paginas jsonb not null default '{}',
 -- AR16: lectura por páginas. Sin total conocido, solo termina cuando la fuente dice que no hay más.
 cuenta text, publicacion text, cursor text, corte timestamptz, completa boolean not null default false,
 repetidas int not null default 0, cambiadas int not null default 0, fallo text, espera timestamptz,
 pendiente boolean generated always as (coalesce(recibidas<total,not completa)) stored,
 check((total is null)=(publicacion is not null and cuenta is not null and corte is not null)),
 primary key(restaurant_id,accion_id,lote),
 foreign key(restaurant_id,accion_id,revision) references public.accion_versiones on delete cascade,
 check(recibidas between 0 and total)
);
create table public.accion_observaciones(
 restaurant_id uuid, accion_id uuid, id uuid default gen_random_uuid(), lote uuid not null,
 original jsonb not null, fecha timestamptz not null, base text not null, estado text not null,
 primary key(restaurant_id,accion_id,id),
 foreign key(restaurant_id,accion_id,lote) references public.accion_lotes on delete cascade
);
create unique index accion_observacion on public.accion_observaciones
 (restaurant_id,accion_id,(original->>'source'),(original->>'postId'),(original->>'commentId'));
create table public.accion_decisiones(
 restaurant_id uuid, accion_id uuid, entrada uuid, secuencia bigint generated always as identity,
 actor uuid not null, fecha timestamptz not null default clock_timestamp(), anterior text, estado text not null,
 motivo text not null, primary key(restaurant_id,accion_id,entrada,secuencia),
 foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
alter table public.accion_lotes enable row level security;
alter table public.accion_observaciones enable row level security;
alter table public.accion_decisiones enable row level security;
revoke all on public.accion_lotes,public.accion_observaciones,public.accion_decisiones from public,anon,authenticated,service_role;

create view public.accion_revision with (security_invoker=true) as
 select restaurant_id,accion_id,id,fecha,estado,original->>'source' fuente,original->>'text' respuesta,original
 from public.accion_observaciones
 union all select restaurant_id,accion_id,id,fecha,estado,'formulario',respuesta,null::jsonb from public.accion_entradas;
revoke all on public.accion_revision from public,anon,authenticated,service_role;

-- La consume acciones_cerrar bajo el mismo bloqueo de acción. No implica que haya terminado el plazo.
-- Lotes a medias y publicaciones que aún no se han leído hasta el final del plazo.
create function public.acciones_lotes_pendientes(r uuid,a uuid) returns bigint language sql stable set search_path='' as $$
 select (select count(*) from public.accion_lotes where restaurant_id=r and accion_id=a and pendiente)+
  (select count(*) from (select 1 from public.accion_lotes l join public.acciones x on (x.restaurant_id,x.id)=(l.restaurant_id,l.accion_id)
    where l.restaurant_id=r and l.accion_id=a and l.publicacion is not null group by l.fuente,l.cuenta,l.publicacion,x.fin
    having not bool_or(l.pendiente) and max(l.corte)<x.fin) p)
$$;
create function public.acciones_recalcular(r uuid,a uuid,quien uuid,cual uuid,causa text) returns void language sql set search_path='' as $$
  -- Recalcular incluso si una página más antigua llegó después de otra.
  with orden as (
    select id,estado,case when base='valida' and row_number() over(partition by original->>'source',original->>'authorId',base
      order by fecha,(original->>'commentId') collate "C",(original->>'postId') collate "C")>1
      then 'duplicada' else base end destino
    from public.accion_observaciones where restaurant_id=r and accion_id=a
  ), cambios as (
    update public.accion_observaciones x set estado=o.destino from orden o
     where x.restaurant_id=r and x.accion_id=a and x.id=o.id and (o.estado<>o.destino or x.id=cual)
     returning x.id,o.estado,o.destino
  )
  insert into public.accion_decisiones(restaurant_id,accion_id,entrada,actor,anterior,estado,motivo)
    select r,a,id,quien,estado,destino,case when id=cual then causa when estado='nueva' then 'importar' else 'recalcular' end from cambios
$$;
revoke all on function public.acciones_lotes_pendientes(uuid,uuid),public.acciones_recalcular(uuid,uuid,uuid,uuid,text) from public,anon,authenticated,service_role;
create function public.acciones_revisadas(r uuid, a uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select from public.acciones where restaurant_id=r and id=a and estado in ('programada','activa'))
 and public.acciones_lotes_pendientes(r,a)=0
 and not exists(select from public.accion_revision where restaurant_id=r and accion_id=a and estado='revision')
$$;
revoke all on function public.acciones_revisadas(uuid,uuid) from public,anon,authenticated,service_role;

-- AR09 · Una fila por acción. El cierre fija la lista y la resolución fija el resultado. Ninguna se reescribe.
create table public.accion_cierres(
  restaurant_id uuid not null, accion_id uuid not null, revision integer not null,
  fecha timestamptz not null, actor uuid not null, elegibles uuid[] not null, recuentos jsonb not null,
  -- AR15: pesos en el mismo orden que la lista. Quedan fijos con ella.
  pesos integer[] check(cardinality(pesos)=cardinality(elegibles)),
  primary key(restaurant_id,accion_id),
  foreign key(restaurant_id,accion_id,revision) references public.accion_versiones on delete cascade
);
create table public.accion_resoluciones(
  restaurant_id uuid not null, accion_id uuid not null, metodo text not null check(metodo in ('sorteo','ponderado','jurado')),
  algoritmo text not null check(algoritmo ~ '^[A-Za-z0-9/-]{3,60}$'),
  titulares uuid[] not null check(cardinality(titulares)>0), reservas uuid[] not null,
  fecha timestamptz not null, actor uuid not null, detalle jsonb, check((metodo='jurado')=(detalle is not null)),
  primary key(restaurant_id,accion_id),
  foreign key(restaurant_id,accion_id) references public.accion_cierres on delete cascade
);
alter table public.accion_cierres enable row level security;
alter table public.accion_resoluciones enable row level security;
revoke all on public.accion_cierres,public.accion_resoluciones from public,anon,authenticated,service_role;
create function public.acciones_inmutable() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'acta inmutable' using errcode='55000'; end $$;
revoke all on function public.acciones_inmutable() from public,anon,authenticated,service_role;
create trigger accion_cierre_fijo before update on public.accion_cierres
  for each row execute function public.acciones_inmutable();
create trigger accion_resolucion_fija before update on public.accion_resoluciones
  for each row execute function public.acciones_inmutable();

create function public.acciones_referencia(entrada uuid) returns text language sql immutable set search_path='' as $$
  select upper(left(entrada::text,8))
$$;

-- AR12 · Fotos de un concurso. La entrada guarda solo la referencia. Ruta privada: nunca sale hacia el navegador.
create table public.accion_obras(
  restaurant_id uuid not null, accion_id uuid not null, id uuid not null default gen_random_uuid(), identidad uuid not null,
  intento uuid not null default gen_random_uuid(), intentos integer not null default 1, creada timestamptz not null default clock_timestamp(),
  ruta text, sha text check(sha ~ '^[0-9a-f]{64}$'), ancho integer, alto integer, bytes integer, derechos timestamptz,
  revisada timestamptz, revisor uuid, retirada timestamptz, retirada_por uuid, motivo text, borrada timestamptz,
  primary key(restaurant_id,accion_id,id), unique(restaurant_id,accion_id,identidad),
  foreign key(restaurant_id,accion_id) references public.acciones(restaurant_id,id) on delete cascade,
  check((derechos is null)=(sha is null)), check((ruta is null)=(derechos is null or borrada is not null)),
  check((retirada is null)=(retirada_por is null)), check(borrada is null or retirada is not null)
);
alter table public.accion_entradas add column obra uuid, add unique(restaurant_id,accion_id,obra),
  add foreign key(restaurant_id,accion_id,obra) references public.accion_obras;
-- Un voto por cuenta y acción. No guarda IP, dispositivo ni huella del navegador.
create table public.accion_apoyos(
  restaurant_id uuid not null, accion_id uuid not null, identidad uuid not null, obra uuid not null,
  fecha timestamptz not null default clock_timestamp(), primary key(restaurant_id,accion_id,identidad),
  foreign key(restaurant_id,accion_id,obra) references public.accion_obras on delete cascade
);
-- Mención popular. Va aparte de accion_resoluciones y no modifica el fallo del jurado ni sus premios.
create table public.accion_popular(
  restaurant_id uuid not null, accion_id uuid not null, obra uuid, votos integer not null, total integer not null,
  motivo text, fecha timestamptz not null, actor uuid not null, primary key(restaurant_id,accion_id),
  foreign key(restaurant_id,accion_id) references public.accion_cierres on delete cascade
);
alter table public.accion_obras enable row level security;
alter table public.accion_apoyos enable row level security;
alter table public.accion_popular enable row level security;
revoke all on public.accion_obras,public.accion_apoyos,public.accion_popular from public,anon,authenticated,service_role;
create trigger accion_popular_fijo before update on public.accion_popular
  for each row execute function public.acciones_inmutable();
-- Cubo privado sin políticas: solo entra la clave del servidor.
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
      values('accion-obras','accion-obras',false,3145728,array['image/jpeg']) on conflict do nothing;
  end if;
end $$;

-- Candidaturas que siguen en concurso. El cierre no cambia: una obra retirada después deja de puntuar.
create function public.acciones_vivas(r uuid,a uuid) returns uuid[] language sql stable set search_path='' as $$
  select array(select e from public.accion_cierres c, unnest(c.elegibles) with ordinality u(e,n)
    where c.restaurant_id=r and c.accion_id=a and not exists(select from public.accion_entradas x join public.accion_obras o
      on (o.restaurant_id,o.accion_id,o.id)=(x.restaurant_id,x.accion_id,x.obra)
      where x.restaurant_id=r and x.accion_id=a and x.id=e and o.retirada is not null) order by n)
$$;
create function public.acciones_visibles(r uuid,a uuid)
returns table(obra uuid,titulo text,ruta text,ancho integer,alto integer) language sql stable set search_path='' as $$
  select o.id,e.respuesta,o.ruta,o.ancho,o.alto from public.accion_obras o join public.accion_entradas e
    on (e.restaurant_id,e.accion_id,e.obra)=(o.restaurant_id,o.accion_id,o.id)
  where o.restaurant_id=r and o.accion_id=a and o.revisada is not null and o.retirada is null and e.estado='valida'
$$;
create function public.acciones_retirar_obra(r uuid,a uuid,quien uuid,actor uuid,porque text)
returns jsonb language plpgsql set search_path='' as $$
declare o public.accion_obras%rowtype; e public.accion_entradas%rowtype;
begin
  select * into o from public.accion_obras where restaurant_id=r and accion_id=a and id=quien and sha is not null for update;
  if not found then return '{"status":404,"ok":false,"reason":"obra"}'; end if;
  if o.retirada is null then
    update public.accion_obras set retirada=clock_timestamp(),retirada_por=actor,motivo=porque
      where restaurant_id=r and accion_id=a and id=o.id;
    -- Quien votó esta obra puede votar otra mientras no haya resultado.
    if not exists(select from public.accion_popular where restaurant_id=r and accion_id=a) then
      delete from public.accion_apoyos where restaurant_id=r and accion_id=a and obra=o.id; end if;
    select * into e from public.accion_entradas where restaurant_id=r and accion_id=a and obra=o.id;
    if e.estado in ('valida','revision') and not exists(select from public.accion_cierres where restaurant_id=r and accion_id=a) then
      update public.accion_entradas set estado='rechazada',motivo='obra_retirada' where restaurant_id=r and accion_id=a and id=e.id;
      insert into public.accion_decisiones(restaurant_id,accion_id,entrada,actor,anterior,estado,motivo)
        values(r,a,e.id,actor,e.estado,'rechazada',porque);
    end if;
  end if;
  return jsonb_build_object('status',200,'ok',true,'ruta',o.ruta);
end $$;
revoke all on function public.acciones_vivas(uuid,uuid),public.acciones_visibles(uuid,uuid),
  public.acciones_retirar_obra(uuid,uuid,uuid,uuid,text) from public,anon,authenticated,service_role;

create function public.acciones_obra_borrada(p_restaurant uuid,p_obra uuid) returns void
language sql security definer set search_path='' as $$
  update public.accion_obras set ruta=null,borrada=clock_timestamp()
    where restaurant_id=p_restaurant and id=p_obra and retirada is not null and borrada is null
$$;
create function public.acciones_obra_preparar(p_restaurant uuid,p_slug uuid,p_user uuid,p_version integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.acciones%rowtype; o public.accion_obras%rowtype; instante timestamptz; previo uuid;
begin
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug for update;
  if not found or a.estado not in ('activa','programada') or a.datos->>'formato' is distinct from 'foto' then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  if a.revision<>p_version then return '{"status":409,"ok":false,"reason":"version"}'; end if;
  instante:=clock_timestamp();
  if instante<a.inicio or instante>=a.fin or exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id) then
    return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
  if exists(select from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user) then
    return '{"status":409,"ok":false,"reason":"duplicada"}'; end if;
  select intento into previo from public.accion_obras where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user;
  insert into public.accion_obras(restaurant_id,accion_id,identidad) values(p_restaurant,a.id,p_user)
    on conflict(restaurant_id,accion_id,identidad) do update set intento=gen_random_uuid(),intentos=accion_obras.intentos+1
    where accion_obras.intentos<10 returning * into o;
  if not found then return '{"status":429,"ok":false,"reason":"intentos"}'; end if;
  return jsonb_build_object('status',200,'ok',true,'obra',jsonb_build_object('id',o.id,'intento',o.intento),'anterior',previo);
end $$;
create function public.acciones_obra_mia(p_restaurant uuid,p_slug uuid,p_user uuid)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce((select jsonb_build_object('status',200,'ok',true,
    'obra',(select jsonb_build_object('id',o.id,'referencia',public.acciones_referencia(e.id),'titulo',e.respuesta,
        'estado',case when o.retirada is not null then 'retirada' when e.estado='valida' and o.revisada is not null then 'publicada' else 'revision' end)
      from public.accion_obras o join public.accion_entradas e on (e.restaurant_id,e.accion_id,e.obra)=(o.restaurant_id,o.accion_id,o.id)
      where o.restaurant_id=a.restaurant_id and o.accion_id=a.id and o.identidad=p_user),
    'voto',(select obra from public.accion_apoyos where restaurant_id=a.restaurant_id and accion_id=a.id and identidad=p_user))
    from public.acciones a where a.restaurant_id=p_restaurant and a.slug=p_slug and a.datos->>'formato'='foto'
      and a.estado in ('activa','programada','cancelada')),'{"status":404,"ok":false,"reason":"accion"}')
$$;
create function public.acciones_obra_retirar(p_restaurant uuid,p_slug uuid,p_user uuid,p_obra uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare accion uuid;
begin
  select id into accion from public.acciones where restaurant_id=p_restaurant and slug=p_slug for update;
  if not exists(select from public.accion_obras where restaurant_id=p_restaurant and accion_id=accion and id=p_obra and identidad=p_user) then
    return '{"status":404,"ok":false,"reason":"obra"}'; end if;
  return public.acciones_retirar_obra(p_restaurant,accion,p_obra,p_user,'retirada_por_autor');
end $$;
create function public.acciones_apoyar(p_restaurant uuid,p_slug uuid,p_user uuid,p_obra uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.acciones%rowtype; cierre timestamptz; elegida uuid; codigo integer:=201;
begin
  -- Compartido entre votantes. Cerrar, retirar y contar piden el bloqueo completo.
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug for share;
  if not found or a.estado not in ('activa','programada') or a.datos->'popular'->'horas' is null then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  select fecha into cierre from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id;
  select obra into elegida from public.accion_apoyos where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user;
  if elegida is null then
    if cierre is null or clock_timestamp()>=cierre+make_interval(hours=>(a.datos->'popular'->>'horas')::int)
      or exists(select from public.accion_popular where restaurant_id=p_restaurant and accion_id=a.id) then
      return '{"status":409,"ok":false,"reason":"votacion"}'; end if;
    if not exists(select from public.acciones_visibles(p_restaurant,a.id) where obra=p_obra) then
      return '{"status":404,"ok":false,"reason":"obra"}'; end if;
    if exists(select from public.accion_obras where restaurant_id=p_restaurant and accion_id=a.id and id=p_obra and identidad=p_user) then
      return '{"status":409,"ok":false,"reason":"propia"}'; end if;
    insert into public.accion_apoyos(restaurant_id,accion_id,identidad,obra) values(p_restaurant,a.id,p_user,p_obra)
      on conflict do nothing returning obra into elegida;
    if elegida is null then
      select obra into elegida from public.accion_apoyos where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user;
      codigo:=200;
    end if;
  else codigo:=200; end if;
  if elegida<>p_obra then return '{"status":409,"ok":false,"reason":"votada"}'; end if;
  return jsonb_build_object('status',codigo,'ok',true,'voto',elegida);
end $$;
-- Orden estable que no depende de la fecha, del autor ni de los votos.
create function public.acciones_galeria(p_restaurant uuid,p_slug uuid,p_desde integer)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce((select jsonb_build_object('status',200,'ok',true,'ahora',(extract(epoch from clock_timestamp())*1000)::bigint,
    'fase',case when c.fecha is null then 'abierta' when p.accion_id is null and clock_timestamp()<t.hasta then 'votacion' else 'terminada' end,
    'hasta',t.hasta,'total',(select count(*) from public.acciones_visibles(a.restaurant_id,a.id)),
    'obras',(select coalesce(jsonb_agg(jsonb_build_object('id',obra,'titulo',titulo,'ruta',ruta,'ancho',ancho,'alto',alto) order by orden),'[]')
      from (select v.*,md5(obra::text) orden from public.acciones_visibles(a.restaurant_id,a.id) v order by orden limit 24 offset p_desde) x),
    'popular',case when p.obra is not null and exists(select from public.acciones_visibles(a.restaurant_id,a.id) where obra=p.obra)
      then jsonb_build_object('obra',p.obra,'votos',p.votos,'total',p.total) end)
    from public.acciones a join public.accion_versiones v on (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision)
    left join public.accion_cierres c on (c.restaurant_id,c.accion_id)=(a.restaurant_id,a.id)
    left join public.accion_popular p on (p.restaurant_id,p.accion_id)=(a.restaurant_id,a.id)
    cross join lateral (select c.fecha+make_interval(hours=>(v.datos->'popular'->>'horas')::int) hasta) t
    where a.restaurant_id=p_restaurant and a.slug=p_slug and a.estado in ('activa','programada') and a.datos->>'formato'='foto'
      and jsonb_typeof(v.datos->'ficha')='object'),'{"status":404,"ok":false,"reason":"accion"}')
$$;

create function public.acciones_obras(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); accion uuid:=(p_input->>'accionId')::uuid;
  hasta timestamptz; fijado jsonb;
begin
  if rechazo is not null then return rechazo; end if;
  select c.fecha+make_interval(hours=>(a.datos->'popular'->>'horas')::int) into hasta from public.acciones a
    join public.accion_cierres c on (c.restaurant_id,c.accion_id)=(a.restaurant_id,a.id) where a.restaurant_id=p_restaurant and a.id=accion;
  select jsonb_build_object('obra',obra,'votos',votos,'total',total,'motivo',motivo,'fecha',fecha) into fijado
    from public.accion_popular where restaurant_id=p_restaurant and accion_id=accion;
  return jsonb_build_object('status',200,'ok',true,'hasta',hasta,'terminada',clock_timestamp()>=hasta,'resultado',fijado,
    'votos',(select count(*) from public.accion_apoyos where restaurant_id=p_restaurant and accion_id=accion),
    'total',(select count(*) from public.accion_obras where restaurant_id=p_restaurant and accion_id=accion and sha is not null),
    'pendientes',(select count(*) from public.accion_entradas where restaurant_id=p_restaurant and accion_id=accion and obra is not null and estado='revision'),
    'items',(select coalesce(jsonb_agg(to_jsonb(t) order by espera desc,fecha,id),'[]') from (
      select o.id,e.fecha,e.respuesta titulo,public.acciones_referencia(e.id) referencia,o.ruta,o.ancho,o.alto,o.motivo,
        case when o.retirada is not null then 'retirada' when o.revisada is not null then 'publicada' else 'revision' end estado,
        o.retirada is not null and o.borrada is null "sinBorrar",e.estado='revision' espera,
        exists(select from public.accion_obras r where r.restaurant_id=o.restaurant_id and r.sha=o.sha and r.id<>o.id) repetida
      from public.accion_obras o join public.accion_entradas e on (e.restaurant_id,e.accion_id,e.obra)=(o.restaurant_id,o.accion_id,o.id)
      where o.restaurant_id=p_restaurant and o.accion_id=accion
      order by espera desc,e.fecha,o.id limit 12 offset (p_input->'datos'->>'offset')::int) t));
end $$;
create function public.acciones_obra_revisar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); accion uuid:=(p_input->>'accionId')::uuid;
  d jsonb:=p_input->'datos'; o public.accion_obras%rowtype; e public.accion_entradas%rowtype;
begin
  if rechazo is not null then return rechazo; end if;
  if d->>'decision'='retirar' then
    return public.acciones_retirar_obra(p_restaurant,accion,(d->>'id')::uuid,p_user,d->>'motivo'); end if;
  if exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=accion)
    or not exists(select from public.acciones where restaurant_id=p_restaurant and id=accion and estado in ('activa','programada')) then
    return '{"status":409,"ok":false,"reason":"cerrada"}'; end if;
  select * into o from public.accion_obras where restaurant_id=p_restaurant and accion_id=accion and id=(d->>'id')::uuid and sha is not null;
  select * into e from public.accion_entradas where restaurant_id=p_restaurant and accion_id=accion and obra=o.id;
  if e.id is null then return '{"status":404,"ok":false,"reason":"obra"}'; end if;
  if o.retirada is not null then return '{"status":409,"ok":false,"reason":"retirada"}'; end if;
  if o.revisada is null then
    update public.accion_obras set revisada=clock_timestamp(),revisor=p_user where restaurant_id=p_restaurant and accion_id=accion and id=o.id;
    update public.accion_entradas set estado='valida',motivo=d->>'motivo' where restaurant_id=p_restaurant and accion_id=accion and id=e.id;
    insert into public.accion_decisiones(restaurant_id,accion_id,entrada,actor,anterior,estado,motivo)
      values(p_restaurant,accion,e.id,p_user,e.estado,'valida',d->>'motivo');
  end if;
  return '{"status":200,"ok":true}';
end $$;
create function public.acciones_popular(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); accion uuid:=(p_input->>'accionId')::uuid;
  d jsonb:=p_input->'datos'; hasta timestamptz; suma integer; mejor integer; primeras uuid[]; elegida uuid:=(d->>'id')::uuid;
begin
  if rechazo is not null then return rechazo; end if;
  if not exists(select from public.accion_popular where restaurant_id=p_restaurant and accion_id=accion) then
    select c.fecha+make_interval(hours=>(a.datos->'popular'->>'horas')::int) into hasta from public.acciones a
      join public.accion_cierres c on (c.restaurant_id,c.accion_id)=(a.restaurant_id,a.id)
      where a.restaurant_id=p_restaurant and a.id=accion and a.estado in ('activa','programada');
    if hasta is null or clock_timestamp()<hasta then return '{"status":409,"ok":false,"reason":"votacion"}'; end if;
    with recuento as (select v.obra,count(*)::int n from public.acciones_visibles(p_restaurant,accion) v
      join public.accion_apoyos x on x.restaurant_id=p_restaurant and x.accion_id=accion and x.obra=v.obra group by v.obra)
    select coalesce(sum(n),0),coalesce(max(n),0),array(select obra from recuento where n=(select max(n) from recuento) order by obra)
      into suma,mejor,primeras from recuento;
    if elegida is not null and (cardinality(primeras)<2 or not elegida=any(primeras)) then
      return '{"status":422,"ok":false,"reason":"desempate"}'; end if;
    if elegida is null and cardinality(primeras)>1 then
      return jsonb_build_object('status',409,'ok',false,'reason','empate','votos',mejor,'empatadas',(select jsonb_agg(jsonb_build_object(
        'id',obra,'titulo',titulo) order by obra) from public.acciones_visibles(p_restaurant,accion) where obra=any(primeras))); end if;
    insert into public.accion_popular(restaurant_id,accion_id,obra,votos,total,motivo,fecha,actor)
      values(p_restaurant,accion,coalesce(elegida,primeras[1]),mejor,suma,d->>'motivo',clock_timestamp(),p_user);
  end if;
  return '{"status":200,"ok":true}';
end $$;
revoke all on function public.acciones_obra_borrada(uuid,uuid),public.acciones_obra_preparar(uuid,uuid,uuid,integer),
  public.acciones_obra_mia(uuid,uuid,uuid),public.acciones_obra_retirar(uuid,uuid,uuid,uuid),public.acciones_apoyar(uuid,uuid,uuid,uuid),
  public.acciones_galeria(uuid,uuid,integer),public.acciones_obras(uuid,uuid,jsonb,jsonb),
  public.acciones_obra_revisar(uuid,uuid,jsonb,jsonb),public.acciones_popular(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_obra_borrada(uuid,uuid),public.acciones_obra_preparar(uuid,uuid,uuid,integer),
  public.acciones_obra_mia(uuid,uuid,uuid),public.acciones_obra_retirar(uuid,uuid,uuid,uuid),public.acciones_apoyar(uuid,uuid,uuid,uuid),
  public.acciones_galeria(uuid,uuid,integer),public.acciones_obras(uuid,uuid,jsonb,jsonb),
  public.acciones_obra_revisar(uuid,uuid,jsonb,jsonb),public.acciones_popular(uuid,uuid,jsonb,jsonb) to service_role;

-- AR11 · Un voto por persona y candidatura. No se corrige ni se borra. El orden de `notas` es el de los criterios.
create table public.accion_votos(
  restaurant_id uuid not null, accion_id uuid not null, entrada uuid not null, jurado uuid not null,
  notas integer[] not null check(cardinality(notas) between 1 and 5 and 0<=all(notas) and 10>=all(notas) and array_position(notas,null) is null),
  motivo text not null check(length(motivo) between 1 and 500), fecha timestamptz not null default clock_timestamp(),
  primary key(restaurant_id,accion_id,entrada,jurado),
  foreign key(restaurant_id,accion_id) references public.accion_cierres on delete cascade
);
alter table public.accion_votos enable row level security;
revoke all on public.accion_votos from public,anon,authenticated,service_role;
create trigger accion_voto_fijo before update on public.accion_votos
  for each row execute function public.acciones_inmutable();

-- Suma de peso por nota. `primero` es la suma del primer criterio y decide los empates. Todo en enteros.
create function public.acciones_puntos(r uuid,a uuid)
returns table(entrada uuid,puntos integer,primero integer,votos integer) language sql stable set search_path='' as $$
  select e,coalesce(sum(p.peso*v.notas[p.n]),0)::int,coalesce(sum(v.notas[1]) filter(where p.n=1),0)::int,count(distinct v.jurado)::int
  from public.accion_cierres c join public.accion_versiones x using(restaurant_id,accion_id,revision)
  cross join unnest(public.acciones_vivas(r,a)) e
  cross join lateral (select n::int n,(k->>'peso')::int peso from jsonb_array_elements(x.datos->'jurado'->'criterios') with ordinality q(k,n)) p
  left join public.accion_votos v on v.restaurant_id=r and v.accion_id=a and v.entrada=e
  where c.restaurant_id=r and c.accion_id=a group by e
$$;
revoke all on function public.acciones_puntos(uuid,uuid) from public,anon,authenticated,service_role;

-- Acta privada. La huella identifica la lista cerrada sin repartirla.
create function public.acciones_acta(r uuid,a uuid) returns jsonb language sql stable set search_path='' as $$
  with fallo as (select * from public.accion_resoluciones where restaurant_id=r and accion_id=a),
  fichas as (
    select n,n>cardinality(f.titulares) reserva,
      jsonb_build_object('id',e.id,'fuente',e.fuente,'alias',e.original->>'alias','respuesta',e.respuesta) ficha
    from fallo f, unnest(f.titulares||f.reservas) with ordinality x(entrada,n)
    join public.accion_revision e on e.restaurant_id=r and e.accion_id=a and e.id=x.entrada
  )
  select jsonb_build_object('revision',c.revision,'cerrada',c.fecha,'cerradaPor',c.actor,
    'total',cardinality(c.elegibles),'recuentos',c.recuentos,
    'huella',encode(sha256(convert_to(case when c.pesos is null then array_to_string(c.elegibles,E'\n') else
      (select string_agg(e||':'||p,E'\n' order by n) from unnest(c.elegibles,c.pesos) with ordinality u(e,p,n)) end,'UTF8')),'hex'),
    'oportunidades',(select sum(p) from unnest(c.pesos) p),
    'unidades',(v.datos->>'unidades')::int,'suplentes',(v.datos->>'suplentes')::int,
    -- Antes del fallo solo se sabe quién ha terminado, no qué ha puntuado.
    'votacion',case when v.datos->>'tipo'='concurso' then (select jsonb_agg(jsonb_build_object('jurado',m,'hechos',
      (select count(*) from public.accion_votos x where x.restaurant_id=r and x.accion_id=a and x.jurado=m::uuid and x.entrada=any(public.acciones_vivas(r,a))),
      'total',cardinality(public.acciones_vivas(r,a))) order by m)
      from jsonb_array_elements_text(v.datos->'jurado'->'miembros') m) end,
    'resolucion',(select jsonb_build_object('metodo',metodo,'algoritmo',algoritmo,'fecha',fecha,'actor',actor,'detalle',detalle,
      'titulares',(select jsonb_agg(ficha order by n) from fichas where not reserva),
      'reservas',(select coalesce(jsonb_agg(ficha order by n),'[]') from fichas where reserva)) from fallo))
  from public.accion_cierres c join public.accion_versiones v using(restaurant_id,accion_id,revision)
  where c.restaurant_id=r and c.accion_id=a
$$;
revoke all on function public.acciones_acta(uuid,uuid) from public,anon,authenticated,service_role;

-- Mismo orden de bloqueo que acciones_studio: clave de petición y fila de la acción. Nulo si puede continuar.
create function public.acciones_gestion(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql set search_path='' as $$
declare
  a public.acciones%rowtype;
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  perfil text;
  previa text;
begin
  perform pg_advisory_xact_lock(hashtextextended(concat_ws('/',p_restaurant,p_user,p_input->>'op',p_input->>'clave'),0));
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid for update;
  perfil:=coalesce(roles->>a.location_id,roles->>'*','');
  if a.id is null or not (p_sites ? a.location_id) or perfil not in ('owner','manager','editor') then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  if perfil='editor' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  select huella into previa from public.accion_operaciones where restaurant_id=p_restaurant and actor=p_user
    and op=p_input->>'op' and clave=p_input->>'clave';
  if found and previa is distinct from p_input->>'huella' then
    return '{"status":409,"ok":false,"reason":"clave"}'; end if;
  if a.revision is distinct from (p_input->>'revision')::int then
    return '{"status":409,"ok":false,"reason":"revision"}'; end if;
  if (p_input->>'carta')::int is distinct from
    (select max(draft_version) from public.restaurant_preview_publications where project_id=p_restaurant) then
    return '{"status":409,"ok":false,"reason":"carta"}'; end if;
  return null;
end $$;
revoke all on function public.acciones_gestion(uuid,uuid,jsonb,jsonb) from public,anon,authenticated,service_role;

create function public.acciones_cerrar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input);
  instante timestamptz:=clock_timestamp(); -- Posterior al bloqueo.
  codigo integer:=200;
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if not exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id) then
    if a.tipo='promo' or a.estado not in ('programada','activa') then
      return '{"status":409,"ok":false,"reason":"estado"}'; end if;
    if a.datos->'juego'->>'modo' in ('ruleta','rasca') then return '{"status":409,"ok":false,"reason":"metodo"}'; end if;
    if a.fin is null or instante<a.fin then return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
    if not public.acciones_revisadas(p_restaurant,a.id) then
      return jsonb_build_object('status',409,'ok',false,'reason',case when public.acciones_lotes_pendientes(p_restaurant,a.id)>0 then 'importacion' else 'pendientes' end);
    end if;
    -- Quien juzga no puede competir. El responsable debe rechazar antes esa entrada.
    if exists(select from public.accion_entradas e where e.restaurant_id=p_restaurant and e.accion_id=a.id and e.estado='valida'
        and a.datos->'jurado'->'miembros' ? e.identidad::text) then
      return '{"status":409,"ok":false,"reason":"jurado_participa"}'; end if;
    if a.datos ? 'referidos' then perform public.acciones_referidos_sync(p_restaurant,a.id); end if;
    insert into public.accion_cierres(restaurant_id,accion_id,revision,fecha,actor,elegibles,pesos,recuentos)
      select p_restaurant,a.id,a.revision,instante,p_user,
        array(select id from public.accion_revision where restaurant_id=p_restaurant and accion_id=a.id and estado='valida' order by id),
        -- Una oportunidad por participar y otra por cada entrada adicional acreditada.
        case when a.datos->'juego'->>'modo'='ponderado' then array(select 1+(select count(*) from public.accion_meritos_vivos m join public.accion_entradas e
          on (e.restaurant_id,e.accion_id,e.identidad)=(m.restaurant_id,m.accion_id,m.beneficiario) where e.restaurant_id=p_restaurant and e.accion_id=a.id and e.id=x.id)::int
          from public.accion_revision x where x.restaurant_id=p_restaurant and x.accion_id=a.id and x.estado='valida' order by x.id) end,
        (select coalesce(jsonb_object_agg(estado,n),'{}') from (select estado,count(*) n from public.accion_revision
          where restaurant_id=p_restaurant and accion_id=a.id group by estado) t)
      from public.accion_versiones v where (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision) and v.datos=a.datos;
    if not found then return '{"status":409,"ok":false,"reason":"revision"}'; end if;
    codigo:=201;
  end if;
  insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
    values(p_restaurant,a.id,p_user,'cerrar',p_input->>'clave',p_input->>'huella',
      jsonb_build_object('status',codigo,'ok',true,'fecha',instante)) on conflict do nothing;
  return jsonb_build_object('status',codigo,'ok',true,'acta',public.acciones_acta(p_restaurant,a.id));
end $$;

-- Sin titulares entrega la lista cerrada al servidor. Con titulares la comprueba y fija el resultado.
create function public.acciones_resolver(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  c public.accion_cierres%rowtype;
  rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input);
  instante timestamptz:=clock_timestamp();
  unidades integer; suplentes integer;
  titulares uuid[]; reservas uuid[];
  salida jsonb:='{"status":200,"ok":true}';
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if not exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id) then
    if a.tipo<>'sorteo' then return '{"status":409,"ok":false,"reason":"metodo"}'; end if;
    if a.estado not in ('programada','activa') then return '{"status":409,"ok":false,"reason":"estado"}'; end if;
    select * into c from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id;
    if not found then return '{"status":409,"ok":false,"reason":"abierta"}'; end if;
    select (v.datos->>'unidades')::int,(v.datos->>'suplentes')::int into unidades,suplentes from public.accion_versiones v
      where (v.restaurant_id,v.accion_id,v.revision)=(c.restaurant_id,c.accion_id,c.revision);
    if cardinality(c.elegibles)<unidades+suplentes then
      salida:=jsonb_build_object('status',409,'ok',false,'reason','cupo_insuficiente',
        'disponibles',cardinality(c.elegibles),'unidades',unidades,'suplentes',suplentes);
    elsif not p_input ? 'titulares' then
      return salida||case when c.pesos is null then '{}' else jsonb_build_object('pesos',to_jsonb(c.pesos)) end
        ||jsonb_build_object('candidatos',to_jsonb(c.elegibles),'unidades',unidades,'suplentes',suplentes);
    else
      titulares:=array(select value::uuid from jsonb_array_elements_text(p_input->'titulares') with ordinality order by ordinality);
      reservas:=array(select value::uuid from jsonb_array_elements_text(p_input->'reservas') with ordinality order by ordinality);
      if cardinality(titulares)<>unidades or cardinality(reservas)<>suplentes or not titulares||reservas<@c.elegibles
        or (select count(distinct x) from unnest(titulares||reservas) x)<>unidades+suplentes then
        return '{"status":422,"ok":false,"reason":"sorteo"}'; end if;
      insert into public.accion_resoluciones(restaurant_id,accion_id,metodo,algoritmo,titulares,reservas,fecha,actor)
        values(p_restaurant,a.id,case when c.pesos is null then 'sorteo' else 'ponderado' end,p_input->>'algoritmo',titulares,reservas,instante,p_user);
      perform public.acciones_adjudicar(p_restaurant,a.id,p_user);
      salida:='{"status":201,"ok":true}';
    end if;
  end if;
  -- La falta de cupo también queda registrada, con responsable y fecha.
  insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
    values(p_restaurant,a.id,p_user,'resolver',p_input->>'clave',p_input->>'huella',salida||jsonb_build_object('fecha',instante))
    on conflict do nothing;
  if salida->>'ok'='true' then salida:=salida||jsonb_build_object('acta',public.acciones_acta(p_restaurant,a.id)); end if;
  return salida;
end $$;
revoke all on function public.acciones_cerrar(uuid,uuid,jsonb,jsonb),public.acciones_resolver(uuid,uuid,jsonb,jsonb)
  from public,anon,authenticated;
grant execute on function public.acciones_cerrar(uuid,uuid,jsonb,jsonb),public.acciones_resolver(uuid,uuid,jsonb,jsonb) to service_role;

-- AR10 · Una fila por premio. El código solo se guarda como huella. Cada cambio queda en el historial.
create table public.accion_entregas(
  restaurant_id uuid not null, accion_id uuid not null, plaza integer not null check(plaza>0),
  entrada uuid, estado text not null default 'adjudicada' check(estado in ('adjudicada','entregada','sin_adjudicar')),
  limite timestamptz not null, codigo text check(codigo ~ '^[0-9a-f]{64}$'), vence timestamptz,
  entregada timestamptz, actor uuid, clave text, premio text,
  primary key(restaurant_id,accion_id,plaza), unique(restaurant_id,accion_id,entrada), unique(restaurant_id,codigo),
  foreign key(restaurant_id,accion_id) references public.acciones on delete cascade,
  check((estado='sin_adjudicar')=(entrada is null)), check((codigo is null)=(vence is null)),
  check((estado='entregada')=(entregada is not null and actor is not null))
);
create table public.accion_entrega_eventos(
  restaurant_id uuid not null, accion_id uuid not null, plaza integer not null, secuencia bigint generated always as identity,
  entrada uuid, tipo text not null check(tipo in ('adjudicada','ascendida','codigo','renuncia','vencida','descartada','entregada','sin_adjudicar')),
  actor uuid not null, fecha timestamptz not null default clock_timestamp(), motivo text,
  primary key(restaurant_id,accion_id,plaza,secuencia),
  foreign key(restaurant_id,accion_id,plaza) references public.accion_entregas on delete cascade
);
alter table public.accion_entregas enable row level security;
alter table public.accion_entrega_eventos enable row level security;
revoke all on public.accion_entregas,public.accion_entrega_eventos from public,anon,authenticated,service_role;
create trigger accion_entrega_evento_fijo before update on public.accion_entrega_eventos
  for each row execute function public.acciones_inmutable();

-- Premios de una resolución de AR09 o AR11. El plazo de reclamación empieza al adjudicar.
create function public.acciones_adjudicar(r uuid,a uuid,p_actor uuid) returns void language sql set search_path='' as $$
  insert into public.accion_entregas(restaurant_id,accion_id,plaza,entrada,limite)
    select r,a,n,x,s.fecha+make_interval(hours=>(v.datos->>'plazoHoras')::int)
    from public.accion_resoluciones s join public.accion_cierres c using(restaurant_id,accion_id)
    join public.accion_versiones v using(restaurant_id,accion_id,revision), unnest(s.titulares) with ordinality t(x,n)
    where s.restaurant_id=r and s.accion_id=a;
  insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor)
    select r,a,plaza,entrada,'adjudicada',p_actor from public.accion_entregas where restaurant_id=r and accion_id=a order by plaza;
$$;
create function public.acciones_premios_lista(r uuid,a uuid) returns jsonb language sql stable set search_path='' as $$
  select jsonb_agg(jsonb_build_object('plaza',p.plaza,'premio',p.premio,'estado',p.estado,'limite',p.limite,
    'vencida',p.estado='adjudicada' and clock_timestamp()>=p.limite,'vence',case when p.estado='adjudicada' then p.vence end,
    'entregada',p.entregada,'actor',p.actor,
    'entrada',(select jsonb_build_object('id',e.id,'referencia',public.acciones_referencia(e.id),'fuente',e.fuente,
      'alias',e.original->>'alias','respuesta',e.respuesta) from public.accion_revision e
      where e.restaurant_id=r and e.accion_id=a and e.id=p.entrada),
    'historial',(select jsonb_agg(jsonb_build_object('tipo',h.tipo,'referencia',public.acciones_referencia(h.entrada),
      'actor',h.actor,'fecha',h.fecha,'motivo',h.motivo) order by h.secuencia) from public.accion_entrega_eventos h
      where h.restaurant_id=r and h.accion_id=a and h.plaza=p.plaza)) order by p.plaza)
  from public.accion_entregas p where p.restaurant_id=r and p.accion_id=a
$$;
revoke all on function public.acciones_referencia(uuid),public.acciones_adjudicar(uuid,uuid,uuid),public.acciones_premios_lista(uuid,uuid)
  from public,anon,authenticated,service_role;

-- Responsable: preparar un código o pasar al siguiente suplente. `entrada` evita actuar sobre quien ya no ocupa la plaza.
create function public.acciones_premiar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input);
  instante timestamptz:=clock_timestamp();
  accion uuid:=(p_input->>'accionId')::uuid;
  oper text:=p_input->>'op';
  d jsonb:=p_input->'datos';
  p public.accion_entregas%rowtype;
  siguiente uuid;
  plazo interval;
begin
  if rechazo is not null then return rechazo; end if;
  if not exists(select from public.acciones where restaurant_id=p_restaurant and id=accion and estado in ('programada','activa')) then
    return '{"status":409,"ok":false,"reason":"estado"}'; end if;
  -- Una sustitución repetida devuelve el estado guardado. Un código repetido se renueva: el anterior no llegó a verse.
  if oper='emitir' or not exists(select from public.accion_operaciones where restaurant_id=p_restaurant and actor=p_user
      and op=oper and clave=p_input->>'clave') then
    select * into p from public.accion_entregas where restaurant_id=p_restaurant and accion_id=accion and plaza=(d->>'plaza')::int;
    if not found then return '{"status":404,"ok":false,"reason":"premio"}'; end if;
    if p.estado<>'adjudicada' or p.entrada is distinct from (d->>'entrada')::uuid then
      return '{"status":409,"ok":false,"reason":"premio"}'; end if;
    if oper='emitir' then
      if instante>=p.limite then return '{"status":409,"ok":false,"reason":"premio_vencido"}'; end if;
      update public.accion_entregas set codigo=p_input->>'codigo',vence=p.limite
        where restaurant_id=p_restaurant and accion_id=accion and plaza=p.plaza;
      insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor,motivo)
        values(p_restaurant,accion,p.plaza,p.entrada,'codigo',p_user,d->>'motivo');
    else
      if d->>'causa'='vencida' and instante<p.limite then return '{"status":409,"ok":false,"reason":"premio_vigente"}'; end if;
      insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor,motivo)
        values(p_restaurant,accion,p.plaza,p.entrada,d->>'causa',p_user,d->>'motivo');
      select x,make_interval(hours=>(v.datos->>'plazoHoras')::int) into siguiente,plazo
        from public.accion_resoluciones s join public.accion_cierres c using(restaurant_id,accion_id)
        join public.accion_versiones v using(restaurant_id,accion_id,revision), unnest(s.reservas) with ordinality t(x,n)
        where s.restaurant_id=p_restaurant and s.accion_id=accion and x=any(public.acciones_vivas(p_restaurant,accion))
          and not exists(select from public.accion_entrega_eventos h
          where h.restaurant_id=p_restaurant and h.accion_id=accion and h.entrada=x) order by n limit 1;
      update public.accion_entregas set entrada=siguiente,codigo=null,vence=null,
        estado=case when siguiente is null then 'sin_adjudicar' else 'adjudicada' end,
        limite=case when siguiente is null then limite else instante+plazo end
        where restaurant_id=p_restaurant and accion_id=accion and plaza=p.plaza;
      insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor)
        values(p_restaurant,accion,p.plaza,siguiente,case when siguiente is null then 'sin_adjudicar' else 'ascendida' end,p_user);
    end if;
    insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
      values(p_restaurant,accion,p_user,oper,p_input->>'clave',p_input->>'huella',
        jsonb_build_object('status',200,'ok',true,'fecha',instante)) on conflict do nothing;
  end if;
  return jsonb_build_object('status',200,'ok',true,'premios',public.acciones_premios_lista(p_restaurant,accion));
end $$;

-- Mostrador: el código basta para encontrar el premio. Sin confirmar solo lo muestra.
create function public.acciones_entregar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  p public.accion_entregas%rowtype;
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  sede text:=p_input->>'locationId';
  instante timestamptz;
begin
  if not (p_sites ? sede) or coalesce(roles->>sede,roles->>'*','') not in ('owner','manager','attention') then
    return '{"status":403,"ok":false,"reason":"role"}'; end if;
  select x.* into a from public.acciones x join public.accion_entregas y on (y.restaurant_id,y.accion_id)=(x.restaurant_id,x.id)
    where y.restaurant_id=p_restaurant and y.codigo=p_input->>'codigo' for update of x;
  -- Leer la plaza otra vez con la acción ya bloqueada: pudo cambiar durante la espera.
  select * into p from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id and codigo=p_input->>'codigo';
  if not found then return '{"status":422,"ok":false,"reason":"codigo"}'; end if;
  if a.location_id<>sede then return '{"status":409,"ok":false,"reason":"otra_sede"}'; end if;
  if a.estado not in ('programada','activa') then return '{"status":409,"ok":false,"reason":"estado"}'; end if;
  instante:=clock_timestamp();
  if p.estado='entregada' then
    if p.actor is distinct from p_user or p.clave is distinct from p_input->>'clave' then
      return jsonb_build_object('status',409,'ok',false,'reason','entregada','entregada',p.entregada,'zona',a.zona); end if;
  elsif instante>=p.vence then return '{"status":409,"ok":false,"reason":"codigo_vencido"}';
  elsif p_input->'confirmar'='true'::jsonb then
    update public.accion_entregas set estado='entregada',entregada=instante,actor=p_user,clave=p_input->>'clave'
      where restaurant_id=p_restaurant and accion_id=a.id and plaza=p.plaza returning * into p;
    insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor)
      values(p_restaurant,a.id,p.plaza,p.entrada,'entregada',p_user);
  end if;
  return jsonb_build_object('status',200,'ok',true,'premio',jsonb_build_object('titulo',a.titulo,'premio',coalesce(p.premio,a.datos->>'premio'),
    'plaza',p.plaza,'referencia',public.acciones_referencia(p.entrada),'entregada',p.entregada,'zona',a.zona,
    'alias',(select original->>'alias' from public.accion_revision where restaurant_id=p_restaurant and accion_id=a.id and id=p.entrada)));
end $$;

-- Quien participó con su cuenta: consulta su resultado y, si ha ganado, pide un código breve.
create function public.acciones_premio(p_restaurant uuid,p_slug uuid,p_user uuid,p_codigo text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  e uuid;
  p public.accion_entregas%rowtype;
  instante timestamptz;
  puesto text;
begin
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug and estado in ('programada','activa')
    and tipo<>'promo' and jsonb_typeof(datos->'ficha')='object' for update;
  if not found or p_user is null then return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  select id into e from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user;
  if not found then return '{"status":200,"ok":true,"estado":"sin_entrada"}'; end if;
  if not exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id)
    -- En ruleta y rasca hay resultado al jugar, y a quien no jugó dentro del plazo no le toca nada.
    and not (a.datos->'juego'->>'modo' in ('ruleta','rasca') and (a.fin<=clock_timestamp()
      or exists(select from public.accion_jugadas where restaurant_id=p_restaurant and accion_id=a.id and entrada=e))) then
    return '{"status":200,"ok":true,"estado":"pendiente"}'; end if;
  instante:=clock_timestamp();
  select * into p from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id and entrada=e;
  if not found then
    puesto:=case when exists(select from public.accion_entrega_eventos where restaurant_id=p_restaurant and accion_id=a.id and entrada=e)
        then 'retirado'
      when exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id and e=any(reservas))
        and exists(select from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id and estado='adjudicada')
        then 'suplente' else 'sin_premio' end;
    return jsonb_build_object('status',200,'ok',true,'estado',puesto,'referencia',public.acciones_referencia(e));
  end if;
  if p.estado='adjudicada' and instante>=p.limite then puesto:='vencido'; else puesto:=p.estado; end if;
  if p_codigo is not null then
    if puesto<>'adjudicada' then return '{"status":409,"ok":false,"reason":"premio"}'; end if;
    update public.accion_entregas set codigo=p_codigo,vence=least(p.limite,instante+interval '15 minutes')
      where restaurant_id=p_restaurant and accion_id=a.id and plaza=p.plaza returning * into p;
    if not exists(select from public.accion_entrega_eventos where restaurant_id=p_restaurant and accion_id=a.id
        and entrada=e and tipo='codigo' and actor=p_user) then
      insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor)
        values(p_restaurant,a.id,p.plaza,e,'codigo',p_user);
    end if;
  end if;
  return jsonb_build_object('status',200,'ok',true,'estado',puesto,'referencia',public.acciones_referencia(e),
    'premio',coalesce(p.premio,a.datos->>'premio'),'limite',p.limite,'entregada',p.entregada)
    ||case when p_codigo is null then '{}' else jsonb_build_object('vence',p.vence) end;
end $$;
revoke all on function public.acciones_premiar(uuid,uuid,jsonb,jsonb),public.acciones_entregar(uuid,uuid,jsonb,jsonb),
  public.acciones_premio(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.acciones_premiar(uuid,uuid,jsonb,jsonb),public.acciones_entregar(uuid,uuid,jsonb,jsonb),
  public.acciones_premio(uuid,uuid,uuid,text) to service_role;

-- Lo que ve un miembro del jurado: referencia y respuesta, nunca el nombre ni los votos de otros.
create function public.acciones_candidaturas(p_restaurant uuid,p_user uuid,p_desde integer,p_accion uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  salida jsonb;
begin
  with mesas as (
    select a.id,a.location_id,a.titulo,a.revision,public.acciones_vivas(p_restaurant,a.id) elegibles,v.datos,(select count(*) from public.accion_votos x
      where x.restaurant_id=p_restaurant and x.accion_id=a.id and x.jurado=p_user and x.entrada=any(public.acciones_vivas(p_restaurant,a.id))) hechos
    from public.acciones a join public.accion_cierres c on (c.restaurant_id,c.accion_id)=(a.restaurant_id,a.id)
    join public.accion_versiones v on (v.restaurant_id,v.accion_id,v.revision)=(c.restaurant_id,c.accion_id,c.revision)
    where a.restaurant_id=p_restaurant and a.tipo='concurso' and a.estado in ('programada','activa')
      and v.datos->'jurado'->'miembros' ? p_user::text and coalesce(roles->>a.location_id,roles->>'*') is not null
      and (p_accion is null or a.id=p_accion)
      and not exists(select from public.accion_resoluciones z where z.restaurant_id=p_restaurant and z.accion_id=a.id)
  )
  select case when p_accion is null then jsonb_build_object('mesas',coalesce(jsonb_agg(jsonb_build_object('id',id,'titulo',titulo,
      'locationId',location_id,'total',cardinality(elegibles),'hechos',hechos) order by titulo,id),'[]'))
    else (select jsonb_build_object('id',m.id,'titulo',m.titulo,'revision',m.revision,'total',cardinality(m.elegibles),'hechos',m.hechos,
      'criterios',m.datos->'jurado'->'criterios','indicaciones',m.datos->>'criterios',
      'siguiente',case when cardinality(m.elegibles)>p_desde+25 then p_desde+25 end,
      'candidaturas',(select coalesce(jsonb_agg(jsonb_build_object('id',e.id,'referencia',public.acciones_referencia(e.id),'respuesta',e.respuesta,
          'ruta',(select o.ruta from public.accion_entradas y join public.accion_obras o on (o.restaurant_id,o.accion_id,o.id)=(y.restaurant_id,y.accion_id,y.obra)
            where y.restaurant_id=p_restaurant and y.accion_id=m.id and y.id=e.id),
          'voto',(select jsonb_build_object('notas',x.notas,'motivo',x.motivo) from public.accion_votos x
            where x.restaurant_id=p_restaurant and x.accion_id=m.id and x.entrada=e.id and x.jurado=p_user)) order by u.n),'[]')
        from unnest(m.elegibles) with ordinality u(id,n) join public.accion_revision e
          on e.restaurant_id=p_restaurant and e.accion_id=m.id and e.id=u.id
        where u.n>p_desde and u.n<=p_desde+25)) from mesas m) end
    into salida from mesas;
  if salida is null then return '{"status":403,"ok":false,"reason":"jurado"}'; end if;
  return salida||'{"status":200,"ok":true}';
end $$;

create function public.acciones_evaluar(p_restaurant uuid,p_user uuid,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  c public.accion_cierres%rowtype;
  config jsonb;
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  elegida uuid:=(p_input->>'entrada')::uuid;
  valores integer[]:=array(select value::int from jsonb_array_elements_text(p_input->'notas') with ordinality order by ordinality);
  previo public.accion_votos%rowtype;
  codigo integer:=201;
begin
  -- Varios jurados votan a la vez. El fallo pide el bloqueo completo y espera a los que ya han empezado.
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid for share;
  select * into c from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id;
  select datos->'jurado' into config from public.accion_versiones where (restaurant_id,accion_id,revision)=(c.restaurant_id,c.accion_id,c.revision);
  if a.id is null or a.tipo<>'concurso' or not coalesce(config->'miembros' ? p_user::text,false)
    or coalesce(roles->>a.location_id,roles->>'*') is null then return '{"status":403,"ok":false,"reason":"jurado"}'; end if;
  if a.revision is distinct from (p_input->>'revision')::int then return '{"status":409,"ok":false,"reason":"revision"}'; end if;
  if a.estado not in ('programada','activa') then return '{"status":409,"ok":false,"reason":"estado"}'; end if;
  if not elegida=any(public.acciones_vivas(p_restaurant,a.id)) or cardinality(valores)<>jsonb_array_length(config->'criterios') then
    return '{"status":422,"ok":false,"reason":"voto"}'; end if;
  select * into previo from public.accion_votos where restaurant_id=p_restaurant and accion_id=a.id and entrada=elegida and jurado=p_user;
  if not found then
    if exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id) then
      return '{"status":409,"ok":false,"reason":"resuelta"}'; end if;
    insert into public.accion_votos(restaurant_id,accion_id,entrada,jurado,notas,motivo)
      values(p_restaurant,a.id,elegida,p_user,valores,p_input->>'motivo') on conflict do nothing returning * into previo;
    if not found then
      select * into previo from public.accion_votos where restaurant_id=p_restaurant and accion_id=a.id and entrada=elegida and jurado=p_user;
      codigo:=200;
    end if;
  else codigo:=200; end if;
  if previo.notas<>valores or previo.motivo<>p_input->>'motivo' then return '{"status":409,"ok":false,"reason":"votada"}'; end if;
  return jsonb_build_object('status',codigo,'ok',true,'voto',jsonb_build_object('notas',previo.notas,'motivo',previo.motivo));
end $$;

-- Orden por puntos, después por el primer criterio y, si persiste el empate, por la decisión motivada del responsable.
create function public.acciones_fallar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  c public.accion_cierres%rowtype;
  rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input);
  instante timestamptz:=clock_timestamp();
  d jsonb; jurados integer; unidades integer; plazas integer; faltan integer;
  empatadas uuid[]; decision uuid[]; orden uuid[]; vivas uuid[];
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id) then
    return jsonb_build_object('status',200,'ok',true,'acta',public.acciones_acta(p_restaurant,a.id)); end if;
  if a.tipo<>'concurso' then return '{"status":409,"ok":false,"reason":"metodo"}'; end if;
  if a.estado not in ('programada','activa') then return '{"status":409,"ok":false,"reason":"estado"}'; end if;
  select * into c from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id;
  if not found then return '{"status":409,"ok":false,"reason":"abierta"}'; end if;
  select datos into d from public.accion_versiones v where (v.restaurant_id,v.accion_id,v.revision)=(c.restaurant_id,c.accion_id,c.revision);
  jurados:=jsonb_array_length(d->'jurado'->'miembros');
  unidades:=(d->>'unidades')::int;
  plazas:=unidades+(d->>'suplentes')::int;
  vivas:=public.acciones_vivas(p_restaurant,a.id);
  if cardinality(vivas)<plazas then
    return jsonb_build_object('status',409,'ok',false,'reason','cupo_insuficiente','disponibles',cardinality(vivas),
      'unidades',unidades,'suplentes',plazas-unidades); end if;
  select jurados*cardinality(vivas)-count(*) into faltan from public.accion_votos
    where restaurant_id=p_restaurant and accion_id=a.id and entrada=any(vivas);
  if jurados is null or faltan<>0 then return jsonb_build_object('status',409,'ok',false,'reason','votos','faltan',faltan); end if;
  select coalesce(array_agg(entrada order by puesto,entrada),'{}') into empatadas from (
    select entrada,rank() over(order by puntos desc,primero desc) puesto,count(*) over(partition by puntos,primero) iguales
    from public.acciones_puntos(p_restaurant,a.id)) t where iguales>1 and puesto<=plazas;
  if p_input ? 'desempate' then
    decision:=array(select value::uuid from jsonb_array_elements_text(p_input->'desempate'->'orden') with ordinality order by ordinality);
    if cardinality(decision)<>cardinality(empatadas) or not decision<@empatadas or not empatadas<@decision then
      return '{"status":422,"ok":false,"reason":"desempate"}'; end if;
  elsif cardinality(empatadas)>0 then
    return jsonb_build_object('status',409,'ok',false,'reason','empate','empatadas',(select jsonb_agg(jsonb_build_object('id',t.entrada,
      'referencia',public.acciones_referencia(t.entrada),'respuesta',e.respuesta,'puntos',t.puntos,'primero',t.primero)
      order by t.puntos desc,t.primero desc,t.entrada) from public.acciones_puntos(p_restaurant,a.id) t join public.accion_revision e
      on e.restaurant_id=p_restaurant and e.accion_id=a.id and e.id=t.entrada where t.entrada=any(empatadas)));
  end if;
  select array_agg(entrada order by puntos desc,primero desc,array_position(decision,entrada),entrada) into orden
    from public.acciones_puntos(p_restaurant,a.id);
  insert into public.accion_resoluciones(restaurant_id,accion_id,metodo,algoritmo,titulares,reservas,fecha,actor,detalle)
    values(p_restaurant,a.id,'jurado','suma-ponderada/1',orden[1:unidades],orden[unidades+1:plazas],instante,p_user,
      jsonb_build_object('criterios',d->'jurado'->'criterios','jurados',jurados,'desempate',p_input->'desempate',
        'puntos',(select jsonb_agg(jsonb_build_object('id',entrada,'puntos',puntos,'primero',primero)
          order by array_position(orden,entrada)) from public.acciones_puntos(p_restaurant,a.id))));
  perform public.acciones_adjudicar(p_restaurant,a.id,p_user);
  insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
    values(p_restaurant,a.id,p_user,'fallar',p_input->>'clave',p_input->>'huella',
      jsonb_build_object('status',201,'ok',true,'fecha',instante)) on conflict do nothing;
  return jsonb_build_object('status',201,'ok',true,'acta',public.acciones_acta(p_restaurant,a.id));
end $$;
revoke all on function public.acciones_candidaturas(uuid,uuid,integer,uuid),public.acciones_evaluar(uuid,uuid,jsonb),
  public.acciones_fallar(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_candidaturas(uuid,uuid,integer,uuid),public.acciones_evaluar(uuid,uuid,jsonb),
  public.acciones_fallar(uuid,uuid,jsonb,jsonb) to service_role;

create function public.acciones_studio(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  lote_id uuid; entrada_id uuid; estado_previo text; fila jsonb; previo jsonb; batch public.accion_lotes%rowtype;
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
    if oper in ('entradas','moderar','importar') then
      if a.tipo='promo' or a.estado not in ('activa','programada') then return conflicto; end if;
      -- Las fotos se revisan con su imagen y sus derechos a la vista, en acciones_obra_revisar.
      if a.datos->>'formato'='foto' and oper<>'entradas' then return '{"status":409,"ok":false,"reason":"formato"}'; end if;
      -- Una jugada resuelta no se modera. Quien no hizo el cuestionario no puede entrar por una importación.
      if (a.datos->'juego'->>'modo' in ('ruleta','rasca') and oper<>'entradas') or (a.datos->'juego'->>'modo'='cuestionario' and oper='importar')
        then return '{"status":409,"ok":false,"reason":"metodo"}'; end if;
      if oper<>'entradas' and exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id)
        then return '{"status":409,"ok":false,"reason":"cerrada"}'; end if;
      if oper='entradas' then
        return jsonb_build_object('ok',true,'status',200,'revisadas',public.acciones_revisadas(p_restaurant,a.id),
          'resumen',(select coalesce(jsonb_object_agg(estado,n),'{}') from
             (select estado,count(*) n from public.accion_revision where restaurant_id=p_restaurant and accion_id=a.id group by estado) c),
          'pendientes',public.acciones_lotes_pendientes(p_restaurant,a.id),
          'items',(select coalesce(jsonb_agg(to_jsonb(t) order by fecha,id),'[]') from (
            select x.id,x.fecha,x.estado,x.fuente,x.respuesta,x.original,
              (select count(*) from public.accion_decisiones h where h.restaurant_id=p_restaurant and h.accion_id=a.id and h.entrada=x.id) version,
              (select jsonb_agg(to_jsonb(h) order by secuencia) from
                (select secuencia,actor,fecha,anterior,estado,motivo from public.accion_decisiones
                 where restaurant_id=p_restaurant and accion_id=a.id and entrada=x.id order by secuencia desc limit 10) h) historial
            from public.accion_revision x where x.restaurant_id=p_restaurant and x.accion_id=a.id
            order by fecha,id limit 10 offset (d->>'offset')::int) t));
      elsif oper='importar' then
        lote_id:=(d->>'lote')::uuid;
        if exists(select from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and fuente=d->>'fuente'
            and reglas<>d->'reglas') then return conflicto; end if;
        insert into public.accion_lotes(restaurant_id,accion_id,lote,revision,fuente,actor,total,reglas)
          values(p_restaurant,a.id,lote_id,a.revision,d->>'fuente',p_user,(d->>'total')::int,d->'reglas') on conflict do nothing;
        select * into batch from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and lote=lote_id;
        if batch.total<>(d->>'total')::int or batch.fuente<>d->>'fuente' then raise exception 'ar08_conflict'; end if;
        if batch.paginas ? (d->>'offset') then
          if batch.paginas->>(d->>'offset')<>p_input->>'huella' then raise exception 'ar08_conflict'; end if;
        else
          if batch.recibidas<>(d->>'offset')::int then raise exception 'ar08_conflict'; end if;
          for fila in select value from jsonb_array_elements(d->'filas') loop
            select original into previo from public.accion_observaciones where restaurant_id=p_restaurant and accion_id=a.id
              and original->>'source'=batch.fuente and original->>'postId'=fila#>>'{original,postId}'
              and original->>'commentId'=fila#>>'{original,commentId}';
            if found then
              if previo<>fila->'original' then raise exception 'ar08_conflict'; end if;
              continue;
            end if;
            insert into public.accion_observaciones(restaurant_id,accion_id,lote,original,fecha,base,estado)
              values(p_restaurant,a.id,lote_id,fila->'original',(fila#>>'{original,occurredAt}')::timestamptz,fila->>'estado','nueva');
          end loop;
          update public.accion_lotes set recibidas=recibidas+jsonb_array_length(d->'filas'),
            paginas=paginas||jsonb_build_object(d->>'offset',p_input->>'huella')
            where restaurant_id=p_restaurant and accion_id=a.id and lote=lote_id;
        end if;
      else
        entrada_id:=(d->>'id')::uuid;
        select estado into estado_previo from public.accion_revision where restaurant_id=p_restaurant and accion_id=a.id and id=entrada_id;
        if not found or (select count(*) from public.accion_decisiones where restaurant_id=p_restaurant and accion_id=a.id and entrada=entrada_id)
          <>(d->>'version')::int then return conflicto; end if;
        if d->>'estado'<>'rechazada' and exists(select from public.accion_jugadas where restaurant_id=p_restaurant and accion_id=a.id and entrada=entrada_id
          and aciertos<(a.datos->'juego'->>'minimo')::int) then return '{"status":409,"ok":false,"reason":"cuestionario"}'; end if;
        -- No saltarse el plazo, los requisitos ni la identidad al confirmar una revisión.
        if d->>'estado'='valida' and exists(select from public.accion_observaciones where restaurant_id=p_restaurant and accion_id=a.id
           and id=entrada_id and (original->>'authorId'='' or original->>'authorId' is null or
             exists(select from public.accion_decisiones where restaurant_id=p_restaurant and accion_id=a.id and entrada=entrada_id
             and anterior='nueva' and estado in ('fuera_plazo','requisito')))) then return conflicto; end if;
        update public.accion_observaciones set base=d->>'estado' where restaurant_id=p_restaurant and accion_id=a.id and id=entrada_id;
        if not found then
          update public.accion_entradas set estado=d->>'estado',motivo=d->>'motivo'
            where restaurant_id=p_restaurant and accion_id=a.id and id=entrada_id;
          insert into public.accion_decisiones(restaurant_id,accion_id,entrada,actor,anterior,estado,motivo)
            values(p_restaurant,a.id,entrada_id,p_user,estado_previo,d->>'estado',d->>'motivo');
        end if;
      end if;
      perform public.acciones_recalcular(p_restaurant,a.id,p_user,entrada_id,d->>'motivo');
      salida:=jsonb_build_object('ok',true,'status',200,'revision',a.revision);
      insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
        values(p_restaurant,a.id,p_user,oper,key_req,p_input->>'huella',salida);
      return salida;
    end if;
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
      elsif oper='cancelar' and a.estado in ('borrador','programada','activa') and length(p_input->>'motivo')>0
        and not exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id)
        and not exists(select from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id) then
        insert into public.accion_decisiones(restaurant_id,accion_id,entrada,actor,anterior,estado,motivo)
          select p_restaurant,a.id,id,p_user,estado,'cancelada',p_input->>'motivo' from public.accion_revision
          where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision');
        update public.accion_observaciones set estado='cancelada' where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision');
        update public.accion_entradas set estado='cancelada',motivo='accion_cancelada'
          where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision');
        a.estado:='cancelada';
      elsif oper='archivar' and (a.estado='cancelada' or (a.estado in ('programada','activa') and a.fin<=instante)) then
        -- Con resultado, basta con que no quede ningún premio por entregar o reasignar.
        if a.estado<>'cancelada' and a.datos->'juego'->>'modo' in ('ruleta','rasca')
            or exists(select from public.accion_resoluciones where restaurant_id=p_restaurant and accion_id=a.id) then
          if exists(select from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id and estado='adjudicada')
            then return '{"status":409,"ok":false,"reason":"premios"}'; end if;
        elsif a.estado<>'cancelada' and (not public.acciones_revisadas(p_restaurant,a.id) or
            exists(select from public.accion_observaciones where restaurant_id=p_restaurant and accion_id=a.id and estado='valida'))
          then return '{"status":409,"ok":false,"reason":"entradas"}';
        elsif exists(select from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and estado in ('valida','revision'))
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
  -- El acta contiene respuestas de participantes: solo para quien gestiona.
  if oper='ver' and perfil in ('owner','manager') then
    salida:=salida||jsonb_build_object('acta',public.acciones_acta(p_restaurant,a.id),
      'premios',public.acciones_premios_lista(p_restaurant,a.id));
  end if;
  if oper<>'ver' then
    insert into public.accion_eventos(restaurant_id,accion_id,revision,actor,op,motivo)
      values(p_restaurant,a.id,a.revision,p_user,oper,p_input->>'motivo');
    insert into public.accion_operaciones(restaurant_id,accion_id,actor,op,clave,huella,respuesta)
      values(p_restaurant,a.id,p_user,oper,key_req,p_input->>'huella',salida);
  end if;
  return salida;
exception when raise_exception then
  if sqlerrm='ar08_conflict' then return conflicto; end if;
  raise;
when unique_violation then return conflicto;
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

-- AR13 · Informe. Los hechos ya existen: visita, entrada, decisión, entrega, canje y pedido.
-- Las tablas de pedidos se resuelven al ejecutar. No devuelve identidades, alias, respuestas ni pedidos sueltos.
create function public.acciones_informe(p_restaurant uuid,p_user uuid,p_sites jsonb,p_accion uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype;
  roles jsonb:=public.staff_actor(p_restaurant,p_user);
  perfil text; cupon record; origenes jsonb; motivos jsonb; ventas jsonb; referidos jsonb;
begin
  select * into a from public.acciones where restaurant_id=p_restaurant and id=p_accion;
  perfil:=coalesce(roles->>a.location_id,roles->>'*','');
  if a.id is null or not (p_sites ? a.location_id) or perfil not in ('owner','manager','editor') then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  if perfil='editor' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  if a.datos ? 'referidos' then
    -- Único caso en que consultar escribe: pone al día los méritos con el estado actual de los pedidos.
    perform public.acciones_referidos_sync(p_restaurant,a.id);
    referidos:=public.acciones_referidos_resumen(p_restaurant,a.id);
  end if;
  -- El origen es el del enlace de la única inscripción de cada cuenta. Lo importado no pasó por un enlace.
  with entradas as (
    select e.id,'enlace' medio,e.origen,e.estado,coalesce(e.motivo,'') motivo from public.accion_entradas e
      where e.restaurant_id=p_restaurant and e.accion_id=a.id
    union all select o.id,'importada',o.original->>'source',o.estado,'' from public.accion_observaciones o
      where o.restaurant_id=p_restaurant and o.accion_id=a.id
  ), hechos as (
    select medio,origen,0::bigint visitas,false medida,count(*) recibidas,count(*) filter(where estado='valida') validas,
      count(*) filter(where exists(select from public.accion_entregas p where p.restaurant_id=p_restaurant and p.accion_id=a.id
        and p.entrada=x.id and p.estado='entregada')) entregadas from entradas x group by medio,origen
    union all select 'enlace',origen,sum(total),true,0,0,0 from public.accion_visitas
      where restaurant_id=p_restaurant and accion_id=a.id group by origen
  )
  select (select coalesce(jsonb_agg(to_jsonb(t) order by medio,origen),'[]') from (select medio,origen,
      case when bool_or(medida) then sum(visitas) end visitas,sum(recibidas) recibidas,sum(validas) validas,sum(entregadas) entregadas
      from hechos group by medio,origen) t),
    (select coalesce(jsonb_agg(to_jsonb(t) order by total desc,estado,motivo),'[]') from (select estado,motivo,count(*) total
      from entradas where estado<>'valida' group by estado,motivo order by count(*) desc,estado,motivo limit 20) t)
    into origenes,motivos;
  if a.tipo='promo' then
    select c.codigo,c.inicio,least(c.fin,(select min(fecha) from public.accion_eventos
        where restaurant_id=p_restaurant and accion_id=a.id and op='cancelar')) fin into cupon
      from public.accion_cupones c where c.restaurant_id=p_restaurant and c.accion_id=a.id;
  end if;
  -- Sin cupón reservado no hay ventas que atribuir: el informe responde «Sin datos», no cero.
  if a.tipo='promo' and found then
    -- Una fila por canje. Cada pedido se suma una vez, aunque el presupuesto tenga varios.
    with usos as (
      select c.quote_id,c.redeemed_at>=cupon.inicio and c.redeemed_at<cupon.fin dentro
      from public.coupon_redemptions c join public.quotes q on q.restaurant_id=c.restaurant_id and q.id=c.quote_id
      where c.restaurant_id=p_restaurant and c.code=cupon.codigo and q.quote->>'locationId'=a.location_id
    ), pedidos as (
      select o.quote_id,o.currency,o.amount_minor,o.refunded_minor,case
        when o.payment='captured' then 'cobrado' when o.payment='partially_refunded' then 'devolucion_parcial'
        when o.payment='refunded' then 'devolucion_total' when o.payment='failed' or o.cancelled then 'fallido' else 'pendiente' end estado
      from public.orders o join usos u on u.quote_id=o.quote_id and u.dentro where o.restaurant_id=p_restaurant
    ), cobrados as (select * from pedidos where estado in ('cobrado','devolucion_parcial','devolucion_total'))
    select jsonb_build_object('codigo',cupon.codigo,'desde',cupon.inicio,'hasta',cupon.fin,
      'canjes',count(*) filter(where dentro),'fuera',count(*) filter(where not dentro),
      'sinCobro',count(*) filter(where dentro and not exists(select from cobrados k where k.quote_id=usos.quote_id)),
      'pedidos',(select coalesce(jsonb_object_agg(estado,n),'{}') from (select estado,count(*) n from pedidos group by estado) t),
      'importes',(select coalesce(jsonb_agg(to_jsonb(t) order by moneda),'[]') from (select currency moneda,sum(amount_minor) capturado,
        sum(refunded_minor) devuelto,sum(amount_minor-refunded_minor) neto from cobrados group by currency) t))
      into ventas from usos;
  end if;
  return jsonb_build_object('status',200,'ok',true,'tipo',a.tipo,'conFicha',a.datos ? 'ficha','origenes',origenes,'motivos',motivos,'ventas',ventas,'referidos',referidos,'juego',public.acciones_juego_resumen(p_restaurant,a.id));
end $$;
revoke all on function public.acciones_informe(uuid,uuid,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.acciones_informe(uuid,uuid,jsonb,uuid) to service_role;

-- AR14 · Invitaciones. Un código opaco por cuenta, una atribución por persona invitada y méritos que nunca se reescriben.
create table public.accion_invitaciones(
  restaurant_id uuid not null, accion_id uuid not null, identidad uuid not null,
  codigo text not null default upper(encode(substr(sha256(uuid_send(gen_random_uuid())||uuid_send(gen_random_uuid())),1,8),'hex')) check(codigo ~ '^[0-9A-F]{16}$'),
  creada timestamptz not null default clock_timestamp(),
  primary key(restaurant_id,accion_id,identidad), unique(restaurant_id,accion_id,codigo),
  foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create table public.accion_referidos(
  restaurant_id uuid not null, accion_id uuid not null, invitado uuid not null, invitador uuid not null,
  aceptada timestamptz not null default clock_timestamp(),
  primary key(restaurant_id,accion_id,invitado), check(invitado<>invitador),
  foreign key(restaurant_id,accion_id,invitador) references public.accion_invitaciones on delete cascade
);
create table public.accion_meritos(
  restaurant_id uuid not null, accion_id uuid not null, pedido uuid not null, beneficiario uuid not null, invitado uuid not null,
  tipo text not null check(tipo in ('concedida','tope','revertida','incidencia')), fecha timestamptz not null default clock_timestamp(),
  primary key(restaurant_id,accion_id,pedido,beneficiario,tipo),
  foreign key(restaurant_id,accion_id,invitado) references public.accion_referidos on delete cascade
);
alter table public.accion_invitaciones enable row level security;
alter table public.accion_referidos enable row level security;
alter table public.accion_meritos enable row level security;
revoke all on public.accion_invitaciones,public.accion_referidos,public.accion_meritos from public,anon,authenticated,service_role;
create trigger accion_merito_fijo before update on public.accion_meritos for each row execute function public.acciones_inmutable();

create view public.accion_meritos_vivos with (security_invoker=true) as
  select m.* from public.accion_meritos m where m.tipo='concedida' and not exists(select from public.accion_meritos x
    where (x.restaurant_id,x.accion_id,x.pedido,x.beneficiario,x.tipo)=(m.restaurant_id,m.accion_id,m.pedido,m.beneficiario,'revertida'));
revoke all on public.accion_meritos_vivos from public,anon,authenticated,service_role;

-- Se ejecuta al consultar y al cerrar. No toca el cobro: un fallo aquí nunca detiene un pago.
create function public.acciones_referidos_sync(r uuid,a uuid) returns void language plpgsql set search_path='' as $$
declare accion public.acciones%rowtype; f record; vivo uuid; compra uuid; cerrada boolean;
begin
  select * into accion from public.acciones where restaurant_id=r and id=a for update;
  if accion.id is null or not accion.datos ? 'referidos' or accion.estado not in ('programada','activa') then return; end if;
  cerrada:=exists(select from public.accion_cierres where restaurant_id=r and accion_id=a);
  for f in select * from public.accion_referidos where restaurant_id=r and accion_id=a order by aceptada,invitado loop
    select pedido into vivo from public.accion_meritos_vivos where restaurant_id=r and accion_id=a and invitado=f.invitado and beneficiario=f.invitado;
    if vivo is not null and not exists(select from public.orders where restaurant_id=r and id=vivo
        and payment in ('captured','partially_refunded') and amount_minor>refunded_minor) then
      -- Tras el cierre queda la incidencia. La lista y el resultado no se recalculan.
      insert into public.accion_meritos(restaurant_id,accion_id,pedido,beneficiario,invitado,tipo)
        select r,a,vivo,beneficiario,f.invitado,case when cerrada then 'incidencia' else 'revertida' end
        from public.accion_meritos where restaurant_id=r and accion_id=a and pedido=vivo and invitado=f.invitado and tipo='concedida'
        on conflict do nothing;
      if not cerrada then vivo:=null; end if;
    end if;
    if vivo is not null or cerrada then continue; end if;
    -- Primera compra cobrada de la persona invitada. Si ya compraba antes de aceptar, no hay mérito.
    select case when o.created_at>=f.aceptada and o.created_at<accion.fin and q.quote->>'locationId'=accion.location_id then o.id end into compra
      from public.orders o left join public.quotes q on q.restaurant_id=o.restaurant_id and q.id=o.quote_id
      where o.restaurant_id=r and o.customer_user_id=f.invitado and not o.cancelled
        and o.payment in ('captured','partially_refunded') and o.amount_minor>o.refunded_minor
      order by o.created_at,o.id limit 1;
    if not found or compra is null then continue; end if;
    insert into public.accion_meritos(restaurant_id,accion_id,pedido,beneficiario,invitado,tipo)
      select r,a,compra,quien,f.invitado,case when quien=f.invitador and (select count(*) from public.accion_meritos_vivos m
          join public.accion_referidos x on (x.restaurant_id,x.accion_id,x.invitado)=(m.restaurant_id,m.accion_id,m.invitado)
          where m.restaurant_id=r and m.accion_id=a and m.beneficiario=f.invitador and x.invitador=f.invitador)
          >=(accion.datos->'referidos'->>'maximo')::int then 'tope' else 'concedida' end
      from unnest(array[f.invitado,f.invitador]) quien on conflict do nothing;
  end loop;
end $$;
create function public.acciones_referidos_resumen(r uuid,a uuid) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('enlaces',(select count(*) from public.accion_invitaciones where restaurant_id=r and accion_id=a),
    'aceptadas',(select count(*) from public.accion_referidos where restaurant_id=r and accion_id=a),
    'compras',(select count(*) from public.accion_meritos_vivos where restaurant_id=r and accion_id=a and beneficiario=invitado),
    'entradas',(select count(*) from public.accion_meritos_vivos where restaurant_id=r and accion_id=a),
    'topes',count(*) filter(where tipo='tope'),'revertidas',count(*) filter(where tipo='revertida'),
    'incidencias',count(*) filter(where tipo='incidencia')) from public.accion_meritos where restaurant_id=r and accion_id=a
$$;
revoke all on function public.acciones_referidos_sync(uuid,uuid),public.acciones_referidos_resumen(uuid,uuid) from public,anon,authenticated,service_role;

create function public.acciones_referido(p_restaurant uuid,p_slug uuid,p_user uuid,p_paso text,p_codigo text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.acciones%rowtype; quien uuid; previo uuid; abierta boolean; participa boolean;
begin
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug for update;
  if not found or a.estado not in ('activa','programada') or not a.datos ? 'referidos' or not exists(select from public.accion_versiones v
      where (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision) and jsonb_typeof(v.datos->'ficha')='object') then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  abierta:=clock_timestamp()>=a.inicio and clock_timestamp()<a.fin
    and not exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id);
  participa:=exists(select from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user and estado='valida');
  if p_paso='codigo' and not exists(select from public.accion_invitaciones where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user) then
    if not abierta then return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
    if not participa then return '{"status":409,"ok":false,"reason":"participa"}'; end if;
    insert into public.accion_invitaciones(restaurant_id,accion_id,identidad) values(p_restaurant,a.id,p_user);
  elsif p_paso='aceptar' then
    select identidad into quien from public.accion_invitaciones i where restaurant_id=p_restaurant and accion_id=a.id and codigo=p_codigo
      and exists(select from public.accion_entradas e where e.restaurant_id=p_restaurant and e.accion_id=a.id and e.identidad=i.identidad and e.estado='valida');
    if quien is null then return '{"status":404,"ok":false,"reason":"codigo"}'; end if;
    if quien=p_user then return '{"status":409,"ok":false,"reason":"propio"}'; end if;
    select invitador into previo from public.accion_referidos where restaurant_id=p_restaurant and accion_id=a.id and invitado=p_user;
    if previo is null then
      if not abierta then return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
      if exists(select from public.accion_referidos where restaurant_id=p_restaurant and accion_id=a.id and invitado=quien and invitador=p_user) then
        return '{"status":409,"ok":false,"reason":"reciproca"}'; end if;
      if exists(select from public.orders where restaurant_id=p_restaurant and customer_user_id=p_user
          and payment in ('captured','partially_refunded') and amount_minor>refunded_minor) then
        return '{"status":409,"ok":false,"reason":"compra_previa"}'; end if;
      insert into public.accion_referidos(restaurant_id,accion_id,invitado,invitador) values(p_restaurant,a.id,p_user,quien);
    elsif previo<>quien then return '{"status":409,"ok":false,"reason":"atribuida"}'; end if;
  end if;
  perform public.acciones_referidos_sync(p_restaurant,a.id);
  -- Solo cifras propias. Quien invita no sabe quién aceptó ni quién compró.
  return jsonb_build_object('status',200,'ok',true,'abierta',abierta,'participa',participa,'maximo',(a.datos->'referidos'->>'maximo')::int,
    'codigo',(select codigo from public.accion_invitaciones where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user),
    'aceptada',exists(select from public.accion_referidos where restaurant_id=p_restaurant and accion_id=a.id and invitado=p_user),
    'invitadas',(select count(*) from public.accion_referidos where restaurant_id=p_restaurant and accion_id=a.id and invitador=p_user),
    'entradas',(select count(*) from public.accion_meritos_vivos where restaurant_id=p_restaurant and accion_id=a.id and beneficiario=p_user));
end $$;
revoke all on function public.acciones_referido(uuid,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.acciones_referido(uuid,uuid,uuid,text,text) to service_role;

-- AR15 · Una jugada por inscripción. Las existencias bajan en la misma transacción que concede el premio.
create table public.accion_existencias(
  restaurant_id uuid not null, accion_id uuid not null, premio integer not null check(premio>0), nombre text not null,
  unidades integer not null check(unidades>0), quedan integer not null check(quedan between 0 and unidades),
  primary key(restaurant_id,accion_id,premio), foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create table public.accion_jugadas(
  restaurant_id uuid not null, accion_id uuid not null, entrada uuid not null, fecha timestamptz not null,
  numero integer check(numero>0), premio integer, respuestas jsonb, aciertos integer check(aciertos>=0),
  primary key(restaurant_id,accion_id,entrada), unique(restaurant_id,accion_id,numero),
  foreign key(restaurant_id,accion_id,entrada) references public.accion_entradas on delete cascade,
  foreign key(restaurant_id,accion_id,premio) references public.accion_existencias,
  check((numero is null)=(aciertos is not null)), check(premio is null or numero is not null)
);
alter table public.accion_existencias enable row level security;
alter table public.accion_jugadas enable row level security;
revoke all on public.accion_existencias,public.accion_jugadas from public,anon,authenticated,service_role;
create trigger accion_jugada_fija before update on public.accion_jugadas for each row execute function public.acciones_inmutable();

-- Sin `p_azar` solo consulta. Con él resuelve como mucho una vez; repetir devuelve la jugada guardada.
create function public.acciones_jugar(p_restaurant uuid,p_slug uuid,p_user uuid,p_azar text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  a public.acciones%rowtype; j public.accion_jugadas%rowtype; e uuid; x record; tocado text;
  hechas integer; resto numeric; instante timestamptz; puesto integer; abierta boolean;
begin
  -- El bloqueo de la acción ordena todas las jugadas. Dos personas nunca ven las mismas existencias.
  select * into a from public.acciones where restaurant_id=p_restaurant and slug=p_slug for update;
  if not found or a.estado not in ('activa','programada') or p_user is null or a.datos->'juego'->>'modo' not in ('ruleta','rasca')
    or a.datos->'juego' is null or not exists(select from public.accion_versiones v
      where (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision) and v.datos=a.datos) then
    return '{"status":404,"ok":false,"reason":"accion"}'; end if;
  instante:=clock_timestamp();
  abierta:=instante>=a.inicio and instante<a.fin;
  select id into e from public.accion_entradas where restaurant_id=p_restaurant and accion_id=a.id and identidad=p_user and estado='valida';
  select * into j from public.accion_jugadas where restaurant_id=p_restaurant and accion_id=a.id and entrada=e;
  if j.entrada is null and p_azar is not null then
    if p_azar !~ '^[0-9]{1,39}$' then return '{"status":422,"ok":false,"reason":"datos"}'; end if;
    if e is null then return '{"status":409,"ok":false,"reason":"participa"}'; end if;
    if not abierta then return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
    insert into public.accion_existencias(restaurant_id,accion_id,premio,nombre,unidades,quedan)
      select p_restaurant,a.id,n,p->>'nombre',(p->>'unidades')::int,(p->>'unidades')::int
      from jsonb_array_elements(a.datos->'juego'->'premios') with ordinality t(p,n) on conflict do nothing;
    select count(*) into hechas from public.accion_jugadas where restaurant_id=p_restaurant and accion_id=a.id;
    if hechas>=(a.datos->'juego'->>'jugadas')::int then return '{"status":409,"ok":false,"reason":"agotado"}'; end if;
    j:=null;
    j.numero:=hechas+1;
    -- Extraer sin reemplazo: premios que quedan entre jugadas que quedan.
    resto:=mod(p_azar::numeric,(a.datos->'juego'->>'jugadas')::int-hechas);
    for x in select premio,nombre,quedan from public.accion_existencias where restaurant_id=p_restaurant and accion_id=a.id order by premio loop
      if resto<x.quedan then j.premio:=x.premio; exit; end if;
      resto:=resto-x.quedan;
    end loop;
    insert into public.accion_jugadas(restaurant_id,accion_id,entrada,fecha,numero,premio)
      values(p_restaurant,a.id,e,instante,j.numero,j.premio) returning * into j;
    if j.premio is not null then
      update public.accion_existencias set quedan=quedan-1 where restaurant_id=p_restaurant and accion_id=a.id and premio=j.premio;
      select coalesce(max(plaza),0)+1 into puesto from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id;
      insert into public.accion_entregas(restaurant_id,accion_id,plaza,entrada,limite,premio)
        values(p_restaurant,a.id,puesto,e,instante+make_interval(hours=>(a.datos->>'plazoHoras')::int),x.nombre);
      insert into public.accion_entrega_eventos(restaurant_id,accion_id,plaza,entrada,tipo,actor)
        values(p_restaurant,a.id,puesto,e,'adjudicada',p_user);
    end if;
  end if;
  select nombre into tocado from public.accion_existencias where restaurant_id=p_restaurant and accion_id=a.id and premio=j.premio;
  return jsonb_build_object('status',200,'ok',true,'abierta',abierta,'participa',e is not null,
    'jugada',case when j.entrada is not null then jsonb_build_object('fecha',j.fecha,'premio',tocado) end);
end $$;
revoke all on function public.acciones_jugar(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.acciones_jugar(uuid,uuid,uuid,text) to service_role;

create function public.acciones_juego_resumen(r uuid,a uuid) returns jsonb language sql stable set search_path='' as $$
  select case x.datos->'juego'->>'modo'
    when 'cuestionario' then jsonb_build_object('modo','cuestionario','minimo',x.datos->'juego'->'minimo','preguntas',jsonb_array_length(x.datos->'juego'->'preguntas'),
      'hechas',(select count(*) from public.accion_jugadas where restaurant_id=r and accion_id=a),
      'superadas',(select count(*) from public.accion_jugadas where restaurant_id=r and accion_id=a and aciertos>=(x.datos->'juego'->>'minimo')::int))
    when 'ponderado' then '{"modo":"ponderado"}'
    else jsonb_build_object('modo',x.datos->'juego'->>'modo','jugadas',x.datos->'juego'->'jugadas',
      'hechas',(select count(*) from public.accion_jugadas where restaurant_id=r and accion_id=a),
      'premios',(select jsonb_agg(jsonb_build_object('nombre',p->>'nombre','unidades',(p->>'unidades')::int,
        'quedan',coalesce((select quedan from public.accion_existencias where restaurant_id=r and accion_id=a and premio=n),(p->>'unidades')::int)) order by n)
        from jsonb_array_elements(x.datos->'juego'->'premios') with ordinality t(p,n))) end
  from public.acciones x where x.restaurant_id=r and x.id=a and x.datos ? 'juego'
$$;
revoke all on function public.acciones_juego_resumen(uuid,uuid) from public,anon,authenticated,service_role;

-- AR16 · Una lectura por fuente, cuenta y publicación. El cursor solo avanza junto con las filas de su página.
create function public.acciones_fuente(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); a public.acciones%rowtype; l public.accion_lotes%rowtype;
  paso text:=p_input->>'paso'; instante timestamptz:=clock_timestamp(); fila jsonb; previo jsonb; nuevas int:=0; iguales int:=0; distintas int:=0; leer jsonb;
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if paso<>'ver' then
    if a.tipo='promo' or a.estado not in ('activa','programada') then return '{"status":409,"ok":false,"reason":"estado"}'; end if;
    if a.datos->>'formato'='foto' or a.datos->'juego'->>'modo' in ('cuestionario','ruleta','rasca') then
      return '{"status":409,"ok":false,"reason":"metodo"}'; end if;
    if exists(select from public.accion_cierres where restaurant_id=p_restaurant and accion_id=a.id) then
      return '{"status":409,"ok":false,"reason":"cerrada"}'; end if;
    if instante<a.inicio then return '{"status":409,"ok":false,"reason":"plazo"}'; end if;
  end if;
  if paso='abrir' then
    select * into l from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and fuente=p_input->>'proveedor'
      and cuenta=p_input->>'cuenta' and publicacion=p_input->>'publicacion' and pendiente;
    if exists(select from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and fuente=p_input->>'proveedor'
      and reglas<>p_input->'reglas') then return '{"status":409,"ok":false,"reason":"reglas"}'; end if;
    if l.lote is null and not exists(select from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and fuente=p_input->>'proveedor'
        and cuenta=p_input->>'cuenta' and publicacion=p_input->>'publicacion' and corte>=a.fin) then
      insert into public.accion_lotes(restaurant_id,accion_id,lote,revision,fuente,actor,reglas,cuenta,publicacion,corte)
        values(p_restaurant,a.id,gen_random_uuid(),a.revision,p_input->>'proveedor',p_user,p_input->'reglas',
          p_input->>'cuenta',p_input->>'publicacion',least(instante,a.fin)) returning * into l;
    end if;
    -- Mientras dure la espera que pidió la red no se vuelve a llamar.
    if l.lote is not null and coalesce(l.espera<=instante,true) then
      leer:=jsonb_build_object('lote',l.lote,'cursor',l.cursor,'corte',l.corte); end if;
  elsif paso in ('guardar','fallo') then
    select * into l from public.accion_lotes where restaurant_id=p_restaurant and accion_id=a.id and lote=(p_input->>'lote')::uuid for update;
    -- Otra petición ya guardó esta página: se devuelve el estado sin contar dos veces.
    if l.pendiente and l.publicacion is not null and l.cursor is not distinct from p_input->>'cursor' then
      if paso='guardar' and (p_input->>'siguiente'=l.cursor or l.paginas ? (p_input->>'siguiente')) then
        paso:='fallo'; p_input:=p_input||'{"codigo":"formato"}';
      elsif paso='guardar' and l.recibidas+jsonb_array_length(p_input->'filas')>5000 then
        paso:='fallo'; p_input:=p_input||'{"codigo":"tope"}';
      end if;
      if paso='fallo' then
        update public.accion_lotes set fallo=p_input->>'codigo',espera=instante+make_interval(secs=>(p_input->>'espera')::int)
          where restaurant_id=p_restaurant and accion_id=a.id and lote=l.lote;
      else
        for fila in select value from jsonb_array_elements(p_input->'filas') loop
          select original into previo from public.accion_observaciones where restaurant_id=p_restaurant and accion_id=a.id
            and original->>'source'=l.fuente and original->>'postId'=l.publicacion and original->>'commentId'=fila#>>'{original,commentId}';
          -- Vale la primera lectura de cada comentario. Si después se editó, se cuenta y no se reescribe.
          if found then
            if previo=fila->'original' then iguales:=iguales+1; else distintas:=distintas+1; end if;
            continue;
          end if;
          insert into public.accion_observaciones(restaurant_id,accion_id,lote,original,fecha,base,estado)
            values(p_restaurant,a.id,l.lote,fila->'original',(fila#>>'{original,occurredAt}')::timestamptz,fila->>'estado','nueva');
          nuevas:=nuevas+1;
        end loop;
        update public.accion_lotes set recibidas=recibidas+nuevas,repetidas=repetidas+iguales,cambiadas=cambiadas+distintas,
          paginas=paginas||jsonb_build_object(coalesce(l.cursor,''),nuevas),cursor=p_input->>'siguiente',completa=p_input->>'siguiente' is null,
          fallo=null,espera=null where restaurant_id=p_restaurant and accion_id=a.id and lote=l.lote;
        perform public.acciones_recalcular(p_restaurant,a.id,p_user,null,null);
      end if;
    end if;
  end if;
  return jsonb_build_object('status',200,'ok',true,'lecturas',(select coalesce(jsonb_agg(jsonb_build_object('proveedor',x.fuente,'cuenta',x.cuenta,'publicacion',x.publicacion,
      'corte',x.corte,'final',x.corte>=a.fin,'completa',x.completa,'leidas',x.recibidas,'repetidas',x.repetidas,'cambiadas',x.cambiadas,
      'fallo',x.fallo,'espera',case when x.espera>instante then x.espera end,'reglas',x.reglas) order by x.fecha,x.lote),'[]')
      from public.accion_lotes x where x.restaurant_id=p_restaurant and x.accion_id=a.id and x.publicacion is not null))
    ||case when leer is null then '{}' else jsonb_build_object('leer',leer) end;
end $$;
revoke all on function public.acciones_fuente(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_fuente(uuid,uuid,jsonb,jsonb) to service_role;

-- AR17 · Una regla por acción y una bandeja privada. La clave única impide dos respuestas al mismo comentario, coincida con las reglas que coincida.
create table public.accion_respuestas(
  restaurant_id uuid not null, accion_id uuid not null, proveedor text not null, cuenta text not null, publicacion text not null,
  palabra text not null, mensaje text not null, activa boolean not null, actor uuid not null, fecha timestamptz not null default now(),
  primary key(restaurant_id,accion_id), foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create index accion_respuestas_publicacion on public.accion_respuestas(proveedor,cuenta,publicacion) where activa;
create table public.accion_mensajes(
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null, accion_id uuid not null,
  proveedor text not null, cuenta text not null, comentario text not null, finalidad text not null default 'respuesta',
  destinatario text not null, cuerpo text not null, fecha timestamptz not null,
  estado text not null default 'pendiente' check(estado in ('pendiente','enviado','incierto','fallido')), intentos integer not null default 0,
  externo text, motivo text, creado timestamptz not null default now(), cambiado timestamptz not null default now(),
  unique(proveedor,cuenta,comentario,finalidad), check((estado='enviado')=(externo is not null)),
  foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create index accion_mensajes_accion on public.accion_mensajes(restaurant_id,accion_id,creado);
alter table public.accion_respuestas enable row level security;
alter table public.accion_mensajes enable row level security;
revoke all on public.accion_respuestas,public.accion_mensajes from public,anon,authenticated,service_role;

-- Abierta ahora, con ficha pública y sin lista cerrada.
create function public.acciones_respondible(a public.acciones) returns boolean language sql stable set search_path='' as $$
  select a.estado in ('activa','programada') and a.datos ? 'ficha' and clock_timestamp()>=a.inicio and clock_timestamp()<a.fin
    and not exists(select from public.accion_cierres where restaurant_id=a.restaurant_id and accion_id=a.id)
    and exists(select from public.accion_versiones v where (v.restaurant_id,v.accion_id,v.revision)=(a.restaurant_id,a.id,a.revision) and v.datos=a.datos)
$$;
create function public.acciones_mensaje_ver(m public.accion_mensajes) returns jsonb language sql stable set search_path='' as $$
  select jsonb_build_object('id',m.id,'proveedor',m.proveedor,'cuenta',m.cuenta,'comentario',m.comentario,'cuerpo',m.cuerpo,'estado',m.estado,
    'intentos',m.intentos,'fecha',m.fecha,'restaurantId',m.restaurant_id,'slug',a.slug,'vigente',public.acciones_respondible(a) and exists(
      select from public.accion_respuestas r where (r.restaurant_id,r.accion_id)=(m.restaurant_id,m.accion_id) and r.activa))
  from public.acciones a where (a.restaurant_id,a.id)=(m.restaurant_id,m.accion_id)
$$;
revoke all on function public.acciones_respondible(public.acciones),public.acciones_mensaje_ver(public.accion_mensajes) from public,anon,authenticated,service_role;

create function public.acciones_comentario(p_proveedor text,p_cuenta text,p_publicacion text,p_comentario text,p_autor text,p_fecha timestamptz,p_palabras jsonb,p_reservar boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a public.acciones%rowtype; r public.accion_respuestas%rowtype; m public.accion_mensajes%rowtype;
begin
  select x.* into r from public.accion_respuestas x join public.acciones y on (y.restaurant_id,y.id)=(x.restaurant_id,x.accion_id)
    where x.proveedor=p_proveedor and x.cuenta=p_cuenta and x.publicacion=p_publicacion and x.activa and p_palabras ? x.palabra
      and public.acciones_respondible(y) and p_fecha>=y.inicio and p_fecha<y.fin order by x.fecha,x.accion_id limit 1;
  if not found then return '{}'; end if;
  select * into a from public.acciones where restaurant_id=r.restaurant_id and id=r.accion_id;
  if not p_reservar then return jsonb_build_object('accionId',a.id,'restaurantId',a.restaurant_id,'locationId',a.location_id); end if;
  insert into public.accion_mensajes(restaurant_id,accion_id,proveedor,cuenta,comentario,destinatario,cuerpo,fecha)
    values(r.restaurant_id,r.accion_id,p_proveedor,p_cuenta,p_comentario,p_autor,r.mensaje,p_fecha) on conflict do nothing returning * into m;
  if m.id is null then return '{"repetido":true}'; end if;
  return jsonb_build_object('mensaje',public.acciones_mensaje_ver(m));
end $$;
-- Solo cambia si nadie lo ha movido antes: el estado y el número de intento deben coincidir.
create function public.acciones_mensaje_paso(p_id uuid,p_desde text,p_intentos integer,p_hacia text,p_externo text default null,p_motivo text default null)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update public.accion_mensajes set estado=p_hacia,externo=p_externo,motivo=p_motivo,cambiado=clock_timestamp(),
    intentos=intentos+(p_hacia='incierto')::int where id=p_id and estado=p_desde and intentos=p_intentos and estado<>'enviado';
  return found;
end $$;
create function public.acciones_respuestas(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); a public.acciones%rowtype; d jsonb:=p_input->'regla';
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if p_input->>'paso'='guardar' then
    if (d->>'activa')::boolean and (a.estado not in ('activa','programada') or not a.datos ? 'ficha' or a.fin<=clock_timestamp()) then
      return '{"status":409,"ok":false,"reason":"ficha"}'; end if;
    insert into public.accion_respuestas(restaurant_id,accion_id,proveedor,cuenta,publicacion,palabra,mensaje,activa,actor)
      values(p_restaurant,a.id,d->>'proveedor',d->>'cuenta',d->>'publicacion',d->>'palabra',d->>'mensaje',(d->>'activa')::boolean,p_user)
      on conflict(restaurant_id,accion_id) do update set proveedor=excluded.proveedor,cuenta=excluded.cuenta,publicacion=excluded.publicacion,
        palabra=excluded.palabra,mensaje=excluded.mensaje,activa=excluded.activa,actor=excluded.actor;
  end if;
  return jsonb_build_object('status',200,'ok',true,
    'regla',(select to_jsonb(r)-'{restaurant_id,accion_id,actor,fecha}'::text[] from public.accion_respuestas r where restaurant_id=p_restaurant and accion_id=a.id),
    'resumen',(select coalesce(jsonb_object_agg(estado,n),'{}') from (select estado,count(*) n from public.accion_mensajes where restaurant_id=p_restaurant and accion_id=a.id group by estado) t),
    'bandeja',(select coalesce(jsonb_agg(x order by creado desc,id),'[]') from (select id,estado,motivo,creado,cambiado,intentos from public.accion_mensajes
      where restaurant_id=p_restaurant and accion_id=a.id order by creado desc,id limit 20) x))
    ||case when p_input ? 'mensaje' then jsonb_build_object('mensaje',(select public.acciones_mensaje_ver(m) from public.accion_mensajes m
      where restaurant_id=p_restaurant and accion_id=a.id and id::text=p_input->>'mensaje')) else '{}' end;
end $$;
revoke all on function public.acciones_comentario(text,text,text,text,text,timestamptz,jsonb,boolean),public.acciones_mensaje_paso(uuid,text,integer,text,text,text),
  public.acciones_respuestas(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_comentario(text,text,text,text,text,timestamptz,jsonb,boolean),public.acciones_mensaje_paso(uuid,text,integer,text,text,text),
  public.acciones_respuestas(uuid,uuid,jsonb,jsonb) to service_role;

-- AR18 · Cola de anuncios. Una fila por versión, destino, cuenta e instante; el estado de cada una avanza por separado.
create table public.accion_publicaciones(
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null, accion_id uuid not null, version integer not null,
  proveedor text not null, cuenta text not null, nombre text not null, modo text not null check(modo in ('publicar','borrador')),
  instante timestamptz not null, turno timestamptz not null, texto text not null, ruta text not null, sha text not null,
  estado text not null default 'programada' check(estado in ('programada','incierta','confirmada','subida','fallida','detenida','cancelada')),
  externo text, motivo text, espera timestamptz, intentos integer not null default 0, actor uuid not null,
  creado timestamptz not null default now(), cambiado timestamptz not null default now(),
  check(estado not in ('confirmada','subida') or externo is not null),
  foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
create unique index accion_publicaciones_destino on public.accion_publicaciones(restaurant_id,accion_id,version,proveedor,cuenta,instante) where estado<>'cancelada';
create index accion_publicaciones_turno on public.accion_publicaciones(turno) where estado='programada';
alter table public.accion_publicaciones enable row level security;
revoke all on public.accion_publicaciones from public,anon,authenticated,service_role;

-- La copia sobra cuando ningún destino la necesita.
create function public.acciones_publicacion_libre(p_restaurant uuid,p_ruta text) returns text language sql stable set search_path='' as $$
  select case when exists(select from public.accion_publicaciones where restaurant_id=p_restaurant and ruta=p_ruta
    and estado in ('programada','incierta','fallida','detenida')) then null else p_ruta end
$$;
create function public.acciones_anunciable(a public.acciones,p_version integer) returns boolean language sql stable set search_path='' as $$
  select a.estado in ('activa','programada') and a.revision=p_version and clock_timestamp()<a.fin
    and not exists(select from public.accion_cierres where restaurant_id=a.restaurant_id and accion_id=a.id)
$$;
revoke all on function public.acciones_publicacion_libre(uuid,text),public.acciones_anunciable(public.acciones,integer) from public,anon,authenticated,service_role;

create function public.acciones_publicacion_turno(p_restaurant uuid,p_accion uuid,p_id uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.accion_publicaciones%rowtype; a public.acciones%rowtype; causa text;
begin
  select * into p from public.accion_publicaciones where restaurant_id=p_restaurant and accion_id=p_accion and estado='programada'
    and turno<=clock_timestamp() and (p_id is null or id=p_id) order by turno,id limit 1 for update skip locked;
  if not found then return null; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=p_accion;
  -- Un anuncio que llega muy tarde necesita que alguien lo mire antes de salir.
  causa:=case when not public.acciones_anunciable(a,p.version) then 'accion' when p.turno<clock_timestamp()-interval '6 hours' then 'tarde' end;
  update public.accion_publicaciones set estado=case when causa is null then 'incierta' else 'detenida' end,motivo=causa,espera=null,
    intentos=intentos+(causa is null)::int,cambiado=clock_timestamp() where id=p.id returning * into p;
  if causa is not null then return '{"detenida":true}'; end if;
  return jsonb_build_object('id',p.id,'restaurantId',p.restaurant_id,'locationId',a.location_id,'proveedor',p.proveedor,'cuenta',p.cuenta,
    'modo',p.modo,'texto',p.texto,'ruta',p.ruta,'sha',p.sha,'intentos',p.intentos);
end $$;
create function public.acciones_publicacion_paso(p_id uuid,p_desde text,p_intentos integer,p_hacia text,p_externo text default null,p_motivo text default null,p_espera integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.accion_publicaciones%rowtype;
begin
  update public.accion_publicaciones set estado=p_hacia,externo=coalesce(p_externo,externo),motivo=p_motivo,cambiado=clock_timestamp(),
    espera=clock_timestamp()+make_interval(secs=>p_espera),turno=case when p_hacia='programada' then clock_timestamp() else turno end
    where id=p_id and estado=p_desde and intentos=p_intentos and estado not in ('confirmada','subida','cancelada') returning * into p;
  if not found then return '{"ok":false}'; end if;
  return jsonb_build_object('ok',true,'libre',public.acciones_publicacion_libre(p.restaurant_id,p.ruta));
end $$;
create function public.acciones_publicar(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); a public.acciones%rowtype;
  p public.accion_publicaciones%rowtype; f jsonb; cuando timestamptz; hora timestamp;
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  if p_input->>'paso'='programar' then
    if not public.acciones_anunciable(a,a.revision) then return '{"status":409,"ok":false,"reason":"accionCerrada"}'; end if;
    hora:=(p_input->>'hora')::timestamp;
    cuando:=hora at time zone (a.datos->>'zona');
    -- Una hora que no existe por el cambio de verano no se corrige en silencio.
    if cuando at time zone (a.datos->>'zona')<>hora or cuando>=a.fin or cuando<clock_timestamp()-interval '5 minutes' then
      return '{"status":422,"ok":false,"reason":"horaAnuncio"}'; end if;
    if (select count(*) from public.accion_publicaciones where restaurant_id=p_restaurant and accion_id=a.id and estado<>'cancelada')
      +jsonb_array_length(p_input->'filas')>40 then return '{"status":409,"ok":false,"reason":"tope"}'; end if;
    for f in select * from jsonb_array_elements(p_input->'filas') loop
      select * into p from public.accion_publicaciones where (restaurant_id,accion_id,version,proveedor,cuenta,instante)=
        (p_restaurant,a.id,a.revision,f->>'proveedor',f->>'cuenta',cuando) and estado<>'cancelada';
      if found and (p.sha,p.texto,p.modo) is distinct from (f->>'sha',p_input->>'texto',f->>'modo') then
        return '{"status":409,"ok":false,"reason":"duplicada"}'; end if;
    end loop;
    insert into public.accion_publicaciones(restaurant_id,accion_id,version,proveedor,cuenta,nombre,modo,instante,turno,texto,ruta,sha,actor)
      select p_restaurant,a.id,a.revision,x->>'proveedor',x->>'cuenta',x->>'nombre',x->>'modo',cuando,cuando,p_input->>'texto',x->>'ruta',x->>'sha',p_user
      from jsonb_array_elements(p_input->'filas') x on conflict do nothing;
    return '{"status":200,"ok":true}';
  end if;
  if p_input->>'paso'='anular' then
    update public.accion_publicaciones set estado='cancelada',cambiado=clock_timestamp() where restaurant_id=p_restaurant and accion_id=a.id
      and id::text=p_input->>'id' and estado in ('programada','fallida','detenida') returning * into p;
    if found then return jsonb_build_object('status',200,'ok',true,'libre',public.acciones_publicacion_libre(p_restaurant,p.ruta)); end if;
    if exists(select from public.accion_publicaciones where restaurant_id=p_restaurant and accion_id=a.id and id::text=p_input->>'id' and estado='cancelada') then
      return '{"status":200,"ok":true}'; end if;
    return '{"status":409,"ok":false,"reason":"anuncio"}';
  end if;
  return jsonb_build_object('status',200,'ok',true,'ahora',clock_timestamp(),
    'items',(select coalesce(jsonb_agg(to_jsonb(x) order by instante desc,nombre,id),'[]') from (select id,nombre,modo,instante,estado,motivo,espera,externo,turno<=clock_timestamp() toca
      from public.accion_publicaciones where restaurant_id=p_restaurant and accion_id=a.id order by instante desc,nombre,id limit 60) x))
    ||case when p_input ? 'id' then jsonb_build_object('fila',(select to_jsonb(x) from (select id,proveedor,cuenta,estado,externo,espera,intentos
      from public.accion_publicaciones where restaurant_id=p_restaurant and accion_id=a.id and id::text=p_input->>'id') x)) else '{}' end;
end $$;
revoke all on function public.acciones_publicacion_turno(uuid,uuid,uuid),public.acciones_publicacion_paso(uuid,text,integer,text,text,text,integer),
  public.acciones_publicar(uuid,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_publicacion_turno(uuid,uuid,uuid),public.acciones_publicacion_paso(uuid,text,integer,text,text,text,integer),
  public.acciones_publicar(uuid,uuid,jsonb,jsonb) to service_role;

-- AR19 · Una conversación por contacto y cuenta del local. El permiso comercial y la baja pertenecen a ese contacto en ese canal.
create table public.accion_conversaciones(
  id uuid primary key default gen_random_uuid(), restaurant_id uuid not null, location_id text not null, accion_id uuid,
  proveedor text not null, cuenta text not null, contacto text not null, nombre text not null default '',
  estado text not null default 'abierta' check(estado in ('abierta','resuelta')), asignada uuid,
  permiso timestamptz, prueba text, baja timestamptz, entrante timestamptz, creado timestamptz not null default now(), cambiado timestamptz not null default now(),
  unique(restaurant_id,proveedor,cuenta,contacto), check((permiso is null)=(prueba is null)),
  foreign key(restaurant_id) references public.restaurant_projects(id) on delete cascade,
  foreign key(restaurant_id,accion_id) references public.acciones on delete set null(accion_id)
);
create index accion_conversaciones_lista on public.accion_conversaciones(restaurant_id,cambiado desc);
create table public.accion_avisos(
  id uuid primary key default gen_random_uuid(), conversacion uuid not null references public.accion_conversaciones on delete cascade,
  sentido text not null check(sentido in ('entra','sale')), finalidad text not null check(finalidad in ('consulta','respuesta','premio','comercial')),
  texto text not null, referencia text not null, externo text, actor uuid, accion_id uuid, plaza integer, entrada uuid,
  estado text not null check(estado in ('recibido','pendiente','incierto','enviado','entregado','leido','fallido','retenido')),
  motivo text, intentos integer not null default 0, fecha timestamptz not null default now(), cambiado timestamptz not null default now(),
  unique(conversacion,referencia), check((sentido='entra')=(estado='recibido')), check(estado not in ('enviado','entregado','leido') or externo is not null)
);
create index accion_avisos_externo on public.accion_avisos(externo) where sentido='sale';
-- Consultas del formulario de contacto que nacen en la página de una acción.
create table public.accion_consultas(
  mensaje uuid primary key references public.contact_messages(id) on delete cascade, restaurant_id uuid not null, accion_id uuid not null,
  foreign key(restaurant_id,accion_id) references public.acciones on delete cascade
);
alter table public.accion_conversaciones enable row level security;
alter table public.accion_avisos enable row level security;
alter table public.accion_consultas enable row level security;
revoke all on public.accion_conversaciones,public.accion_avisos,public.accion_consultas from public,anon,authenticated,service_role;

create function public.acciones_comercial(c public.accion_conversaciones) returns boolean language sql immutable set search_path='' as $$
  select c.permiso is not null and (c.baja is null or c.permiso>c.baja)
$$;
create function public.acciones_mensaje_recibir(p_restaurant uuid,p_location text,p_proveedor text,p_cuenta text,p_contacto text,p_nombre text,p_externo text,p_texto text,p_fecha timestamptz,p_baja boolean,p_accion uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c public.accion_conversaciones%rowtype; accion uuid; nuevo uuid;
begin
  select id into accion from public.acciones where restaurant_id=p_restaurant and location_id=p_location and id=p_accion;
  insert into public.accion_conversaciones(restaurant_id,location_id,accion_id,proveedor,cuenta,contacto,nombre)
    values(p_restaurant,p_location,accion,p_proveedor,p_cuenta,p_contacto,p_nombre) on conflict do nothing;
  select * into c from public.accion_conversaciones where (restaurant_id,proveedor,cuenta,contacto)=(p_restaurant,p_proveedor,p_cuenta,p_contacto) for update;
  insert into public.accion_avisos(conversacion,sentido,finalidad,texto,referencia,externo,estado,fecha)
    values(c.id,'entra','consulta',p_texto,'e/'||p_externo,p_externo,'recibido',p_fecha) on conflict do nothing returning id into nuevo;
  if nuevo is null then return jsonb_build_object('resultado','repetido','id',c.id); end if;
  update public.accion_conversaciones set entrante=greatest(entrante,p_fecha),estado='abierta',cambiado=clock_timestamp(),
    accion_id=coalesce(accion_id,accion),nombre=case when p_nombre='' then nombre else p_nombre end,
    baja=case when p_baja then clock_timestamp() else baja end where id=c.id;
  if p_baja then
    update public.accion_avisos set estado='retenido',motivo='baja',cambiado=clock_timestamp()
      where conversacion=c.id and finalidad='comercial' and estado in ('pendiente','fallido');
  end if;
  return jsonb_build_object('resultado','recibido','id',c.id);
end $$;
-- Los avisos de la red pueden llegar repetidos o desordenados. El estado solo avanza.
create function public.acciones_aviso_estado(p_restaurant uuid,p_proveedor text,p_cuenta text,p_externo text,p_estado text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update public.accion_avisos m set estado=p_estado,motivo=case when p_estado='fallido' then 'rechazo' end,cambiado=clock_timestamp()
    from public.accion_conversaciones c where c.id=m.conversacion and c.restaurant_id=p_restaurant and c.proveedor=p_proveedor and c.cuenta=p_cuenta
    and m.sentido='sale' and m.externo=p_externo and case p_estado when 'fallido' then m.estado='enviado' when 'entregado' then m.estado='enviado' else m.estado in ('enviado','entregado') end;
  return found;
end $$;
create function public.acciones_aviso_turno(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.accion_avisos%rowtype; c public.accion_conversaciones%rowtype; causa text;
begin
  -- Mismo orden que al recibir: primero la conversación. Una baja simultánea entra antes o después, nunca a medias.
  select x.* into c from public.accion_conversaciones x join public.accion_avisos y on y.conversacion=x.id where y.id=p_id for update of x;
  select * into m from public.accion_avisos where id=p_id and estado='pendiente' for update;
  if not found then return null; end if;
  causa:=case when m.finalidad='comercial' and not public.acciones_comercial(c) then case when c.baja is null then 'sin_permiso' else 'baja' end
    when m.finalidad='premio' and not exists(select from public.accion_entregas where restaurant_id=c.restaurant_id and accion_id=m.accion_id and plaza=m.plaza
      and entrada=m.entrada and estado='adjudicada' and limite>clock_timestamp()) then 'premio' end;
  update public.accion_avisos set estado=case when causa is null then 'incierto' else 'retenido' end,motivo=causa,
    intentos=intentos+(causa is null)::int,cambiado=clock_timestamp() where id=p_id returning * into m;
  if causa is not null then return '{"retenido":true}'; end if;
  return jsonb_build_object('proveedor',c.proveedor,'cuenta',c.cuenta,'contacto',c.contacto,'texto',m.texto,'finalidad',m.finalidad,'intentos',m.intentos,
    'entrante',c.entrante,'local',jsonb_build_object('restaurantId',c.restaurant_id,'locationId',c.location_id));
end $$;
create function public.acciones_aviso_paso(p_id uuid,p_desde text,p_intentos integer,p_hacia text,p_externo text default null,p_motivo text default null)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update public.accion_avisos set estado=p_hacia,externo=coalesce(p_externo,externo),motivo=p_motivo,cambiado=clock_timestamp()
    where id=p_id and sentido='sale' and estado=p_desde and intentos=p_intentos and estado in ('incierto','fallido','retenido');
  return found;
end $$;

create function public.acciones_atender(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  roles jsonb:=public.staff_actor(p_restaurant,p_user); c public.accion_conversaciones%rowtype; m public.accion_avisos%rowtype;
  paso text:=p_input->>'paso'; perfil text; sedes text[];
begin
  -- Doble comprobación: la sede debe venir autorizada por el servidor y el puesto se vuelve a leer aquí.
  select coalesce(array_agg(s),'{}') into sedes from jsonb_array_elements_text(p_sites) s where coalesce(roles->>s,roles->>'*','') in ('owner','manager','attention');
  if sedes='{}' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  if paso='lista' then
    return jsonb_build_object('status',200,'ok',true,'items',(select coalesce(jsonb_agg(to_jsonb(x) order by x.estado,x.cambiado desc,x.id),'[]') from (
      select y.id,y.nombre,y.proveedor,y.estado,y.cambiado,y.location_id sede,case when y.asignada=p_user then 'mia' when y.asignada is not null then 'otra' end asignada,
        (select a.datos->>'titulo' from public.acciones a where a.restaurant_id=y.restaurant_id and a.id=y.accion_id) accion,
        (select left(z.texto,140) from public.accion_avisos z where z.conversacion=y.id order by z.fecha desc,z.id limit 1) ultimo,
        (select count(*) from public.accion_avisos z where z.conversacion=y.id and z.finalidad='comercial' and z.estado='pendiente') espera
      from public.accion_conversaciones y where y.restaurant_id=p_restaurant and y.location_id=any(sedes) order by y.estado,y.cambiado desc,y.id limit 100) x));
  end if;
  if paso='pendientes' then
    select coalesce(array_agg(s),'{}') into sedes from unnest(sedes) s where coalesce(roles->>s,roles->>'*','') in ('owner','manager');
    if sedes='{}' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
    return jsonb_build_object('status',200,'ok',true,'ids',(select coalesce(jsonb_agg(id),'[]') from (select z.id from public.accion_avisos z join public.accion_conversaciones y on y.id=z.conversacion
      where y.restaurant_id=p_restaurant and y.location_id=any(sedes) and z.finalidad='comercial' and z.estado='pendiente' order by z.fecha,z.id limit 5) q));
  end if;
  select * into c from public.accion_conversaciones where restaurant_id=p_restaurant and location_id=any(sedes) and id=(p_input->>'id')::uuid for update;
  if not found then return '{"status":404,"ok":false,"reason":"conversacion"}'; end if;
  perfil:=coalesce(roles->>c.location_id,roles->>'*','');
  if paso in ('permiso','baja') or p_input->>'finalidad'='comercial' then
    if perfil not in ('owner','manager') then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  end if;
  if paso='aviso' then
    select * into m from public.accion_avisos where conversacion=c.id and sentido='sale' and id=(p_input->>'aviso')::uuid;
    if not found then return '{"status":404,"ok":false,"reason":"aviso"}'; end if;
    if m.finalidad='comercial' and perfil not in ('owner','manager') then return '{"status":403,"ok":false,"reason":"role"}'; end if;
    return jsonb_build_object('status',200,'ok',true,'aviso',jsonb_build_object('id',m.id,'estado',m.estado,'finalidad',m.finalidad,'intentos',m.intentos,'proveedor',c.proveedor,'cuenta',c.cuenta));
  elsif paso='preparar' then
    if p_input->>'finalidad'='comercial' and not public.acciones_comercial(c) then
      return jsonb_build_object('status',409,'ok',false,'reason',case when c.baja is null then 'sin_permiso' else 'baja' end); end if;
    insert into public.accion_avisos(conversacion,sentido,finalidad,texto,referencia,actor,estado)
      values(c.id,'sale',p_input->>'finalidad',p_input->>'texto',p_input->>'referencia',p_user,'pendiente') on conflict do nothing;
    select * into m from public.accion_avisos where conversacion=c.id and referencia=p_input->>'referencia';
    if m.texto<>p_input->>'texto' then return '{"status":409,"ok":false,"reason":"clave"}'; end if;
    update public.accion_conversaciones set cambiado=clock_timestamp(),asignada=coalesce(asignada,p_user) where id=c.id;
    return jsonb_build_object('status',200,'ok',true,'id',m.id,'estado',m.estado);
  elsif paso='vincular' then
    if p_input->>'accion' is not null and not exists(select from public.acciones where restaurant_id=p_restaurant and location_id=c.location_id and id=(p_input->>'accion')::uuid) then
      return '{"status":404,"ok":false,"reason":"accion"}'; end if;
    update public.accion_conversaciones set accion_id=(p_input->>'accion')::uuid where id=c.id;
  elsif paso='permiso' then update public.accion_conversaciones set permiso=clock_timestamp(),prueba=p_input->>'prueba' where id=c.id;
  elsif paso='baja' then
    update public.accion_conversaciones set baja=clock_timestamp() where id=c.id;
    update public.accion_avisos set estado='retenido',motivo='baja',cambiado=clock_timestamp() where conversacion=c.id and finalidad='comercial' and estado in ('pendiente','fallido');
  elsif paso='asignar' then update public.accion_conversaciones set asignada=p_user where id=c.id;
  elsif paso='soltar' then update public.accion_conversaciones set asignada=null where id=c.id;
  elsif paso in ('resolver','reabrir') then update public.accion_conversaciones set estado=case paso when 'resolver' then 'resuelta' else 'abierta' end where id=c.id;
  elsif paso<>'ver' then return '{"status":422,"ok":false,"reason":"paso"}';
  end if;
  select * into c from public.accion_conversaciones where id=c.id;
  return jsonb_build_object('status',200,'ok',true,'conversacion',jsonb_build_object('id',c.id,'nombre',c.nombre,'proveedor',c.proveedor,'cuenta',c.cuenta,'sede',c.location_id,'estado',c.estado,
    'accionId',c.accion_id,'asignada',case when c.asignada=p_user then 'mia' when c.asignada is not null then 'otra' end,'comercial',public.acciones_comercial(c),'baja',c.baja,'gestiona',perfil in ('owner','manager'),
    'acciones',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'titulo',datos->>'titulo') order by created_at desc),'[]') from (select id,datos,created_at from public.acciones
      where restaurant_id=p_restaurant and location_id=c.location_id and estado not in ('borrador','archivada') order by created_at desc limit 30) a),
    'mensajes',(select coalesce(jsonb_agg(to_jsonb(x) order by fecha,id),'[]') from (select id,sentido,finalidad,texto,estado,motivo,fecha from public.accion_avisos where conversacion=c.id order by fecha desc,id desc limit 100) x)));
end $$;
-- Solo la persona ganadora vigente y solo por la red desde la que participó. Una plaza y entrada, un aviso.
create function public.acciones_premio_aviso(p_restaurant uuid,p_user uuid,p_sites jsonb,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare rechazo jsonb:=public.acciones_gestion(p_restaurant,p_user,p_sites,p_input); a public.acciones%rowtype; p public.accion_entregas%rowtype;
  o public.accion_observaciones%rowtype; c uuid; m public.accion_avisos%rowtype; ref text;
begin
  if rechazo is not null then return rechazo; end if;
  select * into a from public.acciones where restaurant_id=p_restaurant and id=(p_input->>'accionId')::uuid;
  select * into p from public.accion_entregas where restaurant_id=p_restaurant and accion_id=a.id and plaza=(p_input->>'plaza')::int;
  if not found or p.entrada is distinct from (p_input->>'entrada')::uuid then return '{"status":409,"ok":false,"reason":"premio"}'; end if;
  select * into o from public.accion_observaciones where restaurant_id=p_restaurant and accion_id=a.id and id=p.entrada;
  if not found or coalesce(o.original->>'authorId','')='' then return '{"status":409,"ok":false,"reason":"canal"}'; end if;
  ref:=concat_ws('/','premio',a.id,p.plaza,p.entrada);
  select z.* into m from public.accion_avisos z join public.accion_conversaciones y on y.id=z.conversacion where y.restaurant_id=p_restaurant and z.referencia=ref limit 1;
  if m.id is null and p_input ? 'texto' then
    if p.estado<>'adjudicada' or p.limite<=clock_timestamp() then return '{"status":409,"ok":false,"reason":"premio_vencido"}'; end if;
    insert into public.accion_conversaciones(restaurant_id,location_id,accion_id,proveedor,cuenta,contacto,nombre)
      values(p_restaurant,a.location_id,a.id,o.original->>'source',p_input->>'cuenta',o.original->>'authorId',coalesce(o.original->>'alias','')) on conflict do nothing;
    select id into c from public.accion_conversaciones where (restaurant_id,proveedor,cuenta,contacto)=(p_restaurant,o.original->>'source',p_input->>'cuenta',o.original->>'authorId') for update;
    insert into public.accion_avisos(conversacion,sentido,finalidad,texto,referencia,actor,estado,accion_id,plaza,entrada)
      values(c,'sale','premio',p_input->>'texto',ref,p_user,'pendiente',a.id,p.plaza,p.entrada) on conflict do nothing;
    select * into m from public.accion_avisos where conversacion=c and referencia=ref;
    update public.accion_conversaciones set cambiado=clock_timestamp() where id=c;
  end if;
  return jsonb_build_object('status',200,'ok',true,'id',m.id,'estado',m.estado,'motivo',m.motivo,'premio',jsonb_build_object('fuente',o.original->>'source',
    'premio',coalesce(p.premio,a.datos->>'premio'),'referencia',public.acciones_referencia(p.entrada),'limite',p.limite));
end $$;
-- Enlaza un mensaje del formulario con la acción pública desde la que se escribió.
create function public.acciones_consulta(p_restaurant uuid,p_mensaje uuid,p_slug uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
  insert into public.accion_consultas(mensaje,restaurant_id,accion_id) select m.id,a.restaurant_id,a.id from public.contact_messages m join public.acciones a on a.restaurant_id=m.restaurant_id
    where m.restaurant_id=p_restaurant and m.id=p_mensaje and a.slug=p_slug and a.datos ? 'ficha' and a.estado in ('activa','programada') on conflict do nothing;
  return found;
end $$;
create function public.acciones_consultas(p_restaurant uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_object_agg(q.mensaje,jsonb_build_object('id',a.id,'titulo',a.datos->>'titulo','sede',a.location_id)),'{}')
    from public.accion_consultas q join public.acciones a on (a.restaurant_id,a.id)=(q.restaurant_id,q.accion_id) where q.restaurant_id=p_restaurant
$$;
revoke all on function public.acciones_comercial(public.accion_conversaciones) from public,anon,authenticated,service_role;
revoke all on function public.acciones_mensaje_recibir(uuid,text,text,text,text,text,text,text,timestamptz,boolean,uuid),public.acciones_aviso_estado(uuid,text,text,text,text),
  public.acciones_aviso_turno(uuid),public.acciones_aviso_paso(uuid,text,integer,text,text,text),public.acciones_atender(uuid,uuid,jsonb,jsonb),
  public.acciones_premio_aviso(uuid,uuid,jsonb,jsonb),public.acciones_consulta(uuid,uuid,uuid),public.acciones_consultas(uuid) from public,anon,authenticated;
grant execute on function public.acciones_mensaje_recibir(uuid,text,text,text,text,text,text,text,timestamptz,boolean,uuid),public.acciones_aviso_estado(uuid,text,text,text,text),
  public.acciones_aviso_turno(uuid),public.acciones_aviso_paso(uuid,text,integer,text,text,text),public.acciones_atender(uuid,uuid,jsonb,jsonb),
  public.acciones_premio_aviso(uuid,uuid,jsonb,jsonb),public.acciones_consulta(uuid,uuid,uuid),public.acciones_consultas(uuid) to service_role;

-- AR20 · Lo que un local debe antes de apagar Acciones. Solo lectura y solo de las sedes que gestiona quien pregunta.
create function public.acciones_obligaciones(p_restaurant uuid,p_user uuid,p_sites jsonb) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare roles jsonb:=public.staff_actor(p_restaurant,p_user); sedes text[]; ahora timestamptz:=clock_timestamp();
begin
  select coalesce(array_agg(s),'{}') into sedes from jsonb_array_elements_text(p_sites) s where coalesce(roles->>s,roles->>'*','') in ('owner','manager');
  if sedes='{}' then return '{"status":403,"ok":false,"reason":"role"}'; end if;
  return (with a as (select *,coalesce(datos->'juego'->>'modo' in ('ruleta','rasca'),false) inmediata from public.acciones
      where restaurant_id=p_restaurant and location_id=any(sedes) and tipo<>'promo' and estado in ('programada','activa')),
    personas as (select a.id,count(e.id) n from a left join public.accion_revision e on e.restaurant_id=p_restaurant and e.accion_id=a.id and e.estado in ('valida','revision') group by a.id)
    select jsonb_build_object('status',200,'ok',true,'fecha',ahora,
      'premios',(select coalesce(jsonb_agg(jsonb_build_object('accionId',a.id,'titulo',a.titulo,'sede',a.location_id,'zona',a.zona,'plaza',p.plaza,'premio',coalesce(p.premio,a.datos->>'premio'),
        'referencia',public.acciones_referencia(p.entrada),'limite',p.limite,'vencida',p.limite<=ahora,'codigo',p.codigo is not null and p.vence>ahora) order by p.limite,a.id,p.plaza),'[]')
        from public.accion_entregas p join a on a.id=p.accion_id where p.restaurant_id=p_restaurant and p.estado='adjudicada'),
      'sinResolver',(select coalesce(jsonb_agg(jsonb_build_object('accionId',a.id,'titulo',a.titulo,'sede',a.location_id,'personas',n) order by a.fin,a.id),'[]')
        from a join personas using(id) where a.fin<=ahora and not inmediata and not exists(select from public.accion_resoluciones s where s.restaurant_id=p_restaurant and s.accion_id=a.id)),
      'abiertas',(select coalesce(jsonb_agg(jsonb_build_object('accionId',a.id,'titulo',a.titulo,'sede',a.location_id,'fin',a.fin,'zona',a.zona,'personas',n) order by a.fin,a.id),'[]') from a join personas using(id) where a.fin>ahora),
      'anuncios',(select count(*) from public.accion_publicaciones p join public.acciones x on (x.restaurant_id,x.id)=(p.restaurant_id,p.accion_id)
        where p.restaurant_id=p_restaurant and x.location_id=any(sedes) and p.estado in ('programada','incierta')),
      'comerciales',(select count(*) from public.accion_avisos m join public.accion_conversaciones c on c.id=m.conversacion
        where c.restaurant_id=p_restaurant and c.location_id=any(sedes) and m.finalidad='comercial' and m.estado in ('pendiente','incierto'))));
end $$;
revoke all on function public.acciones_obligaciones(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.acciones_obligaciones(uuid,uuid,jsonb) to service_role;

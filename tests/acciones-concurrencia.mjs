// Opcional · necesita pg, initdb y pg_ctl. Crea su propia base en un socket privado, sin TCP.
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID,randomInt} from 'node:crypto';
import assert from 'node:assert/strict';
import pg from 'pg';
const host=await mkdtemp(join(tmpdir(),'ar02-'));
const dir=join(host,'data');
const clients=[];
let up=false;
try{
  execFileSync('initdb',['-D',dir,'--no-locale','-E','UTF8','-U','ensayo','--auth-local=trust','--auth-host=reject']);
  execFileSync('pg_ctl',['-D',dir,'-l',join(host,'prueba.log'),'-o',"-h '' -k "+host,'-w','start']);
  up=true;
  for(let i=0;i<2;i++){
    const c=new pg.Client({host,user:'ensayo',database:'postgres',port:5432,ssl:false});
    await c.connect();
    clients.push(c);
  }
  const [a,b]=clients;
  // Solo las dependencias de la candidata. El resto de migraciones y roles se prueba en acciones-pg.
  await a.query(`
    create role anon; create role authenticated; create role service_role;
    create table public.restaurant_projects(id uuid primary key);
    create table public.restaurant_preview_publications(project_id uuid,draft_version integer);
    create table public.contact_messages(id uuid primary key,restaurant_id uuid);
    create function public.staff_actor(uuid,uuid) returns jsonb language sql as $$select '{"*":"owner"}'::jsonb$$;
  `);
  await a.query(await readFile(new URL('../supabase/candidates/acciones.sql',import.meta.url),'utf8'));
  const r=randomUUID(),u=randomUUID();
  await a.query('insert into public.restaurant_projects values ($1)',[r]);
  await a.query('insert into public.restaurant_preview_publications values ($1,1)',[r]);
  const call=async(c,input)=>(await c.query(`select public.acciones_studio($1,$2,'["local-a"]',$3) as result`,[r,u,input])).rows[0].result;
  const crear={op:'crear',clave:randomUUID(),huella:'uno',carta:1,datos:{tipo:'sorteo',titulo:'Cena',locationId:'local-a',zona:'Europe/Madrid'}};
  const race=async(left,right,submit=call)=>{
    await a.query('begin');
    const first=await submit(a,left);
    const second=submit(b,right);
    try{
      // Comprobar el bloqueo efectivo antes de confirmar la primera escritura.
      for(let i=0;i<100;i++){
        const {rows}=await a.query('select pg_backend_pid()=any(pg_blocking_pids($1)) as espera',[b.processID]);
        if(rows[0].espera)break;
        if(i===99)assert.fail('La segunda conexión no esperó el bloqueo');
        await new Promise(resolve=>setTimeout(resolve,10));
      }
    }finally{await a.query('commit')}
    return [first,await second];
  };
  const [one,two]=await race(crear,crear);
  assert.deepEqual([one.status,two.status],[201,200]);
  assert.equal(one.accionId,two.accionId);
  const edit={...crear,op:'guardar',accionId:one.accionId,revision:1,clave:randomUUID()};
  const [win,lose]=await race(edit,{...edit,clave:randomUUID(),huella:'dos',datos:{...edit.datos,titulo:'Otra'}});
  assert.deepEqual([win.revision,lose.status],[2,409]);
  assert.equal((await a.query('select * from public.accion_eventos')).rowCount,2);
  const id=one.accionId;
  await a.query(`update public.acciones set estado='activa',datos=datos||'{"ficha":{}}',
    inicio=now()-interval '1 hour',fin=now()+interval '1 hour' where id=$1`,[id]);
  const {slug,revision}= (await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1 returning revision,
    (select slug from public.acciones where id=$1) as slug`,[id])).rows[0];
  const entry={version:revision,sede:'local-a',zona:'Europe/Madrid',carta:1,aceptaBases:true,
    clave:randomUUID(),respuesta:'CENA',source:'web',content:'qr'};
  for(const repeat of [true,false]){
    const identity=randomUUID();
    const submit=async(c,body)=>(await c.query('select public.acciones_participar($1,$2,$3,$4) as result',[r,slug,identity,body])).rows[0].result;
    const [x,y]=await race(entry,repeat?entry:{...entry,clave:randomUUID()},submit);
    assert.deepEqual([x.status,y.status],[201,repeat?200:409]);
    if(repeat)assert.equal(x.entradaId,y.entradaId);
  }
  assert.equal((await a.query('select id from public.accion_entradas')).rowCount,2);
  const original={source:'instagram',postId:'p',commentId:'c',authorId:'a',text:'Cena',occurredAt:new Date().toISOString()};
  const page={op:'importar',accionId:id,carta:1,revision,huella:'pagina',clave:randomUUID(),
    datos:{fuente:'instagram',reglas:{},total:1,offset:0,lote:randomUUID(),filas:[{estado:'valida',original}]}};
  const both=await race(page,{...page,clave:randomUUID()});
  assert.deepEqual(both.map(x=>x.status),[200,200]);
  const rows=await a.query('select id from public.accion_observaciones');
  assert.equal(rows.rowCount,1);
  const review={...page,op:'moderar',clave:randomUUID(),huella:'moderar',
    datos:{id:rows.rows[0].id,version:1,estado:'revision',motivo:'Revisar autor'}};
  const decisions=await race(review,{...review,clave:randomUUID()});
  assert.deepEqual(decisions.map(x=>x.status),[200,409]);
  // AR09 · Cierre frente a una moderación en curso, y dos sorteos a la vez con claves distintas.
  await a.query("update public.accion_observaciones set estado='valida' where accion_id=$1",[id]);
  await a.query(`update public.acciones set fin=now()-interval '1 minute',datos=datos||'{"unidades":1,"suplentes":1,"plazoHoras":48}' where id=$1`,[id]);
  await a.query('update public.accion_versiones v set datos=x.datos from public.acciones x where x.id=v.accion_id and x.id=$1',[id]);
  const rpc=name=>async(c,input)=>(await c.query(`select public.${name}($1,$2,'["local-a"]',$3) as result`,[r,u,input])).rows[0].result;
  const cerrar=rpc('acciones_cerrar'),resolver=rpc('acciones_resolver');
  const pedir=(op,extra={})=>({op,accionId:id,carta:1,revision,huella:op,clave:randomUUID(),...extra});
  // La moderación confirma primero: el cierre, que esperaba, ve la entrada en revisión y no cierra.
  const vista=(await a.query('select count(*)::int n from public.accion_decisiones where entrada=$1',[rows.rows[0].id])).rows[0].n;
  const mixta=await race({...review,clave:randomUUID(),datos:{...review.datos,version:vista}},pedir('cerrar'),
    (c,input)=>(input.op==='cerrar'?cerrar:call)(c,input));
  assert.deepEqual(mixta.map(x=>x.reason||x.status),[200,'pendientes']);
  assert.equal((await call(a,{...review,clave:randomUUID(),datos:{...review.datos,version:vista+1,estado:'valida'}})).status,200);
  // El cierre confirma primero: la moderación y la inscripción que esperaban se rechazan.
  const cierres=await race(pedir('cerrar'),pedir('cerrar'),cerrar);
  assert.deepEqual(cierres.map(x=>x.status),[201,200]);
  assert.deepEqual(cierres[0].acta,cierres[1].acta);
  assert.equal((await call(b,{...review,clave:randomUUID(),datos:{...review.datos,version:vista+2}})).reason,'cerrada');
  const {candidatos}=await resolver(a,pedir('resolver'));
  assert.equal(candidatos.length,3);
  const orden=xs=>pedir('resolver',{algoritmo:'prueba',titulares:[xs[0]],reservas:[xs[1]]});
  const fallos=await race(orden(candidatos),orden([...candidatos].reverse()),resolver);
  assert.deepEqual(fallos.map(x=>x.status),[201,200]);
  assert.deepEqual(fallos[0].acta,fallos[1].acta);
  assert.equal(fallos[1].acta.resolucion.titulares[0].id,candidatos[0]);
  assert.equal((await a.query('select 1 from public.accion_resoluciones')).rowCount,1);
  // AR10 · Dos empleados leen el mismo código a la vez. Después, entrega frente a renuncia.
  const premiar=rpc('acciones_premiar'),entregar=rpc('acciones_entregar');
  const mezcla=(c,input)=>(input.locationId?entregar:premiar)(c,input);
  const leer=(codigo,extra={})=>({codigo,locationId:'local-a',confirmar:true,clave:randomUUID(),...extra});
  const huella=x=>x.repeat(64);
  const premio=(op,entrada,extra={})=>pedir(op,{datos:{plaza:1,entrada,motivo:'Prueba',causa:'renuncia'},codigo:huella('a'),...extra});
  const estado=async()=>(await a.query('select estado,entrada,codigo from public.accion_entregas where accion_id=$1',[id])).rows[0];
  assert.equal((await premiar(a,premio('emitir',candidatos[0]))).status,200);
  await a.query('begin');
  const doble=[(await entregar(a,leer(huella('a')))).status];
  await a.query('rollback');   // Una entrega que no se confirma no deja rastro.
  assert.deepEqual([doble[0],(await estado()).estado],[200,'adjudicada']);
  // La renuncia confirma primero: el código que esperaba ya no sirve y asciende la reserva.
  const cruce=await race(premio('sustituir',candidatos[0]),leer(huella('a')),mezcla);
  assert.deepEqual(cruce.map(x=>x.reason||x.status),[200,'codigo']);
  assert.deepEqual(await estado(),{estado:'adjudicada',entrada:candidatos[1],codigo:null});
  assert.equal((await premiar(a,premio('emitir',candidatos[1],{codigo:huella('b')}))).status,200);
  const lecturas=await race(leer(huella('b')),leer(huella('b')),entregar);
  assert.deepEqual(lecturas.map(x=>x.reason||x.status),[200,'entregada']);
  assert.equal((await a.query("select 1 from public.accion_entrega_eventos where tipo='entregada'")).rowCount,1);
  assert.equal((await premiar(b,premio('sustituir',candidatos[1]))).reason,'premio');
  // AR11 · Un voto en curso frenado por otro igual o por el fallo. El fallo espera a los votos empezados.
  const datos={tipo:'concurso',titulo:'Nombre',locationId:'local-a',zona:'Europe/Madrid',unidades:1,suplentes:0,plazoHoras:48,
    jurado:{criterios:[{nombre:'Originalidad',peso:6},{nombre:'Relación',peso:4}],miembros:[u]}};
  const {accionId:mesa}=await call(a,{op:'crear',clave:randomUUID(),huella:'jurado',carta:1,datos});
  await a.query("update public.acciones set estado='activa',inicio=now()-interval '2 hour',fin=now()-interval '1 hour' where id=$1",[mesa]);
  await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1`,[mesa]);
  for(const n of ['Nube','Domingo'])await a.query(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido)
    select restaurant_id,id,revision,gen_random_uuid(),now(),gen_random_uuid()::text,$2,'web','qr' from public.acciones where id=$1`,[mesa,n]);
  const jur=(op,extra={})=>({op,accionId:mesa,carta:1,revision:1,huella:op,clave:randomUUID(),...extra});
  assert.equal((await cerrar(a,jur('cerrar'))).status,201);
  const evaluar=async(c,x)=>(await c.query('select public.acciones_evaluar($1,$2,$3) as result',[r,u,x])).rows[0].result;
  const fallar=rpc('acciones_fallar'),mixto=(c,x)=>(x.op==='fallar'?fallar:evaluar)(c,x);
  const [e1,e2]=(await a.query('select elegibles from public.accion_cierres where accion_id=$1',[mesa])).rows[0].elegibles;
  const voto=(entrada,notas)=>jur('evaluar',{entrada,notas,motivo:'Prueba'});
  const distintos=await race(voto(e1,[8,6]),voto(e1,[1,1]),evaluar);
  assert.deepEqual(distintos.map(x=>x.reason||x.status),[201,'votada']);
  const ultimo=await race(voto(e2,[10,8]),jur('fallar'),mixto);
  assert.deepEqual(ultimo.map(x=>x.status),[201,201]);
  assert.equal(ultimo[1].acta.resolucion.titulares[0].id,e2,'el fallo cuenta el voto que esperaba');
  assert.equal((await evaluar(b,voto(e2,[0,0]))).reason,'votada');
  // AR12: una cuenta, dos pestañas y dos fotos; después, votar y retirar a la vez en los dos órdenes.
  const {accionId:foto}=await call(a,{op:'crear',clave:randomUUID(),huella:'fotos',carta:1,datos:{...datos,ficha:{},formato:'foto',popular:{horas:24}}});
  const [{slug:album}]=(await a.query("update public.acciones set estado='activa',inicio=now()-interval '2 hour',fin=now()-interval '1 hour' where id=$1 returning slug",[foto])).rows;
  await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1`,[foto]);
  const autora=randomUUID(),obras=[];
  for(const quien of [autora,randomUUID()]){
    const [{id:obra}]=(await a.query(`insert into public.accion_obras(restaurant_id,accion_id,identidad,ruta,sha,ancho,alto,bytes,derechos,revisada,revisor)
      values($1,$2,$3,'r/obra/'||gen_random_uuid()||'.jpg',repeat('a',64),800,600,1000,now(),now(),$4) returning id`,[r,foto,quien,u])).rows;
    await a.query(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido,obra)
      select restaurant_id,id,revision,$2,now(),gen_random_uuid()::text,'Foto','web','qr',$3 from public.acciones where id=$1`,[foto,quien,obra]);
    obras.push(obra);
  }
  assert.equal((await cerrar(a,{...jur('cerrar'),accionId:foto})).status,201);
  const publica=async(c,x)=>(await c.query(`select public.${x.retirar?'acciones_obra_retirar':'acciones_apoyar'}($1,$2,$3,$4) as result`,[r,album,x.quien,x.obra])).rows[0].result;
  const apoyos=async()=>(await a.query('select obra from public.accion_apoyos where accion_id=$1',[foto])).rows.map(x=>x.obra);
  const vecina=randomUUID(),otra=randomUUID();
  const pestanas=await race({quien:vecina,obra:obras[0]},{quien:vecina,obra:obras[1]},publica);
  assert.deepEqual(pestanas.map(x=>x.reason||x.status),[201,'votada']);
  assert.deepEqual(await apoyos(),[obras[0]]);
  const baja=await race({quien:otra,obra:obras[0]},{retirar:true,quien:autora,obra:obras[0]},publica);
  assert.deepEqual(baja.map(x=>x.status),[201,200]);
  assert.deepEqual(await apoyos(),[],'retirar borra también el voto que esperaba');
  const dueno=(await a.query('select identidad from public.accion_obras where id=$1',[obras[1]])).rows[0].identidad;
  const tarde=await race({retirar:true,quien:dueno,obra:obras[1]},{quien:otra,obra:obras[1]},publica);
  assert.deepEqual(tarde.map(x=>x.reason||x.status),[200,'obra']);
  // AR14: dos códigos aceptados a la vez y un mismo cobro leído desde dos conexiones con el tope en uno.
  await a.query(`create table public.quotes(restaurant_id uuid,id text,quote jsonb);
    create table public.orders(id uuid primary key default gen_random_uuid(),restaurant_id uuid,quote_id text,customer_user_id uuid,created_at timestamptz default clock_timestamp(),
      cancelled boolean default false,payment text default 'captured',amount_minor int default 100,refunded_minor int default 0)`);
  await a.query("insert into public.quotes values ($1,'q','{\"locationId\":\"local-a\"}')",[r]);
  const {accionId:cita}=await call(a,{op:'crear',clave:randomUUID(),huella:'cita',carta:1,datos:{tipo:'sorteo',titulo:'Cita',locationId:'local-a',zona:'Europe/Madrid',ficha:{},referidos:{maximo:1}}});
  const [{slug:pase}]=(await a.query("update public.acciones set estado='activa',inicio=now()-interval '1 hour',fin=now()+interval '1 hour' where id=$1 returning slug",[cita])).rows;
  await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1`,[cita]);
  const invita=async(c,x)=>(await c.query('select public.acciones_referido($1,$2,$3,$4,$5) as result',[r,pase,x.quien,x.paso,x.codigo||null])).rows[0].result;
  const [anfitriona,vecino,nuevo,siguiente]=[randomUUID(),randomUUID(),randomUUID(),randomUUID()],codigos=[];
  for(const quien of [anfitriona,vecino]){
    await a.query(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido)
      select restaurant_id,id,revision,$2,now(),gen_random_uuid()::text,'Cita','web','qr' from public.acciones where id=$1`,[cita,quien]);
    codigos.push((await invita(a,{quien,paso:'codigo'})).codigo);
  }
  const atribucion=await race({quien:nuevo,paso:'aceptar',codigo:codigos[0]},{quien:nuevo,paso:'aceptar',codigo:codigos[1]},invita);
  assert.deepEqual(atribucion.map(x=>x.reason||x.status),[200,'atribuida']);
  assert.equal((await invita(a,{quien:siguiente,paso:'aceptar',codigo:codigos[0]})).status,200);
  for(const quien of [nuevo,siguiente])await a.query("insert into public.orders(restaurant_id,quote_id,customer_user_id) values ($1,'q',$2)",[r,quien]);
  const lecturas14=await race({quien:nuevo,paso:'mia'},{quien:anfitriona,paso:'mia'},invita);
  assert.deepEqual(lecturas14.map(x=>x.entradas),[1,1]);
  assert.deepEqual((await a.query('select tipo,count(*)::int n from public.accion_meritos where accion_id=$1 group by 1 order by 1',[cita])).rows,[{tipo:'concedida',n:3},{tipo:'tope',n:1}]);
  // AR15: una unidad, cien personas y veinte conexiones reales. Cada una pulsa dos veces a la vez.
  const {accionId:rasca}=await call(a,{op:'crear',clave:randomUUID(),huella:'rasca',carta:1,datos:{tipo:'sorteo',titulo:'Rasca',locationId:'local-a',zona:'Europe/Madrid',ficha:{},plazoHoras:48,
    juego:{modo:'rasca',jugadas:100,premios:[{nombre:'Cena',unidades:1}]}}});
  const [{slug:boleto}]=(await a.query("update public.acciones set estado='activa',inicio=now()-interval '1 hour',fin=now()+interval '1 hour' where id=$1 returning slug",[rasca])).rows;
  await a.query(`insert into public.accion_versiones(restaurant_id,accion_id,revision,datos,carta)
    select restaurant_id,id,revision,datos,1 from public.acciones where id=$1`,[rasca]);
  const jugadores=(await a.query(`insert into public.accion_entradas(restaurant_id,accion_id,revision,identidad,fecha,clave,respuesta,origen,contenido)
    select restaurant_id,id,revision,gen_random_uuid(),now(),gen_random_uuid()::text,'rasca','web','qr' from public.acciones,generate_series(1,100) where id=$1 returning identidad`,[rasca])).rows.map(x=>x.identidad);
  const red=new pg.Pool({host,user:'ensayo',database:'postgres',port:5432,ssl:false,max:20});
  const jugadas=await Promise.all([...jugadores,...jugadores].map(async x=>[x,(await red.query('select public.acciones_jugar($1,$2,$3,$4) as r',[r,boleto,x,String(randomInt(2**47))])).rows[0].r]));
  await red.end();
  const salio=new Map();
  for(const [x,{ok,jugada}] of jugadas){
    assert.equal(ok,true);
    if(salio.has(x))assert.deepEqual(jugada,salio.get(x));else salio.set(x,jugada);
  }
  assert.equal([...salio.values()].filter(j=>j.premio==='Cena').length,1);
  const [saldo]=(await a.query(`select (select quedan from public.accion_existencias where accion_id=$1) quedan,(select count(*)::int from public.accion_jugadas where accion_id=$1) hechas,
    (select count(*)::int from public.accion_entregas where accion_id=$1) entregas`,[rasca])).rows;
  assert.deepEqual(saldo,{quedan:0,hechas:100,entregas:1});
  // AR19: la baja y la salida de la cola a la vez. Gana la primera que toma la conversación; nunca sale algo después de la baja.
  const [{id:charla}]=(await a.query(`insert into public.accion_conversaciones(restaurant_id,location_id,proveedor,cuenta,contacto,permiso,prueba)
    values($1,'local-a','ficticia','c','p',now(),'x') returning id`,[r])).rows;
  const enCola=async ref=>(await a.query(`insert into public.accion_avisos(conversacion,sentido,finalidad,texto,referencia,estado) values($1,'sale','comercial','Menú',$2,'pendiente') returning id`,[charla,ref])).rows[0].id;
  const turno=async(c,id)=>(await c.query('select public.acciones_aviso_turno($1) r',[id])).rows[0].r;
  const recibe=async(c,[externo,baja])=>(await c.query(`select public.acciones_mensaje_recibir($1,'local-a','ficticia','c','p','',$2,'baja',now(),$3) r`,[r,externo,baja])).rows[0].r;
  const paso=(c,x)=>Array.isArray(x)?recibe(c,x):turno(c,x);
  const cola1=await enCola('1');
  const [,frenado]=await race(['e1',true],cola1,paso);
  assert.equal(frenado,null,'la baja llegó antes y ya la detuvo');
  await a.query('update public.accion_conversaciones set permiso=clock_timestamp() where id=$1',[charla]);
  const cola2=await enCola('2'),[sale]=await race(cola2,['e2',true],paso);
  assert.equal(sale.finalidad,'comercial');
  const [doble1,doble2]=await race(['e3',false],['e3',false],paso);
  assert.deepEqual([doble1.resultado,doble2.resultado,doble1.id],['recibido','repetido',doble2.id]);
  console.log('PASS AR19 · baja frente a salida de la cola y aviso repetido, con dos conexiones');
  console.log('PASS AR15 · doscientas pulsaciones en veinte conexiones, cien jugadas y una concesión');
  console.log('PASS AR14 · una sola atribución y un solo mérito por pedido y persona con dos conexiones');
  console.log('PASS AR12 · un voto por cuenta desde dos pestañas y ninguna foto retirada conserva votos');
  console.log('PASS AR11 · un voto por persona y el fallo espera a los votos en curso, con dos conexiones');
  console.log('PASS AR10 · dos lecturas simultáneas, una entrega; renuncia frente a entrega sin doble premio');
  console.log('PASS AR09 · cierre frente a moderación, un solo cierre y un solo sorteo con dos conexiones');
  console.log('PASS AR08 · lote concurrente único y decisión obsoleta bloqueada');
  console.log('PASS AR07 · dos conexiones, mismo recibo y conflicto de otra clave');
  console.log('PASS Dos conexiones · espera real, una creación, una edición y un conflicto');
}finally{
  await Promise.all(clients.map(c=>c.end()));
  if(up)execFileSync('pg_ctl',['-D',dir,'-m','fast','-w','stop']);
  await rm(host,{recursive:true,force:true});
}

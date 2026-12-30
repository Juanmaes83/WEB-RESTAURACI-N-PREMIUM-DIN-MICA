// AR11 · Pesos, voto único y secreto, empates, fallo sin azar y entrega común con AR10.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {media,validarVoto} from '../commerce/acciones-jurado.mjs';
import {setUserResolver} from '../server/commerce-http.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,manager,other,sql,post,http,quotes,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST=process.env.ACCIONES_PARTICIPAR_TEST='1';
const {crear,vencer}=prepararSorteo(env);
const cocina=randomUUID();
const criterios=[{nombre:'Originalidad',peso:6},{nombre:'Relación con el postre',peso:4}];
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
try{
  await sql('insert into auth.users(id) values ($1)',[cocina]);
  await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a','kitchen')",[R1,cocina]);
  const concurso=(nombres,x={},vencida)=>crear(nombres,{tipo:'concurso',titulo:'Pon nombre al postre',criterios:'Ingenio y relación',
    unidades:1,suplentes:1,jurado:{criterios,miembros:[owner,cocina]},...x},vencida);
  const mesa=(ref,user,offset)=>post('candidaturas',{accionId:ref.accionId,...(offset?{datos:{offset}}:{})},user);
  const votar=(ref,user,entrada,notas,x={})=>post('evaluar',{...ref,datos:{entrada,notas,motivo:'Encaja con el plato',...x}},user);
  const fallar=(ref,desempate,x={},user=owner)=>post('fallar',{...ref,datos:desempate?{desempate}:{},...x},user);
  const acta=async ref=>(await post('ver',{accionId:ref.accionId})).acta;
  const ids=async ref=>(await mesa(ref,owner)).candidaturas.map(c=>c.id);

  // Activación: pesos, jurado y personas de la sede.
  for(const jurado of [undefined,{criterios,miembros:[]},{criterios:[{nombre:'Sabor',peso:9}],miembros:[owner]},{criterios,miembros:[owner,other]}])
    await assert.rejects(concurso([],{jurado}),/activar jurado/);
  const ref=await concurso(['Ana','Luis','Eva']);
  igual(await mesa(ref,owner),403,'jurado');   // Sin cierre todavía no hay candidaturas fijas.
  assert.equal((await post('cerrar',ref)).status,201);
  igual(await post('resolver',ref),409,'metodo');

  // Cocina no ve Acciones, pero sí su mesa. Quien no es jurado, no.
  const lista=await post('listar',{},cocina);
  assert.deepEqual([lista.items,lista.sedes,lista.mesas.map(m=>[m.titulo,m.total,m.hechos])],[[],[],[['Pon nombre al postre',3,0]]]);
  assert.deepEqual((await post('listar',{},editor)).mesas,[]);
  for(const u of [editor,manager,other])igual(await mesa(ref,u),403,'jurado');
  igual(await post('candidaturas',{accionId:ref.accionId,restaurantId:R2},owner),403,'jurado');
  const vista=await mesa(ref,cocina);
  assert.deepEqual(Object.keys(vista.candidaturas[0]).sort(),['id','referencia','respuesta','voto']);
  assert.ok(!/Ana|Luis|Eva/.test(JSON.stringify(vista)),'el jurado no ve nombres');
  const [A,B,C]=vista.candidaturas.map(c=>c.id);
  igual(await votar(ref,manager,A,[8,6]),403,'jurado');
  for(const [notas,x] of [[[8]],[[8,11]],[[8,-1]],[[8,6.5]],[[8,'6']],[[8,6],{motivo:' '}],[[8,6],{entrada:randomUUID()}]])
    igual(await votar(ref,owner,A,notas,x),422,'voto');
  assert.equal(validarVoto({entrada:A,notas:[8,6],motivo:'x'.repeat(501)}),null);
  console.log('PASS AR11 · jurado de la sede, pesos, mesa sin nombres y notas válidas');

  // Caso del maestro: (8,6) y (10,8) → 8,2.
  assert.equal((await votar(ref,owner,A,[8,6])).status,201);
  assert.equal((await votar(ref,owner,A,[8,6])).status,200,'repetir el mismo voto no crea otro');
  igual(await votar(ref,owner,A,[9,6]),409,'votada');
  assert.equal((await mesa(ref,cocina)).candidaturas[0].voto,null,'no se ven votos de otros');
  igual(await fallar(ref),409,'votos');
  assert.deepEqual((await acta(ref)).votacion.map(v=>v.hechos).sort(),[0,1]);
  assert.ok(!('puntos' in (await acta(ref))));
  for(const [u,e,n] of [[cocina,A,[10,8]],[owner,B,[7,7]],[cocina,B,[7,7]],[owner,C,[1,2]]])assert.equal((await votar(ref,u,e,n)).status,201);
  const falta=await fallar(ref);
  assert.deepEqual([falta.reason,falta.faltan],['votos',1]);
  assert.equal((await votar(ref,cocina,C,[0,10])).status,201);
  igual(await fallar(ref,undefined,{},editor),403,'role');
  igual(await fallar(ref,undefined,{},cocina),403,'role');
  igual(await fallar(ref,{orden:[A,B],motivo:'x'}),422,'desempate');
  const clave=randomUUID();
  const fallo=await fallar(ref,undefined,{clave});
  assert.equal(fallo.status,201);
  const r=fallo.acta.resolucion;
  assert.deepEqual([r.metodo,r.titulares[0].id,r.reservas[0].id,r.detalle.desempate],['jurado',A,B,null]);
  assert.deepEqual(r.detalle.puntos.map(p=>p.puntos),[164,140,54]);
  assert.equal(media(r.detalle.puntos[0].puntos,r.detalle.jurados),8.2);
  assert.deepEqual((await fallar(ref,undefined,{clave})).acta,fallo.acta);
  assert.deepEqual((await fallar(ref)).acta,fallo.acta);
  // Tras resolver no cambia ningún voto, tampoco desde la base.
  igual(await votar(ref,owner,A,[0,0]),409,'votada');
  assert.equal((await votar(ref,owner,A,[8,6])).status,200);
  await assert.rejects(sql('update public.accion_votos set notas=array[0,0]'),/acta inmutable/);
  igual(await mesa(ref,cocina),403,'jurado');
  // Entrega común de AR10.
  const [premio]=(await post('ver',{accionId:ref.accionId})).premios;
  assert.equal(premio.entrada.id,A);
  const {codigo}=await post('emitir',{...ref,datos:{plaza:1,entrada:A,motivo:'Cuenta comprobada'}});
  assert.equal((await post('entregar',{datos:{codigo,locationId:'local-a',confirmar:true}})).status,200);
  console.log('PASS AR11 · 8,2 exacto, voto único, fallo único y entrega de AR10');

  // Empates: primero la originalidad. Si persiste, decisión con motivo.
  const doble=await concurso(['Ana','Luis','Eva'],{jurado:{criterios,miembros:[owner]}});
  await post('cerrar',doble);
  const [x,y,z]=await ids(doble);
  await votar(doble,owner,x,[6,9]);await votar(doble,owner,y,[8,6]);await votar(doble,owner,z,[8,6]);   // 72, 72 y 72
  const empate=await fallar(doble);
  assert.deepEqual([empate.reason,empate.empatadas.map(e=>e.id).sort()],['empate',[y,z].sort()],'x pierde por originalidad');
  igual(await fallar(doble,{orden:[y,z],motivo:' '}),422,'desempate');
  for(const orden of [[y],[y,x],[y,y],[x,y,z]])igual(await fallar(doble,{orden,motivo:'Mejor nombre'}),422,'desempate');
  const decidido=await fallar(doble,{orden:[z,y],motivo:'Se recuerda mejor'});
  assert.deepEqual([decidido.acta.resolucion.titulares[0].id,decidido.acta.resolucion.reservas[0].id],[z,y]);
  assert.equal(decidido.acta.resolucion.detalle.desempate.motivo,'Se recuerda mejor');
  // Un empate fuera de los puestos con premio o reserva no bloquea.
  const lejos=await concurso(['Ana','Luis','Eva','Paz'],{jurado:{criterios,miembros:[owner]}});
  await post('cerrar',lejos);
  const n=await ids(lejos);
  for(const [i,v] of [[0,[10,10]],[1,[9,9]],[2,[1,1]],[3,[1,1]]])await votar(lejos,owner,n[i],v);
  assert.equal((await fallar(lejos)).status,201);
  // Falta de cupo.
  const corto=await concurso(['Ana']);
  await post('cerrar',corto);
  assert.equal((await fallar(corto)).reason,'cupo_insuficiente');
  // Más de una página.
  const largo=await concurso(Array.from({length:30},(_,i)=>'p'+i),{jurado:{criterios,miembros:[owner]}});
  await post('cerrar',largo);
  const p1=await mesa(largo,owner),p2=await mesa(largo,owner,p1.siguiente);
  assert.deepEqual([p1.siguiente,p2.siguiente,new Set([...p1.candidaturas,...p2.candidaturas].map(c=>c.id)).size],[25,null,30]);
  console.log('PASS AR11 · empate motivado, falta de cupo y varias páginas');

  // Quien juzga no compite. Quien deja la sede ya no vota.
  const ficha={organizador:'Casa',requisitos:'Mayores',privacidad:'Solo concurso',contacto:'Recepción',resolucion:'Jurado',reclamacion:'En persona'};
  const web=await concurso([],{ficha,suplentes:0},false);
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[web.accionId]);
  const publica=await quotes({action:'acciones-ficha',restaurantId:R1,slug});
  assert.deepEqual(publica.ficha.jurado,{criterios,personas:2});
  assert.ok(![owner,cocina].some(u=>JSON.stringify(publica).includes(u)),'quién juzga no sale en la web');
  setUserResolver(async id=>id?{id,email:'q@example.invalid',emailVerified:true}:null);
  for(const u of [cocina,other])
    assert.equal((await http({action:'acciones-participar',restaurantId:R1,slug,version:2,aceptaBases:true,respuesta:'Nube',origen:{source:'web',content:'qr'},clave:randomUUID()},u)).status,201);
  await vencer(web.accionId);
  igual(await post('cerrar',web),409,'jurado_participa');
  const [{id:propia}]=await sql('select id from public.accion_entradas where identidad=$1',[cocina]);
  assert.equal((await post('moderar',{...web,datos:{id:propia,version:0,estado:'rechazada',motivo:'Es jurado'}})).status,200);
  assert.equal((await post('cerrar',web)).status,201);
  const [unica]=await ids(web);
  await sql('delete from public.staff_roles where user_id=$1',[cocina]);
  igual(await votar(web,cocina,unica,[5,5]),403,'jurado');
  assert.equal((await votar(web,owner,unica,[5,5])).status,201);
  igual(await fallar(web),409,'votos');
  assert.equal((await post('cancelar',{...web,datos:{motivo:'El jurado no puede terminar'}})).status,200);
  console.log('PASS AR11 · incompatibilidad, baja de un jurado, página para tus clientes sin identidades y salida por cancelación');

  const {equipo}=await post('listar',{},manager);
  assert.deepEqual(equipo.map(e=>e.id).sort(),[editor,manager].sort());
  assert.deepEqual((await post('listar',{},editor)).equipo,[]);
  for(const f of ['../server/acciones-jurado.mjs','../commerce/acciones-jurado.mjs'])
    assert.ok(!/random/i.test(await readFile(new URL(f,import.meta.url),'utf8')));
  delete process.env.ACCIONES_TEST;
  for(const op of ['candidaturas','evaluar','fallar'])igual(await post(op,{...ref,datos:{}}),404,'apagado');
  const [{malas}]=await sql(`select count(*)::int malas from pg_proc where pronamespace='public'::regnamespace
    and proname in ('acciones_candidaturas','acciones_evaluar','acciones_fallar','acciones_puntos')
    and (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute') or not 'search_path=""'=any(proconfig))`);
  const [tabla]=await sql("select relrowsecurity rls,has_table_privilege('service_role',oid,'select') lee from pg_class where relname='accion_votos'");
  assert.deepEqual([malas,tabla],[0,{rls:true,lee:false}]);
  console.log('PASS AR11 · equipo por sede, sin azar, apagado, RLS y funciones privadas');
}finally{await close()}

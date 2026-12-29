import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {ALGORITMO,elegir} from '../server/acciones-sorteo.mjs';

// Selección pura. El azar determinista existe solo en este bloque.
const cinco=['a','b','c','d','e'];
assert.deepEqual(elegir(cinco,1,2,()=>4),{titulares:['e'],reservas:['a','b']});
assert.deepEqual(elegir(cinco,1,2,i=>i),{titulares:['a'],reservas:['b','c']});
const rangos=[];
elegir(cinco,2,3,(i,fin)=>(rangos.push([i,fin]),i));
assert.deepEqual(rangos,[[0,5],[1,5],[2,5],[3,5],[4,5]]);
assert.deepEqual(cinco,['a','b','c','d','e'],'no altera la lista recibida');
for(const args of [[[],1,0],[cinco,5,1],[['a','a','b'],1,1],[cinco,0,1],[cinco,1,-1],[cinco,1.5,0],[null,1,0]])
  assert.throws(()=>elegir(...args),RangeError);
// Uniformidad en cada puesto. Con 20 000 tiradas, ±400 supera siete desviaciones típicas.
const cuentas=[0,1,2].map(()=>Object.fromEntries(cinco.map(x=>[x,0])));
for(let i=0;i<20000;i++){
  const {titulares,reservas}=elegir(cinco,1,2);
  [...titulares,...reservas].forEach((x,puesto)=>cuentas[puesto][x]++);
}
for(const puesto of cuentas)for(const n of Object.values(puesto))assert.ok(Math.abs(n-4000)<400,JSON.stringify(cuentas));
console.log('PASS AR09 · Fisher-Yates parcial, límites, lista sin repetidos y reparto uniforme');

const env=await entornoAcciones();
const {R1,R2,owner,editor,manager,other,sql,post,rpc,exec,close}=env;
const registro=[],consola={};
for(const k of ['log','info','warn','error'])consola[k]=console[k];
try{
  process.env.ACCIONES_TEST='1';
  const {crear,importar,filas,vencer,contar}=prepararSorteo(env);
  const cerrar=(ref,user=owner,r=R1,extra={})=>post('cerrar',{...ref,...extra},user,r);
  const resolver=(ref,user=owner,r=R1,extra={})=>post('resolver',{...ref,...extra},user,r);
  const ver=(ref,user=owner)=>post('ver',{accionId:ref.accionId},user);

  // Plazo, importaciones y revisiones.
  const abierta=await crear(['Ana'],{},false);
  assert.equal((await cerrar(abierta)).reason,'plazo');
  assert.equal((await resolver(abierta)).reason,'abierta');
  const parcial=await crear();
  assert.equal((await importar(parcial,filas(['Ana']),{total:3})).status,200);
  assert.deepEqual([(await cerrar(parcial)).status,(await cerrar(parcial)).reason],[409,'importacion']);
  const dudosa=await crear(['Ana','Luis','Eva']);
  assert.equal((await importar(dudosa,filas(['X'],{authorId:''}))).status,200);
  assert.equal((await cerrar(dudosa)).reason,'pendientes');
  assert.equal(await contar('accion_cierres'),0);
  const pendiente=(await post('entradas',dudosa)).items.find(x=>x.estado==='revision');
  assert.equal((await post('moderar',{...dudosa,datos:{id:pendiente.id,version:pendiente.version,estado:'rechazada',motivo:'Sin autor'}})).status,200);
  assert.equal((await cerrar(dudosa)).status,201);
  console.log('PASS AR09 · el plazo abierto, un lote incompleto y una revisión pendiente bloquean el cierre');

  // Cinco participantes, un premio y dos suplentes.
  const ref=await crear(['Ana','Luis','Eva','Paz','Leo']);
  await importar(ref,filas(['Ana'],{commentId:'repetida',occurredAt:'2025-02-02T00:00:00Z'}));
  assert.equal((await ver(ref)).acta,null);
  // Permisos y ámbito.
  assert.equal((await cerrar(ref,editor)).status,403);
  assert.equal((await resolver(ref,editor)).status,403);
  assert.equal((await cerrar(ref,null)).status,401);
  assert.equal((await cerrar(ref,other)).status,403);
  for(const op of [cerrar,resolver])assert.equal((await op(ref,owner,R2)).status,404);
  const ajena=await crear(['Ana','Luis','Eva'],{locationId:'local-b'});
  for(const op of [cerrar,resolver])assert.equal((await op(ajena,manager)).status,404);
  // El cuerpo no puede aportar lista ni ganadores.
  assert.equal((await cerrar(ref,owner,R1,{datos:{elegibles:[]}})).status,422);
  assert.equal((await resolver(ref,owner,R1,{datos:{titulares:[randomUUID()]}})).status,422);
  assert.equal((await cerrar({...ref,revision:1})).status,409);

  const claveCierre=randomUUID();
  const cierre=await cerrar(ref,manager,R1,{clave:claveCierre});
  assert.equal(cierre.status,201);
  assert.deepEqual([cierre.acta.total,cierre.acta.unidades,cierre.acta.suplentes,cierre.acta.resolucion],[5,1,2,null]);
  assert.deepEqual(cierre.acta.recuentos,{valida:5,duplicada:1});
  assert.equal(cierre.acta.cerradaPor,manager);
  const validas=(await sql("select id from public.accion_revision where accion_id=$1 and estado='valida' order by id",[ref.accionId])).map(x=>x.id);
  const [fila]=await sql('select elegibles from public.accion_cierres where accion_id=$1',[ref.accionId]);
  assert.deepEqual(fila.elegibles,validas);
  assert.equal(cierre.acta.huella,createHash('sha256').update(validas.join('\n')).digest('hex'));
  assert.ok(!JSON.stringify(cierre).includes(validas[0]),'el cierre no reparte la lista');
  assert.deepEqual((await cerrar(ref,manager,R1,{clave:claveCierre})).acta,cierre.acta);
  assert.deepEqual((await cerrar(ref)).acta,cierre.acta);
  // Nada entra ni cambia después.
  assert.equal((await importar(ref,filas(['Tarde']))).reason,'cerrada');
  const una=(await post('entradas',ref)).items.find(x=>x.estado==='valida');
  assert.equal((await post('moderar',{...ref,datos:{id:una.id,version:una.version,estado:'rechazada',motivo:'Tarde'}})).reason,'cerrada');
  // Aunque alguien moviera la fecha, la inscripción sigue cerrada.
  await sql(`update public.acciones set fin='2098-01-01',datos=datos||'{"ficha":{}}' where id=$1`,[ref.accionId]);
  await sql(`update public.accion_versiones v set datos=a.datos from public.acciones a where a.id=v.accion_id and a.id=$1`,[ref.accionId]);
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[ref.accionId]);
  const alta=await rpc('acciones_participar',{p_restaurant:R1,p_slug:slug,p_user:randomUUID(),p_input:{version:2,sede:'local-a',
    zona:'Europe/Madrid',carta:7,aceptaBases:true,clave:randomUUID(),respuesta:'Cena',source:'web',content:'qr'}});
  assert.deepEqual([alta.status,alta.reason],[409,'plazo']);
  await vencer(ref.accionId);
  console.log('PASS AR09 · permisos, sede, restaurante, lista fija y bloqueo posterior al cierre');

  // La base no acepta un resultado que no salga de la lista cerrada.
  const base={op:'resolver',accionId:ref.accionId,revision:2,carta:7,huella:'directa',algoritmo:ALGORITMO};
  const directa=x=>rpc('acciones_resolver',{p_restaurant:R1,p_user:owner,p_sites:['local-a'],p_input:{...base,clave:randomUUID(),...x}});
  for(const x of [{titulares:[randomUUID()],reservas:validas.slice(0,2)},{titulares:[validas[0]],reservas:[validas[0],validas[1]]},
    {titulares:validas.slice(0,2),reservas:[validas[2]]},{titulares:[validas[0]],reservas:[validas[1]]}])
    assert.deepEqual([(await directa(x)).status,(await directa(x)).reason],[422,'sorteo']);
  assert.equal(await contar('accion_resoluciones'),0);

  // Dos solicitudes a la vez, y ningún candidato en consola ni en la respuesta.
  for(const k of Object.keys(consola))console[k]=(...a)=>registro.push(a.join(' '));
  const clave=randomUUID();
  const par=await Promise.all([resolver(ref,owner,R1,{clave}),resolver(ref,manager)]);
  Object.assign(console,consola);
  assert.deepEqual(registro,[]);
  assert.deepEqual(par.map(x=>x.status).sort(),[200,201]);
  assert.deepEqual(par[0].acta,par[1].acta);
  for(const x of par)assert.deepEqual(Object.keys(x).sort(),['acta','ok','status']);
  const acta=par[0].acta,{titulares,reservas}=acta.resolucion;
  assert.deepEqual([titulares.length,reservas.length],[1,2]);
  const ids=[...titulares,...reservas].map(x=>x.id);
  assert.equal(new Set(ids).size,3);
  assert.ok(ids.every(x=>validas.includes(x)));
  assert.deepEqual([acta.resolucion.metodo,acta.resolucion.algoritmo],['sorteo',ALGORITMO]);
  assert.ok([owner,manager].includes(acta.resolucion.actor));
  assert.ok(titulares[0].alias);
  // Otra clave, la misma clave y recargar devuelven la misma acta.
  for(const x of [await resolver(ref),await resolver(ref,owner,R1,{clave}),await cerrar(ref),await ver(ref),await ver(ref,manager)])
    assert.deepEqual([x.status,x.acta],[200,acta]);
  assert.equal(await contar('accion_resoluciones'),1);
  assert.equal((await ver(ref,editor)).acta,undefined);
  assert.equal((await rpc('acciones_ficha',{p_restaurant:R1,p_slug:slug})).acta,undefined);
  // Definitivo también frente a cancelar, archivar o reescribir.
  assert.equal((await post('cancelar',{...ref,datos:{motivo:'Repetir'}})).status,409);
  assert.equal((await post('archivar',ref)).status,409);
  for(const t of ['accion_cierres','accion_resoluciones'])
    await assert.rejects(sql(`update public.${t} set actor=$1`,[other]),/acta inmutable/);
  console.log('PASS AR09 · tres identificadores distintos, una sola acta entre solicitudes, claves y recargas');

  // Falta de cupo y lista vacía.
  for(const nombres of [[],['Ana','Luis']]){
    const corta=await crear(nombres),k=randomUUID();
    assert.equal((await cerrar(corta)).acta.total,nombres.length);
    for(let i=0;i<2;i++){
      const r=await resolver(corta,owner,R1,{clave:k});
      assert.deepEqual([r.status,r.reason,r.disponibles,r.unidades,r.suplentes],[409,'cupo_insuficiente',nombres.length,1,2]);
      assert.ok(!r.acta&&!r.candidatos);
    }
    const [c]=await sql("select actor,respuesta from public.accion_operaciones where accion_id=$1 and op='resolver'",[corta.accionId]);
    assert.deepEqual([c.actor,c.respuesta.reason,!!c.respuesta.fecha],[owner,'cupo_insuficiente',true]);
    assert.equal((await post('cancelar',{...corta,datos:{motivo:'Falta de participantes'}})).status,200);
    assert.equal((await resolver({...corta,revision:3})).reason,'estado');
    const fin=await ver(corta);
    assert.deepEqual([fin.resultado.estado,fin.acta.total,fin.acta.resolucion],['cancelada',nombres.length,null]);
    assert.equal((await post('archivar',{...corta,revision:3})).status,200);
  }
  assert.equal(await contar('accion_resoluciones'),1);
  // Un concurso comparte el cierre, nunca el sorteo.
  const jurado=await crear(['Ana','Luis','Eva'],{tipo:'concurso',criterios:'Sabor',jurado:{criterios:[{nombre:'Sabor',peso:10}],miembros:[owner]}});
  assert.equal((await cerrar(jurado)).status,201);
  assert.equal((await resolver(jurado)).reason,'metodo');
  console.log('PASS AR09 · lista vacía o insuficiente sin premios, con constancia, cancelación y archivo');

  // Puertas y privilegios.
  for(const t of ['accion_cierres','accion_resoluciones']){
    const [x]=await sql(`select relrowsecurity rls,has_table_privilege('anon',oid,'select') a,has_table_privilege('authenticated',oid,'select') b,
      has_table_privilege('service_role',oid,'select') c from pg_class where oid=('public.'||$1)::regclass`,[t]);
    assert.deepEqual(x,{rls:true,a:false,b:false,c:false});
  }
  const funciones=await sql(`select proname n,prosecdef d,proconfig::text c,has_function_privilege('anon',oid,'execute') a,
    has_function_privilege('authenticated',oid,'execute') u,has_function_privilege('service_role',oid,'execute') s from pg_proc
    where proname in ('acciones_cerrar','acciones_resolver','acciones_acta','acciones_gestion','acciones_inmutable') order by 1`);
  assert.equal(funciones.length,5);
  for(const f of funciones){
    const publica=['acciones_cerrar','acciones_resolver'].includes(f.n);
    assert.deepEqual([f.d,f.a,f.u,f.s],[publica,false,false,publica],f.n);
    assert.match(f.c,/search_path=/);
  }
  await exec('set role service_role');
  try{await assert.rejects(sql('select 1 from public.accion_cierres'),/permission denied/)}finally{await exec('reset role')}
  const {accionesStudio}=await import('../server/acciones.mjs');
  process.env.VERCEL_ENV='production';
  for(const op of ['cerrar','resolver'])assert.equal((await accionesStudio({body:{op,...ref},user:{id:owner}})).status,404);
  process.env.VERCEL_ENV='preview';process.env.ACCIONES_TEST='0';
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,ref)).status,404);
  process.env.ACCIONES_TEST='1';
  console.log('PASS AR09 · RLS, funciones privadas y puerta cerrada en producción');
}finally{Object.assign(console,consola);await close()}

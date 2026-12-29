// AR16 · Lectura por páginas: repetidos, caída, reanudación, esperas, permisos y titularidad. Fuente simulada y sin red.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {guion,restaurar,comentario,pagina,reglas} from './support/acciones-fuentes.mjs';
import {cuestionario,ruleta} from './support/acciones-juego.mjs';
import {ficha} from './support/acciones-referidos.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,post,sql,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_JUEGO_TEST','ACCIONES_FUENTES_TEST'])process.env[k]='1';
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
try{
  const {crear,vencer}=prepararSorteo(env);
  const fuente=async a=>{const r=await post('fuentes',{accionId:a.accionId});assert.equal(r.status,200);const c=r.proveedores[0].cuentas[0];
    return {proveedor:'ficticia',cuenta:c.id,publicacion:c.publicaciones[0].id,reglas}};
  const leer=(a,datos,quien,clave=randomUUID())=>post('leer',{...a,datos,clave},quien);
  const ultima=r=>{assert.equal(r.status,200,JSON.stringify(r));return r.lecturas.at(-1)};
  const total=async a=>(await sql('select count(*)::int n from public.accion_observaciones where accion_id=$1',[a.accionId]))[0].n;

  // Dos páginas con un comentario repetido. La segunda cae, se reanuda y el recuento es el mismo.
  const a=await crear([],{suplentes:0},false),f=await fuente(a);
  let caida=true;
  const llamadas=guion({'':pagina([1,2,3],'dos'),dos:()=>{if(caida)throw Error('secreto-del-proveedor');return pagina([3,4])}});
  const primera=await leer(a,f);
  assert.deepEqual([ultima(primera).completa,ultima(primera).leidas],[false,3]);
  assert.ok(!JSON.stringify(primera).includes('dos'),'el cursor no sale al navegador');
  const rota=await leer(a,f);
  assert.deepEqual([ultima(rota).completa,ultima(rota).fallo,ultima(rota).leidas],[false,'red',3]);
  assert.ok(!JSON.stringify(rota).includes('secreto'));
  await sql("update public.acciones set fin=now()+interval '1 second' where id=$1",[a.accionId]);
  assert.equal((await post('entradas',{...a,datos:{}})).revisadas,false);
  await vencer(a.accionId);
  await sql("update public.accion_lotes set corte='2025-03-01T09:00Z' where accion_id=$1",[a.accionId]);
  igual(await post('cerrar',a),409,'importacion');
  caida=false;
  const fin=ultima(await leer(a,f));
  assert.deepEqual([fin.completa,fin.final,fin.leidas,fin.repetidas,fin.fallo],[true,true,4,1,null]);
  assert.equal(await total(a),4);
  assert.deepEqual(llamadas.map(x=>x.cursor),[null,'dos','dos'],'reanuda en la página que falló');
  // Terminada la lectura hasta el final del plazo, repetir no vuelve a llamar ni a contar.
  assert.equal(ultima(await leer(a,f)).leidas,4);
  assert.equal(llamadas.length,3);
  assert.equal((await post('cerrar',a)).acta.total,4);
  igual(await leer(a,f),409,'cerrada');
  console.log('PASS AR16 · un comentario repetido, caída en la segunda página, cierre bloqueado y reanudación');

  // Leída antes de terminar el plazo, falta la última parte y no se puede cerrar.
  const b=await crear([],{suplentes:0},false),g=await fuente(b);
  guion({'':pagina([1,2])});
  const pronto=ultima(await leer(b,g));
  assert.deepEqual([pronto.completa,pronto.final],[true,false]);
  await sql("update public.accion_lotes set corte='2025-02-01T00:30Z' where accion_id=$1",[b.accionId]);
  await vencer(b.accionId);
  igual(await post('cerrar',b),409,'importacion');
  // La segunda lectura encuentra uno nuevo y uno editado. Se conserva el texto original.
  guion({'':pagina([1,comentario(2,{text:'Cambio de idea'}),comentario(7),comentario(9,{occurredAt:'2025-03-02T00:00:00Z'})])});
  const resto=(await leer(b,g)).lecturas;
  assert.deepEqual(resto.map(l=>[l.leidas,l.repetidas,l.cambiadas,l.final]),[[2,0,0,false],[1,1,1,true]]);
  assert.equal((await sql("select original->>'text' t from public.accion_observaciones where accion_id=$1 and original->>'commentId'='k2'",[b.accionId]))[0].t,'Cena');
  assert.equal((await post('cerrar',b)).acta.total,3,'lo posterior al corte no entra');
  console.log('PASS AR16 · corte, lectura final obligatoria y comentario editado');

  // Reglas, respuestas, autor desconocido, textos vacíos y largos.
  const c=await crear([],{},false),h=await fuente(c);
  guion({'':pagina([1,comentario(2,{reply:true}),comentario(3,{authorId:''}),comentario(4,{text:'Escenario'}),comentario(5,{text:''}),comentario(6,{text:'x'.repeat(1200)}),comentario(7,{authorId:'persona-1'}),comentario(8,{alias:'nombre raro!'})])});
  assert.equal(ultima(await leer(c,h)).leidas,8);
  const estados=Object.fromEntries((await sql("select original->>'commentId' k,estado from public.accion_observaciones where accion_id=$1",[c.accionId])).map(x=>[x.k,x.estado]));
  assert.deepEqual(estados,{k1:'valida',k2:'requisito',k3:'revision',k4:'requisito',k5:'requisito',k6:'revision',k7:'duplicada',k8:'valida'});
  igual(await leer(c,{...h,reglas:{...reglas,palabra:'otra'}}),409,'reglas');
  // Una red que no distingue respuestas o menciones no puede exigirlas.
  guion({'':pagina([1])},{acredita:[]});
  igual(await leer(c,h),422,'condicion');
  igual(await leer(c,{...h,reglas:{...reglas,respuestas:true,menciones:1}}),422,'condicion');
  console.log('PASS AR16 · condiciones comprobables, respuestas aparte y nada se pierde en silencio');

  // Límite de la red: se respeta la espera sin volver a llamar.
  const d=await crear([],{},false),i=await fuente(d);
  const esperas=guion({'':pagina([1],'dos'),dos:{filas:[],siguiente:null,completa:false,errores:[{codigo:'limite',espera:120}]}});
  await leer(d,i);
  const quieta=ultima(await leer(d,i));
  assert.ok(Date.parse(quieta.espera)-Date.now()>100000);
  await leer(d,i);
  assert.equal(esperas.length,2,'durante la espera no se llama');
  await sql("update public.accion_lotes set espera=now()-interval '1 second' where accion_id=$1",[d.accionId]);
  guion({dos:{filas:[],siguiente:null,completa:false,errores:[{codigo:'permiso'}]}});
  assert.equal(ultima(await leer(d,i)).fallo,'permiso');
  for(const mala of [{...pagina([2]),completa:false},pagina([2],'dos'),{...pagina([2]),filas:'x'},pagina([{commentId:'x'}]),pagina(Array.from({length:101},(_,n)=>n)),null]){
    guion({dos:mala});
    assert.equal(ultima(await leer(d,i)).fallo,'formato');
  }
  assert.equal(await total(d),1);
  // Dos pestañas leen la misma página: solo cuenta una vez.
  guion({dos:async()=>{await new Promise(r=>setTimeout(r,20));return pagina([2,3])}});
  const dobles=await Promise.all([leer(d,i),leer(d,i)]);
  assert.ok(dobles.every(r=>r.status===200));
  assert.deepEqual([await total(d),ultima(dobles[1]).leidas],[3,3]);
  await sql('update public.accion_lotes set completa=false,cursor=$2,recibidas=4999 where accion_id=$1',[d.accionId,'fin']);
  guion({fin:pagina([20,21])});
  assert.equal(ultima(await leer(d,i)).fallo,'tope');
  console.log('PASS AR16 · espera, permiso retirado, páginas inválidas, bucle, tope y dos pestañas');

  // Titularidad, permisos y formas de participar que no admiten comentarios.
  restaurar();
  const e=await crear([],{},false),j=await fuente(e);
  igual(await leer(e,{...j,cuenta:'ensayo-de-otro'}),403,'cuenta');
  igual(await leer(e,{...j,publicacion:'ajena'}),403,'publicacion');
  igual(await leer(e,{...j,proveedor:'toString'}),422,'fuente');
  igual(await leer(e,{...j,reglas:{palabra:7}}),422,'datos');
  guion({},{cuentas:async()=>[{id:j.cuenta,nombre:'x',permisos:['mensajes']}]});
  igual(await leer(e,j),403,'permiso');
  assert.deepEqual((await post('fuentes',{accionId:e.accionId})).proveedores[0].cuentas,[{id:j.cuenta,nombre:'x',permiso:false,publicaciones:[]}]);
  guion({},{cuentas:async()=>{throw Error('caída')}});
  igual(await leer(e,j),503,'retry');
  assert.deepEqual((await post('fuentes',{accionId:e.accionId})).proveedores[0],{id:'ficticia',nombre:'Comentarios de ensayo',acredita:['menciones','respuestas'],cuentas:[],error:'red'});
  assert.equal(await total(e),0);
  restaurar();
  for(const juego of [cuestionario,ruleta()]){const x=await crear([],{ficha,juego},false);igual(await leer(x,await fuente(x)),409,'metodo')}
  assert.notEqual(j.cuenta,(await fuente(await crear([],{locationId:'local-b'},false))).cuenta,'cada local tiene la suya');
  const propia=(await sql('select user_id from public.staff_members where restaurant_id=$1 and user_id<>$2 limit 1',[R1,owner]).catch(()=>[]))[0]?.user_id;
  if(propia)assert.ok([403,404].includes((await leer(e,j,propia)).status));
  igual(await leer(e,j,randomUUID()),403,'role');
  igual(await post('leer',{...e,revision:9,datos:j}),409,'revision');
  process.env.ACCIONES_FUENTES_TEST='';
  igual(await leer(e,j),404,'apagado');
  igual(await post('fuentes',{accionId:e.accionId}),404,'apagado');
  process.env.ACCIONES_FUENTES_TEST='1';
  // El ejemplo del ensayo: 24 comentarios en tres páginas.
  await leer(e,j);await leer(e,j);
  const demo=ultima(await leer(e,j));
  assert.deepEqual([demo.completa,demo.leidas,demo.repetidas],[true,24,2]);
  for(const role of ['anon','authenticated','service_role']){
    for(const fn of ['acciones_lotes_pendientes(uuid,uuid)','acciones_recalcular(uuid,uuid,uuid,uuid,text)'])
      assert.equal((await sql('select has_function_privilege($1,$2,$3) x',[role,'public.'+fn,'execute']))[0].x,false);
    assert.equal((await sql(`select has_function_privilege($1,'public.acciones_fuente(uuid,uuid,jsonb,jsonb)','execute') x`,[role]))[0].x,role==='service_role');
  }
  console.log('PASS AR16 · titularidad por local, sin permiso, apagado y funciones privadas');
}finally{restaurar();await close()}

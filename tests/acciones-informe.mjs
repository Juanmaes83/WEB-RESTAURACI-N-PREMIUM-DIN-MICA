// AR13 · El ejemplo del maestro, ventas netas, datos ausentes y permisos. Todo ficticio.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {sembrarInforme,ejemplo} from './support/acciones-informe.mjs';
import {porCien} from '../server/acciones-informe.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,manager,other,post,sql,http,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST='1';
const {crear,filas,importar}=prepararSorteo(env),{visitas,entradas,presupuesto,pedido}=sembrarInforme(env);
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
const ver=(id,user=owner,r=R1)=>http({action:'acciones-studio',restaurantId:r,op:'informe',accionId:id},user);
const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo',reclamacion:'En persona'};
try{
  assert.deepEqual([porCien(50,200),porCien(32,80),porCien(20,40),porCien(102,320),porCien(5,0),porCien(0,40)],[25,40,50,31.9,null,0]);
  // Ejemplo de la sección 7 del maestro.
  const cena=await crear([],{ficha,suplentes:2});
  for(const [origen,v,recibidas,validas] of ejemplo){
    await visitas(cena.accionId,origen,v);
    await entradas(cena.accionId,origen,validas);
    await entradas(cena.accionId,origen,recibidas-validas,'rechazada',origen==='mesa'?'Sin contestar':'Fuera de zona');
  }
  let r=await ver(cena.accionId);
  assert.deepEqual(r.origenes.map(o=>[o.origen,o.visitas,o.recibidas,o.validas,o.porCien]).sort((a,b)=>b[1]-a[1]),
    [['instagram',200,60,50,25],['whatsapp',80,40,32,40],['mesa',40,24,20,50]]);
  assert.deepEqual(r.total,{visitas:320,recibidas:124,validas:102,entregadas:0,incompleta:false,porCien:31.9});
  assert.deepEqual(r.motivos,[{estado:'rechazada',motivo:'Fuera de zona',total:18},{estado:'rechazada',motivo:'Sin contestar',total:4}]);
  assert.equal(r.ventas,null);
  // La entrega es otro hecho y conserva el origen de su entrada.
  assert.equal((await post('cerrar',cena)).status,201);
  await post('resolver',cena);
  const [premio]=(await post('ver',cena)).premios;
  const {codigo}=await post('emitir',{...cena,datos:{plaza:1,entrada:premio.entrada.id,motivo:'En persona'}});
  assert.equal((await post('entregar',{datos:{codigo,locationId:'local-a',confirmar:true}})).ok,true);
  r=await ver(cena.accionId);
  const [{origen}]=await sql('select origen from public.accion_entradas where id=$1',[premio.entrada.id]);
  assert.equal(r.total.entregadas,1);
  assert.equal(r.origenes.find(o=>o.entregadas===1).origen,origen);
  console.log('PASS AR13 · ejemplo del maestro, motivos y entrega con su origen');

  // Faltan visitas de un origen: no se inventan ni se calcula la proporción.
  const parcial=await crear([],{ficha});
  await visitas(parcial.accionId,'web',3);
  await entradas(parcial.accionId,'web',2);
  await entradas(parcial.accionId,'desconocido',4);
  r=await ver(parcial.accionId);
  assert.deepEqual(r.origenes.map(o=>[o.origen,o.visitas,o.porCien,o.incompleta]),[['desconocido',null,null,true],['web',3,66.7,false]]);
  assert.deepEqual([r.total.visitas,r.total.porCien,r.total.incompleta],[null,null,true]);
  await visitas(parcial.accionId,'desconocido',1);
  r=await ver(parcial.accionId);
  assert.deepEqual([r.total.visitas,r.total.porCien,r.origenes[0].porCien],[4,null,null],'más inscripciones que visitas');
  // Sin ficha las visitas no se miden; con ficha y sin aperturas son cero.
  const redes=await crear(['Ana','Luis']);
  await importar(redes,filas(['Ana'],{source:'tiktok',authorId:''}));
  r=await ver(redes.accionId);
  assert.deepEqual([r.conFicha,r.total.visitas,r.total.recibidas],[false,null,0]);
  assert.deepEqual(r.origenes.map(o=>[o.medio,o.origen,o.visitas,o.recibidas,o.validas,o.porCien]),
    [['importada','instagram',null,2,2,null],['importada','tiktok',null,1,0,null]]);
  assert.deepEqual((await ver((await crear([],{ficha})).accionId)).total,{visitas:0,recibidas:0,validas:0,entregadas:0,incompleta:false,porCien:null});
  console.log('PASS AR13 · sin datos no es cero, cero visitas sin porcentaje e importadas aparte');

  // Ventas del cupón.
  await sql(`update public.restaurant_preview_publications set snapshot=replace(snapshot::text,'"maxUses": 1','"maxUses": 99')::jsonb`);
  const promo={...datosSorteo,tipo:'promo',titulo:'Mesa 10',codigo:'MESA10'};
  for(const k of ['premio','unidades','suplentes','plazoHoras'])delete promo[k];
  const {accionId}=await post('crear',{datos:promo});
  assert.equal((await ver(accionId)).ventas,null,'sin cupón reservado no hay dato');
  const antes=await presupuesto();
  await sql("update public.coupon_redemptions set redeemed_at='2024-12-31' where quote_id=$1",[antes]);
  await pedido(antes,[['payment.captured',3200]]);
  assert.equal((await post('activar',{accionId,revision:1})).status,200);
  const ventas=async()=>(await ver(accionId)).ventas;
  let v=await ventas();
  assert.deepEqual([v.canjes,v.fuera,v.importes],[0,1,[]]);
  await presupuesto();
  v=await ventas();
  assert.deepEqual([v.canjes,v.sinCobro,v.pedidos,v.importes],[1,1,{},[]],'confirmado e impagado: un canje y ninguna venta');
  await pedido(await presupuesto(),[['payment.captured',3200],['refund.succeeded',500]]);
  v=await ventas();
  assert.deepEqual([v.canjes,v.sinCobro,v.importes],[2,1,[{moneda:'EUR',capturado:3200,devuelto:500,neto:2700}]]);
  // Varios pedidos de un presupuesto no multiplican el canje. Un fallo y una espera no suman dinero.
  const varios=await presupuesto({total:1000});
  await pedido(varios,[['payment.failed']]);
  await pedido(varios);
  await pedido(varios,[['payment.captured',1000]]);
  await pedido(await presupuesto({total:2000}),[['payment.captured',2000],['refund.succeeded',1500],['refund.succeeded',500]]);
  await pedido(await presupuesto({total:900,moneda:'GBP'}),[['payment.captured',900]]);
  v=await ventas();
  assert.deepEqual([v.canjes,v.sinCobro,v.fuera],[5,1,1]);
  assert.deepEqual(v.pedidos,{cobrado:2,devolucion_parcial:1,devolucion_total:1,fallido:1,pendiente:1});
  assert.deepEqual(v.importes,[{moneda:'EUR',capturado:6200,devuelto:2500,neto:3700},{moneda:'GBP',capturado:900,devuelto:0,neto:900}]);
  // Otra sede, otro código y otro restaurante quedan fuera.
  await pedido(await presupuesto({sede:'local-b'}),[['payment.captured',3200]]);
  await pedido(await presupuesto({codigo:'OTRO'}),[['payment.captured',3200]]);
  await pedido(await presupuesto({r:R2}),[['payment.captured',3200]],R2);
  assert.deepEqual(await ventas(),v);
  // Al cancelar se deja de atribuir. Lo anterior se conserva.
  assert.equal((await post('cancelar',{accionId,revision:2,datos:{motivo:'Prueba'}})).status,200);
  await presupuesto();
  assert.deepEqual([(await ventas()).canjes,(await ventas()).fuera],[5,2]);
  console.log('PASS AR13 · canje impagado, 3.200 menos 500, varios pedidos, devolución total, monedas, sedes y cancelación');

  igual(await ver(accionId,editor),403,'role');
  assert.equal((await ver(accionId,manager)).status,200);
  assert.ok([403,404].includes((await ver(accionId,other)).status));
  igual(await ver(accionId,owner,R2),404,'accion');
  igual(await ver(randomUUID()),404,'accion');
  const texto=JSON.stringify([await ver(cena.accionId),await ver(redes.accionId),await ver(accionId)]);
  assert.doesNotMatch(texto,/Ana|Luis|Arroz|q_|identidad/,'ni personas, ni respuestas, ni pedidos');
  const antesDe=await sql('select count(*)::int n from public.accion_eventos');
  await ver(accionId);
  assert.deepEqual(await sql('select count(*)::int n from public.accion_eventos'),antesDe);
  for(const rol of ['anon','authenticated','service_role'])
    assert.equal((await sql("select has_function_privilege($1,'public.acciones_informe(uuid,uuid,jsonb,uuid)','execute') si",[rol]))[0].si,rol==='service_role');
  delete process.env.ACCIONES_TEST;
  assert.equal((await ver(accionId)).ok,false);
  console.log('PASS AR13 · permisos, restaurante ajeno, sin personas y solo lectura');
}finally{await close()}

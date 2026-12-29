// AR18 · Cola por destino: un fallo no duplica lo confirmado, permisos separados, copia del servidor y paradas. Sin redes ni almacén reales.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {guion,restaurar} from './support/acciones-fuentes.mjs';
import {almacenPrueba,jpegFicticio} from './support/acciones-fotos.mjs';
import {setAlmacenFactory} from '../server/commerce-http.mjs';
import {despachar} from '../server/acciones-publicacion.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,post,sql,rpc,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_PUBLICAR_TEST'])process.env[k]='1';
const almacen=almacenPrueba();setAlmacenFactory(()=>almacen);
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
let salidas=[],permisos=['publicar','borrador'],consulta=async()=>({estado:'desconocido'});
const bien=async x=>({estado:x.modo==='publicar'?'publicada':'borrador',externo:'post-'+x.clave}),red={a:bien,b:bien};
guion({}, {destinos:async({restaurantId,locationId})=>['a','b'].map(k=>({cuenta:[restaurantId.slice(0,4),locationId,k].join('-'),red:'instagram',nombre:'Cuenta '+k,permisos})),
  publicar:async x=>{salidas.push(x);return red[x.cuenta.at(-1)](x)},estadoPublicacion:x=>consulta(x)});
const rechazo=(r,extra)=>async()=>{throw Object.assign(Error('no'),{rechazo:r,...extra})};
try{
  const {crear,vencer}=prepararSorteo(env);
  const op=(a,nombre,datos={},...x)=>post(nombre,{...a,datos,clave:randomUUID()},...x);
  const subir=async(a,marca=1)=>{const m=await op(a,'material',{n:marca});almacen.recibir(m.url,jpegFicticio({marca}));return m.material};
  const envio=(material,k='a',modo='publicar')=>({proveedor:'ficticia',cuenta:R1.slice(0,4)+'-local-a-'+k,modo,material});
  const datos=async(a,extra={})=>({hora:'2097-06-01T20:00',texto:'Cena para dos',autoriza:true,envios:[envio(await subir(a))],...extra});
  const tocar=(a,hace='1 minute')=>sql("update public.accion_publicaciones set turno=now()-$2::interval where accion_id=$1 and estado='programada'",[a.accionId,hace]);
  const de=async a=>Object.fromEntries((await sql('select * from public.accion_publicaciones where accion_id=$1',[a.accionId])).map(x=>[x.cuenta.at(-1),x]));

  // Dos destinos. Uno confirma y otro falla. Reintentar el fallido no repite el primero.
  const a=await crear([],{},false),m=await subir(a),dos={hora:'2097-06-01T20:00',texto:'Cena para dos',autoriza:true,envios:[envio(m),envio(m,'b')]};
  const r=await op(a,'programar',dos);
  assert.deepEqual([r.status,r.items.length,r.items[0].instante.slice(0,16)],[200,2,'2097-06-01T18:00']);
  assert.equal((await op(a,'programar',dos)).items.length,2,'repetir no añade filas');
  igual(await op(a,'programar',{...dos,texto:'Otro texto'}),409,'duplicada');
  assert.equal((await op(a,'despachar')).hechas,0);
  assert.equal(salidas.length,0,'antes de su hora no sale');
  red.b=rechazo('formato');
  await tocar(a);
  assert.equal((await op(a,'despachar')).hechas,2);
  let f=await de(a);
  assert.deepEqual([f.a.estado,f.a.externo,f.b.estado,f.b.motivo,salidas.length],['confirmada','post-'+f.a.id,'fallida','rechazo',2]);
  assert.ok(salidas.every(x=>x.imagen.startsWith('https://almacen.invalid/ver/')&&x.texto==='Cena para dos'));
  assert.equal(almacen.archivos.size,1,'el destino pendiente conserva la copia');
  red.b=bien;
  await Promise.all([op(a,'reintentar',{id:f.b.id}),op(a,'reintentar',{id:f.b.id})]);
  await op(a,'reintentar',{id:f.a.id});
  f=await de(a);
  assert.deepEqual([f.b.estado,salidas.length,salidas.filter(x=>x.cuenta.endsWith('a')).length],['confirmada',3,1]);
  assert.equal(almacen.archivos.size,0,'terminados todos, se borra');
  assert.equal(salidas[0].clave!==salidas[1].clave,true);
  console.log('PASS AR18 · dos destinos, fallo aislado, reintento sin duplicar y copia borrada al terminar');

  // Borrador y publicación son permisos distintos. Un borrador nunca figura como publicado.
  const b=await crear([],{titulo:'B'},false);
  permisos=['borrador'];
  igual(await op(b,'programar',await datos(b)),403,'permiso');
  let mb=await subir(b);
  await op(b,'programar',await datos(b,{envios:[envio(mb,'a','borrador')]}));
  await tocar(b);await op(b,'despachar');
  assert.equal((await de(b)).a.estado,'subida');
  // Acceso caducado entre programar y enviar.
  permisos=['publicar','borrador'];
  await op(b,'programar',await datos(b,{hora:'2097-06-02T20:00'}));
  permisos=[];
  const antes=salidas.length;
  await tocar(b);await op(b,'despachar');
  const detenida=(await sql("select id,motivo from public.accion_publicaciones where accion_id=$1 and estado='detenida'",[b.accionId]))[0];
  assert.deepEqual([detenida.motivo,salidas.length],['permiso',antes]);
  permisos=['publicar','borrador'];
  assert.equal((await op(b,'reintentar',{id:detenida.id})).items.find(x=>x.id===detenida.id).estado,'confirmada');
  console.log('PASS AR18 · borrador y publicación separados, acceso caducado detenido y recuperado');

  // Sin confirmación, procesando, espera y copia alterada.
  const c=await crear([],{titulo:'C'},false);
  const uno=async(hora,k='a')=>{await op(c,'programar',await datos(c,{hora,envios:[envio(await subir(c),k)]}));await tocar(c);await op(c,'despachar');
    return (await sql('select * from public.accion_publicaciones where accion_id=$1 order by creado desc limit 1',[c.accionId]))[0]};
  const rev=async x=>(await op(c,'reintentar',{id:x.id})).items?.find(y=>y.id===x.id);
  red.a=async()=>{throw Error('corte')};
  let x=await uno('2097-06-01T10:00'),n=salidas.length;
  assert.equal(x.estado,'incierta');
  igual(await op(c,'anular',{id:x.id}),409,'anuncio');
  assert.equal((await rev(x)).estado,'incierta');
  consulta=async()=>({estado:'publicada'});
  assert.equal((await rev(x)).estado,'incierta','sin identificador no hay prueba');
  consulta=async()=>({estado:'publicada',externo:'ya'});
  assert.equal((await rev(x)).estado,'confirmada');
  assert.equal(salidas.length,n,'preguntar no repite');
  red.a=async()=>({estado:'procesando',externo:'cola-1'});
  x=await uno('2097-06-01T11:00');
  assert.deepEqual([x.estado,x.externo],['incierta','cola-1']);
  consulta=async({externo})=>{assert.equal(externo,'cola-1');return {estado:'no_enviado'}};
  red.a=bien;
  assert.equal((await rev(x)).estado,'confirmada');
  red.a=rechazo('limite',{espera:120});
  x=await uno('2097-06-01T12:00');
  assert.deepEqual([x.estado,x.motivo],['fallida','limite']);
  igual(await op(c,'reintentar',{id:x.id}),409,'espera');
  await sql('update public.accion_publicaciones set espera=now()-interval \'1 second\' where id=$1',[x.id]);
  red.a=bien;
  assert.equal((await rev(x)).estado,'confirmada');
  await op(c,'programar',await datos(c,{hora:'2097-06-01T13:00'}));
  const [{ruta}]=await sql("select ruta from public.accion_publicaciones where accion_id=$1 and estado='programada'",[c.accionId]);
  almacen.archivos.set(ruta,jpegFicticio({marca:9}));
  n=salidas.length;
  await tocar(c);await op(c,'despachar');
  assert.deepEqual([(await sql('select motivo from public.accion_publicaciones where accion_id=$1 order by creado desc limit 1',[c.accionId]))[0].motivo,salidas.length],['copia',n]);
  // Muy tarde: se para hasta que alguien decida.
  await op(c,'programar',await datos(c,{hora:'2097-06-01T14:00'}));
  await tocar(c,'7 hours');await op(c,'despachar');
  const tarde=(await sql("select id from public.accion_publicaciones where accion_id=$1 and motivo='tarde'",[c.accionId]))[0];
  assert.equal(salidas.length,n);
  assert.equal((await rev(tarde)).estado,'confirmada');
  console.log('PASS AR18 · envío incierto, procesando, espera de la red, copia alterada y retraso');

  // La acción se cancela o termina: el anuncio pendiente se detiene.
  const d=await crear([],{titulo:'D'},false),e=await crear([],{titulo:'E'},false);
  await op(d,'programar',await datos(d));await op(e,'programar',await datos(e));
  await post('cancelar',{...d,datos:{motivo:'prueba'}});await vencer(e.accionId);
  n=salidas.length;
  for(const q of [d,e]){
    await tocar(q);
    await Promise.all([1,2,3].map(()=>despachar({rpc,almacen,restaurantId:R1,accionId:q.accionId})));
    assert.deepEqual([(await de(q)).a.estado,(await de(q)).a.motivo],['detenida','accion']);
  }
  assert.equal(salidas.length,n);
  igual(await op(e,'programar',await datos(e)),409,'accionCerrada');
  const {a:parada}=await de(e);
  assert.equal((await op(e,'anular',{id:parada.id})).items[0].estado,'cancelada');
  assert.equal(almacen.archivos.has(parada.ruta),false);
  // Diez consumidores a la vez, una salida.
  const g=await crear([],{titulo:'G'},false);
  await op(g,'programar',await datos(g));await tocar(g);
  n=salidas.length;
  await Promise.all(Array.from({length:10},()=>despachar({rpc,almacen,restaurantId:R1,accionId:g.accionId})));
  assert.equal(salidas.length,n+1);
  console.log('PASS AR18 · acción cancelada o terminada detiene el anuncio, diez consumidores una salida');

  // Datos, aislamiento y apagado.
  const h=await crear([],{titulo:'H'},false),v=await datos(h);
  for(const [cambio,razon] of [[{autoriza:false},'autoriza'],[{hora:'2097-02-30T10:00'},'horaAnuncio'],[{hora:'2026-03-29T02:30'},'horaAnuncio'],[{hora:'2097-03-31T02:30'},'horaAnuncio'],[{hora:'2099-01-01T10:00'},'horaAnuncio'],
    [{texto:' '},'texto'],[{envios:[]},'destinos'],[{envios:[v.envios[0],v.envios[0]]},'destinos'],[{envios:[envio(randomUUID())]},'copia']])igual(await op(h,'programar',{...v,...cambio}),422,razon);
  assert.equal((await op(h,'programar',v)).status,200,'tras corregir, la misma subida sirve');
  igual(await op(h,'programar',{...v,envios:[{...v.envios[0],cuenta:'ajena'}]}),403,'cuenta');
  igual(await op(b,'programar',{...v,hora:'2097-07-01T10:00'}),422,'copia');
  igual(await op(b,'reintentar',{id:(await de(h)).a.id}),404,'anuncio');
  igual(await op(h,'programar',v,editor),403,'role');
  igual(await op(h,'publicaciones',{},randomUUID()),403,'role');
  igual(await op(h,'publicaciones',{},owner,R2),404,'accion');
  const vista=JSON.stringify(await post('publicaciones',{accionId:h.accionId}));
  assert.ok(!/"ruta"|"sha"|"cuenta":"[^"]*","estado"|almacen\.invalid/.test(vista));
  process.env.ACCIONES_PUBLICAR_TEST='';
  for(const o of ['publicaciones','material','programar','despachar','reintentar','anular'])igual(await post(o,{...h,...(o==='publicaciones'?{revision:undefined}:{}),datos:{}}),404,'apagado');
  for(const role of ['anon','authenticated','service_role']){
    assert.equal((await sql('select has_table_privilege($1,$2,$3) x',[role,'public.accion_publicaciones','select,insert,update,delete']))[0].x,false);
    for(const fn of ['acciones_publicacion_turno(uuid,uuid,uuid)','acciones_publicacion_paso(uuid,text,integer,text,text,text,integer)','acciones_publicar(uuid,uuid,jsonb,jsonb)'])
      assert.equal((await sql('select has_function_privilege($1,$2,$3) x',[role,'public.'+fn,'execute']))[0].x,role==='service_role');
  }
  console.log('PASS AR18 · hora inexistente, copia ajena, otro restaurante, apagado, RLS y funciones privadas');
}finally{restaurar();await close()}

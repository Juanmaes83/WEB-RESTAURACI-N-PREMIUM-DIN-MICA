// AR17 · Una respuesta por comentario, palabra completa, permisos separados, envío incierto y firma. Sin red ni cuentas reales.
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {guion,restaurar} from './support/acciones-fuentes.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {recibirComentario,firmaValida} from '../server/acciones-instagram.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,post,sql,rpc,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_MENSAJES_TEST'])process.env[k]='1';
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason]);
// Red simulada: anota cada envío y responde lo que diga la prueba.
let envios=[],contesta=async({clave})=>({externo:'x-'+clave}),consulta=async()=>({estado:'desconocido'}),permisos=['comentarios','mensajes'];
const red=(cambios={})=>guion({}, {responder:async x=>{envios.push(x);return contesta(x)},consultar:x=>consulta(x),
  cuentas:async({restaurantId,locationId})=>[{id:`ensayo-${restaurantId.slice(0,8)}-${locationId}`,nombre:'Cuenta',permisos}],...cambios});
try{
  red();
  const {crear,vencer}=prepararSorteo(env);
  const regla=async(a,cambios={})=>{const {cuentas:[c]}=await post('mensajes',{accionId:a.accionId});
    return {proveedor:c.proveedor,cuenta:c.cuenta,publicacion:c.publicaciones[0].id,palabra:'CENA',mensaje:'Aquí tienes las bases:',activa:true,...cambios}};
  const pon=(a,datos)=>post('respuesta',{...a,datos,clave:randomUUID()});
  const a=await crear([],{ficha},false),r=await regla(a);
  igual(await pon(a,{...r,palabra:'dos palabras'}),422,'respuesta');
  igual(await pon(a,{...r,mensaje:'Sigue a @otra'}),422,'respuesta');
  igual(await pon(a,{...r,cuenta:'ajena'}),403,'cuenta');
  const ok=await pon(a,r);
  assert.deepEqual([ok.status,ok.regla.palabra,ok.regla.activa],[200,'cena',true]);
  const evento=(comentario,texto,extra={})=>({proveedor:r.proveedor,cuenta:r.cuenta,publicacion:r.publicacion,comentario,autor:'persona-'+comentario,texto,fecha:new Date().toISOString(),...extra});
  const llega=async(...x)=>(await recibirComentario({rpc,base:'https://ensayo.invalid',evento:evento(...x)})).resultado;

  assert.equal(await llega('c1','¡Quiero CENA!'),'enviado');
  assert.equal(await llega('c1','¡Quiero CENA!'),'repetido');
  assert.equal(await llega('c2','Escenario'),'sin_regla');
  assert.equal(envios.length,1);
  const enlace=new URL(envios[0].texto.split('\n').at(-1));
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[a.accionId]);
  assert.deepEqual([enlace.searchParams.get('a'),enlace.searchParams.get('utm_source'),enlace.searchParams.get('utm_content')],[slug,'instagram','respuesta']);
  // Comentar no inscribe.
  assert.equal((await sql('select 1 from public.accion_entradas where accion_id=$1',[a.accionId])).length,0);
  assert.equal((await sql('select 1 from public.accion_observaciones where accion_id=$1',[a.accionId])).length,0);
  // El mismo evento diez veces a la vez y una segunda regla que también coincide.
  const b=await crear([],{ficha,titulo:'Otra'},false),rb=await regla(b);
  assert.equal(rb.publicacion,r.publicacion);
  await pon(b,rb);
  const diez=await Promise.all(Array.from({length:10},()=>llega('c3','cena')));
  assert.deepEqual([diez.filter(x=>x==='enviado').length,diez.filter(x=>x==='repetido').length,envios.length],[1,9,2]);
  await pon(a,{...r,activa:false});
  assert.equal(await llega('c3','cena'),'repetido','apagar una regla no abre otra respuesta al mismo comentario');
  await pon(b,{...rb,activa:false});
  assert.equal(await llega('c4','cena'),'sin_regla');
  await pon(a,r);
  console.log('PASS AR17 · un evento repetido una salida, palabra completa, dos reglas y ninguna inscripción');

  // Permisos separados, tiempo de la red, fechas de la acción y datos raros.
  permisos=['comentarios'];
  assert.equal(await llega('p1','cena'),'sin_permiso');
  igual(await pon(a,r),403,'permiso');
  assert.equal((await post('mensajes',{accionId:a.accionId})).cuentas[0].permiso,false);
  permisos=['comentarios','mensajes'];
  assert.equal(await llega('p2','cena',{fecha:new Date(Date.now()-8*864e5).toISOString()}),'fuera_ventana');
  assert.equal(await llega('p3','cena',{fecha:'2024-01-01T00:00:00Z'}),'sin_regla');
  assert.equal(await llega('p4','cena',{autor:r.cuenta}),'propio');
  for(const malo of [{fecha:'ayer'},{fecha:new Date(Date.now()+9e5).toISOString()},{proveedor:'toString'},{comentario:''},{texto:null},{cuenta:7}])assert.equal(await llega('p5','cena',malo),'invalido');
  assert.equal(await llega('p6','cena',{cuenta:'otra-cuenta'}),'sin_regla');
  assert.equal(envios.length,2,'nada de lo anterior envía');
  assert.equal((await sql("select 1 from public.accion_mensajes where comentario like 'p%'")).length,0);

  // Sin confirmación: incierto. Se pregunta antes de repetir.
  contesta=async()=>{throw Error('se cortó')};
  assert.equal(await llega('i1','cena'),'incierto');
  const estado=async c=>(await sql('select id,estado,intentos,externo,motivo from public.accion_mensajes where comentario=$1',[c]))[0];
  const revisar=async c=>(await post('revisar',{...a,datos:{id:(await estado(c)).id},clave:randomUUID()})).resultado;
  contesta=async({clave})=>({externo:'x-'+clave});
  assert.equal(await revisar('i1'),'incierto');
  assert.equal(envios.length,3,'si la red no sabe, no se repite');
  consulta=async()=>({estado:'enviado',externo:'ya-estaba'});
  assert.equal(await revisar('i1'),'enviado');
  assert.deepEqual([envios.length,(await estado('i1')).externo],[3,'ya-estaba']);
  contesta=async()=>({});
  assert.equal(await llega('i2','cena'),'incierto','una respuesta sin identificador no confirma');
  consulta=async()=>({estado:'no_enviado'});
  contesta=async({clave})=>{await new Promise(r=>setTimeout(r,20));return {externo:'x-'+clave}};
  const dos=await Promise.all([revisar('i2'),revisar('i2')]);
  assert.deepEqual([dos.sort(),envios.length,(await estado('i2')).intentos],[['enviado','ocupado'],5,2],'dos pulsaciones, un reenvío');
  // Rechazo claro: fallido y reintento a mano mientras la acción siga abierta.
  contesta=async()=>{throw Object.assign(Error('no'),{rechazo:'permiso'})};
  assert.equal(await llega('f1','cena'),'fallido');
  assert.equal((await estado('f1')).motivo,'permiso');
  contesta=async({clave})=>({externo:'x-'+clave});
  assert.equal(await revisar('f1'),'enviado');
  contesta=async()=>{throw Object.assign(Error('no'),{rechazo:'otro'})};
  await llega('f2','cena');
  const antes=envios.length;
  await pon(a,{...r,activa:false});
  assert.equal(await revisar('f2'),'fuera_ventana');
  await pon(a,r);
  await vencer(a.accionId);
  assert.equal(await revisar('f2'),'fuera_ventana');
  assert.equal(await llega('f3','cena'),'sin_regla');
  assert.equal(envios.length,antes);
  igual(await pon(a,r),409,'ficha');
  console.log('PASS AR17 · permiso de mensajes aparte, plazos, incierto con consulta previa y reintento único');

  // Bandeja sin datos de la persona, probador, firma, apagado y accesos.
  contesta=async({clave})=>({externo:'x-'+clave});
  const c=await crear([],{ficha,titulo:'Tercera'},false);
  igual(await post('probar',{...c,datos:{texto:'cena'}}),409,'regla');
  await pon(c,await regla(c));
  const probada=await post('probar',{...c,datos:{texto:'La Cena, por favor'}});
  assert.deepEqual([probada.resultado,probada.bandeja.length,probada.resumen],['enviado',1,{enviado:1}]);
  assert.ok(!/visitante|destinatario|comentario/.test(JSON.stringify(probada.bandeja)));
  assert.equal((await post('probar',{...c,datos:{texto:'Escenario'}})).resultado,'sin_regla');
  igual(await post('revisar',{...c,datos:{id:(await estado('f2')).id}}),404,'mensaje');
  const bytes=Buffer.from('{"object":"instagram"}'),secreto=randomUUID(),firma='sha256='+createHmac('sha256',secreto).update(bytes).digest('hex');
  assert.equal(firmaValida(bytes,firma,secreto),true);
  for(const [x,y,z] of [[Buffer.from('{"object": "instagram"}'),firma,secreto],[bytes,firma,'otro'],[bytes,'',secreto],[bytes,firma.slice(0,-1),secreto],[bytes,firma,'']])assert.equal(firmaValida(x,y,z),false);
  igual(await post('mensajes',{accionId:c.accionId},randomUUID()),403,'role');
  igual(await post('mensajes',{accionId:c.accionId,restaurantId:R2}),404,'accion');
  process.env.ACCIONES_MENSAJES_TEST='';
  for(const op of ['mensajes','respuesta','probar','revisar'])igual(await post(op,{...c,...(op==='mensajes'?{revision:undefined}:{}),datos:{}}),404,'apagado');
  for(const role of ['anon','authenticated','service_role']){
    for(const t of ['accion_respuestas','accion_mensajes'])assert.equal((await sql('select has_table_privilege($1,$2,$3) x',[role,'public.'+t,'select,insert,update,delete']))[0].x,false);
    for(const f of ['acciones_comentario(text,text,text,text,text,timestamptz,jsonb,boolean)','acciones_mensaje_paso(uuid,text,integer,text,text,text)','acciones_respuestas(uuid,uuid,jsonb,jsonb)'])
      assert.equal((await sql('select has_function_privilege($1,$2,$3) x',[role,'public.'+f,'execute']))[0].x,role==='service_role');
  }
  console.log('PASS AR17 · bandeja sin identidades, firma del evento, apagado, RLS y funciones privadas');
}finally{restaurar();await close()}

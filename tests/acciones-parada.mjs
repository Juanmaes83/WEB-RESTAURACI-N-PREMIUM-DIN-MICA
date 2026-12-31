// AR20 · Parada ordenada, apagado completo y encendido por local. Los premios se entregan y nada nuevo empieza.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {guion,restaurar} from './support/acciones-fuentes.mjs';
import {recibirEvento} from '../server/acciones-mensajes.mjs';
import {setAlmacenFactory} from '../server/commerce-http.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,other,post,sql,rpc,http,quotes,close}=env;
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason],JSON.stringify(r).slice(0,300));
const LLAVES=['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_FUENTES_TEST','ACCIONES_MENSAJES_TEST','ACCIONES_PUBLICAR_TEST','ACCIONES_ATENCION_TEST','ACCIONES_JUEGO_TEST','ACCIONES_REFERIDOS_TEST','ACCIONES_FOTOS_TEST'];
const todas=v=>{for(const k of LLAVES)if(v)process.env[k]='1';else delete process.env[k]};
setAlmacenFactory(async()=>({firmar:async()=>({}),borrar:async()=>{},subida:async()=>({})}));
let envios=0,texto='';
guion({}, {enviarMensaje:async({clave,texto:t})=>{envios++;texto=t;return {externo:clave}}});
try{
  todas(true);
  const atencion=randomUUID(),cliente=randomUUID();
  for(const id of [atencion,cliente])await sql('insert into auth.users(id) values ($1)',[id]);
  await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a','attention')",[R1,atencion]);
  const {crear,importar,filas}=prepararSorteo(env);
  const sorteada=await crear(['Ana','Luis','Eva'],{titulo:'Sorteada',unidades:2,suplentes:1,ficha});
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,sorteada)).status,201,op);
  const terminada=await crear(['Paz','Leo'],{titulo:'Terminada',suplentes:0});
  const abierta=await crear(['Sol'],{titulo:'Abierta',ficha},false),borrador=await post('crear',{datos:{...datosSorteo,titulo:'Borrador'}});
  const slug=async a=>(await sql('select slug from public.acciones where id=$1',[a.accionId]))[0].slug;
  const s=await slug(abierta),ver=a=>post('ver',{accionId:a.accionId});
  const c=await recibirEvento({rpc,local:{restaurantId:R1,locationId:'local-a'},evento:{tipo:'mensaje',proveedor:'ficticia',cuenta:`ensayo-${R1.slice(0,8)}-local-a`,contacto:'ana',texto:'Hola',externo:'1',fecha:new Date().toISOString()}});
  const atender=(paso,extra={},u=owner)=>post('atender',{datos:{paso,id:c.id,...extra}},u);
  await atender('permiso',{prueba:'Casilla'});
  const promo=(await atender('comercial',{texto:'Menú'})).conversacion.mensajes.at(-1);

  // Antes de apagar: qué se debe, sin nombres ni códigos, y solo a quien gestiona.
  const debe=async u=>post('obligaciones',{},u);
  let d=await debe();
  assert.deepEqual([d.premios.length,d.sinResolver.map(x=>[x.titulo,x.personas]),d.abiertas.map(x=>[x.titulo,x.personas]),d.comerciales,d.anuncios],[2,[['Terminada',2]],[['Abierta',1]],1,0]);
  assert.ok(!/Ana|Luis|Eva|Paz|Leo|Sol/.test(JSON.stringify(d)),'sin nombres');
  for(const u of [editor,atencion,other])igual(await debe(u),403,'role');
  assert.deepEqual((await post('obligaciones',{},owner,R2)).premios,[]);
  const [p1,p2]=(await ver(sorteada)).premios;
  const emitir=p=>post('emitir',{...sorteada,datos:{plaza:p.plaza,entrada:p.entrada.id,motivo:'Contestó desde su cuenta'}});
  const {codigo}=await emitir(p1);
  assert.deepEqual((await debe()).premios.map(x=>x.codigo).sort(),[false,true]);
  console.log('PASS AR20 · pendientes antes de apagar, por sede y sin datos personales');

  // Parada: manda sobre las demás llaves. Fuera no se ve nada y dentro no empieza nada.
  process.env.ACCIONES_PARADA_TEST='1';
  const estado=()=>quotes({action:'acciones-status',restaurantId:R1});
  assert.deepEqual([(await estado()).enabled,(await estado()).parada,(await estado()).tipos],[true,true,[]]);
  const publicas=async()=>{
    igual(await quotes({action:'acciones-ficha',restaurantId:R1,slug:s}),404,'accion');
    igual(await quotes({action:'acciones-galeria',restaurantId:R1,slug:s}),404,'accion');
    for(const action of ['acciones-participar','acciones-obra','acciones-referido','acciones-jugar','acciones-premio'])igual(await http({action,restaurantId:R1,slug:s},cliente),404,'accion');
  };
  await publicas();
  const nuevas=['crear','guardar','activar','comprobarCupon','respuesta','probar','revisar','mensajes','publicaciones','material','programar','despachar','reintentar','anular','popular','limpieza'];
  const antes=(await sql('select count(*)::int n from public.accion_eventos'))[0].n;
  for(const op of nuevas){
    const r=await post(op,op==='crear'?{datos:datosSorteo}:{...abierta,datos:{}});
    assert.equal(r.ok,false,op);assert.ok(['parada','apagado'].includes(r.reason),op+' '+r.reason);
  }
  for(const op of ['leer','fuentes'])igual(await post(op,{...abierta,datos:{}}),409,'parada');
  igual(await importar(abierta,filas(['Nueva'])),409,'parada');
  for(const paso of ['comercial','permiso','pendientes','simular'])igual(await atender(paso,{texto:'x'}),409,'parada');
  assert.equal((await sql('select count(*)::int n from public.accion_eventos'))[0].n,antes);
  assert.equal(envios,0);
  // Toda operación conocida está decidida: ninguna nueva puede colarse sin pensarlo.
  const lista=[...(await readFile(new URL('../server/acciones.mjs',import.meta.url),'utf8')).match(/const permisos=\{(.*?)\}/)[1].matchAll(/(\w+):/g)].map(x=>x[1]);
  const siguen=['listar','ver','obligaciones','informe','entradas','moderar','cerrar','resolver','candidaturas','evaluar','fallar','obras','obra','emitir','sustituir','avisarPremio','entregar','atencion','atender','cancelar','archivar'];
  assert.deepEqual([...lista].sort(),[...new Set([...nuevas,...siguen,'leer','importar','fuentes'])].sort());
  console.log('PASS AR20 · parada: sin páginas públicas, altas, lecturas, anuncios ni promociones');

  // Lo que se debe sí se termina: código anterior, código nuevo, sorteo pendiente, participantes que llegaron a tiempo y dudas.
  const entregar=(codigo,u=atencion)=>post('entregar',{datos:{codigo,locationId:'local-a',confirmar:true}},u);
  assert.equal((await entregar(codigo)).status,200,'el código entregado antes de la parada sigue valiendo');
  const nuevo=await emitir(p2);
  assert.equal((await entregar(nuevo.codigo)).status,200);
  igual(await entregar(nuevo.codigo),409,'entregada');
  assert.equal((await importar(terminada,filas(['Mar']))).status,200,'quien participó a tiempo entra en la lista');
  await sql(`update public.accion_observaciones set original=original||'{"source":"ficticia"}' where accion_id=$1`,[terminada.accionId]);
  for(const op of ['cerrar','resolver'])assert.equal((await post(op,terminada)).status,201,op);
  assert.equal((await atender('responder',{texto:'Pasa cuando quieras'},atencion)).status,200);
  await sql("update public.acciones set datos=datos||jsonb_build_object('ficha',$2::jsonb) where id=$1",[terminada.accionId,JSON.stringify(ficha)]);
  const [t]=(await ver(terminada)).premios;
  assert.equal((await post('avisarPremio',{...terminada,datos:{plaza:1,entrada:t.entrada.id}})).estado,'enviado');
  assert.ok(/Has ganado/.test(texto)&&!/https?:/.test(texto),'no enlaza a una página cerrada');
  assert.equal(envios,2);
  igual(await atender('repetir',{aviso:promo.id}),409,'parada');
  assert.equal((await post('cancelar',{...abierta,datos:{motivo:'Fin del servicio'}})).status,200);
  d=await debe();
  assert.deepEqual([d.premios.length,d.sinResolver.length,d.abiertas.length],[1,0,0]);
  assert.equal((await post('informe',{accionId:sorteada.accionId})).status,200);
  const historial=(await ver(sorteada)).premios[0].historial.map(h=>h.tipo);
  assert.deepEqual(historial,['adjudicada','codigo','entregada']);
  console.log('PASS AR20 · la parada deja entregar, sortear lo terminado, contestar y cancelar');

  // Emergencia: todas las llaves apagadas y solo la parada. El soporte llega a los premios y a nada más.
  todas(false);
  const [ultimo]=(await ver(terminada)).premios;
  const urgente=await post('emitir',{...terminada,datos:{plaza:1,entrada:ultimo.entrada.id,motivo:'Contestó por teléfono'}});
  assert.equal(urgente.status,200);
  igual(await post('ver',{accionId:sorteada.accionId},other),403,'role');
  await publicas();
  // Apagado completo: ni Studio ni web. Los datos quedan intactos y al volver el código sigue sirviendo.
  delete process.env.ACCIONES_PARADA_TEST;
  const tablas=['acciones','accion_entradas','accion_observaciones','accion_entregas','accion_entrega_eventos','accion_resoluciones','accion_cierres','accion_avisos','accion_eventos'];
  const cuenta=async()=>Promise.all(tablas.map(async t=>(await sql(`select count(*)::int n from public.${t}`))[0].n));
  const previo=await cuenta();
  assert.equal((await estado()).enabled,false);
  for(const op of lista)igual(await post(op,{accionId:sorteada.accionId,revision:2,datos:{}}),404,'apagado');
  await publicas();
  assert.deepEqual(await cuenta(),previo);
  process.env.ACCIONES_PARADA_TEST='1';
  assert.equal((await entregar(urgente.codigo)).status,200);
  assert.deepEqual((await debe()).premios,[]);
  delete process.env.ACCIONES_PARADA_TEST;
  console.log('PASS AR20 · apagado completo sin perder datos, y soporte restringido con la parada');

  // Un local encendido por su lista y otro no. El encendido tiene la función completa, no media.
  const mods='acciones,acciones-ficha,acciones-participar,publicar-redes';
  delete process.env.PUBLICAR_REDES_TEST;
  process.env.MODULES_BY_RESTAURANT=`${R1}:${mods}`;
  const l1=await post('listar');
  assert.deepEqual([l1.status,l1.revisionOn,l1.parada],[200,true,false],'con participación pública hay revisión en Studio');
  assert.ok((await quotes({action:'acciones-ficha',restaurantId:R1,slug:await slug(sorteada)})).ok);
  igual(await post('listar',{},owner,R2),404,'apagado');
  assert.equal((await quotes({action:'acciones-status',restaurantId:R2})).enabled,false);
  // Parar un local no toca al otro.
  process.env.MODULES_BY_RESTAURANT=`${R1}:${mods},acciones-parada;${R2}:${mods}`;
  assert.deepEqual([(await post('listar')).parada,(await post('listar',{},owner,R2)).parada],[true,false]);
  igual(await quotes({action:'acciones-ficha',restaurantId:R1,slug:await slug(sorteada)}),404,'accion');
  assert.equal((await post('crear',{datos:datosSorteo},owner,R2)).status,201);
  process.env.VERCEL_ENV='production';
  assert.equal((await post('obligaciones')).ok,false);
  process.env.VERCEL_ENV='preview';
  assert.ok(borrador.ok);
  console.log('PASS AR20 · encendido y parada por local, y producción sin parada de ensayo');
}finally{restaurar();setAlmacenFactory(null);await close()}

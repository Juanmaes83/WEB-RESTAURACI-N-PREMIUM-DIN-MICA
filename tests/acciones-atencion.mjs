// AR19 · Conversaciones, aviso de premio, permiso comercial y baja en cola. Sin red ni cuentas reales.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {guion,restaurar,comentario,pagina,reglas} from './support/acciones-fuentes.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {recibirEvento} from '../server/acciones-mensajes.mjs';
import {contact} from '../server/commerce-http.mjs';
const env=await entornoAcciones();
const {R1,R2,owner,editor,manager,other,post,sql,rpc,http,quotes,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_PARTICIPAR_TEST','ACCIONES_FUENTES_TEST','ACCIONES_ATENCION_TEST'])process.env[k]='1';
const igual=(r,status,reason)=>assert.deepEqual([r.status,r.reason],[status,reason],JSON.stringify(r));
let envios=[],contesta=async({clave})=>({externo:'x-'+clave}),consulta=async()=>({estado:'desconocido'}),permisos=['comentarios','mensajes'],cuentasDe=null,alEnviar=null;
const cuenta=(r,l)=>`ensayo-${r.slice(0,8)}-${l}`;
const red=paginas=>guion(paginas,{enviarMensaje:async x=>{envios.push(x);if(alEnviar)await alEnviar();return contesta(x)},estadoMensaje:x=>consulta(x),
  cuentas:async({restaurantId:r,locationId:l})=>cuentasDe?cuentasDe():[{id:cuenta(r,l),nombre:'Cuenta',permisos,publicaciones:[{id:'pub',nombre:'P'}]}]});
try{
  red({});
  const atencionA=randomUUID(),atencionB=randomUUID(),cocina=randomUUID();
  for(const [id,sede,rol] of [[atencionA,'local-a','attention'],[atencionB,'local-b','attention'],[cocina,'local-a','kitchen']]){
    await sql('insert into auth.users(id) values ($1)',[id]);
    await sql('insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,$3,$4)',[R1,id,sede,rol]);
  }
  const {crear,vencer}=prepararSorteo(env);
  const local={restaurantId:R1,locationId:'local-a'};
  let n=0;
  const mensaje=(contacto,texto,extra={})=>({tipo:'mensaje',proveedor:'ficticia',cuenta:cuenta(R1,'local-a'),externo:'m'+ ++n,contacto,nombre:contacto,texto,fecha:new Date().toISOString(),...extra});
  const llega=(e,l=local)=>recibirEvento({rpc,local:l,evento:e});
  const lista=async(u=owner)=>(await post('atencion',{},u)).items;
  const ver=async(id,u=owner)=>post('atencion',{datos:{id}},u);
  const atender=(paso,id,extra={},u=owner,clave=randomUUID())=>post('atender',{datos:{paso,id,...extra},clave},u);
  const ultimo=r=>r.conversacion.mensajes.at(-1);

  // El mismo aviso diez veces, y diez mensajes distintos a la vez: una conversación.
  const e=mensaje('ana','<img src=x onerror=alert(1)> ¿Hay mesa en la planta baja?');
  const diez=await Promise.all(Array.from({length:10},()=>llega(e)));
  assert.deepEqual([diez.filter(r=>r.resultado==='recibido').length,new Set(diez.map(r=>r.id)).size],[1,1]);
  const id=diez[0].id;
  await Promise.all(Array.from({length:10},(_,i)=>llega(mensaje('ana','Mensaje '+i))));
  assert.deepEqual([(await lista()).length,(await ver(id)).conversacion.mensajes.length],[1,11]);
  assert.ok((await ver(id)).conversacion.mensajes.some(m=>m.texto===e.texto),'el texto se guarda y sale sin interpretar');
  assert.equal((await ver(id)).conversacion.baja,null,'«planta baja» no es una baja');
  const contactoB=await llega(mensaje('ana','Hola',{cuenta:cuenta(R1,'local-b')}),{restaurantId:R1,locationId:'local-b'});
  assert.notEqual(contactoB.id,id,'otra cuenta es otra conversación');
  // La cuenta del evento no elige el local.
  assert.equal((await llega(mensaje('ana','x',{cuenta:cuenta(R2,'local-a')}))).resultado,'ajeno');
  assert.equal((await llega(mensaje('ana','x',{cuenta:cuenta(R1,'local-b')}))).resultado,'ajeno');
  for(const malo of [null,{},mensaje('ana','x',{proveedor:'constructor'}),mensaje('ana',5),mensaje('ana','x',{fecha:'ayer'}),mensaje(cuenta(R1,'local-a'),'eco'),mensaje('ana','x',{externo:''}),mensaje('ana','x',{fecha:'2099-01-01'})])
    assert.equal((await llega(malo)).resultado,'invalido');
  await llega(mensaje('ana','antiguo',{fecha:'2025-01-01T00:00:00Z'}));
  assert.ok(Date.now()-Date.parse((await sql('select entrante from public.accion_conversaciones where id=$1',[id]))[0].entrante)<60000,'un mensaje atrasado no mueve el reloj');
  console.log('PASS AR19 · avisos repetidos y simultáneos, una conversación por contacto y cuenta, y entradas raras');

  // Quien atiende otro local no ve ni toca nada. La cocina y quien edita tampoco.
  assert.deepEqual([(await lista(atencionA)).map(c=>c.id),(await lista(atencionB)).map(c=>c.id)],[[id],[contactoB.id]]);
  igual(await ver(id,atencionB),404,'conversacion');
  for(const p of ['asignar','resolver'])igual(await atender(p,id,{},atencionB),404,'conversacion');
  igual(await atender('responder',id,{texto:'Hola'},atencionB),404,'conversacion');
  for(const u of [cocina,editor,other])igual(await post('atencion',{},u),403,'role');
  igual(await post('atencion',{},null),401,'session');
  assert.deepEqual((await post('atencion',{},owner,R2)).items,[]);
  igual(await post('atencion',{datos:{id}},owner,R2),404,'conversacion');
  assert.equal(envios.length,0);
  // Asignar, vincular con una acción del mismo local y resolver. Un mensaje nuevo la reabre.
  const accion=await crear([],{ficha,titulo:'Cena de enero'},false),ajena=await crear([],{ficha,locationId:'local-b'},false);
  assert.equal((await atender('asignar',id,{},atencionA)).conversacion.asignada,'mia');
  assert.equal((await ver(id)).conversacion.asignada,'otra');
  assert.equal((await atender('vincular',id,{accion:accion.accionId},atencionA)).conversacion.accionId,accion.accionId);
  igual(await atender('vincular',id,{accion:ajena.accionId},atencionA),404,'accion');
  assert.equal((await lista(atencionA))[0].accion,'Cena de enero');
  assert.equal((await atender('resolver',id,{},atencionA)).conversacion.estado,'resuelta');
  await llega(mensaje('ana','Otra duda'));
  assert.equal((await ver(id)).conversacion.estado,'abierta');
  console.log('PASS AR19 · asignación, relación y aislamiento por local, puesto y restaurante');

  // Contestar: misma clave, una salida. Estado según la red, que puede repetir y desordenar avisos.
  const clave=randomUUID();
  const dos=await Promise.all([1,2].map(()=>atender('responder',id,{texto:'Sí, hay mesa.'},atencionA,clave)));
  assert.ok(dos.every(r=>r.status===200));
  assert.equal(envios.length,1);
  let m=ultimo(await ver(id));
  assert.deepEqual([m.estado,m.texto,envios[0].plantilla,envios[0].contacto],['enviado','Sí, hay mesa.',null,'ana']);
  igual(await atender('responder',id,{texto:'Otro texto'},atencionA,clave),409,'clave');
  const estado=(estado,externo='x-'+m.id)=>llega({tipo:'estado',proveedor:'ficticia',cuenta:cuenta(R1,'local-a'),externo,estado});
  assert.equal((await estado('leido')).resultado,'anotado');
  assert.equal((await estado('entregado')).resultado,'sin_cambio','un aviso atrasado no baja el estado');
  assert.equal((await estado('leido')).resultado,'sin_cambio');
  assert.equal((await estado('leido','otro')).resultado,'sin_cambio');
  assert.equal((await estado('enviado')).resultado,'invalido');
  assert.equal(ultimo(await ver(id)).estado,'leido');
  // Sin confirmación: se pregunta y no se repite hasta saber que no salió.
  contesta=async()=>{throw Error('corte')};
  m=ultimo(await atender('responder',id,{texto:'Corte'},atencionA));
  assert.equal(m.estado,'incierto');
  await atender('repetir',id,{aviso:m.id},atencionA);
  assert.equal(envios.length,2);
  consulta=async()=>({estado:'no_enviado'});contesta=async({clave})=>({externo:'x-'+clave});
  assert.equal(ultimo(await atender('repetir',id,{aviso:m.id},atencionA)).estado,'enviado');
  assert.equal(envios.length,3);
  await atender('repetir',id,{aviso:m.id},atencionA);
  assert.equal(envios.length,3,'lo aceptado no se repite');
  // El servidor cayó antes de enviar: se puede reanudar y sale una vez.
  await sql("insert into public.accion_avisos(conversacion,sentido,finalidad,texto,referencia,estado,fecha) values ($1,'sale','respuesta','A medias','r','pendiente',now())",[id]);
  m=ultimo(await ver(id));
  await Promise.all([1,2,3].map(()=>atender('repetir',id,{aviso:m.id},atencionA)));
  assert.deepEqual([ultimo(await ver(id)).estado,envios.length],['enviado',4]);
  contesta=async()=>{throw Object.assign(Error('x'),{rechazo:'contenido'})};
  m=ultimo(await atender('responder',id,{texto:'No vale'},atencionA));
  assert.deepEqual([m.estado,m.motivo],['fallido','rechazo']);
  contesta=async({clave})=>({externo:'x-'+clave});
  // Sin conexión no sale nada y nunca figura como aceptado.
  permisos=['comentarios'];
  assert.equal((await ver(id)).conectada,false);
  m=ultimo(await atender('responder',id,{texto:'Sin permiso'},atencionA));
  assert.deepEqual([m.estado,m.motivo,envios.length],['retenido','permiso',5]);
  cuentasDe=()=>{throw Error('caída')};
  assert.equal((await ver(id)).conectada,false);
  m=ultimo(await atender('responder',id,{texto:'Red caída'},atencionA));
  assert.deepEqual([m.estado,m.motivo,envios.length],['fallido','red',5]);
  cuentasDe=null;permisos=['comentarios','mensajes'];
  // Pasada la ventana, una respuesta libre se detiene.
  await sql("update public.accion_conversaciones set entrante=now()-interval '25 hours' where id=$1",[id]);
  m=ultimo(await atender('responder',id,{texto:'Tarde'},atencionA));
  assert.deepEqual([m.estado,m.motivo,envios.length],['retenido','ventana',5]);
  await llega(mensaje('ana','Sigo aquí'));
  console.log('PASS AR19 · una salida por clave, estados que solo avanzan, envío sin confirmar y cuenta sin conexión');

  // Comercial: permiso del canal, cola, baja y nueva comprobación al salir.
  envios=[];
  const promo=(extra={},u=owner)=>atender('comercial',id,{texto:'Menú nuevo',...extra},u);
  igual(await promo(),409,'sin_permiso');
  igual(await promo({},atencionA),403,'role');
  igual(await atender('permiso',id,{prueba:'Lo pidió'},atencionA),403,'role');
  igual(await atender('permiso',id,{prueba:' '}),422,'prueba');
  assert.equal((await atender('permiso',id,{prueba:'Casilla del formulario, 3 de enero'})).conversacion.comercial,true);
  m=ultimo(await promo());
  assert.deepEqual([m.estado,envios.length,/BAJA/.test(m.texto)],['pendiente',0,true]);
  igual(await atender('pendientes',null,{},atencionA),403,'role');
  assert.equal((await llega(mensaje('ana','  Baja. '))).resultado,'recibido');
  m=(await ver(id)).conversacion.mensajes.find(x=>x.id===m.id);
  assert.deepEqual([m.estado,m.motivo],['retenido','baja']);
  await atender('pendientes');
  igual(await promo(),409,'baja');
  assert.equal(ultimo(await atender('repetir',id,{aviso:m.id})).finalidad,'consulta');
  assert.equal(envios.length,0,'la baja frena lo que esperaba, también al reintentar');
  // Contestar a su consulta sigue permitido.
  assert.equal(ultimo(await atender('responder',id,{texto:'Anotado'},atencionA)).estado,'enviado');
  envios=[];
  // Un permiso posterior a la baja vuelve a valer. Si se retira mientras espera, se comprueba al salir.
  await atender('permiso',id,{prueba:'Lo pide de nuevo por escrito'});
  const espera=ultimo(await promo({idioma:'en'}));
  assert.match(espera.texto,/STOP/);
  await sql('update public.accion_conversaciones set permiso=null,prueba=null,baja=null where id=$1',[id]);
  await atender('pendientes');
  m=(await ver(id)).conversacion.mensajes.find(x=>x.id===espera.id);
  assert.deepEqual([m.estado,m.motivo,envios.length],['retenido','sin_permiso',0]);
  await atender('permiso',id,{prueba:'Otra vez'});
  await promo({texto:'Uno solo'});
  await sql("update public.accion_conversaciones set entrante=now()-interval '9 days' where id=$1",[id]);
  await Promise.all(Array.from({length:6},()=>atender('pendientes')));
  assert.deepEqual([envios.length,envios[0].plantilla],[1,'comercial'],'seis a la vez, una salida y con plantilla');
  // La baja de un canal no toca a otro contacto ni al permiso de otra cuenta.
  assert.equal((await ver(contactoB.id)).conversacion.baja,null);
  console.log('PASS AR19 · permiso comercial, baja en cola, retirada antes de salir y plantilla fuera de la ventana');

  // Aviso a quien ganó: solo a esa persona, por esa red, una vez y sin código.
  envios=[];
  const sorteo=async()=>{
    const a=await crear([],{ficha,titulo:'Sorteo',suplentes:1},false);
    red({'':pagina([comentario(1),comentario(2)])});
    const f=(await post('fuentes',{accionId:a.accionId})).proveedores[0].cuentas[0];
    await vencer(a.accionId);
    const l=await post('leer',{...a,datos:{proveedor:'ficticia',cuenta:f.id,publicacion:f.publicaciones[0].id,reglas}});
    assert.equal(l.status,200,l.reason);
    for(const op of ['cerrar','resolver'])assert.equal((await post(op,a)).status,201,op);
    return a;
  };
  const premio=async a=>(await post('ver',{accionId:a.accionId})).premios[0];
  const avisar=(a,p,u=owner,extra={})=>post('avisarPremio',{...a,datos:{plaza:p.plaza,entrada:p.entrada.id,...extra}},u);
  const a=await sorteo();let p=await premio(a);
  igual(await avisar(a,p,atencionA),404,'accion');
  igual(await avisar(a,p,editor),403,'role');
  permisos=['comentarios'];igual(await avisar(a,p),409,'canal');permisos=['comentarios','mensajes'];
  const avisos=await Promise.all([1,2,3].map(()=>avisar(a,p)));
  assert.ok(avisos.every(r=>r.status===200),JSON.stringify(avisos));
  assert.equal((await avisar(a,p,manager,{idioma:'en'})).estado,'enviado');
  const [{autor}]=await sql("select original->>'authorId' autor from public.accion_observaciones where id=$1",[p.entrada.id]);
  assert.deepEqual([envios.length,envios[0].contacto,envios[0].plantilla],[1,autor,'premio']);
  assert.ok(envios[0].texto.includes(p.entrada.referencia)&&!/[A-Z2-9]{4}-[A-Z2-9]{4}/.test(envios[0].texto.split('\nhttp')[0].replace(p.entrada.referencia,'')),'referencia sí, código no');
  assert.match(envios[0].texto,/accion\.html\?.*utm_content=resultado/);
  // Si pierde el premio mientras el aviso esperaba, no sale. El suplente recibe el suyo.
  const b=await sorteo();p=await premio(b);
  permisos=['comentarios','mensajes'];envios=[];contesta=async()=>{throw Object.assign(Error('x'),{rechazo:'x'})};
  assert.equal((await avisar(b,p)).estado,'fallido');
  contesta=async({clave})=>({externo:'x-'+clave});
  const [{conversacion,id:avisoId}]=await sql("select conversacion,id from public.accion_avisos where accion_id=$1",[b.accionId]);
  assert.equal((await post('sustituir',{...b,datos:{plaza:1,entrada:p.entrada.id,causa:'renuncia',motivo:'No puede venir'}})).status,200);
  m=(await atender('repetir',conversacion,{aviso:avisoId})).conversacion.mensajes.find(x=>x.id===avisoId);
  assert.deepEqual([m.estado,m.motivo,envios.length],['retenido','premio',1]);
  igual(await avisar(b,p),409,'premio');
  const suplente=await premio(b);
  assert.equal((await avisar(b,suplente)).estado,'enviado');
  assert.equal(envios.length,2);
  // Quien entró por CSV o formulario no se puede avisar por aquí.
  const c=await crear(['Eva'],{suplentes:0});
  for(const op of ['cerrar','resolver'])await post(op,c);
  igual(await avisar(c,await premio(c)),409,'canal');
  console.log('PASS AR19 · aviso de premio a una persona, una vez, sin código y detenido si deja de tenerlo');

  // Consulta desde la página pública: opcional, y visible solo para quien atiende esa sede.
  const slug=async x=>(await sql('select slug from public.acciones where id=$1',[x.accionId]))[0].slug;
  const escribe=extra=>http({action:'send',restaurantId:R1,subject:'otro',message:'¿Puedo llevar acompañante?',reply:'ana@example.invalid',consent:true,...extra},null,contact);
  await sql("insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) select id,7,snapshot from public.restaurant_projects where id=$1 on conflict do nothing",[R1]);
  const qa=await escribe({accion:await slug(accion)}),qb=await escribe({accion:await slug(ajena)}),qc=await escribe({accion:'nada'});
  assert.deepEqual([qa.status,qb.status,qc.status],[201,201,201]);
  const buzon=async u=>(await http({action:'inbox',restaurantId:R1},u,contact)).messages;
  assert.deepEqual((await buzon(owner)).map(x=>x.accion||null).sort(),['Cena de enero','Cena para dos',null]);
  assert.deepEqual((await buzon(atencionA)).map(x=>x.id).sort(),[qa.id,qc.id].sort());
  igual(await http({action:'delete',restaurantId:R1,id:qb.id},atencionA,contact),404,undefined);
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:await slug(accion),source:'web',content:'qr'})).consultas,true);
  // Apagado: ni conversaciones, ni avisos, ni consultas. El formulario de contacto sigue igual.
  delete process.env.ACCIONES_ATENCION_TEST;
  igual(await post('atencion'),404,'apagado');
  igual(await atender('responder',id,{texto:'x'}),404,'apagado');
  igual(await avisar(b,suplente),404,'apagado');
  assert.equal((await quotes({action:'acciones-ficha',restaurantId:R1,slug:await slug(accion),source:'web',content:'qr'})).consultas,undefined);
  assert.equal((await buzon(owner)).length,3);
  process.env.ACCIONES_ATENCION_TEST='1';process.env.VERCEL_ENV='production';
  assert.equal((await post('atencion')).ok,false);
  process.env.VERCEL_ENV='preview';
  for(const t of ['accion_conversaciones','accion_avisos','accion_consultas'])
    assert.ok((await sql('select relrowsecurity ok from pg_class where oid=$1::regclass',['public.'+t]))[0].ok);
  console.log('PASS AR19 · consulta desde la acción, buzón por sede, apagado y producción cerrada');
}finally{restaurar();await close()}

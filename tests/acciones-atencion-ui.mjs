// AR19 · Preguntar en la página de la acción y atender conversaciones en Studio. ES/EN, tres anchos y dos motores.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {guion,restaurar,comentario,pagina,reglas} from './support/acciones-fuentes.mjs';
import {ficha} from './support/acciones-referidos.mjs';
import {rutaFicha} from '../commerce/acciones-ficha.mjs';
import {contact} from '../server/commerce-http.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,post,sql,http,quotes,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_FUENTES_TEST','ACCIONES_ATENCION_TEST'])process.env[k]='1';
const {crear,vencer}=prepararSorteo(env);
const {server,url}=await startServer(0),b=await (MOTOR==='webkit'?webkit:chromium).launch(),errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'atencion'});
let corta=false,envios=0,permisos=['comentarios','mensajes'];
const cuentas=async({restaurantId,locationId})=>[{id:`ensayo-${restaurantId.slice(0,8)}-${locationId}`,nombre:'Cuenta de ensayo',permisos,publicaciones:[{id:'pub',nombre:'P'}]}];
guion({'':pagina([comentario(1),comentario(2)])},{cuentas,enviarMensaje:async({clave})=>{envios++;if(corta)throw Error('x');return {externo:'e-'+clave}},estadoMensaje:async()=>({estado:'no_enviado'})});
try{
  const agente=randomUUID();
  await sql('insert into auth.users(id) values ($1)',[agente]);
  await sql("insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'local-a','attention')",[R1,agente]);
  const cena=await crear([],{ficha,titulo:'Cena de enero'},false);
  const [{slug}]=await sql('select slug from public.acciones where id=$1',[cena.accionId]);
  // Página pública: la pregunta llega al buzón con el nombre de la acción.
  const p=await b.newPage({locale:'es-ES',viewport:{width:390,height:844},reducedMotion:'reduce'});
  p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(e.message));
  let cae=true;
  await p.route('**/api/**',async route=>{
    const body=route.request().postDataJSON(),esContacto=route.request().url().includes('/api/contact');
    if(esContacto&&cae){cae=false;return route.abort()}
    const json=esContacto?await http(body,null,contact):await quotes(body);
    await route.fulfill({status:json.status,json});
  });
  await p.goto(url+rutaFicha(R1,slug,{source:'web',content:'qr'}));
  const ask=p.locator('#ask'),manda=()=>ask.getByRole('button').click();
  await ask.locator('[name=message]').fill('¿Puedo llevar a mi hermana?');
  await manda();
  await ask.getByText('Marca la casilla').waitFor();
  await ask.locator('[name=consent]').check();
  await ask.locator('[name=reply]').fill('ana@example.invalid');
  await manda();
  await ask.getByText('No sabemos si el mensaje ha llegado.').waitFor();
  assert.equal(await ask.locator('[name=message]').inputValue(),'¿Puedo llevar a mi hermana?');
  await medir(p,'#ask','pregunta');
  await manda();
  await ask.getByText('Mensaje recibido.').waitFor();
  assert.equal(await ask.locator('form').count(),0);
  await p.click('#lang');
  await ask.getByText('Message received.').waitFor();
  assert.equal((await http({action:'inbox',restaurantId:R1},owner,contact)).messages[0].accion,'Cena de enero');
  // El buzón de siempre muestra la acción y pinta el texto como texto.
  await p.evaluate(async()=>{document.body.innerHTML='<div id="b"></div>';
    (await import('/studio-inbox.mjs')).mount(document.querySelector('#b'),{token:async()=>'x',projectId:'r',fetchImpl:async()=>Response.json({ok:true,messages:[{id:'1',subject:'otro',message:'<b>hola</b>',createdAt:'2026-01-01',accion:'<i>Cena</i>'}]})})});
  await p.getByText('Sobre la acción: <i>Cena</i>').waitFor();
  await p.getByText('<b>hola</b>').waitFor();
  assert.equal(await p.locator('#b :is(b,i)').count(),0);
  console.log('PASS AR19 · preguntar desde la acción, respuesta perdida y buzón de contacto');

  // Atención: solo conversaciones y entrega. Contesta, y ve un envío sin confirmar.
  const abrir=async quien=>{const s=await studio(quien),caja=s.p.locator('.ar-atencion');await caja.locator('summary').first().click();
    return {s,caja,di:t=>caja.locator('[role=status]').first().getByText(t).waitFor(),boton:n=>caja.getByRole('button',{name:n,exact:true}).first().click()}};
  let {s,caja,di,boton}=await abrir(agente);
  await caja.getByText('Todavía no hay conversaciones.').waitFor();
  assert.equal(await s.p.getByRole('button',{name:'Nueva acción'}).count(),0);
  await caja.getByText('Escribir como un cliente inventado').click();
  await caja.locator('[name=textoEnsayo]').fill('<img src=x onerror=alert(1)> ¿A qué hora cierran la lista?');
  await boton('Recibir en el ensayo');
  await caja.locator('.ar-texto').getByText('<img src=x').waitFor();
  assert.equal(await caja.locator('img').count(),0);
  await caja.locator('[name=accionConversacion]').selectOption({label:'Cena de enero'});
  await boton('Guardar relación');
  await boton('Asignármela');
  await caja.getByText('La llevas tú').waitFor();
  assert.equal(await caja.getByText('Mensajes comerciales').count(),0);
  await caja.locator('[name=respuestaConversacion]').fill('A las diez de la noche.');
  s.perder='atender';
  await boton('Responder');
  await di('No se pudo completar. Vuelve a intentarlo.');
  await boton('Responder');
  await caja.getByText('Aceptado en el ensayo').waitFor();
  assert.equal(envios,1,'la respuesta perdida no duplica el mensaje');
  corta=true;
  await caja.locator('[name=respuestaConversacion]').fill('¿Te guardo sitio?');
  await boton('Responder');
  await caja.getByText('Sin confirmar').waitFor();
  await medir(s.p,'.ar-atencion','charla');
  if(FOTOS){await caja.locator('.ar-charla').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));await s.p.screenshot({path:FOTOS+'/atencion-mensajes-390.png'})}
  corta=false;
  await boton('Comprobar');
  await caja.getByText('Sin confirmar').waitFor({state:'detached'});
  assert.equal(envios,3);
  // Cuenta sin permiso de mensajes: borrador para copiar y ningún estado de envío.
  permisos=['comentarios'];
  await boton('Volver a las conversaciones');
  await caja.locator('.ar-hilos button').click();
  await caja.getByText('La cuenta no está conectada.').waitFor();
  assert.equal(await caja.getByRole('button',{name:'Responder',exact:true}).count(),0);
  await s.p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.copiado=t}}}));
  await caja.locator('[name=respuestaConversacion]').fill('Borrador');
  await boton('Copiar borrador');
  await di('No se ha enviado nada.');
  assert.deepEqual([await s.p.evaluate(()=>window.copiado),envios,/Enviado/.test(await caja.innerText())],['Borrador',3,false]);
  permisos=['comentarios','mensajes'];
  await s.ctx.close();
  console.log('PASS AR19 · atención responde una vez, comprueba un envío dudoso y copia un borrador sin conexión');

  // Responsable: permiso, cola comercial, baja y aviso de premio.
  ({s,caja,di,boton}=await abrir(owner));
  await caja.locator('.ar-hilos button').click();
  await caja.locator('[name=pruebaPermiso]').fill('Casilla del formulario, 3 de enero');
  await boton('Anotar permiso');await di('Permiso anotado.');
  await caja.locator('[name=promoConversacion]').fill('Menú nuevo el jueves');
  await boton('Dejar en la cola');await di('Todavía no ha salido.');
  assert.equal(envios,3);
  await medir(s.p,'.ar-atencion','comercial');
  if(FOTOS){await caja.locator('[name=promoConversacion]').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-200));await s.p.screenshot({path:FOTOS+'/atencion-cola-390.png'})}
  await boton('Anotar baja');await di('Baja anotada.');
  await caja.getByText('Pidió la baja.',{exact:true}).waitFor();
  assert.equal(await caja.getByRole('button',{name:'Reintentar'}).count(),0);
  await boton('Volver a las conversaciones');
  await caja.locator('.ar-hilos').waitFor();
  assert.equal(await caja.getByRole('button',{name:'Enviar los comerciales en espera'}).count(),0);
  await medir(s.p,'.ar-atencion','lista');
  await s.idioma('en');
  await caja.getByText('Refresh conversations').waitFor();
  await caja.locator('.ar-hilos button').click();
  await caja.getByText('This person opted out.').first().waitFor();
  if(FOTOS){await caja.locator('.ar-charla').evaluate(e=>scrollTo(0,e.getBoundingClientRect().bottom+scrollY-420));await s.p.screenshot({path:FOTOS+'/atencion-en-390.png'})}
  await s.idioma('es');
  const premio=await crear([],{ficha,titulo:'Sorteo leído',suplentes:0},false);
  const c=(await post('fuentes',{accionId:premio.accionId})).proveedores[0].cuentas[0];
  await vencer(premio.accionId);
  const leido=await post('leer',{...premio,datos:{proveedor:'ficticia',cuenta:c.id,publicacion:c.publicaciones[0].id,reglas}});
  assert.equal(leido.lecturas?.at(-1).leidas,2,JSON.stringify(leido).slice(0,400));
  for(const op of ['cerrar','resolver']){const r=await post(op,premio);assert.equal(r.status,201,op+' '+r.reason)}
  await s.click('Actualizar');
  await s.p.getByRole('button',{name:/^Sorteo leído ·/}).click();
  const caj=s.p.locator('section.ar-premios');
  await caj.getByRole('button',{name:'Avisar por mensaje'}).click();
  await caj.getByText('Aviso aceptado en el ensayo. Nadie lo recibe.').waitFor();
  await caj.getByRole('button',{name:'Avisar por mensaje'}).click();
  await caj.getByText('Aviso aceptado en el ensayo. Nadie lo recibe.').waitFor();
  assert.equal(envios,4,'repetir no manda otro aviso');
  await medir(s.p,'section.ar-premios','premio');
  assert.deepEqual(await s.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/conversaci|mensaje|permiso|baja|aviso|borrador|red |comercial/i.test(x))),[]);
  assert.deepEqual(errors,[]);
  console.log('PASS AR19 · permiso, cola, baja y aviso de premio desde Studio, ES/EN y 320/390/1200');
}finally{restaurar();await b.close();server.close();await close()}

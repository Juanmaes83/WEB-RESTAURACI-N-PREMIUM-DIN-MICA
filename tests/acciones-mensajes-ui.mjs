// AR17 · Configurar la respuesta, probarla y resolver un envío sin confirmar desde Studio. ES/EN y tres anchos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {guion,restaurar} from './support/acciones-fuentes.mjs';
import {ficha} from './support/acciones-referidos.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,http,quotes,close}=env;
for(const k of ['ACCIONES_TEST','ACCIONES_FICHA_TEST','ACCIONES_MENSAJES_TEST'])process.env[k]='1';
const {crear}=prepararSorteo(env);
const {server,url}=await startServer(0),b=await (MOTOR==='webkit'?webkit:chromium).launch(),errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'mensajes'});
let corta=false,envios=0;
guion({},{responder:async({clave})=>{envios++;if(corta)throw Error('x');return {externo:'e-'+clave}},consultar:async()=>({estado:'no_enviado'})});
try{
  await crear([],{ficha,titulo:'Escribe cena'},false);
  const s=await studio(owner),caja=s.p.locator('.ar-respuestas'),di=async t=>caja.locator('[role=status]').getByText(t).waitFor();
  const boton=n=>caja.getByRole('button',{name:n,exact:true}).first().click();
  await s.click('Escribe cena · local-a · Sorteo · Activa');
  await caja.locator('summary').click();
  await caja.getByText('Todavía no hay respuestas.').waitFor();
  await caja.locator('[name=palabraRespuesta]').fill('dos palabras');
  await caja.locator('[name=respuestaActiva]').check();
  await boton('Guardar respuesta');
  await di('Escribe una sola palabra y un mensaje sin arrobas.');
  await caja.locator('[name=palabraRespuesta]').fill('CENA');
  await boton('Guardar respuesta');
  await di('Respuestas activadas.');
  assert.equal(await caja.locator('[name=palabraRespuesta]').inputValue(),'cena');
  await caja.locator('[name=comentarioPrueba]').fill('Escenario');
  await boton('Probar');
  await di('No se envía nada.');
  assert.equal(envios,0);
  await caja.locator('[name=comentarioPrueba]').fill('¡Quiero cena!');
  // La respuesta se pierde de camino al navegador. Repetir no manda otra.
  s.perder='probar';
  await boton('Probar');
  await di('No se pudo completar. Vuelve a intentarlo.');
  await boton('Probar');
  await di('Ese comentario ya tenía respuesta.');
  assert.equal(envios,1);
  corta=true;
  await caja.locator('[name=comentarioPrueba]').fill('Cena, por favor');
  await boton('Probar');
  await di('La red no ha confirmado el envío.');
  await caja.locator('.ar-bandeja').getByText('Sin confirmar').waitFor();
  await medir(s.p,'.ar-respuestas','bandeja');
  if(FOTOS){await caja.locator('.ar-bandeja').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-160));await s.p.screenshot({path:FOTOS+'/mensajes-estados-390.png'})}
  corta=false;
  await boton('Comprobar');
  await di('Respuesta simulada aceptada.');
  assert.deepEqual([envios,await caja.locator('.ar-bandeja li').count(),await caja.locator('.ar-bandeja button').count()],[3,2,0]);
  await s.idioma('en');
  await caja.getByText('Reply inbox').waitFor();
  if(FOTOS){await caja.evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY-12));await s.p.screenshot({path:FOTOS+'/mensajes-en-390.png'})}
  await s.idioma('es');
  await caja.locator('[name=respuestaActiva]').uncheck();
  await boton('Guardar respuesta');
  await di('Respuestas apagadas.');
  assert.equal(await caja.locator('[name=comentarioPrueba]').count(),0);
  assert.deepEqual(await s.p.evaluate(()=>window.RestaurantIdiomas.missing().filter(x=>/respuesta|comentario|mensaje/i.test(x))),[]);
  assert.deepEqual(errors,[]);
  console.log('PASS AR17 · Studio configura, prueba, comprueba un envío sin confirmar y apaga, ES/EN y 320/390/1200');
}finally{restaurar();await b.close();server.close();await close()}

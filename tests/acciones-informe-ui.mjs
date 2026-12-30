// AR13 · Resultados en Studio: ejemplo del maestro, cupón con devolución, datos ausentes, ES/EN y tres anchos.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {entornoAcciones} from './support/acciones.mjs';
import {prepararSorteo,datosSorteo} from './support/acciones-sorteo.mjs';
import {panelAcciones} from './support/acciones-studio.mjs';
import {sembrarInforme,ejemplo} from './support/acciones-informe.mjs';
const {MOTOR,FOTOS}=process.env;
const env=await entornoAcciones();
const {R1,owner,editor,post,http,quotes,sql,close}=env;
process.env.ACCIONES_TEST=process.env.ACCIONES_FICHA_TEST='1';
const {crear}=prepararSorteo(env),{visitas,entradas,presupuesto,pedido}=sembrarInforme(env);
const {server,url}=await startServer(0);
const b=await (MOTOR==='webkit'?webkit:chromium).launch();
const errors=[];
const {studio,medir}=panelAcciones({b,url,R1,http,quotes,errors,FOTOS,prefijo:'informe'});
// Nodos de texto unidos por espacios: `innerText` separa las cifras de forma distinta en cada motor.
const lee=loc=>loc.evaluate(e=>{
  const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),xs=[];
  while(w.nextNode())if(w.currentNode.parentElement.tagName!=='STYLE')xs.push(w.currentNode.data);
  return xs.join(' ').replace(/\s+/g,' ').trim();
});
try{
  const ficha={organizador:'Casa del Río',requisitos:'Mayores de edad',privacidad:'Solo sorteo',contacto:'Recepción',resolucion:'Sorteo',reclamacion:'En persona'};
  const cena=await crear([],{ficha,titulo:'Cena para dos'});
  for(const [origen,v,recibidas,validas] of ejemplo){
    await visitas(cena.accionId,origen,v);
    await entradas(cena.accionId,origen,validas);
    await entradas(cena.accionId,origen,recibidas-validas,'rechazada',origen==='mesa'?'Sin contestar':'Fuera de zona');
  }
  const redes=await crear(['Ana','Luis'],{titulo:'Comenta y gana'});
  await sql(`update public.restaurant_preview_publications set snapshot=replace(snapshot::text,'"maxUses": 1','"maxUses": 99')::jsonb`);
  const promo={...datosSorteo,tipo:'promo',titulo:'Diez por ciento',codigo:'MESA10',ficha};
  for(const k of ['premio','unidades','suplentes','plazoHoras'])delete promo[k];
  const {accionId}=await post('crear',{datos:promo});
  assert.equal((await post('activar',{accionId,revision:1})).status,200);
  await visitas(accionId,'instagram',12);
  await presupuesto();
  await pedido(await presupuesto(),[['payment.captured',3200],['refund.succeeded',500]]);

  const jefe=await studio(owner),{p}=jefe,informe=p.locator('.ar-informe');
  const abrir=async titulo=>{
    await p.getByRole('button',{name:new RegExp('^'+titulo)}).click();
    await informe.getByRole('button',{name:'Ver resultados'}).waitFor();
  };
  await abrir('Cena para dos');
  // Una respuesta perdida se puede repetir y no deja cifras a medias.
  jefe.perder='informe';
  await jefe.click('Ver resultados');
  await informe.getByText('No se pudieron cargar los resultados. Repite.').waitFor();
  assert.equal(await informe.locator('dl').count(),0);
  await jefe.click('Ver resultados');
  const bloques=informe.locator('.ar-origen');
  await bloques.nth(3).waitFor();
  const leidos=await Promise.all((await bloques.all()).map(lee));
  assert.deepEqual(leidos.map(x=>x.match(/^(.+?) Visitas (\d+) Recibidas (\d+) Válidas (\d+) Entregados (\d+) ([\d,]+) válidas por cada 100 visitas$/)?.slice(1)),
    [['Instagram','200','60','50','0','25'],['WhatsApp','80','40','32','0','40'],['QR de mesa','40','24','20','0','50'],['Todos los enlaces','320','124','102','0','31,9']]);
  assert.match(await lee(informe.locator('.ar-motivos')),/Rechazada · Fuera de zona 18 Rechazada · Sin contestar 4/);
  await medir(p,'.ar-informe','sorteo');
  await jefe.idioma('en');
  await informe.getByText('Table QR').waitFor();
  assert.match(await lee(bloques.last()),/31\.9 valid per 100 visits/);
  await medir(p,'.ar-informe','sorteo-en');
  await jefe.idioma('es');
  // Consultar resultados no pide clave ni marca cambios sin guardar.
  assert.ok(jefe.pedidos.filter(x=>x.op==='informe').every(x=>!('clave' in x)));
  await jefe.click('Volver a la lista');
  console.log('PASS AR13 · ejemplo del maestro en Studio, reintento, motivos y ES/EN');

  await abrir('Diez por ciento');
  await jefe.click('Ver resultados');
  await informe.locator('.ar-neta').waitFor();
  assert.match(await lee(informe.locator('.ar-neta')),/Venta neta 27,00 € Cobrado 32,00 € · Devuelto 5,00 €/);
  assert.match(await lee(informe.locator('dl').first()),/Canjes 2 Canjes sin cobro 1 Pedidos pagados 1 Pedidos con devolución 1/);
  await informe.getByText(/Red de origen: desconocida/).waitFor();
  await medir(p,'.ar-informe','cupon');
  await jefe.click('Volver a la lista');
  await abrir('Comenta y gana');
  await jefe.click('Ver resultados');
  await informe.getByText('Importadas de redes').waitFor();
  assert.match(await lee(informe),/Visitas Sin datos La acción no tiene página para tus clientes/);
  assert.match(await lee(bloques.first()),/^Instagram Recibidas 2 Válidas 2 Entregados 0$/);
  await medir(p,'.ar-informe','sin-datos');
  await jefe.ctx.close();
  // Quien solo edita no ve ventas ni participación.
  const edita=await studio(editor,1200);
  await edita.p.getByRole('button',{name:/^Cena para dos/}).click();
  await edita.p.getByRole('button',{name:'Recargar versión guardada'}).waitFor();
  assert.equal(await edita.p.locator('.ar-informe').count(),0);
  await edita.ctx.close();
  assert.deepEqual(errors,[]);
  console.log('PASS AR13 · venta neta, canje sin cobro, sin datos, permisos y 320/390/1200');
}finally{await b.close();server.close();await close()}

/* M04 · Lector de la foto y acceso desde el Studio normal (sin ?tienda=ensayo) — Chromium, datos ficticios, sin red.
   El lector (tesseract.js en jsDelivr) se sustituye por un módulo falso servido en su misma URL: aquí se prueba la
   integración; la calidad real de lectura se mide aparte con tests/m04-ocr-real.mjs (en local, con red).
     node tests/m04-lector-foto-e2e.mjs · QA_DIR=<carpeta para capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {TESSERACT_URL,TESSERACT_VERSION,confidenceNote} from '../commerce/menu-ocr.mjs';

const {server,url:local}=await startServer(0);
const url=local.replace(/\/\/(127\.0\.0\.1|localhost)/,'//ensayo.test');
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
/* nombre de host propio: en localhost el Studio no pregunta por M04 (ahí corren las pruebas estáticas sin /api) */
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept())};
/* PNG de 1×1 (la foto real no importa: el lector es falso) */
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
const FAKE=`export default {createWorker:async(lang,oem,opts)=>{window.__ocrLang=lang;
  opts?.logger?.({status:'recognizing text',progress:0.5});
  return {recognize:async()=>({data:{text:window.__ocrText||'',confidence:window.__ocrConf??90}}),terminate:async()=>{window.__ocrDone=(window.__ocrDone||0)+1}}}};`;
const CARTA='ENTRANTES\nCroquetas de jamón 9,50 €\nPulpo a la gallega 18,50 €\nPOSTRES\nTarta de queso 6 €\n';

async function newPage(viewport,{m04=true,ocr='fake',base=url}={}){
  const ctx=await browser.newContext({viewport});
  const calls=[];
  await ctx.route('**/*',async r=>{
    const u=r.request().url();
    if(u===TESSERACT_URL){
      if(ocr==='fake')return r.fulfill({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE});
      return r.abort();
    }
    if(u.startsWith(base+'/api/quotes')&&r.request().method()==='POST'){
      const b=JSON.parse(r.request().postData()||'{}');calls.push(b.action);
      /* como el servidor real: sin un UUID de local la ruta responde 422 antes de mirar la acción */
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(b.restaurantId||'')))return r.fulfill({status:422,contentType:'application/json',body:'{"ok":false,"reason":"restaurant"}'});
      if(b.action==='m04-status')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:m04})});
      return r.fulfill({status:404,contentType:'application/json',body:'{"ok":false}'});
    }
    return u.startsWith(base)?r.continue():r.abort();
  });
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('brand.name','Local Foto');c.set('modules.storefront.catalog',null);
    c.set('dishes',[{id:'p1',name:'Pizza de rúcula',short:'Rúcula',category:'Pizzas',price:'18'}]);
    try{localStorage.removeItem('restaurant.m04.draft.local-foto')}catch{}});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  return {ctx,page,calls};
}
const block=p=>p.locator('.fs-m04-admin');

try{
  assert.equal(TESSERACT_VERSION,'7.0.0');assert.match(TESSERACT_URL,/^https:\/\/cdn\.jsdelivr\.net\/npm\/tesseract\.js@7\.0\.0\/dist\/tesseract\.esm\.min\.js$/);
  assert.match(confidenceNote(40),/con dificultad/);assert.match(confidenceNote(65),/aceptable/);assert.equal(confidenceNote(90),'');assert.equal(confidenceNote(NaN),'');
  const http=readFileSync(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(http,/action==='m04-status'\)return send\(res,\{status:200,ok:true,enabled:env\('M04_TEST'\)==='1'&&env\('VERCEL_ENV'\)!=='production'\}\)/);
  const guard=readFileSync(new URL('../class4-runtime-guard.js',import.meta.url),'utf8');
  assert.match(guard,/restaurantId:'00000000-0000-4000-8000-000000000000',action:'m04-status'/);assert.match(guard,/localhost\|127/);assert.match(guard,/closest\?\.\('\.studio-open'\)\)\{loadStudioCapabilities\(\);loadMenuDraftStudio\(\)[;}]/);
  ok('versión fijada 7.0.0, avisos de confianza, interruptor M04_TEST nunca en Producción y carga solo al abrir el Studio');

  {
    const {ctx,page,calls}=await newPage({width:1280,height:900},{m04:false});
    await page.waitForTimeout(1200);
    assert.equal(await block(page).count(),0);
    assert.deepEqual(calls.filter(a=>a==='m04-status').length,1);
    assert.equal(await page.evaluate(()=>[...document.scripts].some(s=>/tesseract/.test(s.src))||performance.getEntriesByType('resource').some(r=>/tesseract|menu-draft|menu-ocr/.test(r.name))),false);
    await ctx.close();
  }
  {
    const {ctx,page,calls}=await newPage({width:1280,height:900},{base:local});
    await page.waitForTimeout(1200);
    assert.equal(calls.length,0,'en localhost no se pregunta');assert.equal(await block(page).count(),0);
    await ctx.close();
  }
  ok('en localhost (pruebas estáticas sin /api) el Studio ni siquiera pregunta: sin 404 en la consola');

  ok('apagada (lo normal y siempre en Producción): sin ?tienda=ensayo el Studio no monta el bloque ni descarga el lector ni el modelo');

  const {ctx,page,calls}=await newPage({width:1280,height:900});
  await block(page).waitFor({timeout:20000});
  assert.equal(await page.evaluate(()=>new URLSearchParams(location.search).get('tienda')),null);
  assert.ok(calls.includes('m04-status'));
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/tesseract/.test(r.name))),false,'el lector no se descarga hasta elegir una foto');
  ok('encendida (M04_TEST): el bloque aparece en el panel Pedido del Studio normal, sin ?tienda=ensayo, y el lector aún no se descarga');

  const B=block(page);
  await page.evaluate(([t,c])=>{window.__ocrText=t;window.__ocrConf=c},[CARTA,62]);
  await B.getByLabel('Foto de la carta').setInputFiles({name:'carta.png',mimeType:'image/png',buffer:PNG});
  await page.waitForFunction(()=>document.querySelectorAll('.fs-m04-item').length===3);
  assert.equal(await page.evaluate(()=>window.__ocrLang),'spa');
  assert.equal(await page.evaluate(()=>window.__ocrDone),1,'el lector se cierra al terminar');
  assert.match(await B.locator('.fs-admin-status').innerText(),/3 platos leídos.*Lectura aceptable/);
  assert.match(await B.getByLabel('Texto de la carta').inputValue(),/Croquetas de jamón 9,50 €/);
  assert.equal(await B.getByLabel('Foto de la carta').isDisabled(),false);
  if(out)await page.screenshot({path:`${out}/m04-foto-leida-1280.png`});
  ok('foto → lector en el dispositivo (español) → texto → mismo borrador revisable, con aviso de confianza');

  await B.getByLabel('Fecha de la carta').fill('2026-12-22');await B.getByLabel('Fecha de la carta').press('Tab');
  for(const i of [1,2,3]){
    const it=B.locator(`[data-m04-item="borrador-${i}"]`);
    await it.getByRole('button',{name:'Precio correcto'}).click();
    await B.locator(`[data-m04-item="borrador-${i}"] .fs-m04-allergens`).getByRole('button',{name:'Dejar «sin confirmar» a la vista'}).click();
  }
  await B.getByRole('button',{name:/Añadir a la carta/}).click();
  assert.match(await B.locator('.fs-admin-status').innerText(),/3 platos añadidos a la carta, ocultos y en borrador/);
  const cfg=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes'));
  assert.equal(cfg.length,4);assert.equal(cfg[0].id,'p1');assert.ok(cfg.slice(1).every(d=>d.enabled===false&&d.source.module==='M04'));
  ok('desde el Studio normal, «añadir» deja los platos ocultos y en borrador sin tocar el que había');

  await page.evaluate(()=>{window.__ocrText='   '});
  await B.getByLabel('Foto de la carta').setInputFiles({name:'vacia.png',mimeType:'image/png',buffer:PNG});
  await page.waitForFunction(()=>/No se ha leído texto/.test(document.querySelector('.fs-m04-admin .fs-admin-status').textContent));
  ok('foto sin texto legible: lo dice y pide otra, sin borrador vacío');
  await ctx.close();

  const off=await newPage({width:390,height:844},{ocr:'down'});
  await block(off.page).waitFor({timeout:20000});
  await block(off.page).getByLabel('Foto de la carta').setInputFiles({name:'carta.png',mimeType:'image/png',buffer:PNG});
  await off.page.waitForFunction(()=>/No se ha podido leer la foto ahora/.test(document.querySelector('.fs-m04-admin .fs-admin-status').textContent));
  assert.equal(await block(off.page).getByLabel('Foto de la carta').isDisabled(),false);
  assert.equal(await off.page.evaluate(()=>{const b=document.querySelector('.fs-m04-admin');return [...b.querySelectorAll('*')].some(e=>e.getBoundingClientRect().right>innerWidth+1)}),false);
  if(out)await off.page.screenshot({path:`${out}/m04-foto-sin-red-390.png`});
  ok('sin red para descargar el lector: mensaje claro, se puede pegar el texto; a 390 px cabe');
  await off.ctx.close();

  assert.deepEqual(errors,[]);
  console.log(`m04-lector-foto-e2e: ${n}/${n} PASS`);
}finally{await browser.close();server.close()}

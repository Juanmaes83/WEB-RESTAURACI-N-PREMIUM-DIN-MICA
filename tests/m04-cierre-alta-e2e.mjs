/* M04 · cierre del alta — varias fotos, botón en español, métrica de la ficha (tiempo y correcciones por carta)
   y QR de la carta pública. Chromium, datos ficticios, sin red (lector falso servido en la URL de tesseract.js).
     node tests/m04-cierre-alta-e2e.mjs · QA_DIR=<carpeta para capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {TESSERACT_URL} from '../commerce/menu-ocr.mjs';
import * as D from '../commerce/menu-draft.mjs';
import {publicMenuUrl,durationText} from '../commerce/menu-draft-studio.mjs';

const {server,url:local}=await startServer(0);
const url=local.replace(/\/\/(127\.0\.0\.1|localhost)/,'//ensayo.test');
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});p.on('dialog',d=>d.accept())};
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
/* lector falso: cada foto devuelve la siguiente página de window.__ocrQueue */
const FAKE=`export default {createWorker:async()=>({recognize:async()=>({data:{text:(window.__ocrQueue||[]).shift()??'',confidence:92}}),terminate:async()=>{}})};`;
const PAG1='ENTRANTES\nCroquetas de jamón 9,50 €\nPulpo a la gallega 18,50 €\n';
const PAG2='POSTRES\nTarta de queso 6 €\nFlan casero 5 €\n';
const ID='11111111-2222-4333-8444-555555555555';

async function newPage(viewport){
  const ctx=await browser.newContext({viewport});
  await ctx.route('**/*',async r=>{
    const u=r.request().url();
    if(u.endsWith('/vendor/tesseract/'+TESSERACT_URL.split('/').pop()))return r.fulfill({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE});
    if(u.startsWith(url+'/api/quotes')&&r.request().method()==='POST'){
      const b=JSON.parse(r.request().postData()||'{}');
      if(b.action==='m04-status'&&/^[0-9a-f-]{36}$/i.test(String(b.restaurantId||'')))return r.fulfill({status:200,contentType:'application/json',body:'{"status":200,"ok":true,"enabled":true}'});
      return r.fulfill({status:404,contentType:'application/json',body:'{"ok":false}'});
    }
    return u.startsWith(url)?r.continue():r.abort();
  });
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('brand.name','Local Cierre');c.set('modules.storefront.catalog',null);
    c.set('dishes',[{id:'p1',name:'Pizza de rúcula',short:'Rúcula',category:'Pizzas',price:'18'}]);
    for(const k of ['restaurant.m04.draft.local-cierre','restaurant.m04.metrics.local-cierre'])try{localStorage.removeItem(k)}catch{}});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  const B=page.locator('.fs-m04-admin');await B.waitFor({timeout:20000});
  return {ctx,page,B};
}
/* revisa todo lo pendiente con lo mínimo: precio correcto y alérgenos «sin confirmar» a la vista */
async function reviewAll(B){
  await B.getByLabel('Fecha de la carta').fill('2026-12-23');await B.getByLabel('Fecha de la carta').press('Tab');
  for(const id of await B.locator('.fs-m04-item:not(.is-removed)').evaluateAll(ns=>ns.map(x=>x.dataset.m04Item))){
    const it=B.locator(`[data-m04-item="${id}"]`);
    const pc=it.getByRole('button',{name:'Precio correcto'});if(await pc.count())await pc.click();
    await B.locator(`[data-m04-item="${id}"] .fs-m04-allergens`).getByRole('button',{name:'Dejar «sin confirmar» a la vista'}).click();
  }
}

try{
  /* modelo: qué cuenta como corrección */
  let d=D.draftFromText(PAG1+PAG2,{startedAt:1000,photos:2});
  assert.deepEqual([d.corrections,d.photos,d.startedAt],[0,2,1000]);
  d=D.review(d,'borrador-1',{confirmPrice:true});d=D.review(d,'borrador-1',{allergens:['gluten']});
  assert.equal(d.corrections,0,'confirmar precio o alérgenos no es corregir');
  d=D.review(d,'borrador-2',{name:'Pulpo á feira'});d=D.review(d,'borrador-2',{name:'Pulpo á feira'});
  d=D.review(d,'borrador-3',{priceMinor:650});d=D.review(d,'borrador-4',{removed:true});d=D.review(d,'borrador-4',{daily:true});
  assert.equal(d.corrections,4,'renombrar, cambiar el precio, quitar y marcar «del día» sí; repetir el mismo nombre no');
  assert.deepEqual(D.metrics(d,1000+245000),{dishes:3,corrections:4,seconds:245,photos:2,menuDate:''});
  assert.equal(D.metrics(D.draftFromText('Croquetas 9 €')).seconds,null);
  assert.equal(durationText(245),'4 min 05 s');assert.equal(durationText(35),'35 s');assert.equal(durationText(null),'');
  assert.equal(publicMenuUrl(new URL(`https://casa.example/?cloud=1&restaurant=${ID}`)),`https://casa.example/?restaurantSite=${ID}&carta=lectura`);
  assert.equal(publicMenuUrl(new URL('https://casa.example/?tienda=ensayo')),null);
  assert.equal(publicMenuUrl(new URL('https://casa.example/?cloud=1&restaurant=no-es-uuid')),null);
  assert.equal(publicMenuUrl(new URL(`https://casa.example/?restaurant=${ID}`)),null,'sin ?cloud=1 no hay web en la nube');
  ok('modelo: confirmar no es corregir; renombrar, precio, quitar y «del día» sí; tiempo, fotos y dirección de la carta pública');

  const {ctx,page,B}=await newPage({width:1280,height:900});
  const btn=B.locator('.fs-m04-photo-btn');
  assert.equal(await btn.innerText(),'Elegir fotos de la carta');
  const box=await B.getByLabel('Foto de la carta').boundingBox();assert.ok(!box||box.width<=1,'el control nativo («Choose File») no se ve');
  assert.equal(await B.getByLabel('Foto de la carta').evaluate(i=>i.multiple),true);
  assert.equal(await B.getByLabel('Foto de la carta').getAttribute('data-mf-own'),'');
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),btn.click()]);
  assert.equal(chooser.isMultiple(),true);
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('dialog[open]')].length),0,'«Mis fotos» no se abre en lugar de la cámara');
  ok('botón propio en español que abre el selector de fotos (varias a la vez), no la biblioteca «Mis fotos»; el control nativo sigue accesible');

  await page.evaluate(([a,b])=>{window.__ocrQueue=[a,b]},[PAG1,PAG2]);
  await chooser.setFiles([{name:'pag1.png',mimeType:'image/png',buffer:PNG},{name:'pag2.png',mimeType:'image/png',buffer:PNG}]);
  await page.waitForFunction(()=>document.querySelectorAll('.fs-m04-item').length===4);
  assert.deepEqual(await B.locator('.fs-m04-section').allInnerTexts(),['ENTRANTES','POSTRES']);
  assert.match(await B.getByLabel('Texto de la carta').inputValue(),/Pulpo a la gallega 18,50 €\n\nPOSTRES/);
  assert.match(await B.locator('.fs-admin-status').innerText(),/4 platos leídos/);
  ok('dos fotos (una por página) se leen una tras otra y forman una sola carta con sus dos secciones');

  await reviewAll(B);
  const pulpo=B.locator('[data-m04-item="borrador-2"]').getByLabel('Nombre del plato');await pulpo.fill('Pulpo á feira');await pulpo.press('Tab');
  await B.locator('[data-m04-item="borrador-4"]').getByRole('button',{name:'Quitar'}).click();
  assert.equal(await B.locator('.fs-m04-done').isHidden(),true);
  await B.getByRole('button',{name:/Añadir a la carta/}).click();
  const done=B.locator('.fs-m04-done');await done.waitFor();
  assert.match(await done.locator('[data-m04-metric]').innerText(),/^Alta en \d+ s: 3 platos · 2 correcciones · 2 fotos\.$/);
  assert.match(await done.innerText(),/El QR de la carta sale aquí cuando el local tenga su web en la nube/);
  assert.equal(await done.locator('img').count(),0,'sin web en la nube no se inventa un QR');
  /* M05: el mismo alta deja el borrador del informe de esta carta. Los 3 platos quedan con alérgenos «sin confirmar»,
     sin foto y sin descripción: el informe lo dice, en ese orden, y no los da por declarados */
  await page.waitForFunction(()=>document.querySelector('.fs-m04-report-list li'));
  const rep=done.locator('[data-m04-report]');
  assert.match(await rep.innerText(),/Primer informe de mejoras de esta carta \(borrador\)/);
  const items=await rep.locator('li strong').allInnerTexts();
  assert.equal(items[0],'3 platos no tienen los alérgenos confirmados');
  assert.ok(items.length<=3&&items.some(t=>/foto/.test(t)));
  assert.match(await rep.innerText(),/lo revisa y firma una persona en la hoja de visita/);
  assert.doesNotMatch(await rep.innerText(),/%|más ventas/);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('restaurant.m04.metrics.local-cierre')));
  assert.equal(saved.length,1);assert.deepEqual([saved[0].dishes,saved[0].corrections,saved[0].photos,saved[0].menuDate],[3,2,2,'2026-12-23']);
  if(out)await page.screenshot({path:`${out}/m04-cierre-sin-nube-1280.png`});
  ok('al añadir: métrica de la ficha (3 platos · 2 correcciones · 2 fotos), guardada; borrador del informe M05 de esa carta; sin nube, sin QR inventado');

  /* segunda alta, ahora en el Studio con la nube (?cloud=1&restaurant=<id>): sale el QR de la carta pública */
  await page.evaluate(id=>history.replaceState(null,'',`/?cloud=1&restaurant=${id}`),ID);
  await B.getByLabel('Texto de la carta').fill('BEBIDAS\nAgua 2 €\n');await B.getByRole('button',{name:'Leer la carta'}).click();
  await page.waitForFunction(()=>document.querySelectorAll('.fs-m04-item').length===1);
  assert.equal(await done.isHidden(),true,'al leer otra carta el resumen anterior se oculta');
  await reviewAll(B);await B.getByRole('button',{name:/Añadir a la carta/}).click();await done.waitFor();
  assert.match(await done.locator('[data-m04-metric]').innerText(),/1 plato · 0 correcciones · texto pegado/);
  assert.match(await done.innerText(),/Altas anteriores en este navegador: 3 platos, 2 corr\./);
  const img=done.locator('img.fs-m04-qr-img');
  await page.waitForFunction(()=>document.querySelector('.fs-m04-qr-img')?.src.startsWith('data:image/svg+xml'));
  assert.equal(await img.getAttribute('data-qr-url'),`${url}/?restaurantSite=${ID}&carta=lectura`);
  assert.equal(await done.getByRole('link',{name:'Abrir la carta pública'}).getAttribute('href'),`${url}/?restaurantSite=${ID}&carta=lectura`);
  const dl=done.getByRole('link',{name:'Descargar el QR para imprimir'});
  assert.equal(await dl.isVisible(),true);assert.equal(await dl.getAttribute('download'),'qr-carta-local-cierre.svg');
  assert.ok(await img.evaluate(i=>i.complete&&i.naturalWidth>0));
  if(out)await page.screenshot({path:`${out}/m04-cierre-qr-1280.png`});
  ok('con la web en la nube: QR de la carta pública (el enlace fijo de #258), descargable, y el historial de altas para ver si bajan las correcciones');
  await ctx.close();

  const m=await newPage({width:390,height:844});
  await m.page.evaluate(id=>history.replaceState(null,'',`/?cloud=1&restaurant=${id}`),ID);
  await m.B.getByLabel('Texto de la carta').fill('BEBIDAS\nAgua 2 €\n');await m.B.getByRole('button',{name:'Leer la carta'}).click();
  await reviewAll(m.B);await m.B.getByRole('button',{name:/Añadir a la carta/}).click();
  await m.page.waitForFunction(()=>document.querySelector('.fs-m04-qr-img')?.complete);
  await m.B.locator('.fs-m04-done').scrollIntoViewIfNeeded();
  assert.equal(await m.page.evaluate(()=>[...document.querySelectorAll('.fs-m04-admin *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length),0);
  if(out)await m.page.screenshot({path:`${out}/m04-cierre-qr-390.png`});
  ok('a 390 px el botón, el resumen y el QR caben');
  await m.ctx.close();

  assert.deepEqual(errors,[]);
  console.log(`m04-cierre-alta-e2e: ${n}/${n} PASS`);
}finally{await browser.close();server.close()}

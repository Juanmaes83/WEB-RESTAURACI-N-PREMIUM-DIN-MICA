/* Ficha 32 · Productores y procedencia, en la página real.
   node tests/producers-32-e2e.mjs   (QA_DIR=… guarda capturas fuera del repo) */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const output=process.env.QA_DIR||'';
if(output)await fs.mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
let browser;const pass=(n,d='')=>console.log('PASS',n,d&&`— ${d}`);
try{
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1280,height:860}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);});
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|net::|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail?.open,null,{timeout:30000});
  assert.equal(await page.evaluate(()=>!!window.RestaurantProducers||!!document.querySelector('script[src*="restaurant-producers"]')),false);
  pass('apagada no descarga nada');

  const [d1,d2]=await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,ids=C.get('dishes').filter(d=>d.enabled!==false).map(d=>d.id);
    C.set('modules.producers',{enabled:true,list:[
      {name:'Finca QA',zone:'Vega Baja',place:'Camino QA 4, Callosa',placeApproved:false,story:'Almendra de secano.',dishes:[ids[0]]},
      {name:'Lonja QA',zone:'Alicante',place:'Muelle QA, Santa Pola',placeApproved:true,dishes:[ids[0],ids[1]]}]});
    return ids;
  });
  await page.waitForFunction(()=>document.documentElement.dataset.producers==='ready',null,{timeout:20000});
  const sec=page.locator('#producers');
  assert.equal(await sec.locator('.pr-card').count(),2);
  const finca=await sec.locator('[data-producer="finca-qa"]').innerText();
  assert.match(finca,/Vega Baja/);assert.doesNotMatch(finca,/Camino QA/);
  assert.match(await sec.locator('[data-producer="lonja-qa"]').innerText(),/Muelle QA, Santa Pola/);
  pass('la ubicación publicada coincide con la autorizada','sin autorizar → solo zona');
  if(output)await sec.screenshot({path:path.join(output,'32-seccion.png')});

  await page.evaluate(id=>window.RestaurantProductDetail.open(id),d1);
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:15000});
  await page.locator('[data-pr-detail]').first().waitFor({timeout:8000});
  assert.deepEqual(await page.$$eval('[data-pr-detail]',n=>n.map(x=>x.dataset.prDetail).sort()),['finca-qa','lonja-qa']);
  pass('la ficha del plato muestra sus productores');
  if(output)await page.screenshot({path:path.join(output,'32-ficha.png')});

  await page.locator('[data-pr-goto="lonja-qa"]').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:10000});
  await page.waitForFunction(()=>{const r=document.getElementById('productor-lonja-qa').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0},null,{timeout:8000});
  pass('de la ficha del plato a la del productor');

  await page.locator(`[data-producer="lonja-qa"] [data-pr-open-dish="${d2}"]`).click();
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:15000});
  pass('del productor a la ficha del plato',d2);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:10000});

  await page.evaluate(()=>{const C=window.RestaurantStudioConfig,c=C.get('modules.producers');C.set('modules.producers',{...c,list:c.list.filter(p=>p.name!=='Lonja QA')})});
  await page.waitForFunction(()=>!document.getElementById('productor-lonja-qa'));
  await page.evaluate(id=>window.RestaurantProductDetail.open(id),d2);
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:15000});
  await page.waitForTimeout(400);
  assert.equal(await page.locator('[data-pr-detail]').count(),0);
  assert.equal(await page.locator('a[href="#productor-lonja-qa"]').count(),0);
  pass('al eliminar un productor el plato sigue disponible, sin enlace roto');
  await page.keyboard.press('Escape');

  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('modules.producers',{...C.get('modules.producers'),enabled:false})});
  await page.waitForFunction(()=>!document.getElementById('producers'));
  pass('apagar retira la sección');

  /* Studio: la foto se elige/arrastra y se guarda reducida a WebP; lo opcional va en «Más datos» */
  await page.setViewportSize({width:1280,height:900});
  await page.locator('.studio-open').first().click();
  await page.locator('#studio .studio-nav [data-panel=producers]').click();
  const sp=page.locator('#studio section.pr-panel');await sp.waitFor();
  await sp.locator('[data-pr-photo-input="0"]').setInputFiles('assets/half-orbit/dishes-transparent/2319581.jpg');
  await page.waitForFunction(()=>/^data:image\/webp;base64,/.test(window.RestaurantStudioConfig.get('modules.producers').list[0].photo||''),null,{timeout:10000});
  await sp.locator('[data-pr-photo="0"] img').waitFor();
  assert.equal(await sp.locator('details.pr-more').count()>=1,true);
  await sp.locator('[data-pr-photo-remove="0"]').click();
  await page.waitForFunction(()=>!window.RestaurantStudioConfig.get('modules.producers').list[0].photo);
  pass('Studio: foto subida en un paso (WebP reducido) y se puede quitar; datos opcionales plegados');
  await page.keyboard.press('Escape');

  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('modules.producers',{...C.get('modules.producers'),enabled:true})});
  await page.waitForFunction(()=>document.getElementById('producers'));
  const w=await page.evaluate(()=>{const s=document.getElementById('producers');return {sw:s.scrollWidth,cw:s.clientWidth}});
  assert.ok(w.sw<=w.cw+1,JSON.stringify(w));
  if(output)await page.locator('#producers').screenshot({path:path.join(output,'32-movil.png')});
  pass('cabe en móvil',`${w.cw} px`);
  assert.deepEqual(errors,[]);pass('sin errores de JS');
  console.log('PASS ficha 32 · productores y procedencia · 10/10');
}finally{await browser?.close();await new Promise(r=>server.close(r))}

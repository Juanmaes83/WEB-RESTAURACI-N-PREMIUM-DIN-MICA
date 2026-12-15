/* Ficha 26 · Maridaje desde la Bodega, en la página real.
   node tests/pairing-26-e2e.mjs   (QA_DIR=… guarda capturas fuera del repo) */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const output=process.env.QA_DIR||'';
if(output)await fs.mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
let browser;
const pass=(name,detail='')=>console.log('PASS',name,detail&&`— ${detail}`);
try{
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1280,height:860}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|net::|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail?.open,null,{timeout:30000});
  const dish=await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig;
    const id=C.get('dishes').filter(d=>d.enabled!==false)[0].id;
    C.set('modules.cellar',{enabled:true,pairing:{enabled:true},wines:[
      {id:'alb',name:'Albariño QA',type:'blanco',glass:'5 €',bottle:'22 €',dishes:[id],reasons:{[id]:'La acidez limpia el arroz'}},
      {id:'god',name:'Godello QA',type:'blanco',glass:'7,50 €',bottle:'30 €',dishes:[id]},
      {id:'ver',name:'Verdejo QA',type:'blanco',glass:'6 €',bottle:'26 €',dishes:[id]}]});
    localStorage.removeItem('restaurant.pairing.metrics');
    return id;
  });
  await page.waitForFunction(()=>window.RestaurantPairing,null,{timeout:20000});
  const open=async()=>{
    await page.evaluate(id=>window.RestaurantProductDetail.open(id),dish);
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:15000});
  };
  const close=async()=>{await page.keyboard.press('Escape');await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:10000})};
  const names=()=>page.$$eval('[data-rp-pairing] .rp-item strong',n=>n.map(x=>x.textContent));

  await open();
  await page.locator('[data-rp-pairing]').waitFor();
  assert.deepEqual(await names(),['Albariño QA','Godello QA']);
  assert.match(await page.locator('[data-rp-pairing]').innerText(),/La acidez limpia el arroz/);
  assert.match(await page.locator('[data-rp-pairing]').innerText(),/Copa · 5 €/);
  pass('dos bebidas de distinto precio con el motivo de sala',(await names()).join(' / '));
  if(output)await page.locator('[data-rp-pairing]').screenshot({path:path.join(output,'26-sugerencia.png')});

  await page.selectOption('[data-rp-group]','4');
  await page.waitForFunction(()=>/Botella · 22 €/.test(document.querySelector('[data-rp-pairing]')?.innerText||''));
  pass('la mesa de 3 o más recibe botellas','Botella · 22 € / 30 €');
  await page.selectOption('[data-rp-group]','2');

  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.unavailable',['bodega:alb:copa']));
  await page.waitForFunction(()=>!/Albariño QA/.test(document.querySelector('[data-rp-pairing]')?.innerText||''),null,{timeout:8000});
  assert.deepEqual(await names(),['Verdejo QA','Godello QA']);
  pass('un vino agotado desaparece de la recomendación','queda Verdejo / Godello');
  await close();
  assert.equal(await page.locator('[data-rp-pairing]').count(),0);

  /* con el Pedido publicado: «Añadir copa» y la medición */
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('modules.order.unavailable',[]);C.set('modules.order.enabled',true)});
  await page.waitForFunction(()=>document.documentElement.dataset.order==='ready'&&window.RestaurantOrder?.state().mounted,null,{timeout:20000});
  await open();
  const add=page.locator('[data-rp-pairing] [data-rp-add="bodega:alb:copa"]');
  await add.waitFor();
  await add.click();
  await page.waitForFunction(()=>(window.RestaurantOrder.state().bag||window.RestaurantOrder.state().items||[]).length!==0||document.querySelector('[data-rp-add="bodega:alb:copa"]')?.textContent==='Añadida',null,{timeout:8000});
  const m=await page.evaluate(()=>window.RestaurantPairing.metrics());
  assert.equal(m.shown,2);assert.equal(m.added,1);assert.equal(m.rate,50);
  assert.match(m.note,/no pedidos confirmados/);
  pass('medición: sugerencias vistas y bebidas añadidas, separadas de pedidos',JSON.stringify({shown:m.shown,added:m.added,rate:m.rate}));
  if(output)await page.screenshot({path:path.join(output,'26-con-pedido.png')});
  await close();

  /* apagado: nada en la ficha */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cellar.pairing.enabled',false));
  await open();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-rp-pairing]').count(),0);
  pass('apagado por el local: la ficha no muestra sugerencia');
  await close();

  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cellar.pairing.enabled',true));
  await open();
  await page.locator('[data-rp-pairing]').waitFor();
  const box=await page.locator('[data-rp-pairing]').boundingBox();
  assert.ok(box.width<=390,'cabe en móvil');
  if(output)await page.locator('[data-rp-pairing]').screenshot({path:path.join(output,'26-movil.png')});
  pass('cabe en móvil',`${Math.round(box.width)} px`);

  assert.deepEqual(errors,[]);
  pass('sin errores de JS');
  console.log('PASS ficha 26 · maridaje en la página · 6/6');
}finally{
  await browser?.close();
  await new Promise(r=>server.close(r));
}

/* Ficha 29 · Respuestas a reseñas en el Studio real.  node tests/review-replies-29-e2e.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const output=process.env.QA_DIR||'';
if(output)await fs.mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
const pass=(n,d='')=>console.log('PASS',n,d&&`— ${d}`);
let browser;
try{
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:url});
  const page=await context.newPage(),errors=[],posts=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.method()!=='GET'&&!r.url().startsWith(url))posts.push(r.method()+' '+r.url())});
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.reviewsStudio==='ready',null,{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel=reviews]').click();
  const panel=page.locator('#studio section.rr-panel');
  await panel.waitFor();
  pass('el Studio tiene el panel «Reseñas»');

  await panel.locator('[data-rr-review]').fill('Esperamos mucho y el arroz llegó frío. El camarero Luis no se disculpó.');
  await panel.locator('[data-rr-rating]').selectOption('2');
  await panel.locator('[data-rr-make]').click();
  const draft=await panel.locator('[data-rr-draft]').inputValue();
  assert.match(draft,/Sentimos/);assert.match(draft,/\[Firma del restaurante\]/);
  assert.equal(await panel.locator('[data-rr-approve]').isDisabled(),true);
  assert.ok(await panel.locator('[data-rr-check="firma"].rr-block').count()>=1);
  assert.match(await panel.locator('[data-rr-checks]').innerText(),/nombra a alguien del equipo/);
  pass('borrador negativo con avisos; sin firma no se puede aprobar');
  if(output){await panel.locator('[data-rr-status]').scrollIntoViewIfNeeded();await page.locator('#studio').screenshot({path:path.join(output,'29-borrador-sin-firma.png')})}

  await panel.locator('[data-rr-reject]').click();
  assert.equal(await panel.locator('[data-rr-draft]').inputValue(),'');
  assert.match(await panel.locator('[data-rr-status]').innerText(),/No ha salido del Studio/);
  pass('un borrador rechazado no sale del Studio');

  await panel.locator('[data-rr-signature]').fill('Ana, del equipo de Lúmina');
  await panel.locator('[data-rr-signature]').dispatchEvent('change');
  await panel.locator('[data-rr-review]').fill('Todo buenísimo, el servicio de diez.');
  await panel.locator('[data-rr-rating]').selectOption('5');
  await panel.locator('[data-rr-make]').click();
  await page.waitForFunction(()=>!document.querySelector('#studio [data-rr-approve]').disabled);
  await panel.locator('[data-rr-draft]').fill((await panel.locator('[data-rr-draft]').inputValue())+'\nLlámanos al 600 123 456.');
  assert.equal(await panel.locator('[data-rr-approve]').isDisabled(),true);
  pass('añadir un teléfono a la respuesta bloquea la aprobación');
  await panel.locator('[data-rr-make]').click();
  await page.waitForFunction(()=>!document.querySelector('#studio [data-rr-approve]').disabled);
  await panel.locator('[data-rr-approve]').click();
  await page.waitForFunction(()=>/Aprobada y copiada/.test(document.querySelector('#studio [data-rr-status]').textContent));
  const clip=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(clip,/Ana, del equipo de Lúmina$/);
  const log=await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.reviews.log'));
  assert.equal(log.length,2);
  assert.deepEqual(log.map(e=>e.decision),['rechazada','aprobada']);
  assert.ok(log.every(e=>!('text' in e)&&!('review' in e)&&!('reply' in e)),'el registro no guarda textos');
  assert.equal(typeof log[1].minutes,'number');
  pass('aprobar copia al portapapeles y registra decisión y minutos, sin textos',JSON.stringify(log[1]));
  assert.match(await panel.locator('[data-rr-stats]').innerText(),/1 aprobadas, 1 rechazadas/);
  if(output){await panel.locator('[data-rr-status]').scrollIntoViewIfNeeded();await page.locator('#studio').screenshot({path:path.join(output,'29-aprobada.png')})}

  assert.deepEqual(posts,[],'el panel no envía nada fuera');
  pass('ninguna petición de escritura a servicios externos');
  await page.setViewportSize({width:390,height:844});
  if(output)await page.screenshot({path:path.join(output,'29-movil.png')});
  assert.deepEqual(errors,[]);
  pass('sin errores de JS');
  console.log('PASS ficha 29 · respuestas a reseñas en el Studio · 7/7');
}finally{
  await browser?.close();
  await new Promise(r=>server.close(r));
}

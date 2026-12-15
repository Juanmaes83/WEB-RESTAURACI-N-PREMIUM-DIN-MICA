/* Ficha 33 · Fotos desde el móvil, en el Studio real.  node tests/photo-editor-33-e2e.mjs */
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
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|net::|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  const png=async(w,h)=>Buffer.from(await page.evaluate(([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
    x.fillStyle='#fafaf8';x.fillRect(0,0,w,h);x.fillStyle='#b4281e';x.beginPath();x.arc(w/2,h/2,Math.min(w,h)/3,0,7);x.fill();return c.toDataURL('image/png').split(',')[1]},[w,h]),'base64');
  const big={name:'plato-movil.png',mimeType:'image/png',buffer:await png(1600,1200)};
  const small={name:'mini.png',mimeType:'image/png',buffer:await png(400,400)};

  await page.locator('.studio-open').first().click();
  await page.locator('#studio .studio-nav [data-panel=dishes]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.photoEditorStudio==='ready',null,{timeout:20000});
  const dishId=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes')[0].id);
  const src=()=>page.evaluate(()=>document.querySelector('#dish-media-preview img')?.src||'');
  const before=await src();
  pass('el Studio tiene «Foto desde el móvil»');

  await page.locator('[data-pe-open]').click();
  await page.locator('#pe-dialog[open]').waitFor();
  assert.equal(await page.locator('[data-pe-file]').getAttribute('capture'),'environment');
  await page.locator('[data-pe-file]').setInputFiles(small);
  await page.waitForFunction(()=>/600/.test(document.querySelector('[data-pe-error]').textContent));
  assert.equal(await page.locator('[data-pe-save]').isDisabled(),true);
  pass('valida el tamaño','400×400 rechazada');

  await page.locator('[data-pe-file]').setInputFiles(big);
  await page.waitForFunction(()=>!document.querySelector('[data-pe-save]').disabled);
  await page.locator('[data-pe=brightness]').fill('120');
  await page.locator('[data-pe-cancel]').click();
  await page.waitForTimeout(500);
  assert.equal(await src(),before);
  assert.deepEqual(await page.evaluate(id=>window.RestaurantPhotoEditor.history(id),dishId),[]);
  pass('cancelar no altera la publicación');

  await page.locator('[data-pe-open]').click();
  await page.locator('[data-pe-file]').setInputFiles(big);
  await page.waitForFunction(()=>!document.querySelector('[data-pe-save]').disabled);
  await page.locator('[data-pe=bg]').check();
  const corner=await page.evaluate(()=>{const c=document.querySelector('#pe-dialog canvas');return c.getContext('2d').getImageData(2,2,1,1).data[3]});
  const centre=await page.evaluate(()=>{const c=document.querySelector('#pe-dialog canvas');return c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]});
  assert.equal(corner,0);assert.equal(centre,255);
  pass('vista previa con el fondo uniforme retirado');
  if(output)await page.locator('#pe-dialog').screenshot({path:path.join(output,'33-editor.png')});
  await page.locator('[data-pe-save]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.photoEditor==='guardada',null,{timeout:15000});
  await page.waitForFunction(b=>{const s=document.querySelector('#dish-media-preview img')?.src||'';return s&&s!==b},before,{timeout:15000});
  const after=await src();
  const h=await page.evaluate(id=>window.RestaurantPhotoEditor.history(id),dishId);
  assert.equal(h.length,1);assert.ok(h[0].orig&&h[0].prev&&h[0].edited,JSON.stringify(h[0]));
  const kept=await page.evaluate(async r=>{const x=await window.RestaurantMedia.load(r);return x?.file?.size||0},h[0].orig);
  assert.equal(kept,big.buffer.length);
  pass('guardar publica la nueva y conserva el original y la anterior',`original ${kept} B`);

  await page.locator('[data-pe-open]').click();
  await page.locator('[data-pe-restore]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.photoEditor==='restaurada',null,{timeout:15000});
  await page.waitForFunction(a=>{const s=document.querySelector('#dish-media-preview img')?.src||'';return s&&s!==a},after,{timeout:15000});
  pass('se puede recuperar la foto anterior');

  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-pe-open]').click();
  const box=await page.locator('#pe-dialog').boundingBox();
  assert.ok(box.x>=0&&box.x+box.width<=390,JSON.stringify(box));
  if(output)await page.screenshot({path:path.join(output,'33-movil.png')});
  await page.keyboard.press('Escape');
  pass('cabe en el móvil',`${Math.round(box.width)} px`);
  assert.deepEqual(errors,[]);pass('sin errores de JS');
  console.log('PASS ficha 33 · fotos desde el móvil · 8/8');
}finally{await browser?.close();await new Promise(r=>server.close(r))}

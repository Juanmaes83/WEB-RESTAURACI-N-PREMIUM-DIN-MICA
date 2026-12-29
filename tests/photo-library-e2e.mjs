/* «Mis fotos» · biblioteca común de fotos, en la página real.
   node tests/photo-library-e2e.mjs */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
let browser;const pass=(n,d='')=>console.log('PASS',n,d&&`— ${d}`);
const JPG='assets/immersive-visit/marea-terraza.webp';
try{
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1280,height:860}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.RestaurantPhotos);
  assert.equal(await page.locator('#studio [data-panel="media"] .mf-open').count(),1);
  pass('botón «Mis fotos» en Imagen y vídeo');

  /* un módulo cualquiera con su «Subir» de imagen (como los de las fichas) */
  await page.click('.studio-open');await page.click('.studio-nav [data-panel="media"]');
  await page.evaluate(()=>{const s=document.querySelector('#studio [data-panel="media"] .panel-intro');
    const l=document.createElement('label');l.className='upload-btn';l.textContent='Subir plato QA';l.id='qa-up';
    const f=document.createElement('input');f.type='file';f.accept='image/*';f.hidden=true;f.dataset.qaUpload='1';
    f.addEventListener('change',()=>{window.__got=f.files[0]?{type:f.files[0].type,size:f.files[0].size,alt:f.dataset.photoAlt}:null});
    l.append(f);s.prepend(l);});
  await page.locator('#qa-up').click();
  await page.locator('.mf-dialog[open]').waitFor();
  assert.match(await page.locator('.mf-empty').innerText(),/Aún no hay fotos/);
  pass('«Subir» abre primero Mis fotos','no el explorador');

  await page.locator('.mf-drop input').setInputFiles(JPG);
  await page.waitForFunction(()=>window.__got);
  const got=await page.evaluate(()=>window.__got);
  assert.equal(got.type,'image/webp');assert.ok(got.size>1000);
  assert.equal(await page.locator('.mf-dialog[open]').count(),0);
  pass('foto nueva: se guarda en WebP y llega al módulo');

  const [p]=await page.evaluate(()=>window.RestaurantPhotos.list());
  assert.ok(Math.max(p.w,p.h)<=1600);assert.equal(p.category,'platos');
  pass('reducida y en «Platos»',`${p.w}×${p.h}`);

  /* segunda vez: elegir de la biblioteca, con texto alternativo */
  await page.evaluate(()=>{window.__got=null});
  await page.locator('#qa-up').click();
  await page.locator('.mf-item').first().waitFor();
  await page.locator('.mf-alt').first().fill('Terraza frente al mar');
  await page.locator('.mf-alt').first().dispatchEvent('change');
  await page.locator('.mf-use').first().click();
  await page.waitForFunction(()=>window.__got);
  assert.equal((await page.evaluate(()=>window.__got)).alt,'Terraza frente al mar');
  assert.equal((await page.evaluate(()=>window.RestaurantPhotos.list()))[0].alt,'Terraza frente al mar');
  pass('elegir de Mis fotos entrega la foto con su descripción');

  /* gestionar: mover de categoría, filtrar, borrar con confirmación */
  /* nada más reabrir, antes de que se repinte: sin módulo esperando no puede quedar un «Usar esta foto» de la vez anterior */
  assert.equal(await page.locator('.mf-open').evaluate(b=>{b.click();return document.querySelectorAll('.mf-dialog[open] .mf-use').length}),0);
  await page.locator('.mf-item').first().waitFor();
  assert.equal(await page.locator('.mf-use').count(),0);
  await page.locator('.mf-move').first().selectOption('exterior');
  await page.waitForFunction(()=>document.querySelector('.mf-cat[data-cat="exterior"]')?.textContent.includes('(1)'));
  await page.locator('.mf-cat[data-cat="platos"]').click();
  assert.match(await page.locator('.mf-empty').innerText(),/No hay fotos en esta categoría/);
  await page.locator('.mf-cat[data-cat="todas"]').click();
  await page.locator('.mf-del').first().click();
  assert.equal(await page.locator('.mf-item').count(),1);
  await page.locator('.mf-del').first().click();
  await page.locator('.mf-empty').waitFor();
  pass('categorías, filtro y borrado con confirmación');
  await page.locator('.mf-close').click();

  /* «Subir sin guardar» abre el explorador normal y el módulo sigue igual */
  await page.locator('#qa-up').click();await page.locator('.mf-dialog[open] .mf-native').waitFor();
  const chooser=page.waitForEvent('filechooser',{timeout:5000});
  await page.locator('.mf-native').click();
  await (await chooser).setFiles(JPG);
  await page.waitForFunction(()=>window.__got?.type==='image/webp'&&window.__got.alt===undefined);
  assert.equal((await page.evaluate(()=>window.RestaurantPhotos.list())).length,0);
  pass('subir sin guardar sigue disponible');

  /* los vídeos no pasan por Mis fotos */
  await page.evaluate(()=>{const f=document.createElement('input');f.type='file';f.accept='video/mp4';f.id='qa-vid';document.querySelector('#studio [data-panel="media"] .panel-intro').prepend(f)});
  await page.locator('#qa-vid').dispatchEvent('click');await page.waitForTimeout(300);
  assert.equal(await page.locator('.mf-dialog[open]').count(),0);
  pass('vídeo: explorador normal');
  assert.deepEqual(errors,[]);
  console.log('photo-library-e2e: OK');
}finally{await browser?.close();server.close();}

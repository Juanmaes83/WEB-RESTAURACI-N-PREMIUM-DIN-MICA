/* FS02 · Catálogo administrable en el Studio (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs02-catalog-studio-e2e.mjs · FS02_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS02_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())})};
const seed=()=>{
  const c=window.RestaurantStudioConfig;
  c.set('brand.name','Local A');
  c.set('modules.order.unavailable',['p3']);
  c.set('modules.storefront.catalog',null);
  c.set('dishes',[
    {id:'p1',name:'Pizza de rúcula',short:'Rúcula',category:'Pizzas',price:'18'},
    {id:'p2',name:'Pizza blanca',short:'Ricotta',category:'Pizzas',price:'15'},
    {id:'p3',name:'Pescado del día',short:'Lonja',category:'Principales',price:'24'},
    {id:'p4',name:'Tarta de queso',short:'Horneada',category:'Postres',price:'7'}
  ]);
};
async function openAdmin(page){
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.locator('.fs-catalog-admin').waitFor({timeout:20000});
  await page.locator('.fs-catalog-admin').scrollIntoViewIfNeeded();
}
const visible=p=>p.evaluate(()=>window.RestaurantStorefront.state().visible);
const admin=p=>p.locator('.fs-catalog-admin');

try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);

  /* sin parámetro el editor no existe */
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.locator('.studio-open').first().click();
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.waitForTimeout(800);
  assert.equal(await page.locator('.fs-catalog-admin').count(),0);
  ok('sin ?tienda=ensayo no hay editor de catálogo');

  await page.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.evaluate(seed);
  await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-a');
  await openAdmin(page);
  const A=admin(page);
  assert.match(await A.locator('.fs-admin-counts').innerText(),/4 de 4 .* 4 publicados .* 1 agotados/);
  ok('el bloque aparece dentro del panel Pedido con recuentos');

  /* categorías: crear con dos idiomas, mover con teclado */
  for(const [es,en] of [['Pizzas','Pizzas'],['Principales','Mains'],['Postres','Desserts']]){
    await A.getByLabel('Nombre de la nueva categoría (español)').fill(es);
    await A.getByLabel('Nombre de la nueva categoría (inglés)').fill(en);
    await A.getByRole('button',{name:'Añadir'}).click();
  }
  assert.equal(await A.locator('.fs-admin-cat').count(),3);
  await A.getByRole('button',{name:'Subir Postres'}).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  assert.deepEqual(await A.locator('.fs-admin-cat').evaluateAll(ns=>ns.map(n=>n.dataset.cat)),['postres','pizzas','principales']);
  ok('categorías con etiqueta es/en y reordenación con teclado');

  /* borrador + recomendado; búsqueda y filtro */
  await A.getByLabel('Buscar plato en el catálogo').fill('blanca');
  assert.equal(await A.locator('.fs-admin-row').count(),1);
  await A.getByLabel('Estado de Pizza blanca').selectOption('draft');
  await A.getByLabel('Buscar plato en el catálogo').fill('');
  await A.getByLabel('Buscar plato en el catálogo').dispatchEvent('input');
  await A.locator('[data-dish="p1"] input[type=checkbox]').check();
  await A.getByLabel('Filtrar por estado').selectOption('draft');
  assert.deepEqual(await A.locator('.fs-admin-row').evaluateAll(ns=>ns.map(n=>n.dataset.dish)),['p2']);
  await A.getByLabel('Filtrar por estado').selectOption('');
  ok('búsqueda, borrador, recomendado y filtro por estado');

  /* nada llega a la tienda hasta previsualizar o guardar */
  assert.ok((await visible(page)).includes('p2'));
  await A.getByRole('button',{name:'Previsualizar en la tienda'}).click();
  await page.waitForFunction(()=>!window.RestaurantStorefront.state().visible.includes('p2'));
  assert.equal(await page.locator('#fs-tienda .fs-preview').isVisible(),true);
  assert.equal(await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.storefront.catalog')),null);
  ok('vista previa antes de guardar: el borrador desaparece de la tienda sin guardarse');

  await A.getByRole('button',{name:'Deshacer'}).click();
  assert.equal(await A.locator('[data-dish="p1"] input[type=checkbox]').isChecked(),false);
  await A.locator('[data-dish="p1"] input[type=checkbox]').check();
  ok('deshacer');

  /* archivar categoría usada exige reasignar */
  await A.locator('[data-cat="postres"]').getByRole('button',{name:'Archivar'}).click();
  assert.match(await A.locator('.fs-admin-status').innerText(),/elige a cuál moverlos/);
  await A.locator('[data-cat="postres"] select').selectOption('principales');
  await A.locator('[data-cat="postres"]').getByRole('button',{name:'Archivar'}).click();
  assert.equal(await A.locator('[data-dish="p4"] select').first().inputValue(),'principales');
  ok('archivar una categoría usada exige reasignar sus platos');

  await A.getByRole('button',{name:'Guardar'}).click();
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.storefront.catalog')?.revision===1);
  await A.getByRole('button',{name:'Previsualizar en la tienda'}).click();
  await page.waitForFunction(()=>document.querySelector('#fs-tienda').dataset.preview==='false');
  const st=await page.evaluate(()=>window.RestaurantStorefront.state());
  assert.deepEqual(st.visible.sort(),['p1','p3','p4']);
  assert.equal(await page.locator('[data-fs-id="p1"] .fs-badge-rec').count(),1);
  assert.equal(await page.locator('[data-fs-id="p3"] .fs-badge').innerText(),'Agotado');
  assert.equal(await page.locator('[data-fs-cat="postres"]').count(),0);
  if(out){await page.locator('.fs-catalog-admin').screenshot({path:out+'/fs02-studio.png'})}
  ok('guardar: revisión 1; tienda sin borrador ni categoría archivada; agotado intacto');

  /* inglés: el selector de idioma de la cabecera */
  await page.evaluate(()=>document.querySelector('button[data-lang="en"]').click());
  await page.waitForFunction(()=>document.documentElement.lang.startsWith('en'));
  await page.waitForFunction(()=>[...document.querySelectorAll('#fs-tienda .fs-chip span')].some(n=>n.textContent==='Mains'));
  await page.evaluate(()=>document.querySelector('button[data-lang="es"]').click());
  await page.waitForFunction(()=>document.documentElement.lang.startsWith('es'));
  ok('etiquetas de categoría por idioma en la tienda');

  console.log('· paso: recarga');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.storefront.catalog')?.revision===1,null,{timeout:15000});
  await page.waitForFunction(()=>!window.RestaurantStorefront.state().visible.includes('p2'));
  ok('recarga: catálogo guardado persiste');

  console.log('· paso: dos sesiones');
  const p2=await ctx.newPage();watch(p2);p2.setDefaultTimeout(9000);
  await p2.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await p2.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.storefront.catalog')?.revision===1,null,{timeout:15000});
  await openAdmin(page);await openAdmin(p2);
  await admin(page).getByLabel('Estado de Pescado del día').selectOption('archived');
  await admin(p2).getByLabel('Estado de Tarta de queso').selectOption('draft');
  await admin(p2).getByRole('button',{name:'Guardar'}).click();
  await p2.waitForFunction(()=>window.RestaurantCatalogAdmin.state().base===2);
  await admin(page).locator('.fs-admin-status').filter({hasText:'revisión 2'}).waitFor();
  await admin(page).getByRole('button',{name:'Guardar'}).click();
  await admin(page).locator('.fs-admin-conflict').waitFor();
  assert.match(await admin(page).locator('.fs-admin-conflict').innerText(),/revisión 2/);
  assert.equal((await page.evaluate(()=>window.RestaurantCatalogAdmin.state())).dirty,true);
  await admin(page).getByRole('button',{name:'Aplicar mis cambios encima'}).click();
  await page.waitForFunction(()=>window.RestaurantCatalogAdmin.state().base===3);
  ok('dos sesiones sobre la misma revisión: conflicto recuperable sin perder cambios');
  await p2.close();

  assert.ok(!(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>/\/api\//.test(e.name)))));
  assert.deepEqual(errors,[]);
  ok('sin llamadas a servidor ni errores de consola');
  await ctx.close();
  console.log(`PASS FS02 · catálogo administrable e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{
  await browser.close();server.close();
}

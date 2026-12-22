/* M04 · Pantalla de revisión de la carta en el Studio real (?tienda=ensayo, panel Pedido) — Chromium, datos ficticios.
   Recorre la revisión completa a 1280 px y comprueba 390 px. Solo servidor local; nada sale a la red.
     node tests/m04-revision-studio-e2e.mjs · QA_DIR=<carpeta para capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import {parseEuros} from '../commerce/menu-draft-studio.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  p.on('dialog',d=>d.accept())};
const CARTA=['ENTRANTES','Croquetas de jamón 9,50 €','Pulpo a la gallega - con pimentón de la Vera 18,50€','Ensalada de temporada 2l,00',
  'POSTRES','Tarta de queso 6 €','Tarta de queso 6 €','PRINCIPALES','Pescado según mercado'].join('\n');
const seed=()=>{
  const c=window.RestaurantStudioConfig;
  c.set('brand.name','Local M04');
  c.set('modules.storefront.catalog',null);
  c.set('dishes',[{id:'p1',name:'Pizza de rúcula',short:'Rúcula',category:'Pizzas',price:'18'}]);
  try{localStorage.removeItem('restaurant.m04.draft.local-m04');localStorage.removeItem('restaurant.fs02.catalog.local-m04')}catch{}
};
async function openBlock(page){
  /* a 390 px el botón del Studio va en el menú móvil: se pulsa desde la página */
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.locator('.fs-m04-admin').waitFor({timeout:20000});
  await page.locator('.fs-m04-admin').scrollIntoViewIfNeeded();
  return page.locator('.fs-m04-admin');
}
const item=(B,i)=>B.locator(`[data-m04-item="borrador-${i}"]`);
const setField=async(loc,value)=>{await loc.fill(value);await loc.press('Tab')};
async function allergens(B,i,keys){
  const f=item(B,i).locator('.fs-m04-allergens');
  for(const k of keys)await f.locator(`input[value="${k}"]`).check();
  await f.getByRole('button',{name:'Confirmar alérgenos'}).click();
}
const overflow=p=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);

try{
  assert.equal(parseEuros('9,50'),950);assert.equal(parseEuros('9.5'),950);assert.equal(parseEuros('21 €'),2100);
  assert.equal(parseEuros('2l,00'),null);assert.equal(parseEuros(''),null);assert.equal(parseEuros('0'),null);
  ok('precio escrito por la persona: 9,50 · 9.5 · 21 € sí; «2l,00», vacío o 0 no');

  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);

  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.locator('.studio-open').first().click();
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.waitForTimeout(800);
  assert.equal(await page.locator('.fs-m04-admin').count(),0);
  ok('sin ?tienda=ensayo no hay pantalla de alta (dormida en la web normal)');

  await page.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.evaluate(seed);
  let B=await openBlock(page);
  assert.equal(await B.getByRole('button',{name:/Añadir a la carta/}).isDisabled(),true);
  await B.getByLabel('Texto de la carta').fill(CARTA);
  await B.getByRole('button',{name:'Leer la carta'}).click();
  assert.match(await B.locator('.fs-admin-status').innerText(),/6 platos leídos/);
  assert.equal(await B.locator('.fs-m04-item').count(),6);
  assert.match(await item(B,3).innerText(),/Precio ilegible/);
  assert.equal(await item(B,3).getByLabel(/Precio de/).inputValue(),'');
  assert.match(await item(B,4).innerText(),/Repetido/);assert.match(await item(B,5).innerText(),/Repetido/);
  assert.match(await item(B,6).innerText(),/Del día/);
  assert.equal(await item(B,2).getByLabel(/Descripción/).inputValue(),'con pimentón de la Vera');
  const pend=await B.locator('[data-m04-pending]').innerText();
  assert.match(pend,/Falta revisar \d+ cosas/);
  assert.match(await B.locator('.fs-m04-blockers').innerText(),/De cuándo es esta carta/);
  assert.equal(await B.getByRole('button',{name:/Añadir a la carta/}).isDisabled(),true);
  if(out)await page.screenshot({path:`${out}/m04-revision-leida-1280.png`,fullPage:false});
  ok('lee la carta en el panel Pedido: nada inventado (precio ilegible vacío), repetidos y «del día» marcados, añadir bloqueado');

  /* revisión, con recarga a mitad: el borrador no se pierde */
  await B.getByLabel('Fecha de la carta').fill('2026-12-22');await B.getByLabel('Fecha de la carta').press('Tab');
  assert.match(await B.locator('.fs-m04-blockers').innerText(),/restos del precio/);
  await setField(item(B,3).getByLabel('Nombre del plato'),'Ensalada de temporada');
  await setField(item(B,3).getByLabel(/Precio de/),'21,00');
  for(const i of [1,2,4])await item(B,i).getByRole('button',{name:'Precio correcto'}).click();
  await item(B,5).getByRole('button',{name:'Quitar'}).click();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  B=await openBlock(page);
  assert.equal(await B.getByLabel('Fecha de la carta').inputValue(),'2026-12-22');
  assert.match(await item(B,5).getByRole('button').first().innerText(),/Recuperar/);
  ok('la revisión se guarda en este navegador: recargar no pierde fecha, precios ni el plato quitado');

  await allergens(B,1,['gluten','huevos','lacteos']);
  await allergens(B,2,['moluscos']);
  await item(B,3).getByRole('button',{name:'Dejar «sin confirmar» a la vista'}).click();
  await allergens(B,4,['gluten','huevos','lacteos']);
  assert.equal(await B.getByRole('button',{name:/Añadir a la carta/}).isDisabled(),true,'el pescado sigue sin alérgenos revisados');
  assert.match(await B.locator('.fs-m04-blockers').innerText(),/Pescado según mercado: confirma los alérgenos/);
  await allergens(B,6,['pescado']);
  assert.match(await B.locator('[data-m04-pending]').innerText(),/Todo revisado/);
  assert.equal(await B.getByRole('button',{name:/Añadir a la carta/}).isDisabled(),false);
  if(out)await page.screenshot({path:`${out}/m04-revision-lista-1280.png`,fullPage:false});
  ok('alérgenos solo los que confirma la persona; «añadir» se habilita cuando no queda nada por revisar');

  const before=await page.evaluate(()=>window.RestaurantStorefront.state().visible);
  await B.getByRole('button',{name:/Añadir a la carta/}).click();
  assert.match(await B.locator('.fs-admin-status').innerText(),/5 platos añadidos a la carta, ocultos y en borrador/);
  const cfg=await page.evaluate(()=>({dishes:window.RestaurantStudioConfig.get('dishes'),cat:window.RestaurantStudioConfig.get('modules.storefront.catalog')}));
  assert.equal(cfg.dishes.length,6);assert.deepEqual(cfg.dishes[0],{id:'p1',name:'Pizza de rúcula',short:'Rúcula',category:'Pizzas',price:'18'});
  const added=cfg.dishes.slice(1);
  assert.ok(added.every(d=>d.enabled===false&&d.source.module==='M04'&&d.source.menuDate==='2026-12-22'));
  assert.deepEqual(added.map(d=>d.name),['Croquetas de jamón','Pulpo a la gallega','Ensalada de temporada','Tarta de queso','Pescado según mercado']);
  assert.deepEqual(added.map(d=>d.price),['9,50 €','18,50 €','21,00 €','6,00 €','Según mercado']);
  assert.equal(added[0].allergens,'Gluten, Huevos, Lácteos');
  assert.match(added[2].allergens,/sin confirmar/);
  assert.ok(cfg.cat.items.length===5&&cfg.cat.items.every(i=>i.state==='draft'));
  assert.deepEqual(cfg.cat.categories.map(c=>c.id),['entrantes','postres','principales']);
  assert.equal(cfg.cat.revision,1);
  await page.waitForTimeout(400);
  const after=await page.evaluate(()=>window.RestaurantStorefront.state().visible);
  assert.ok(!after.some(id=>id.startsWith('m04-')),'ningún plato nuevo visible en la tienda');
  assert.deepEqual(after.sort(),before.sort());
  assert.equal(await B.locator('.fs-m04-item').count(),0);
  ok('añade 5 platos ocultos (enabled:false) y en borrador FS02; el plato que ya había no cambia y la tienda no muestra ninguno nuevo');

  assert.equal(await overflow(page),false);
  const m=await browser.newContext({viewport:{width:390,height:844}});
  await m.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const mp=await m.newPage();watch(mp);mp.setDefaultTimeout(9000);
  await mp.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await mp.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await mp.evaluate(seed);
  const MB=await openBlock(mp);
  await MB.getByLabel('Texto de la carta').fill(CARTA);await MB.getByRole('button',{name:'Leer la carta'}).click();
  await item(MB,1).scrollIntoViewIfNeeded();
  if(out)await mp.screenshot({path:`${out}/m04-revision-390.png`,fullPage:false});
  const wide=await MB.evaluate(b=>[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,5));
  assert.deepEqual(wide,[]);
  ok('a 390 px la pantalla de revisión cabe sin desbordar');
  await m.close();

  /* una foto mala: lo dice y no deja añadir */
  await B.getByLabel('Texto de la carta').fill('ENTRANTES\nCroquetas 9,5O\nPulpo l8\nTarta 6 €');
  await B.getByRole('button',{name:'Leer la carta'}).click();
  assert.match(await B.locator('.fs-m04-quality').innerText(),/Mejor otra foto/);
  assert.equal(await B.getByRole('button',{name:/Añadir a la carta/}).isDisabled(),true);
  ok('carta casi ilegible: pide otra foto y no deja añadir');

  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log(`m04-revision-studio-e2e: ${n}/${n} PASS`);
}finally{await browser.close();server.close()}

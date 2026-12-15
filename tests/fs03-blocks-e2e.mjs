/* FS03 · Portada modular (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs03-blocks-e2e.mjs · FS03_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS03_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[],media=[];
const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const today=day(new Date()),yesterday=day(new Date(Date.now()-86400000)),later=day(new Date(Date.now()+5*86400000));
/* 1×1 webp ficticio para el medio de la historia */
const WEBP=Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64');
const seed=()=>{
  const c=window.RestaurantStudioConfig;
  c.set('brand.name','Local A');
  c.set('modules.storefront.blocks',null);
  c.set('modules.storefront.catalog',{revision:1,categories:[],items:[{dishId:'p1',featured:true}]});
  c.set('dishes',[
    {id:'p1',name:'Pizza de rúcula',short:'Rúcula',ingredients:'tomate · mozzarella · rúcula',category:'Pizzas',price:'18'},
    {id:'p2',name:'Pizza blanca',short:'Ricotta',ingredients:'ricotta · limón',category:'Pizzas',price:'15'},
    {id:'p3',name:'Tarta de queso',short:'Horneada',category:'Postres',price:'7'}
  ]);
};
/* capturas de revisión (fuera de Git): esperan a las fuentes de red; no deciden la prueba */
const shot=async(target,path)=>{try{await target.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',path.split('/').pop(),e.message.split('\n')[0])}};
const closeStudio=async p=>{await p.getByRole('button',{name:'Cerrar Studio'}).click();await p.waitForFunction(()=>!document.body.classList.contains('studio-open'))};
const order=p=>p.evaluate(()=>[...document.querySelector('#fs-tienda').children].map(n=>n.id||n.className.split(' ')[0]));
async function openEditor(p){
  await p.locator('.studio-open').first().click();
  await p.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await p.locator('#studio .studio-nav [data-panel="order"]').click();
  await p.locator('.fs-blocks-admin').waitFor({timeout:20000});
  await p.locator('.fs-blocks-admin').scrollIntoViewIfNeeded();
}

try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  await ctx.route('**/assets/qa/fs03-story.webp',r=>{media.push(r.request().url());return r.fulfill({status:200,contentType:'image/webp',body:WEBP})});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.evaluate(seed);
  await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-a');

  assert.equal(await page.locator('#fs-tienda').getAttribute('data-blocks'),'default');
  assert.deepEqual(await order(page),['fs-head','fs-b-carta']);
  ok('sin configuración: la tienda original de FS01');

  await openEditor(page);
  const E=page.locator('.fs-blocks-admin');
  await E.getByRole('button',{name:'Empezar con la portada modular'}).click();
  await page.waitForFunction(()=>document.querySelector('#fs-tienda').dataset.blocks==='custom');
  assert.deepEqual(await order(page),['fs-head','fs-b-recomendados','fs-b-carta']);
  assert.equal(await page.locator('#fs-b-recomendados [data-fs-id="p1"]').count(),1);
  assert.match(await page.locator('#fs-b-recomendados .fs-price').innerText(),/18,00/);
  ok('portada modular: Recomendados desde el catálogo (ids, precio del catálogo)');

  /* oculto = no se descarga */
  const story=E.locator('[data-block="historia"]');
  await story.getByRole('button',{name:'Editar'}).click();
  await story.locator('[data-fs-blk="historia:src"]').fill('assets/qa/fs03-story.webp');
  await story.locator('[data-fs-blk="historia:src"]').dispatchEvent('change');
  await story.locator('[data-fs-blk="historia:title"]').fill('De la huerta al horno');
  await story.locator('[data-fs-blk="historia:title"]').dispatchEvent('change');
  await page.waitForTimeout(600);
  assert.equal(await page.locator('#fs-b-historia').count(),0);
  assert.equal(media.length,0);
  await story.getByLabel('Mostrar Historia').check();
  await page.locator('#fs-b-historia img').waitFor();
  await page.waitForFunction(()=>document.querySelector('#fs-b-historia img').complete);
  assert.ok(media.length>=1);
  assert.equal(await page.locator('#fs-b-historia h3').innerText(),'De la huerta al horno');
  ok('un bloque oculto no descarga su medio; al mostrarlo sí');

  /* CTA de reserva de siempre */
  await closeStudio(page);
  await page.evaluate(()=>{window.__res=0;document.querySelectorAll('.reserve-open').forEach(b=>b.addEventListener('click',()=>window.__res++,{once:true}))});
  await page.locator('#fs-b-historia').getByRole('button',{name:'Reservar mesa'}).click();
  assert.equal(await page.evaluate(()=>window.__res),1);
  await page.keyboard.press('Escape');
  ok('la historia mantiene el botón de reserva existente');

  /* teclado: subir Carta dos puestos y persistir tras recargar */
  await page.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await openEditor(page);
  await E.getByRole('button',{name:'Subir Carta y categorías'}).focus();
  await page.keyboard.press('Enter');
  assert.match(await E.locator('.fs-admin-status').innerText(),/sube al puesto 2/);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#fs-tienda').firstElementChild.id==='fs-b-carta');
  /* el guardado del Studio (IndexedDB) es asíncrono: se espera a que termine antes de recargar */
  await page.waitForTimeout(1500);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.waitForFunction(()=>document.querySelector('#fs-tienda')?.firstElementChild?.id==='fs-b-carta',null,{timeout:15000});
  assert.deepEqual((await order(page)).slice(0,3),['fs-b-carta','fs-head','fs-b-recomendados']);
  ok('mover con teclado persiste tras recargar');

  /* arrastrar */
  await openEditor(page);
  await E.locator('[data-block="contacto"]').dragTo(E.locator('[data-block="carta"]'));
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.storefront.blocks')[0].id==='contacto');
  ok('reordenar arrastrando');

  /* enlaces validados */
  const contact=E.locator('[data-block="contacto"]');
  await contact.getByLabel('Mostrar Contacto').check();
  await contact.getByRole('button',{name:'Editar'}).click();
  await contact.getByLabel('Destino del enlace 2').fill('javascript:alert(1)');
  await contact.getByLabel('Texto del enlace 2').fill('Truco');
  await contact.getByLabel('Destino del enlace 2').dispatchEvent('change');
  assert.match(await E.locator('.fs-admin-status').innerText(),/Enlace no válido/);
  await contact.getByLabel('Destino del enlace 2').fill('tel:+34 600 000 000');
  await contact.getByLabel('Destino del enlace 2').dispatchEvent('change');
  await page.locator('#fs-b-contacto a[href="tel:+34600000000"]').waitFor();
  assert.equal(await page.locator('#fs-tienda a[href^="javascript"]').count(),0);
  ok('enlaces validados: javascript: rechazado, tel: aceptado');

  /* oferta: caducada desaparece sin ancla; vigente aparece */
  const offer=E.locator('[data-block="oferta"]');
  await offer.getByRole('button',{name:'Editar'}).click();
  await offer.locator('[data-fs-blk="oferta:title"]').fill('Menú de invierno');
  await offer.locator('[data-fs-blk="oferta:title"]').dispatchEvent('change');
  await offer.locator('[data-fs-blk="oferta:dish:p2"]').check();
  await offer.locator('[data-fs-blk="oferta:from"]').fill(yesterday);
  await offer.locator('[data-fs-blk="oferta:until"]').fill(later);
  await offer.locator('[data-fs-blk="oferta:until"]').dispatchEvent('change');
  await offer.getByLabel('Mostrar Oferta').check();
  await page.locator('#fs-b-oferta').waitFor();
  assert.match(await page.locator('#fs-b-oferta').innerText(),/Pizza blanca[\s\S]*15,00/);
  if(out){await page.evaluate(()=>window.scrollTo(0,document.querySelector('#fs-tienda').offsetTop));await shot(page,out+'/fs03-1280.png')}
  await offer.locator('[data-fs-blk="oferta:from"]').fill('2026-01-01');
  await offer.locator('[data-fs-blk="oferta:until"]').fill(yesterday);
  await offer.locator('[data-fs-blk="oferta:until"]').dispatchEvent('change');
  await page.waitForFunction(()=>!document.getElementById('fs-b-oferta'));
  assert.equal(await page.locator('[href="#fs-b-oferta"]').count(),0);
  ok('oferta vigente se ve; caducada desaparece sin dejar ancla');

  /* volver a la tienda original */
  await E.getByRole('button',{name:'Volver a la tienda original'}).click();
  await page.waitForFunction(()=>document.querySelector('#fs-tienda').dataset.blocks==='default');
  assert.deepEqual(await order(page),['fs-head','fs-b-carta']);
  assert.equal(await page.locator('#fs-tienda h2').innerText(),'Pide en un momento');
  ok('volver a la tienda original');

  if(out){await page.setViewportSize({width:390,height:844});await E.getByRole('button',{name:'Empezar con la portada modular'}).click();await shot(page.locator('.fs-blocks-admin'),out+'/fs03-studio.png')}
  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  await ctx.close();
  console.log(`PASS FS03 · portada modular e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

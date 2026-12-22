/* M04 · Prueba en una Preview de Vercel con M04_TEST encendido solo en esa rama (nunca en Producción).
   Studio normal (sin ?tienda=ensayo) → panel Pedido → foto ficticia (la carta «foto» de m04-ocr-real.mjs) →
   lector real (tesseract.js 7.0.0, en el navegador) → revisión → «añadir» (ocultos y en borrador, solo en este navegador).
     node tests/m04-preview.mjs "<url de la Preview con ?_vercel_share=…>" <foto.png> · QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';

const [share,photoPath]=process.argv.slice(2);
if(!share||!photoPath){console.error('uso: node tests/m04-preview.mjs <url con _vercel_share> <foto.png>');process.exit(2)}
const out=process.env.QA_DIR||'output/m04-preview';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const log={};
try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await ctx.newPage();page.setDefaultTimeout(30000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(share,{waitUntil:'domcontentloaded'});             /* deja la cookie del enlace compartido */
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  assert.equal(new URL(page.url()).searchParams.get('tienda'),null);
  const st=await page.evaluate(async()=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'m04-status'})});return {status:r.status,body:await r.json()}});
  log.status=st;assert.equal(st.body.enabled,true,'M04_TEST encendido en esta Preview');
  ok('la Preview responde m04-status encendido (solo en esta rama)');

  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:60000});
  await page.evaluate(()=>{try{localStorage.removeItem('restaurant.m04.draft.'+(window.RestaurantStudioConfig.get('brand.name')||'local').toLowerCase())}catch{}});
  const before=await page.evaluate(()=>(window.RestaurantStudioConfig.get('dishes')||[]).map(d=>d.id));
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:60000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  const B=page.locator('.fs-m04-admin');await B.waitFor({timeout:60000});await B.scrollIntoViewIfNeeded();
  ok('el bloque aparece en el Studio normal de la Preview, sin ?tienda=ensayo');

  const t0=Date.now();
  await B.getByLabel('Foto de la carta').setInputFiles({name:'carta.png',mimeType:'image/png',buffer:readFileSync(photoPath)});
  /* sondeo: deja constancia del último estado si no termina */
  let st2='';for(let i=0;i<90&&!/leídos|No se ha/.test(st2);i++){await page.waitForTimeout(2000);st2=await B.locator('.fs-admin-status').innerText().catch(()=>'')}
  log.lastStatus=st2;assert.match(st2,/leídos/,'la foto se lee en menos de 3 minutos');
  log.seconds=Math.round((Date.now()-t0)/100)/10;
  log.statusText=await B.locator('.fs-admin-status').innerText();
  const items=await B.locator('.fs-m04-item').count();log.items=items;
  log.names=await B.locator('.fs-m04-item input[aria-label="Nombre del plato"]').evaluateAll(ns=>ns.map(n=>n.value));
  assert.ok(items>=10,`platos leídos: ${items}`);
  await page.screenshot({path:`${out}/m04-preview-foto-leida-1280.png`});
  ok(`foto leída en el navegador con el lector real: ${items} platos en ${log.seconds} s`);

  await B.getByLabel('Fecha de la carta').fill('2026-12-22');await B.getByLabel('Fecha de la carta').press('Tab');
  for(let guard=0;guard<40;guard++){
    const pending=await B.locator('.fs-m04-item:not(.is-removed)').evaluateAll(ns=>ns.map(n=>n.dataset.m04Item));
    let did=false;
    for(const id of pending){
      const it=B.locator(`[data-m04-item="${id}"]`);
      const name=it.getByLabel('Nombre del plato');if(/\d/.test(await name.inputValue())){await name.fill((await name.inputValue()).replace(/[\d.,€]+/g,'').trim()||'Plato');await name.press('Tab');did=true;break}
      const pc=it.getByRole('button',{name:'Precio correcto'});if(await pc.count()&&await pc.isEnabled()){await pc.click();did=true;break}
      if(await it.getByLabel(/Precio de/).inputValue()===''&&await it.getByRole('button',{name:'Es del día'}).count()){await it.getByRole('button',{name:'Es del día'}).click();did=true;break}
      const later=it.getByRole('button',{name:'Dejar «sin confirmar» a la vista'});
      if(/Alérgenos sin confirmar$|Alérgenos sin confirmar ·|· Alérgenos sin confirmar/.test(await it.locator('.fs-m04-flags').innerText())&&await later.count()){await later.click();did=true;break}
    }
    if(!did)break;
  }
  const blockers=await B.locator('.fs-m04-blockers li').allInnerTexts();log.blockersLeft=blockers;
  assert.deepEqual(blockers,[],'nada pendiente tras revisar');
  await page.screenshot({path:`${out}/m04-preview-revisada-1280.png`});
  await B.getByRole('button',{name:/Añadir a la carta/}).click();
  log.added=await B.locator('.fs-admin-status').innerText();
  const after=await page.evaluate(()=>(window.RestaurantStudioConfig.get('dishes')||[]).map(d=>({id:d.id,enabled:d.enabled,m04:d.source?.module==='M04'})));
  assert.deepEqual(after.slice(0,before.length).map(d=>d.id),before);
  assert.ok(after.slice(before.length).length>=10&&after.slice(before.length).every(d=>d.enabled===false&&d.m04));
  ok(`revisada y añadida: ${after.length-before.length} platos ocultos y en borrador (solo en este navegador); los ${before.length} de antes, intactos`);
  await page.screenshot({path:`${out}/m04-preview-anadida-1280.png`});
  log.errors=errors;assert.deepEqual(errors,[]);
  await ctx.close();

  const m=await browser.newContext({viewport:{width:390,height:844}});const mp=await m.newPage();mp.setDefaultTimeout(30000);
  const merr=[];mp.on('pageerror',e=>merr.push(e.message));
  await mp.goto(share,{waitUntil:'domcontentloaded'});await mp.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await mp.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:60000});
  await mp.evaluate(()=>document.querySelector('.studio-open').click());
  await mp.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:60000});
  await mp.locator('#studio .studio-nav [data-panel="order"]').click();
  const MB=mp.locator('.fs-m04-admin');await MB.waitFor({timeout:60000});await MB.scrollIntoViewIfNeeded();
  const wide=await MB.evaluate(b=>[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length);
  await mp.screenshot({path:`${out}/m04-preview-390.png`});
  assert.equal(wide,0);assert.deepEqual(merr,[]);
  ok('a 390 px el bloque cabe y no hay errores');
  await m.close();
  console.log(`m04-preview: ${n}/${n} PASS`);
}finally{writeFileSync(`${out}/resumen.json`,JSON.stringify(log,null,2));await browser.close()}

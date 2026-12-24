/* Ensayo 23/12 · M13 editor de plantillas en el Studio (#312) en una Preview con CONFIGURADOR_TEST encendido SOLO en
   la rama ensayo/m13-editor-23-12 (nunca en Producción). Datos ficticios; nada se publica (el editor guarda en el
   borrador del Studio de este navegador). Muse 23/12 00:15: «confirmar botón Plato para montar no alcanzable sin sesión».
     node tests/ensayo-m13-editor-preview.mjs "<url con _vercel_share>" <restaurantId ficticio> [<url de Producción>]
     QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const [share,rid,prod='https://restaurant-class20-review.vercel.app']=process.argv.slice(2);
if(!share||!rid){console.error('uso: node tests/ensayo-m13-editor-preview.mjs <url con _vercel_share> <restaurantId> [produccion]');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-m13-editor';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};const log={origin,prod};
const EDITOR=/configurator-studio|configurador-demo/;
async function open(base,path,{width=390,height=844,shareFirst=true}={}){
  const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(30000);
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  if(shareFirst)await p.goto(share,{waitUntil:'domcontentloaded'});
  await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
  return {ctx,p,errs};
}
const studioOrder=async p=>{
  await p.waitForFunction(()=>!!document.querySelector('.studio-open'),null,{timeout:30000});
  await p.evaluate(()=>document.querySelector('.studio-open').click());
  await p.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:40000});
  await p.locator('#studio .studio-nav [data-panel="order"]').click();await p.waitForTimeout(2500);
};
const downloaded=p=>p.evaluate(re=>performance.getEntriesByType('resource').some(r=>new RegExp(re).test(r.name)),EDITOR.source);
try{
  /* 1 · Studio normal de la Preview, sin ?tienda=ensayo: el editor entra por el interruptor del servidor */
  for(const width of [390,1280]){
    const {ctx,p,errs}=await open(origin,'/',{width,height:width<500?844:900});
    assert.equal(await p.evaluate(()=>new URLSearchParams(location.search).get('tienda')),null);
    await studioOrder(p);
    const B=p.locator('.fs-m13-admin');await B.waitFor({timeout:30000});
    assert.equal(await B.locator('h4').innerText(),'Platos para montar');
    await B.locator('[data-m13-demo]').click();
    await B.getByLabel('Paso 2, opción 2 · suplemento',{exact:true}).fill('2,50');await B.getByLabel('Paso 2, opción 2 · suplemento',{exact:true}).press('Tab');
    await B.locator('[data-m13-save]').click();
    assert.match(await B.locator('[role=status]').innerText(),/«Monta tu pasta» guardada \(revisión 1\)/);
    const c=await p.evaluate(()=>window.RestaurantStudioConfig.get('modules.configurator'));
    assert.equal(c.templates[0].steps[1].options[1].deltaMinor,250);
    await B.locator('.fs-m13-step').nth(1).scrollIntoViewIfNeeded();await p.screenshot({path:`${out}/editor-studio-${width}.png`});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errs,[]);await ctx.close();
    ok(`${width}px · Studio normal (sin ?tienda=ensayo): «Platos para montar» en Pedido, edita y guarda en el borrador`);
  }
  /* 2 · Sin sesión de Studio: la carta pública del local no ofrece el editor ni lo descarga */
  {
    const {ctx,p,errs}=await open(origin,`/?restaurantSite=${rid}&carta=lectura`);
    await p.waitForTimeout(3000);
    log.publicStudioButtonVisible=await p.evaluate(()=>{const b=document.querySelector('.studio-open');if(!b)return false;const r=b.getBoundingClientRect(),s=getComputedStyle(b);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'});
    assert.equal(await p.locator('.fs-m13-admin').count(),0);
    assert.equal(await downloaded(p),false,'la carta pública no descarga el editor');
    assert.equal(log.publicStudioButtonVisible,false,'la carta pública no enseña el botón del Studio');
    await p.screenshot({path:`${out}/carta-publica-390.png`});
    assert.deepEqual(errs,[]);await ctx.close();
    ok('sin sesión, en la carta pública del local: ni botón del Studio ni editor, y el editor no se descarga');
  }
  /* 3 · Producción: el interruptor contesta 503 y el Studio no monta ni descarga el editor */
  {
    const {ctx,p}=await open(prod,'/',{shareFirst:false});
    log.prodStatus=await p.evaluate(async()=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'configurador-status'})});return r.status});
    assert.equal(log.prodStatus,503);
    await studioOrder(p);
    assert.equal(await p.locator('.fs-m13-admin').count(),0);assert.equal(await downloaded(p),false);
    await ctx.close();
    ok('Producción: configurador-status 503; el Studio no monta ni descarga el editor');
  }
}finally{writeFileSync(`${out}/registro.json`,JSON.stringify(log,null,2));await browser.close()}
console.log(`ensayo-m13-editor-preview: ${n}/${n} PASS`);

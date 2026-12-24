/* Ensayo 22/12 · M13 «Monta tu plato» en una Preview con CONFIGURADOR_TEST encendido SOLO en la rama ensayo/m13-23-12
   (nunca en Producción). Sin simular el servidor: el interruptor es el real. No envía pedidos: enseña la línea de cocina.
   Comprueba también que las etiquetas de alérgenos son las de la lista única de #306 (commerce/allergens.mjs).
     node tests/ensayo-m13-preview.mjs "<url con _vercel_share>" · QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import * as AL from '../commerce/allergens.mjs';

const [share]=process.argv.slice(2);
if(!share){console.error('uso: node tests/ensayo-m13-preview.mjs <url con _vercel_share>');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-m13';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};const log={origin};
const labels=AL.ALLERGEN_LABELS;
async function open(path,{width=390,height=844}={}){
  const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(30000);
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(share,{waitUntil:'domcontentloaded'});await p.goto(origin+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
  return {ctx,p,errs};
}
const total=async p=>(await p.locator('[data-total]').innerText()).replace(/\s/g,' ');
try{
  {
    const {ctx,p,errs}=await open('/configurador.html');
    log.status=await p.evaluate(async()=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'configurador-status'})});return {status:r.status,body:await r.json().catch(()=>null)}});
    assert.equal(log.status.body?.enabled,true,'CONFIGURADOR_TEST encendido en esta Preview');
    assert.equal(await p.evaluate(()=>document.documentElement.dataset.ensayo),'off');assert.equal(await p.locator('fieldset').count(),0);
    assert.deepEqual(errs,[]);await ctx.close();
    ok('interruptor real encendido en esta rama; sin ?configurador=ensayo la página sigue apagada');
  }
  for(const width of [390,1280]){
    const {ctx,p,errs}=await open('/configurador.html?configurador=ensayo',{width,height:width<500?844:900});
    await p.locator('fieldset[data-step]').first().waitFor();
    assert.equal(await p.locator('fieldset[data-step]').count(),3);
    assert.equal(await total(p),'9,00 €');assert.match(await p.locator('.allergens').innerText(),/Gluten/);
    await p.locator('[data-option=carbonara] input').check();assert.equal(await total(p),'11,00 €');
    const al=await p.locator('.allergens').innerText();log['allergens'+width]=al;
    assert.match(al,/Gluten, Huevos, Lácteos/);
    if(labels)for(const k of ['gluten','huevos','lacteos'])assert.ok(al.includes(labels[k]),`etiqueta de la lista única: ${labels[k]}`);
    assert.equal(await p.locator('[data-option=sin-gluten] input').isDisabled(),true);
    assert.match(await p.locator('[data-option=sin-gluten]').innerText(),/No combina/);
    await p.locator('[data-option=parmesano] input').check();assert.equal(await total(p),'12,50 €');
    await p.locator('[data-option=pesto] input').check();
    assert.equal(await p.locator('.allergens').getAttribute('data-status'),'pending');
    assert.match(await p.locator('.allergens').innerText(),/Pendiente de confirmar por el local: Pesto de la casa/);
    await p.locator('[data-option=tomate] input').check();
    await p.locator('[data-suggestion-check]').check();assert.equal(await total(p),'13,00 €');
    await p.locator('[data-add]').click();
    const ticket=await p.locator('[data-ticket] .ticket').innerText();log['ticket'+width]=ticket;
    assert.match(ticket,/^1 × Monta tu pasta\nPasta: Espaguetis\nSalsa: Tomate y albahaca\nExtras: Parmesano\nAcompañamiento: Limonada de la casa\nAlérgenos: Gluten, Lácteos$/);
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await p.screenshot({path:`${out}/m13-preview-${width}.png`,fullPage:true});
    assert.deepEqual(errs,[]);await ctx.close();
    ok(`${width} px · precio en vivo 9,00 → 13,00 €, alérgenos de la lista única, «pendiente» con el pesto, combinación prohibida, sugerencia única y línea para cocina`);
  }
  {
    const {ctx,p,errs}=await open('/configurador.html?configurador=ensayo');await p.locator('fieldset[data-step]').first().waitFor();
    for(const o of ['albahaca','parmesano','guindilla'])await p.locator(`[data-option=${o}] input`).check();
    assert.equal(await p.locator('[data-option=bacon] input').isDisabled(),true);assert.equal(await total(p),'12,00 €');
    assert.deepEqual(errs,[]);await ctx.close();ok('como mucho 3 extras: el cuarto no se puede marcar');
  }
  console.log(`ensayo-m13-preview: ${n}/${n} PASS`);
}finally{writeFileSync(`${out}/resumen.json`,JSON.stringify(log,null,2));await browser.close()}

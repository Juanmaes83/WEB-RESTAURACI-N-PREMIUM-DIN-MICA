/* Ensayo 23/12 · M07 caritas en opinion.html en una Preview con M07_TEST encendido SOLO en la rama ensayo/m07-23-12
   (nunca en Producción). Local ficticio (Casa Prueba, sandbox). Envía UN mensaje privado ficticio que se borra después a mano.
     node tests/ensayo-m07-preview.mjs "<url con _vercel_share>" <restaurantId ficticio> [<url de Producción>]
     QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const [share,rid,prod='https://restaurant-class20-review.vercel.app']=process.argv.slice(2);
if(!share||!rid){console.error('uso: node tests/ensayo-m07-preview.mjs <url con _vercel_share> <restaurantId> [produccion]');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-m07';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};const log={origin,prod};
const status=async base=>{const r=await fetch(base+'/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'m07-status'})});return {code:r.status,body:await r.json().catch(()=>({}))}};
try{
  for(const [i,width,height] of [[0,390,844],[1,1280,800]]){
    const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(30000);
    const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(share,{waitUntil:'domcontentloaded'});
    await p.goto(`${origin}/opinion.html?r=${rid}&n=Casa%20Prueba&g=ChIJ_ficticio_123`,{waitUntil:'domcontentloaded'});
    await p.getByText('¿Qué tal en Casa Prueba?').waitFor();
    const st=await p.evaluate(async r=>{const x=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'m07-status'})});return {code:x.status,body:await x.json()}},rid);
    assert.equal(st.code,200);assert.equal(st.body.enabled,true);log.previewStatus=st;
    const g=p.locator('a[href*="writereview?placeid=ChIJ_ficticio_123"]');assert.equal(await g.count(),1);
    await p.getByRole('button',{name:'Escribir al restaurante en privado'}).click();
    await p.locator('[data-m07-quick]').waitFor();
    await p.getByRole('radio',{name:'Comida: Mal'}).check();assert.ok(await g.isVisible(),'Google sigue visible tras elegir «mal»');
    await p.getByRole('radio',{name:'Comida: Bien'}).check();await p.getByRole('radio',{name:'Espera: Regular'}).check();
    await p.screenshot({path:`${out}/m07-preview-${width}.png`,fullPage:true});
    if(i===0){
      await p.locator('#op-consent').check();await p.getByRole('button',{name:'Enviar al restaurante'}).click();
      await p.getByText('ha llegado al restaurante').waitFor();log.sent='Valoración rápida · Comida: bien · Espera: regular';
    }
    assert.deepEqual(errs,[]);ok(`Preview ${width}px: caritas visibles, Google igual para todos${i===0?', envío solo con caritas llega':''}`);
    await ctx.close();
  }
  const pr=await status(prod);log.production=pr;
  assert.notEqual(pr.body.enabled,true,'en Producción nunca encendido');ok(`Producción: m07-status sin encender (HTTP ${pr.code})`);
}finally{await browser.close();writeFileSync(`${out}/registro.json`,JSON.stringify(log,null,2))}
console.log(`ensayo-m07: ${n}/${n}`);

/* Ensayo del guion de la demo para inversores (docs/DEMO-INVERSORES-23-12.md) en la Preview fija demo/inversores-23-12.
   Solo mira: no envía opiniones, no guarda pedidos ni cobra. Local ficticio Casa Prueba (sandbox).
     node tests/demo-inversores-preview.mjs "<url con _vercel_share>" [<restaurantId>] [<url de Producción>]
     QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const [share,rid='e5a13000-2312-4000-8000-00000000ca5a',prod='https://restaurant-class20-review.vercel.app']=process.argv.slice(2);
if(!share){console.error('uso: node tests/demo-inversores-preview.mjs <url con _vercel_share> [restaurantId] [produccion]');process.exit(2)}
const out=process.env.QA_DIR||'output/demo-inversores';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;const browser=await chromium.launch();
let n=0;const log={origin,pasos:[]};const ok=(name,extra={})=>{n++;log.pasos.push({name,...extra});console.log('PASS',name)};
const FLAGS=['configurador-status','m04-status','m07-status','m09-status','reservas-ensayo-status'];
async function open(path,{width=390,height=844}={}){
  const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(45000);
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(share,{waitUntil:'domcontentloaded'});await p.goto(origin+path,{waitUntil:'domcontentloaded'});
  return {ctx,p,errs};
}
const shot=async(p,name)=>p.screenshot({path:`${out}/${name}.png`,fullPage:true});
try{
  { const {ctx,p}=await open('/');
    const st=await p.evaluate(async ({rid,FLAGS})=>{const o={};for(const a of FLAGS){const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:a})});o[a]=(await r.json().catch(()=>({}))).enabled===true}return o},{rid,FLAGS});
    for(const a of FLAGS)assert.equal(st[a],true,a);ok('0 · interruptores de la demo encendidos solo en esta Preview',st);await ctx.close(); }
  { const {ctx,p,errs}=await open(`/?restaurantSite=${rid}`);await p.waitForTimeout(6000);await shot(p,'1-carta-390');
    assert.deepEqual(errs,[]);ok('1 · web pública de Casa Prueba (la carta publicada del sandbox)');await ctx.close(); }
  { const {ctx,p,errs}=await open(`/configurador.html?configurador=ensayo&restaurantSite=${rid}`);await p.waitForTimeout(5000);await shot(p,'2-monta-tu-plato-390');
    assert.deepEqual(errs,[]);ok('2 · «Monta tu plato» (M13) con la plantilla de Casa Prueba');await ctx.close(); }
  { const {ctx,p,errs}=await open(`/opinion.html?r=${rid}&n=Casa%20Prueba&g=ChIJ_ficticio_123`);
    await p.getByRole('button',{name:'Escribir al restaurante en privado'}).click();await p.locator('[data-m07-quick]').waitFor();
    await p.getByRole('radio',{name:'Comida: Bien'}).check();await shot(p,'3-opinion-caritas-390');
    assert.equal(await p.locator('a[href*="writereview"]').count(),1);assert.deepEqual(errs,[]);ok('3 · opinión tras la visita con caritas (M07), Google igual para todos (sin enviar)');await ctx.close(); }
  for(const [i,path,name] of [[4,'/reservas.html?reservas=ensayo','4-reservas-390'],[5,'/prepago.html?reservas=ensayo','5-prepago-390']]){
    const {ctx,p,errs}=await open(path);await p.waitForTimeout(4000);await shot(p,name);
    assert.deepEqual(errs,[]);ok(`${i} · ${path} (M17, páginas de ensayo de reservas)`);await ctx.close(); }
  for(const [w,h] of [[1280,800],[390,844]]){
    const {ctx,p,errs}=await open('/',{width:w,height:h});
    await p.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:60000});
    await p.evaluate(()=>document.querySelector('.studio-open').click());
    await p.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:60000});
    await p.locator('#studio .studio-nav [data-panel="order"]').click();
    await p.locator('.fs-m04-admin').waitFor({timeout:60000});
    await p.getByText('Platos para montar').first().waitFor({timeout:60000});
    await shot(p,`6-studio-pedido-${w}`);assert.deepEqual(errs,[]);
    ok(`6 · Studio de demostración a ${w}px: alta desde la carta (M04) y «Platos para montar» (M13) en Pedido`);await ctx.close(); }
  { const r=await fetch(prod+'/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'m07-status'})});
    assert.equal(r.status,503);ok('7 · Producción sigue dormida (m07-status 503)'); }
}finally{await browser.close();writeFileSync(`${out}/registro.json`,JSON.stringify(log,null,2))}
console.log(`demo-inversores: ${n}/${n}`);

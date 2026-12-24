/* Ensayo en Preview de las fichas «En desarrollo» (23/12/2026), contra el sandbox con la candidata aplicada.
   Rama de ensayo con SERVICIOS_TEST solo para ella. Un clic real por servicio pulsado; el contacto sin sesión da 401.
     node tests/ensayo-servicios-preview.mjs "<url con _vercel_share>" [<url de Producción>]
     QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const [share,prod='https://restaurant-class20-review.vercel.app']=process.argv.slice(2);
if(!share){console.error('uso: node tests/ensayo-servicios-preview.mjs <url con _vercel_share> [produccion]');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-servicios';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin,NIL='00000000-0000-4000-8000-000000000000';
const browser=await chromium.launch();let n=0;const log=[];const ok=(name,extra={})=>{n++;log.push({name,...extra});console.log('PASS',name)};
async function open({width,height}){
  const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(60000);
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(share,{waitUntil:'domcontentloaded'});await p.goto(origin+'/',{waitUntil:'domcontentloaded'});
  return {ctx,p,errs};
}
const api=(p,body)=>p.evaluate(async b=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return {status:r.status,body:await r.json().catch(()=>({}))}},body);
try{
  for(const [w,h] of [[390,844],[1280,800]]){
    const {ctx,p,errs}=await open({width:w,height:h});
    if(w===390){
      assert.deepEqual((await api(p,{restaurantId:NIL,action:'servicios-status'})).body,{status:200,ok:true,enabled:true});
      ok('servicios-status encendido solo en esta Preview');
      const c=await api(p,{restaurantId:NIL,action:'servicio-interes',service:'reserva-online',kind:'contacto',consent:true});
      assert.equal(c.status,401);ok('contacto sin sesión: 401, no se guarda');
      assert.equal((await api(p,{restaurantId:NIL,action:'servicio-interes',service:'tpv',kind:'clic'})).status,422);ok('servicio fuera de la lista: 422');
    }
    await p.waitForFunction(()=>window.RestaurantStudioConfig?.get);
    await p.evaluate(()=>document.querySelector('.studio-open').click());
    const tab=p.locator('#studio .studio-nav [data-panel="services"]');await tab.waitFor({state:'attached'});
    await tab.scrollIntoViewIfNeeded();await tab.click();
    const panel=p.locator('#studio .studio-panel[data-panel="services"]');await panel.waitFor();
    assert.equal(await panel.locator('.fs-svc').count(),6);
    await p.waitForTimeout(800);await p.locator('#studio').screenshot({path:`${out}/servicios-${w}.png`});
    if(w===390){
      await p.getByRole('button',{name:'Contacta con nuestro equipo técnico: Vídeo de tus platos'}).click();
      const d=p.locator('dialog.fs-svc-dialog[open]');await d.waitFor();
      assert.match(await d.innerText(),/entra en el Studio con tu cuenta/);
      await p.screenshot({path:`${out}/servicios-dialogo-390.png`});
      await p.waitForTimeout(1500);
    }
    assert.deepEqual(errs,[]);ok(`${w}px: pestaña «Servicios» con 6 fichas en el Studio real, sin errores`);
    await ctx.close();
  }
  const r=await fetch(prod+'/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:NIL,action:'servicios-status'})});
  assert.equal(r.status,503);ok('Producción: servicios-status 503');
}finally{await browser.close();writeFileSync(`${out}/registro.json`,JSON.stringify({origin,pasos:log},null,2))}
console.log(`ensayo-servicios: ${n}/${n}`);

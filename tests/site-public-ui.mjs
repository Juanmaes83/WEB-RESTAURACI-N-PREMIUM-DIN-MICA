/* Dominio y hosting · fase 0: /?restaurantSite=<id> muestra la web publicada SIN pedir sesión (Chrome, página real).
   node tests/site-public-ui.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const {server,url}=await startServer(0);let browser;
const R='11111111-2222-4333-8444-555555555555';
const snapshot=projectModel.normalize({config:{brand:{name:'MAREA PÚBLICA',logoText:'MAREA PÚBLICA'},hero:{title:'Arroces frente al mar'}}});
try{
  browser=await chromium.launch();
  const open=async(id,reply)=>{
    const page=await browser.newPage(),errors=[],calls=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/api/quotes',async r=>{calls.push(JSON.parse(r.request().postData()||'{}'));await r.fulfill(reply)});
    await page.route('**/api/restaurant-preview-config',r=>r.fulfill({status:500,body:'{}'}));
    await page.goto(`${url}/?restaurantSite=${id}`,{waitUntil:'load'});
    return {page,errors,calls};
  };
  const {page,errors,calls}=await open(R,{status:200,contentType:'application/json',body:JSON.stringify({ok:true,projectId:R,version:3,snapshot,media:{}})});
  await page.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site');
  await page.waitForFunction(()=>document.body.innerText.includes('MAREA PÚBLICA'),null,{timeout:20000});
  assert.deepEqual(calls[0],{restaurantId:R,action:'site'});
  assert.equal(await page.evaluate(()=>document.querySelector('#restaurant-cloud-dialog').open),false,'no pide entrar');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.restaurantId),R);
  assert.equal(await page.evaluate(()=>window.RestaurantCloudPreview.publication),R,'modo solo lectura (sin Studio)');
  /* el visitante no ve el Studio: ni el botón ni el cajón (en este modo no se enlaza y saldría a medias) */
  assert.deepEqual(await page.evaluate(()=>['button.studio-open','#studio','#studio-backdrop'].map(q=>{const e=document.querySelector(q);return e?getComputedStyle(e).display:'none'})),['none','none','none'],'sin botón Studio');
  assert.deepEqual(errors,[]);
  console.log('PASS web publicada en público: carga sin sesión, en solo lectura, con su restaurante');

  const nf=await open('22222222-3333-4444-8555-666666666666',{status:404,contentType:'application/json',body:'{"ok":false,"reason":"unpublished"}'});
  await nf.page.waitForFunction(()=>document.querySelector('#restaurant-cloud-dialog')?.open);
  assert.match(await nf.page.locator('#restaurant-cloud-dialog [role=status]').innerText(),/todavía no está publicada/);
  assert.equal(await nf.page.evaluate(()=>document.querySelector('#restaurant-cloud-dialog form').hidden),true,'sin formulario de acceso');
  console.log('PASS sin publicar: aviso claro y sin formulario de acceso');

  const bad=await open('nope',{status:500,body:'{}'});
  await bad.page.waitForFunction(()=>document.querySelector('#restaurant-cloud-dialog')?.open);
  assert.equal(bad.calls.length,0);
  console.log('PASS id no válido: no se consulta nada');
  console.log('site-public-ui: OK');
}finally{await browser?.close();server.close();}

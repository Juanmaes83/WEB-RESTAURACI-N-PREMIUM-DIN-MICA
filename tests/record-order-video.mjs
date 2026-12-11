/* CLASS 32 — PEDIDO · evidencia en vídeo

   Recorrido con clics reales sobre la web:
     1. se abre la ficha del plato;
     2. se marca un extra y se sube la cantidad;
     3. «Añadir»: la foto vuela a la bolsa y el contador sube;
     4. se abre la bolsa (líneas, objetivo y total);
     5. se cambia una cantidad y se confirma el pedido de prueba.

   En MAREA, la salida es WhatsApp y, sin teléfono, queda bloqueada y lo explica.

   Se niega a grabar si el módulo no está montado.

   Uso:    node tests/record-order-video.mjs
   Salida: tests/video/order-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-ORDER.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null}={}){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail,null,{timeout:30000});
  if(preset){
    await page.locator('#import-config').setInputFiles(preset);
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.order==='ready'&&window.RestaurantOrder?.state().mounted,null,{timeout:20000});
  await page.evaluate(()=>document.querySelector('#signature')?.scrollIntoView({behavior:'instant'}));
  await page.waitForTimeout(1200);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);

  await pause(900);
  await page.evaluate(()=>window.RestaurantProductDetail.open());
  await page.waitForSelector('[data-order-block] [data-order-add]',{timeout:15000});
  await pause(1300);
  await page.locator('[data-order-block]').scrollIntoViewIfNeeded();
  await pause(600);
  const extras=page.locator('[data-order-block] .ord-extra');
  if(await extras.count())await extras.last().click();
  await pause(700);
  await page.locator('[data-order-block] [data-order-inc]').click();
  await pause(900);
  await page.locator('[data-order-block] [data-order-add]').click();
  await pause(1500);
  if(await extras.count())await extras.first().click();
  await pause(500);
  await page.locator('[data-order-block] [data-order-add]').click();
  await pause(1500);
  await page.locator('.ord-bag-detail').click();
  await pause(1800);
  const first=page.locator('[data-order-line-inc]').first();
  if(await first.count()){await first.click();await pause(1100)}
  const checkout=page.locator('[data-order-checkout]');
  if(await checkout.evaluate(b=>b.tagName==='BUTTON'&&!b.disabled)){
    await page.locator('[data-order-name]').fill('Ana');
    await pause(500);
    await checkout.click();
    await pause(2600);
  }else await pause(2600);                    // MAREA: WhatsApp sin teléfono, bloqueado
  await pause(800);                           // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`order-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false);
await record('mobile',{width:390,height:844},true);
await record('marea-desktop',{width:1440,height:900},false,{preset:PRESET});
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

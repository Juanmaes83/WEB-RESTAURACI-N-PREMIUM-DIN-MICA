/* CLASS 42 — DEL OBRADOR A LA CAJA · evidencia en vídeo

   Preset de prueba OBRADOR-PRUEBA (pizzas y precios FICTICIOS, Pedido en modo de prueba),
   ratón REAL (escritorio) o dedo (móvil):
     · la Diavola: tabla → masa, ingredientes, horno, corte (la pizza no se mueve);
     · «Llevar a la caja»: la pizza cortada cae en su caja; +1 y «Añadir al pedido»;
     · cambiar a la Margarita en el arco: foto, ingredientes y precio cambian juntos;
       sus ingredientes; a la caja y al pedido; «Ver el pedido».

   Uso:    node tests/record-oven-to-box-video.mjs
   Salida: tests/video/oven-to-box-desktop.mp4 · oven-to-box-mobile.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','OBRADOR-PRUEBA.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  for(let k=0;k<2;k++){
    await page.locator('#import-config').setInputFiles(PRESET);
    if(await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.ovenToBox.enabled')===true,null,{timeout:10000}).then(()=>true,()=>false))break;
    await page.locator('#import-config').setInputFiles([]);
  }
  await page.waitForFunction(()=>document.documentElement.dataset.ovenToBox==='ready'&&window.RestaurantOvenToBox?.state().mounted&&window.RestaurantOrder?.state().mounted,null,{timeout:45000});
  await page.evaluate(()=>scrollTo({top:document.querySelector('#oven-to-box').getBoundingClientRect().top+scrollY-10,behavior:'instant'}));
  await page.waitForFunction(()=>{const s=window.RestaurantOvenToBox.state();return s.near&&[...document.querySelectorAll('#oven-to-box .otb-layer')].filter(i=>i.getAttribute('src')).every(i=>i.complete)},null,{timeout:20000}).catch(()=>{});
  await page.waitForTimeout(900);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const press=async(sel,{scroll=true}={})=>{const b=page.locator(sel).first();if(scroll)await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:14});await pause(160);await page.mouse.down();await page.mouse.up()}};
  const frame=async()=>{await page.evaluate(m=>scrollTo({top:document.querySelector('#oven-to-box .otb-frame').getBoundingClientRect().top+scrollY-(m?70:110),behavior:'smooth'}),isMobile);await pause(600)};
  const side=async()=>{if(isMobile){await page.evaluate(()=>scrollTo({top:document.querySelector('#oven-to-box .otb-side').getBoundingClientRect().top+scrollY-70,behavior:'smooth'}));await pause(600)}};
  await pause(900);
  await frame();
  for(let i=0;i<3;i++){await press('#oven-to-box .otb-frame',{scroll:false});await pause(1500)}
  await side();
  await press('#oven-to-box [data-otb-act="box"]');
  if(isMobile){await pause(150);await frame()}
  await pause(2200);
  await side();
  await press('#oven-to-box [data-otb-qty="1"]');await pause(500);
  await press('#oven-to-box [data-otb-act="add"]');await pause(1500);
  /* la Margarita */
  await page.evaluate(()=>scrollTo({top:document.querySelector('#oven-to-box .otb-picker').getBoundingClientRect().top+scrollY-90,behavior:'smooth'}));await pause(700);
  await press('#oven-to-box .otb-pick[data-otb-pizza="margarita"]',{scroll:false});await pause(1800);
  await side();
  await press('#oven-to-box .otb-tab[data-otb-step="1"]');await pause(1800);
  await press('#oven-to-box .otb-tab[data-otb-step="3"]');await pause(1200);
  await press('#oven-to-box [data-otb-act="box"]');
  if(isMobile){await pause(150);await frame()}
  await pause(2200);
  await side();
  await press('#oven-to-box [data-otb-act="add"]');await pause(1200);
  await press('#oven-to-box [data-otb-act="order"]');await pause(2200);
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`oven-to-box-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false);
await record('mobile',{width:390,height:844},true);
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

/* CLASS 48 — DESTAPAR · evidencia en vídeo (grabación local del navegador, no vídeo generado)

   Escritorio (LÚMINA, ratón real): la lubina tapada → destapar (la campana sube, vapor, contador);
     coger «Lomo de lubina» con las pinzas (lupa); cambiar a la presa (nube de vapor), destaparla y
     ver la presa por dentro; volver a tapar.
   Móvil (NAMI, preset presets/NAMI-DESTAPAR.json, dedo): el chawanmushi tapado → destapar;
     la gamba con los palillos y por dentro; «Añadir al pedido» (simulado); la caja lacada.

   Uso:    node tests/record-uncover-video.mjs
   Salida: tests/video/uncover-desktop.mp4 · uncover-mobile.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','NAMI-DESTAPAR.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(isMobile){
    await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
    await page.locator('#import-config').setInputFiles(PRESET);
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='NAMI',null,{timeout:15000});
  }else{
    await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.uncover.enabled',true));
  }
  await page.waitForFunction(()=>window.RestaurantUncover?.state().mounted,null,{timeout:30000});
  const top=m=>page.evaluate(m=>scrollTo({top:document.querySelector('#uncover .unc-scene').getBoundingClientRect().top+scrollY-(m?150:120),behavior:'instant'}),m);
  await top(isMobile);
  await page.waitForFunction(()=>{const s=window.RestaurantUncover.state();return s.near&&document.querySelector('#uncover .unc-closed').naturalWidth>0&&document.querySelector('#uncover .unc-open').naturalWidth>0},null,{timeout:20000});
  await page.waitForTimeout(900);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const press=async sel=>{const b=page.locator(sel).first();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:16});await pause(180);await page.mouse.down();await page.mouse.up()}};
  const scene=async()=>{await page.evaluate(m=>scrollTo({top:document.querySelector('#uncover .unc-scene').getBoundingClientRect().top+scrollY-(m?150:120),behavior:'smooth'}),isMobile);await pause(600)};
  const side=async()=>{if(isMobile){await page.evaluate(()=>scrollTo({top:document.querySelector('#uncover .unc-side').getBoundingClientRect().top+scrollY-70,behavior:'smooth'}));await pause(700)}};

  await pause(1100);
  if(!isMobile){
    await press('#uncover .unc-scene');await pause(2600);
    await press('#uncover .unc-hot[data-unc-piece="lomo"]');await pause(2200);
    await press('#uncover .unc-hot[data-unc-piece="hinojo"]');await pause(1800);
    await press('#uncover .unc-pick[data-unc-dish="presa"]');await pause(1500);
    await press('#uncover [data-unc-act="toggle"]');await pause(2400);
    await press('#uncover .unc-hot[data-unc-piece="presa"]');await pause(2400);
    await press('#uncover .unc-pick[data-unc-dish="alcachofa"]');await pause(1500);
    await press('#uncover .unc-scene');await pause(2600);
    await press('#uncover [data-unc-act="toggle"]');await pause(1800);
  }else{
    await press('#uncover .unc-scene');await pause(2600);
    await press('#uncover .unc-hot[data-unc-piece="gamba"]');await pause(2400);
    await side();
    await press('#uncover .unc-add');await pause(1600);
    await page.evaluate(()=>scrollTo({top:document.querySelector('#uncover .unc-stack').getBoundingClientRect().top+scrollY-110,behavior:'smooth'}));await pause(700);
    await press('#uncover .unc-pick[data-unc-dish="berenjena"]');await pause(1500);
    await scene();
    await press('#uncover [data-unc-act="toggle"]');await pause(2600);
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`uncover-${name}.webm`);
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

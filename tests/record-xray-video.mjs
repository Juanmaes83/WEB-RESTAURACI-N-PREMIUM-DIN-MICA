/* CLASS 33 — RAYOS X · evidencia en vídeo

   Ratón REAL (escritorio) o toques (móvil) sobre la foto:
     1. entra el titular palabra a palabra;
     2. la lente recorre el plato y revela lo de dentro;
     3. otra escena;
     4. «Ver dentro» destapa la foto entera y «Ver fuera» vuelve.

   MAREA: sus escenas, con la mirada «calor».

   Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-xray-video.mjs
   Salida: tests/video/xray-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-XRAY.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null}={}){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(preset){
    await page.locator('#import-config').setInputFiles(preset);
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.xray.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.xray==='ready'&&window.RestaurantXray?.state().mounted,null,{timeout:20000});
  /* se para justo encima de la sección: el titular entra ya en cámara */
  await page.evaluate(()=>{const s=document.querySelector('#xray');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForFunction(()=>{const i=document.querySelector('#xray .xr-outer');return i.complete&&i.naturalWidth>0},null,{timeout:20000});
  await page.waitForTimeout(500);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  await page.evaluate(async()=>{const s=document.querySelector('#xray .xr-stage');const to=scrollY+s.getBoundingClientRect().top-(innerWidth<820?84:96);
    const from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/1400),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}});
  await pause(1400);
  const box=async()=>page.evaluate(()=>{const r=document.querySelector('#xray .xr-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
  let b=await box();
  if(isMobile){
    for(const [fx,fy] of [[.3,.35],[.62,.5],[.45,.7]]){await page.touchscreen.tap(b.x+b.w*fx,b.y+b.h*fy);await pause(1300)}
  }else{
    await page.mouse.move(b.x+b.w*.15,b.y+b.h*.3);
    const path_=[[.3,.4],[.5,.35],[.62,.55],[.45,.68],[.36,.5]];
    for(const [fx,fy] of path_){await page.mouse.move(b.x+b.w*fx,b.y+b.h*fy,{steps:22});await pause(320)}
    await page.mouse.move(b.x+b.w*.5,b.y-40,{steps:10});await pause(700);
  }
  const tabs=page.locator('#xray .xr-tab');
  if(await tabs.count()>1&&await tabs.first().isVisible()){
    await tabs.nth(1).click();await pause(900);b=await box();
    if(isMobile){await page.touchscreen.tap(b.x+b.w*.5,b.y+b.h*.5);await pause(1300)}
    else{for(const [fx,fy] of [[.4,.45],[.6,.5],[.5,.62]]){await page.mouse.move(b.x+b.w*fx,b.y+b.h*fy,{steps:18});await pause(300)}
      await page.mouse.move(b.x+b.w*.5,b.y-40,{steps:8});await pause(500)}
  }
  await page.locator('#xray [data-xr-toggle]').click();await pause(1700);
  await page.locator('#xray [data-xr-toggle]').click();await pause(1500);
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`xray-${name}.webm`);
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

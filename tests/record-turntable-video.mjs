/* CLASS 34 — MESA GIRATORIA · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil, eventos táctiles de verdad):
     1. la mesa entra en cámara;
     2. se arrastra: gira con inercia y encaja en un plato; flecha «siguiente»;
     3. clic en el de delante: la mesa se desenfoca y el plato pasa a su ficha;
     4. → en la ficha cambia de plato; «Volver a la mesa».

   MAREA: la barra gira sola, se para al pasar el ratón y abre la ficha de un plato.

   Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-turntable-video.mjs
   Salida: tests/video/turntable-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-TURNTABLE.json');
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.turntable.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.turntable==='ready'&&window.RestaurantTurntable?.state().mounted,null,{timeout:20000});
  await page.evaluate(()=>{const s=document.querySelector('#turntable');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForFunction(()=>{const l=[...document.querySelectorAll('#turntable .tt-item')];return l.length&&l.every(b=>b.classList.contains('is-loaded'))},null,{timeout:30000});
  await page.waitForTimeout(400);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  await page.mouse.move(4,4).catch(()=>{});
  await page.evaluate(async()=>{const s=document.querySelector('#turntable .tt-stage');const to=scrollY+s.getBoundingClientRect().top-(innerWidth<820?150:110);
    const from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/1400),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}});
  await pause(preset?2600:1000);           // MAREA: se ve la barra girar sola
  const box=()=>page.evaluate(()=>{const r=document.querySelector('#turntable .tt-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
  const settle=()=>page.waitForFunction(()=>{const s=window.RestaurantTurntable.state();return s.settled&&!s.spinning},null,{timeout:6000}).catch(()=>{});
  const frontPoint=()=>page.evaluate(()=>{const s=window.RestaurantTurntable.state(),it=s.items[s.front];return {x:s.stage.left+it.x,y:s.stage.top+it.y-s.geo.size*it.scale*.3}});
  let b=await box();
  if(isMobile){
    const cdp=await ctx.newCDPSession(page);
    const swipe=async(fx0,fx1)=>{const y=b.y+b.h*.55,x0=b.x+b.w*fx0,x1=b.x+b.w*fx1;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y}]});
      for(let i=1;i<=14;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/14,y}]});await pause(20)}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await settle();await pause(700)};
    await swipe(.8,.25);await swipe(.85,.3);await swipe(.2,.75);
    const p=await frontPoint();await page.touchscreen.tap(p.x,p.y);await pause(1500);
    await page.evaluate(async()=>{const to=scrollY+260,from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/900);
      scrollTo({top:from+(to-from)*k,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}});
    await pause(900);
    await page.locator('#turntable [data-tt-panel-next]').tap();await pause(1300);
    await page.locator('#turntable [data-tt-back]').tap();await pause(1200);
  }else{
    const drag=async(fx0,fx1)=>{await page.mouse.move(b.x+b.w*fx0,b.y+b.h*.5,{steps:6});await page.mouse.down();
      await page.mouse.move(b.x+b.w*fx1,b.y+b.h*.52,{steps:26});await page.mouse.up();await settle();await pause(600)};
    if(preset){await page.mouse.move(b.x+b.w*.5,b.y+b.h*.35,{steps:12});await settle();await pause(700)}
    await drag(.7,.4);await drag(.68,.42);
    await page.locator('#turntable [data-tt-next]').hover();await pause(250);
    await page.locator('#turntable [data-tt-next]').click();await settle();await pause(700);
    const p=await frontPoint();await page.mouse.move(p.x,p.y,{steps:14});await pause(300);await page.mouse.click(p.x,p.y);await pause(1700);
    await page.locator('#turntable [data-tt-panel-next]').hover();await pause(200);
    await page.locator('#turntable [data-tt-panel-next]').click();await pause(1500);
    await page.locator('#turntable [data-tt-back]').hover();await pause(200);
    await page.locator('#turntable [data-tt-back]').click();await pause(1300);
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`turntable-${name}.webm`);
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

/* CLASS 29 — CAMBIO DE SUPERFICIE · evidencia en vídeo

   Scroll nativo, continuo (rAF + scrollTo instantáneo), producto a producto con una
   pausa en cada reposo, y de VUELTA al principio. Lo que hay que ver: el envase no se
   mueve; la etiqueta gira (la insignia se comprime en el borde) y la nueva entra por una
   costura vertical; al desandar, la costura retrocede.

   Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-surface-swap-video.mjs
   Salida: tests/video/surface-swap-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-SURFACE-SWAP.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null,stops=3}={}){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(preset){
    await page.locator('#import-config').setInputFiles(preset);
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.surfaceSwap.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.surfaceSwap==='ready',null,{timeout:20000});
  const ok=await page.evaluate(()=>{const s=window.RestaurantSurfaceSwap.state();return s.mounted&&s.count>=2&&s.bandPixels>0});
  if(!ok)throw new Error('refusing to record: surface swap not painted');

  await page.evaluate(()=>scrollTo({top:window.RestaurantSurfaceSwap.scrollYFor(0),behavior:'instant'}));
  await page.waitForTimeout(700);
  const lead=(Date.now()-t0)/1000;
  await page.evaluate(async stops=>{
    const S=window.RestaurantSurfaceSwap,n=S.state().count,seg=1/(n-1);
    const frame=()=>new Promise(r=>requestAnimationFrame(r)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const glide=async(a,b,ms)=>{const t0=performance.now();for(;;){
      const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:S.scrollYFor(a+(b-a)*e),behavior:'instant'});await frame();if(k>=1)break}};
    await sleep(1200);
    for(let i=0;i<stops-1;i++){await glide(i*seg,(i+1)*seg,3400);await sleep(1300)}
    await glide((stops-1)*seg,0,3600);await sleep(1800);      // vuelta de una tirada (y margen: el códec cierra tarde)
  },stops);
  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`surface-swap-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false,{stops:3});
await record('mobile',{width:390,height:844},true,{stops:3});
await record('marea-desktop',{width:1440,height:900},false,{preset:PRESET,stops:3});
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

/* CLASS 28 — CARTA SINCRONIZADA · evidencia en vídeo

   Scroll nativo, continuo (rAF + scrollTo instantáneo), plato a plato con una pausa en
   cada reposo, y de VUELTA al principio. Lo que hay que ver: la lista empieza a subir
   antes, la vista espera y cruza deprisa (con desenfoque sólo mientras se mueve), y el
   nombre cambia una sola vez por plato.

   Se niega a grabar si el motor no está montado con sus imágenes pintadas.

   Uso:    node tests/record-synced-catalog-video.mjs
   Salida: tests/video/synced-catalog-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-SYNCED-CATALOG.json');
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.syncedCatalog.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.syncedCatalog==='ready',null,{timeout:20000});
  await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#synced-catalog img')];
    await Promise.all(imgs.map(i=>i.complete&&i.naturalWidth?0:i.decode().catch(()=>{})));
    const vids=[...document.querySelectorAll('#synced-catalog video')];
    await Promise.all(vids.map(v=>v.readyState>=2?0:new Promise(r=>{v.addEventListener('loadeddata',r,{once:true});setTimeout(r,8000)})));
  });
  const ok=await page.evaluate(()=>{const s=window.RestaurantSyncedCatalog.state();
    return s.mounted&&s.count>=3&&[...document.querySelectorAll('#synced-catalog img')].every(i=>i.naturalWidth>0)});
  if(!ok)throw new Error('refusing to record: synced catalog not painted');

  await page.evaluate(()=>scrollTo({top:window.RestaurantSyncedCatalog.scrollYFor(0),behavior:'instant'}));
  await page.waitForTimeout(700);
  const lead=(Date.now()-t0)/1000;
  await page.evaluate(async stops=>{
    const S=window.RestaurantSyncedCatalog,n=S.state().count,seg=1/(n-1);
    const frame=()=>new Promise(r=>requestAnimationFrame(r)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const glide=async(a,b,ms)=>{const t0=performance.now();for(;;){
      const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:S.scrollYFor(a+(b-a)*e),behavior:'instant'});await frame();if(k>=1)break}};
    await sleep(1200);
    for(let i=0;i<stops-1;i++){await glide(i*seg,(i+1)*seg,2600);await sleep(1300)}
    await glide((stops-1)*seg,0,3600);await sleep(1800);      // vuelta de una tirada (y margen: el códec cierra tarde)
  },stops);
  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`synced-catalog-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false,{stops:4});
await record('mobile',{width:390,height:844},true,{stops:4});
await record('marea-desktop',{width:1440,height:900},false,{preset:PRESET,stops:3});
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

/* CLASS 27 — EMPLATADO POR ETAPAS · evidencia en vídeo

   Un scroll nativo, lento y continuo (rAF + scrollTo instantáneo, nada de saltos)
   por los tres estados, con una pausa en cada uno, y de VUELTA hasta el principio:
   una pieza que sólo funciona hacia delante es una secuencia de fotos, no un viaje.

   Se graba con `?platingTrack=1`: la pieza seguida (la primera con `track:true`, aquí
   la naranja sanguina) lleva un contorno discontinuo para poder seguirla a ojo. Es un
   parámetro sólo de revisión; la web pública no lo muestra.

   Se niega a grabar si el motor no está montado con sus piezas pintadas: un vídeo de
   la página sin el emplatado parecería evidencia.

   Uso:    node tests/record-staged-plating-video.mjs
   Salida: tests/video/staged-plating-desktop.mp4 · staged-plating-mobile.mp4
           (webm de Playwright → H.264 con ffmpeg; si no hay ffmpeg, se dejan los webm)
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,
    recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/?platingTrack=1`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.stagedPlating.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.stagedPlating==='ready',null,{timeout:20000});
  await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#staged-plating img')];imgs.forEach(i=>{i.loading='eager'});
    await Promise.all(imgs.map(i=>i.complete&&i.naturalWidth?0:i.decode().catch(()=>{})));
  });
  const s=await page.evaluate(()=>window.RestaurantStagedPlating.state());
  const painted=await page.evaluate(()=>[...document.querySelectorAll('#staged-plating .sp-piece')].every(i=>i.naturalWidth>0));
  if(!s.mounted||s.pieces.length<3||!painted)throw new Error(`refusing to record: ${JSON.stringify({m:s.mounted,n:s.pieces?.length,painted})}`);

  await page.evaluate(()=>scrollTo({top:window.RestaurantStagedPlating.scrollYFor(0),behavior:'instant'}));
  await page.waitForTimeout(700);
  const lead=(Date.now()-t0)/1000;   // lo grabado hasta aquí es la carga: se recorta
  await page.evaluate(async()=>{
    const E=window.RestaurantStagedPlating,frame=()=>new Promise(r=>requestAnimationFrame(r));
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const y=p=>E.scrollYFor(p);
    const glide=async(a,b,ms)=>{const t0=performance.now();for(;;){
      const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:y(a+(b-a)*e),behavior:'instant'});await frame();if(k>=1)break}};
    await sleep(1200);                                      // 1 · suspendido
    await glide(0,.54,4200);await sleep(1500);              // 2 · despiece y etiquetas
    await glide(.54,.88,6000);                              // montaje lento: se ve viajar cada pieza
    await glide(.88,1,1200);await sleep(1600);              // 3 · servido y reserva
    await glide(1,.56,5200);await sleep(900);               // vuelta: se desmonta
    await glide(.56,0,3400);await sleep(1000);              // y se recompone el bocado
  });
  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`staged-plating-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false);
await record('mobile',{width:390,height:844},true);
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

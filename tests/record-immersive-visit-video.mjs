/* CLASS 43 — VISITA INMERSIVA · evidencia en vídeo

   Configuración por defecto de LÚMINA con la visita publicada (imágenes DEMO), ratón REAL
   (escritorio) o dedo (móvil):
     · portada → «Explorar el restaurante»;
     · la fachada con un leve movimiento; «Entrar»: se pasa por la puerta a la sala;
     · «Siguiente: La terraza»; en escritorio, el puntero recorre la terraza en capas
       (la mesa se mueve más que el muro, y éste más que el mar);
     · «Reservar en la terraza» abre la reserva.
   Corte M: todas las escenas van en capas (Nano Banana 3); en la sala, sin tocar el ratón, la
   cámara deriva sola y, al desplazar la página, avanza (los planos cercanos crecen más); de la
   sala a la terraza se pasa por el arco (portal en dos tiempos, con velo).

   Corte M2 (aberturas vivas): por la puerta y las ventanas de la fachada se ve la sala; en
   escritorio el puntero pasa por una ventana (se ilumina su hueco) y «Entrar» cruza la puerta
   en un solo plano; desde la sala, por el arco se ve la terraza y se cruza igual.

   Uso:    node tests/record-immersive-visit-video.mjs
   Salida: tests/video/immersive-visit-desktop.mp4 · immersive-visit-mobile.mp4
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
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.immersiveVisit.enabled',true));
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit?.state().mounted,null,{timeout:30000});
  await page.evaluate(()=>scrollTo({top:document.querySelector('#immersive-visit').getBoundingClientRect().top+scrollY-10,behavior:'instant'}));
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().cover.src,null,{timeout:20000});
  await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-cover-img').decode().catch(()=>{}));
  const viewer=async()=>{await page.evaluate(m=>scrollTo({top:document.querySelector('#immersive-visit .ivs-viewer').getBoundingClientRect().top+scrollY-(m?70:96),behavior:'smooth'}),isMobile);await pause(700)};
  const pause=ms=>page.waitForTimeout(ms);
  await viewer();
  const lead=(Date.now()-t0)/1000;
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:16});await pause(180);await page.mouse.down();await page.mouse.up()}};
  const sweep=async(from,to,y=.5)=>{if(isMobile)return;const r=await page.locator('#immersive-visit .ivs-stage').boundingBox();
    await page.mouse.move(r.x+r.width*from,r.y+r.height*y,{steps:20});await page.mouse.move(r.x+r.width*to,r.y+r.height*(1-y*.6),{steps:70})};
  const idle=()=>page.waitForFunction(()=>!window.RestaurantImmersiveVisit.state().busy,null,{timeout:8000}).catch(()=>{});
  await pause(900);
  await press('#immersive-visit .ivs-explore');await idle();await pause(600);
  await sweep(.3,.7);await pause(500);
  /* corte M2: el puntero se asoma a una ventana (su hueco se ilumina) */
  if(!isMobile){const h=page.locator('#immersive-visit .ivs-hole:not([hidden])').nth(1);const r=await h.boundingBox().catch(()=>null);
    if(r){await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:24});await pause(1400)}}
  await press('#immersive-visit .ivs-cta');            // «Entrar»: por la puerta
  await idle();await pause(1600);
  /* corte M: cámara viva (deriva sin puntero) y avance de cámara con el desplazamiento */
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  await pause(3200);
  await page.evaluate(()=>scrollBy({top:-260,behavior:'smooth'}));await pause(900);
  await page.evaluate(()=>scrollBy({top:260,behavior:'smooth'}));await pause(1100);
  if(isMobile){await page.evaluate(()=>{const b=document.querySelector('#immersive-visit .ivs-cta').getBoundingClientRect();scrollBy({top:b.top-innerHeight*.6,behavior:'smooth'})});await pause(700)}
  await press('#immersive-visit .ivs-cta');            // «Siguiente: La terraza»
  await idle();await pause(1000);
  await sweep(.1,.9,.35);await pause(300);await sweep(.9,.15,.6);await pause(700);
  if(isMobile){await page.evaluate(()=>{const b=document.querySelector('#immersive-visit .ivs-cta').getBoundingClientRect();scrollBy({top:b.top-innerHeight*.6,behavior:'smooth'})});await pause(700)}
  await press('#immersive-visit .ivs-cta');            // «Reservar en la terraza»
  await pause(2200);
  await pause(800);                                    // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`immersive-visit-${name}.webm`);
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

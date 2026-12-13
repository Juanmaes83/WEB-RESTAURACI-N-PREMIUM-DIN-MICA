/* CLASS 39 — MEDIDOR · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · el medidor entra en cámara y la aguja sube desde el mínimo hasta el plato inicial;
     · se eligen platos en la tira (la aguja y la cifra van y vuelven, la ficha cambia);
     · un plato sin valor («Sin dato», aguja apagada en el mínimo);
     · un filtro por tramo (el activo pasa al primero que queda) y «Todos»;
     · «Ver la ficha» abre la ficha compartida de ese plato.
   LÚMINA en escritorio y móvil; MAREA en escritorio. Las posiciones y los platos salen del
   estado del motor (que sale de la configuración): el script no conoce ningún id.

   Uso:    node tests/record-meter-video.mjs
   Salida: tests/video/meter-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MEDIDOR.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null}={}){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(preset){
    for(let k=0;k<2;k++){
      await page.locator('#import-config').setInputFiles(preset);
      if(await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:10000}).then(()=>true,()=>false))break;
      await page.locator('#import-config').setInputFiles([]);
    }
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.meter.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.meter==='ready'&&window.RestaurantMeter?.state().mounted,null,{timeout:45000});
  await page.evaluate(()=>{const s=document.querySelector('#meter');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*1.05,behavior:'instant'})});
  await page.waitForTimeout(600);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const st=()=>page.evaluate(()=>window.RestaurantMeter.state());
  const still=()=>page.waitForFunction(()=>!window.RestaurantMeter.state().moving,null,{timeout:8000}).catch(()=>{});
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const glide=(dy,ms=1400)=>page.evaluate(async([dy,ms])=>{const from=scrollY,to=from+dy,t0=performance.now();
    for(;;){const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}},[dy,ms]);
  const to=sel=>page.evaluate(q=>document.querySelector('#meter '+q).getBoundingClientRect().top-96,sel);
  await glide(await to('.mt-body'),1800);
  await still();await pause(1100);
  let S=await st();
  if(!S.mounted)throw new Error('meter not mounted');
  const tapOrClick=async sel=>{const b=page.locator(sel);await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:14});await pause(180);await page.mouse.down();await page.mouse.up()}};
  /* los platos: de más a menos, luego el sin dato */
  const withValue=S.items.filter(i=>i.value!==null).sort((a,b)=>b.value-a.value).map(i=>i.id);
  const none=S.items.find(i=>i.value===null)?.id;
  if(isMobile){await glide(await to('.mt-gauge'),900);await pause(400)}
  for(const id of [...withValue.filter(x=>x!==S.active).slice(0,3),...(none?[none]:[]),withValue[0]]){
    await tapOrClick(`#meter .mt-dish[data-mt-dish="${id}"]`);await still();await pause(isMobile?900:1100);
  }
  /* un filtro que deja fuera al activo, y «Todos» */
  S=await st();
  const curBand=S.bands.findIndex(b=>S.items.find(i=>i.id===S.active).value<=b.upTo);
  const bi=S.counts.findIndex((n,i)=>n>0&&i!==curBand);
  if(!isMobile){await glide(await to('.mt-body'),700)}
  await tapOrClick(`#meter .mt-filter[data-mt-filter="${bi}"]`);await still();await pause(1500);
  await tapOrClick('#meter .mt-filter[data-mt-filter="all"]');await still();await pause(900);
  /* la ficha del plato activo */
  if(isMobile){await glide(await to('.mt-card')-160,700)}
  await tapOrClick('#meter .mt-open');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:10000}).catch(()=>{});
  await pause(2600);
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`meter-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false);
await record('mobile',{width:390,height:844},true);
await record('marea-desktop',{width:1440,height:900},false,{preset:PRESET});
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

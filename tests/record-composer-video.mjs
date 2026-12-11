/* CLASS 35 — ARMA TU PLATO · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · LÚMINA, menú: la bandeja entra en cámara; se eligen otros platos (vuelan a su
       sitio); «Sin» en el postre y vuelta; clic en un plato de la bandeja → su ficha,
       → cambia de plato, cerrar.
     · móvil: lo mismo con el dedo; la ficha sale debajo de la bandeja.
     · MAREA, caja: se llena la bandeja ración a ración, se quita una, «Que elija la
       cocina» completa el resto y se vacía.

   Los grupos y platos se leen del estado del motor (que sale de la configuración): el
   script no conoce ningún id. Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-composer-video.mjs
   Salida: tests/video/composer-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-COMPOSER.json');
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.composer.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.composer==='ready'&&window.RestaurantComposer?.state().mounted,null,{timeout:20000});
  await page.evaluate(()=>{const s=document.querySelector('#composer');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForFunction(()=>[...document.querySelectorAll('#composer img')].every(i=>i.complete),null,{timeout:30000});
  await page.waitForTimeout(400);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const landed=()=>page.waitForFunction(()=>!document.querySelector('.cp-fly'),null,{timeout:4000}).catch(()=>{});
  await page.mouse.move(4,4).catch(()=>{});
  const offset=isMobile?70:preset?150:90;
  await page.evaluate(async off=>{const s=document.querySelector('#composer .cp-body');const to=scrollY+s.getBoundingClientRect().top-off;
    const from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/1400),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}},offset);
  await pause(900);
  const S=await page.evaluate(()=>window.RestaurantComposer.state());
  if(!S.mounted)throw new Error('composer not mounted');
  const press=async sel=>{const l=page.locator(sel);if(isMobile){await l.scrollIntoViewIfNeeded();await l.tap()}else{await l.hover();await pause(220);await l.click()}};

  if(S.mode==='menu'){
    const multi=S.groups.filter(g=>g.options.length>1);
    for(const g of multi){
      for(const o of g.options.slice(1)){await press(`#composer .cp-opt[data-cp-group="${g.id}"][data-cp-option="${o}"]`);await landed();await pause(isMobile?700:550)}
    }
    const opt=S.groups.find(g=>g.optional);
    if(opt){await press(`#composer .cp-opt-none[data-cp-group="${opt.id}"]`);await pause(900);
      await press(`#composer .cp-opt[data-cp-group="${opt.id}"][data-cp-option="${opt.options[0]}"]`);await landed();await pause(700)}
    const g=multi[multi.length-1]||S.groups[0];
    if(isMobile)await page.evaluate(()=>document.querySelector('#composer .cp-stage').scrollIntoView({block:'start',behavior:'smooth'}));
    await pause(isMobile?900:300);
    await press(`#composer [data-cp-slot="${g.id}"]`);await pause(1300);
    if(isMobile){await page.evaluate(()=>document.querySelector('#composer .cp-panel').scrollIntoView({block:'center',behavior:'smooth'}));await pause(900)}
    await press('#composer [data-cp-panel-next]');await landed();await pause(1200);
    await press('#composer [data-cp-close]');await pause(1100);
  }else{
    const ids=S.picker.map(p=>p.id);
    for(const id of [ids[0],ids[1%ids.length],ids[0]]){await press(`#composer .cp-pick[data-cp-pick="${id}"]`);await landed();await pause(isMobile?650:500)}
    await press('#composer [data-cp-cell="1"]');await pause(800);
    await press('#composer [data-cp-random]');await pause(1500);
    await press('#composer [data-cp-clear]');await pause(900);
    await press(`#composer .cp-pick[data-cp-pick="${ids[ids.length-1]}"]`);await landed();await pause(900);
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`composer-${name}.webm`);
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

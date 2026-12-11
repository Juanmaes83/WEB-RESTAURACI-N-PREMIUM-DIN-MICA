/* CLASS 36 — BODEGA · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · LÚMINA: la estantería entra en cámara; el ratón pasa por las botellas (se levantan);
       se saca una: la etiqueta sale de la botella y se despliega en la pared, la copa se
       llena; → recorre la balda; se devuelve; un filtro por tipo apaga el resto, se saca
       una de ese tipo y «Todos» vuelve a encender la balda.
     · móvil: lo mismo con el dedo, en la pared estrecha.
     · MAREA, «La barra»: se saca la cerveza, se pulsa «Sonido» (el vídeo no lleva audio),
       se recorre la barra y se vuelve.

   Fuera del vídeo: la ficha del plato que abre «Marida con» (la cubre la prueba e2e; aquí
   las fotos de los platos vienen de un CDN externo y en un entorno sin red saldrían vacías).

   Los vinos y los tipos se leen del estado del motor (que sale de la configuración): el
   script no conoce ningún id. Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-cellar-video.mjs
   Salida: tests/video/cellar-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-CELLAR.json');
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.cellar.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.cellar==='ready'&&window.RestaurantCellar?.state().mounted,null,{timeout:20000});
  await page.evaluate(()=>{const s=document.querySelector('#cellar');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForTimeout(500);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const settle=()=>page.waitForFunction(()=>{const s=window.RestaurantCellar.state();return !s.animating&&(!s.out||s.landed)},null,{timeout:6000}).catch(()=>{});
  await page.mouse.move(4,4).catch(()=>{});
  /* entrada suave: la sección sube hasta llenar la pantalla */
  await page.evaluate(async()=>{const s=document.querySelector('#cellar');const to=scrollY+s.getBoundingClientRect().top;
    const from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/1500),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}});
  await pause(1100);
  const S=await page.evaluate(()=>window.RestaurantCellar.state());
  if(!S.mounted)throw new Error('cellar not mounted');
  const ids=S.bottles.filter(b=>b.shown).map(b=>b.id);
  /* el ratón (o el dedo) va al centro del botón y pulsa ahí: sin locator.click(), que antes de
     pulsar desplaza la página hasta el elemento y, con scroll-behavior:smooth, se vería en el vídeo */
  const at=async sel=>{const r=await page.locator(sel).first().boundingBox();if(!r)throw new Error(`no visible: ${sel}`);return {x:r.x+r.width/2,y:r.y+r.height*.55}};
  const glide=async sel=>{const p=await at(sel);await page.mouse.move(p.x,p.y,{steps:14});return p};
  const press=async sel=>{if(isMobile){const p=await at(sel);await page.touchscreen.tap(p.x,p.y)}else{await glide(sel);await pause(240);await page.mouse.down();await pause(70);await page.mouse.up()}};
  const bottle=id=>`#cellar [data-bd-wine="${id}"]`;

  /* el ratón recorre la balda: cada botella se levanta y dice su nombre */
  if(!isMobile){for(const id of ids){await glide(bottle(id));await pause(380)}await pause(300)}

  if(preset){
    const beer=S.bottles.find(b=>b.shape==='beer')||S.bottles[0];
    await press(bottle(beer.id));await settle();await pause(1800);
    if(S.sound.available){await press('#cellar [data-bd-sound]');await pause(1600)}
    await press('#cellar [data-bd-next]');await settle();await pause(1700);
    if(S.sound.available){await press('#cellar [data-bd-sound]');await pause(500)}
    await press('#cellar [data-bd-back]');await settle();await pause(1200);
  }else{
    /* sacar una botella, recorrer la balda con →, devolverla */
    await press(bottle(ids[0]));await settle();await pause(2200);
    await press('#cellar [data-bd-next]');await settle();await pause(1800);
    await press('#cellar [data-bd-next]');await settle();await pause(1800);
    await press('#cellar [data-bd-back]');await settle();await pause(1100);
    /* filtro: el tipo con más botellas; se saca una de ese tipo; «Todos» */
    const t=[...S.types].sort((a,b)=>b.n-a.n)[0];
    if(S.filters.length&&t){
      await press(`#cellar [data-bd-type="${t.id}"]`);await pause(1300);
      const one=S.bottles.find(b=>b.type===t.id&&b.shown);
      await press(bottle(one.id));await settle();await pause(2000);
      await press('#cellar [data-bd-back]');await settle();await pause(900);
      await press('#cellar [data-bd-type=""]');await pause(1300);
    }
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`cellar-${name}.webm`);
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

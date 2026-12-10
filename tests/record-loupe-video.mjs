/* CLASS 37 — LUPA · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · LÚMINA: la sección entra en cámara; el ratón pasea la lupa por el plato, elemento a
       elemento (la etiqueta de la lente lo nombra y la lista lo marca y lo despliega), pasa
       por un hueco (la etiqueta se esconde, la lista no salta); se pulsan filas de la lista
       (la lupa va a buscarlas); se cambia de plato con las pestañas.
     · móvil: tocar el plato lleva la lupa; arrastrar la lupa la mueve; se baja a la lista,
       se pulsa un elemento y se vuelve a la foto para ver la lupa sobre él.
     · MAREA: la paella en alta (la lente amplía el grano de verdad) y el otro arroz.

   Los platos y sus elementos se leen del estado del motor (que sale de la configuración):
   el script no conoce ningún id. Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-loupe-video.mjs
   Salida: tests/video/loupe-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-LOUPE.json');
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
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:30000});
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.loupe.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.loupe==='ready'&&window.RestaurantLoupe?.state().mounted&&!!window.RestaurantLoupe.state().photo,null,{timeout:45000});
  await page.evaluate(()=>{const s=document.querySelector('#loupe');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForTimeout(500);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const st=()=>page.evaluate(()=>window.RestaurantLoupe.state());
  const settle=()=>page.waitForFunction(()=>window.RestaurantLoupe.state().lens.settled,null,{timeout:6000}).catch(()=>{});
  const painted=id=>page.waitForFunction(id=>document.querySelector('#loupe .lp-stage')?.dataset.item===id,id,{timeout:10000}).catch(()=>{});
  await page.mouse.move(4,4).catch(()=>{});
  /* desplazamiento suave hasta `dy` (px desde arriba de la sección) */
  const scrollTo=(dy,ms=1400)=>page.evaluate(async([dy,ms])=>{const s=document.querySelector('#loupe');const to=scrollY+s.getBoundingClientRect().top+dy;
    const from=scrollY,t0=performance.now();for(;;){const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}},[dy,ms]);
  const top=isMobile?await page.evaluate(()=>{const s=document.querySelector('#loupe'),g=s.querySelector('.lp-stage');return g.getBoundingClientRect().top-s.getBoundingClientRect().top-90}):0;
  await scrollTo(top,1500);
  await pause(1300);
  let S=await st();
  if(!S.mounted)throw new Error('loupe not mounted');
  const pt=(s,fx,fy)=>({x:s.stage.left+fx*s.stage.w,y:s.stage.top+fy*s.stage.h});
  /* el ratón (o el dedo) va al centro del botón y pulsa ahí: sin locator.click(), que antes de
     pulsar desplaza la página hasta el elemento y se vería en el vídeo */
  const at=async sel=>{const r=await page.locator(sel).first().boundingBox();if(!r)throw new Error(`no visible: ${sel}`);return {x:r.x+r.width/2,y:r.y+r.height*.55}};
  const press=async sel=>{const p=await at(sel);if(isMobile)await page.touchscreen.tap(p.x,p.y);else{await page.mouse.move(p.x,p.y,{steps:16});await pause(240);await page.mouse.down();await pause(70);await page.mouse.up()}};
  const zonesOf=async()=>{const s=await st();return page.evaluate(()=>{const it=window.RestaurantLoupeModel.normalize(window.RestaurantStudioConfig.get('modules.loupe'),
    window.RestaurantStudioConfig.get('dishes')).items.find(i=>i.id===window.RestaurantLoupe.state().active);return it?it.zones:[]}).then(z=>({s,z}))};
  /* el ratón pasea la lupa: de elemento en elemento, con un rodeo por un hueco */
  const tour=async(n=99)=>{
    const {s,z}=await zonesOf();
    for(const q of z.slice(0,n)){const p=pt(s,q.x,q.y);await page.mouse.move(p.x,p.y,{steps:34});await settle();await pause(1150)}
    const p=pt(s,.12,.12);await page.mouse.move(p.x,p.y,{steps:30});await settle();await pause(900);
  };

  if(!isMobile){
    await tour();
    /* la lista lleva la lupa */
    const {z}=await zonesOf();
    for(const q of [z[z.length-1],z[0]].filter(Boolean)){await press(`#loupe [data-lp-row="${q.id}"]`);await settle();await pause(1300)}
    /* otros platos */
    const tabs=S.tabs.length>1?await page.$$eval('#loupe .lp-tab',b=>b.map(x=>x.dataset.lpItem)):[];
    for(const id of tabs.slice(1)){
      await press(`#loupe .lp-tab[data-lp-item="${id}"]`);await painted(id);await pause(900);
      await tour(preset?4:3);
    }
  }else{
    /* el dedo: tocar dos elementos, luego arrastrar la lupa */
    const {s,z}=await zonesOf();
    for(const q of z.slice(1,3)){const p=pt(s,q.x,q.y);await page.touchscreen.tap(p.x,p.y);await settle();await pause(1400)}
    const cdp=await ctx.newCDPSession(page);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
    S=await st();
    const a=pt(S,S.lens.fx,S.lens.fy),b=pt(S,z[0].x,z[0].y);
    await touch('touchStart',a.x,a.y);
    for(let i=1;i<=40;i++){const k=i/40,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;await touch('touchMove',a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e+Math.sin(k*Math.PI)*-40);await pause(22)}
    await touch('touchEnd');await pause(1400);
    /* la lista, debajo: un elemento; y de vuelta a la foto */
    const list=await page.evaluate(()=>{const s=document.querySelector('#loupe');return s.querySelector('.lp-list').getBoundingClientRect().top-s.getBoundingClientRect().top-260});
    await scrollTo(list,1500);await pause(900);
    const last=z[z.length-1];
    await press(`#loupe [data-lp-row="${last.id}"]`);await pause(1300);
    await scrollTo(top,1500);await settle();await pause(1500);
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`loupe-${name}.webm`);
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

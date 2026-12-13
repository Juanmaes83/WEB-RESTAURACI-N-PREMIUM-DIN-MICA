/* CLASS 40 — LUZ RASANTE · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · la sección entra en cámara y la luz barre con el scroll (izquierda → derecha);
     · el cursor / el dedo recorre el borde del plato: la luz da la vuelta, rasante, y la
       sombra gira al lado contrario; pasa por el centro (cenital, sin relieve);
     · «Foto original» y vuelta;
     · otro plato de la tira y otra vuelta de luz;
     · «Ver la ficha» abre la ficha compartida de ese plato.
   LÚMINA en escritorio y móvil; MAREA en escritorio. Los platos salen del estado del
   motor (que sale de la configuración): el script no conoce ningún id.

   Uso:    node tests/record-relight-video.mjs
   Salida: tests/video/relight-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-LUZ-RASANTE.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null}={}){
  const tmp=fs.mkdtempSync(path.join(OUT,'.rec-'));
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1,recordVideo:{dir:tmp,size:viewport}});
  const t0=Date.now();
  const page=await ctx.newPage();
  const cdp=isMobile?await ctx.newCDPSession(page):null;
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  await page.goto(`${BASE}/`,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(preset){
    for(let k=0;k<2;k++){
      await page.locator('#import-config').setInputFiles(preset);
      if(await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:10000}).then(()=>true,()=>false))break;
      await page.locator('#import-config').setInputFiles([]);
    }
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.relight.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.relight==='ready'&&window.RestaurantRelight?.state().mounted,null,{timeout:45000});
  await page.evaluate(()=>{const s=document.querySelector('#relight');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*1.05,behavior:'instant'})});
  await page.waitForTimeout(600);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const st=()=>page.evaluate(()=>window.RestaurantRelight.state());
  const still=()=>page.waitForFunction(()=>{const s=window.RestaurantRelight.state();return !s.moving&&s.loaded===s.active},null,{timeout:8000}).catch(()=>{});
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const glide=(dy,ms=1400)=>page.evaluate(async([dy,ms])=>{const from=scrollY,to=from+dy,t0=performance.now();
    for(;;){const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}},[dy,ms]);
  const to=sel=>page.evaluate(q=>document.querySelector('#relight '+q).getBoundingClientRect().top-(innerWidth<700?84:96),sel);
  /* entrada: el scroll barre la luz */
  await glide(await to('.lr-body')+260,1400);await glide(-260,2600);
  await still();await pause(700);
  /* una vuelta de luz alrededor del plato y paso por el centro */
  const circle=async(turns=1,ms=3600)=>{
    const b=await page.locator('#relight .lr-stage').boundingBox(),cx=b.x+b.width/2,cy=b.y+b.height/2,R=b.width*.46,N=Math.round(ms/40);
    const at=i=>{const a=Math.PI+i/N*turns*2*Math.PI;return [cx+Math.cos(a)*R,cy+Math.sin(a)*R*.9]};
    if(isMobile){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:at(0)[0],y:at(0)[1]}]});
      for(let i=1;i<=N;i++){const [x,y]=at(i);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});await pause(40)}
      for(let i=1;i<=20;i++){const [x0,y0]=at(N);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(cx-x0)*i/20,y:y0+(cy-y0)*i/20}]});await pause(40)}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await page.mouse.move(...at(0),{steps:12});
      for(let i=1;i<=N;i++){await page.mouse.move(...at(i));await pause(40)}
      await page.mouse.move(cx,cy,{steps:24});
    }
    await pause(700);
  };
  await circle(1);
  const tapOrClick=async sel=>{const b=page.locator(sel);await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:14});await pause(180);await page.mouse.down();await page.mouse.up()}};
  /* foto original y vuelta */
  await tapOrClick('#relight .lr-toggle');await pause(1300);
  await tapOrClick('#relight .lr-toggle');await pause(900);
  /* otro plato y otra vuelta */
  const S=await st(),next=S.items[(S.items.findIndex(i=>i.id===S.active)+2)%S.items.length].id;
  await tapOrClick(`#relight .lr-dish[data-lr-dish="${next}"]`);await still();
  await glide(await to('.lr-body'),700);await pause(500);
  await circle(1,3000);
  /* la ficha */
  if(isMobile)await glide(await to('.lr-card')-160,700);
  await tapOrClick('#relight .lr-open');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:10000}).catch(()=>{});
  await pause(2600);
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`relight-${name}.webm`);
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

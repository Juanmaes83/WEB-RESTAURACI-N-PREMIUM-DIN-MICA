/* CLASS 38 — MURO DE LA CARTA · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil):
     · LÚMINA: el muro entra en cámara; el ratón pasa por varios platos (segunda vista y
       etiqueta con nombre y precio; en la última columna la etiqueta se gira); arrastra
       una fila despacio y la suelta; lanza otra; arrastra una columna; abre la ficha de un
       plato con un clic.
     · móvil: desliza dos filas (una despacio, otra lanzada), desplaza la página en vertical
       por encima del muro y toca un plato para abrir su ficha.
     · MAREA: la misma visita con sus platos, su arena y sus vistas a tres cuartos.

   Las posiciones salen del estado del motor (que sale de la configuración): el script no
   conoce ningún id. Se niega a grabar si el motor no está montado.

   Uso:    node tests/record-menu-wall-video.mjs
   Salida: tests/video/menu-wall-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MENU-WALL.json');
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.menuWall.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.menuWall==='ready'&&window.RestaurantMenuWall?.state().mounted,null,{timeout:45000});
  await page.evaluate(()=>{const s=document.querySelector('#menu-wall');scrollTo({top:scrollY+s.getBoundingClientRect().top-innerHeight*.9,behavior:'instant'})});
  await page.waitForTimeout(500);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const st=()=>page.evaluate(()=>window.RestaurantMenuWall.state());
  const still=()=>page.waitForFunction(()=>!window.RestaurantMenuWall.state().moving,null,{timeout:8000}).catch(()=>{});
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  /* desplazamiento suave hasta que el muro quede centrado en la pantalla */
  const glide=(dy,ms=1400)=>page.evaluate(async([dy,ms])=>{const from=scrollY,to=from+dy,t0=performance.now();
    for(;;){const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      scrollTo({top:from+(to-from)*e,behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));if(k>=1)break}},[dy,ms]);
  const centre=()=>page.evaluate(()=>{const v=document.querySelector('#menu-wall .mw-viewport').getBoundingClientRect();return v.top-Math.max(0,(innerHeight-v.height)/2)-(innerWidth<700?40:0)});
  await glide(await centre(),1700);
  await pause(1400);
  let S=await st();
  if(!S.mounted)throw new Error('menu wall not mounted');
  const at=(s,r,c)=>({x:s.grid.left+(c+.5)*s.cell,y:s.grid.top+(r+.5)*s.cell});

  if(!isMobile){
    /* pasar por varios platos (el último, en la última columna) */
    for(const [r,c] of [[1,1],[1,2],[0,4],[2,5],[1,Math.ceil(S.visible)-1]]){const p=at(S,r,c);await page.mouse.move(p.x,p.y,{steps:26});await pause(1100)}
    /* una fila despacio */
    const drag=async(from,dx,dy,steps,ms,hold)=>{await page.mouse.move(from.x,from.y,{steps:18});await pause(250);await page.mouse.down();
      for(let i=1;i<=steps;i++){const k=i/steps,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;await page.mouse.move(from.x+dx*e,from.y+dy*e);await pause(ms)}
      await pause(hold);await page.mouse.up();await still();await pause(900)};
    await drag(at(S,1,2),2*S.cell,4,40,22,260);
    /* otra fila, lanzada */
    S=await st();await drag(at(S,0,5),-.8*S.cell,2,6,14,0);
    /* una columna */
    S=await st();await drag(at(S,0,3),3,1*S.cell,30,22,240);
    /* pasar otra vez y abrir la ficha */
    S=await st();const p=at(S,1,4);await page.mouse.move(p.x,p.y,{steps:24});await pause(1000);
    await page.mouse.down();await pause(70);await page.mouse.up();
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:10000}).catch(()=>{});
    await pause(2200);
    await page.keyboard.press('Escape');await pause(1200);
  }else{
    const cdp=await ctx.newCDPSession(page);
    const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
    const swipe=async(a,dx,dy,n,ms,hold)=>{await touch('touchStart',a.x,a.y);
      for(let i=1;i<=n;i++){const k=i/n,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;await touch('touchMove',a.x+dx*e,a.y+dy*e);await pause(ms)}
      await pause(hold);await touch('touchEnd');await still();await pause(1000)};
    await swipe(at(S,1,2),-2*S.cell,3,36,22,220);
    S=await st();await swipe(at(S,0,1),.7*S.cell,2,6,16,0);
    /* el gesto vertical es de la página */
    S=await st();await swipe(at(S,2,1),0,-160,18,22,0);await pause(600);
    await glide(await centre(),1100);await pause(700);
    S=await st();const p=at(S,1,1);await page.touchscreen.tap(p.x,p.y);
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:10000}).catch(()=>{});
    await pause(2400);
  }
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`menu-wall-${name}.webm`);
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

/* CLASS 41 — RESERVAS · evidencia en vídeo

   Ratón REAL (escritorio) o dedo (móvil), disponibilidad SIMULADA de la demo:
     · «Reservar» de la página abre el diálogo de mesas;
     · cambiar comensales y hora; filtrar por zona;
     · elegir la mesa en el plano (la lista y la ficha la siguen) y ver su foto;
     · la vista 3D viaja hasta esa mesa; elegir otra en 3D;
     · retener (cuenta atrás), escribir nombre y email, confirmar y cancelar.
   LÚMINA en escritorio y móvil; MAREA en escritorio.

   Uso:    node tests/record-reservations-video.mjs
   Salida: tests/video/reservations-desktop.mp4 · -mobile.mp4 · -marea-desktop.mp4
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','video');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-RESERVAS.json');
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();

async function record(name,viewport,isMobile,{preset=null,table='s1',other='t1'}={}){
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
  }else await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.reservations.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.reservations==='ready'&&window.RestaurantReservations?.state().mounted,null,{timeout:45000});
  await page.evaluate(()=>scrollTo({top:document.querySelector('#visit').getBoundingClientRect().top+scrollY-120,behavior:'instant'}));
  await page.waitForTimeout(900);
  const lead=(Date.now()-t0)/1000;
  const pause=ms=>page.waitForTimeout(ms);
  const idle=()=>page.waitForFunction(()=>!window.RestaurantReservations.state().loading,null,{timeout:8000}).catch(()=>{});
  if(!isMobile)await page.mouse.move(4,4).catch(()=>{});
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();
    if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:14});await pause(160);await page.mouse.down();await page.mouse.up()}
    await idle()};
  await press('#visit-cta');await pause(1200);
  await press('#reservations [data-rv-party="1"]');await pause(500);
  await press('#reservations [data-rv-party="-1"]');await pause(500);
  await press('#reservations .rv-time:nth-child(3)');await pause(700);
  await press('#reservations .rv-zone:nth-child(2)');await pause(900);
  await press('#reservations .rv-zone:nth-child(1)');await pause(500);
  /* la hora con la mesa libre */
  const free=await page.evaluate(id=>{const R=window.RestaurantReservations,M=window.RestaurantReservationsModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.reservations'));
    return M.times(s,R.state().date).find(t=>!M.demoBusy(s,R.state().date,t,id))},table);
  if(free&&free!==(await page.evaluate(()=>window.RestaurantReservations.state().time))){await press(`#reservations .rv-time[data-rv-time="${free}"]`);await pause(500)}
  await press(`#reservations .rv-ptable[data-rv-table="${table}"]`);await pause(1200);
  if(isMobile){await page.locator('#reservations .rv-card').scrollIntoViewIfNeeded();await pause(1600);await page.locator('#reservations .rv-views').scrollIntoViewIfNeeded()}
  else await pause(800);
  await press('#reservations [data-rv-view="3d"]');await pause(2200);
  const t3=page.locator(`#reservations .r3-table[data-r3-table="${other}"]`);
  if(await t3.count()){const r=await t3.boundingBox().catch(()=>null);if(r){if(isMobile)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await page.mouse.move(r.x+r.width/2,r.y+r.height/2,{steps:14});await page.mouse.down();await page.mouse.up()}await idle();await pause(2000)}}
  await press('#reservations [data-rv-view="plan"]');await pause(500);
  await press(`#reservations .rv-ptable[data-rv-table="${table}"]`);await pause(700);
  await press('#reservations [data-rv-act="hold"]');await pause(1500);
  const type=async(sel,text)=>{const f=page.locator(sel);await f.scrollIntoViewIfNeeded();if(isMobile)await f.tap();else await f.click();await page.keyboard.type(text,{delay:45})};
  await type('#reservations .rv-form input[name="name"]','Ana Prueba');
  await type('#reservations .rv-form input[name="email"]','ana@example.com');
  await press('#reservations .rv-submit');
  await page.waitForFunction(()=>window.RestaurantReservations.state().phase==='confirmed',null,{timeout:8000}).catch(()=>{});
  await page.locator('#reservations .rv-card').scrollIntoViewIfNeeded();await pause(2200);
  await press('#reservations [data-rv-act="cancel"]');await pause(1400);
  await pause(800);                         // margen: el códec cierra tarde

  const video=page.video();
  await ctx.close();
  const webm=path.join(OUT,`reservations-${name}.webm`);
  fs.renameSync(await video.path(),webm);fs.rmSync(tmp,{recursive:true,force:true});
  const mp4=webm.replace(/\.webm$/,'.mp4');
  const ff=spawnSync('ffmpeg',['-y','-loglevel','error','-ss',lead.toFixed(2),'-i',webm,'-c:v','libx264','-pix_fmt','yuv420p','-crf','28','-preset','slow','-movflags','+faststart',mp4]);
  if(ff.status===0){fs.rmSync(webm);console.log('wrote',path.relative(ROOT,mp4))}
  else console.log('ffmpeg unavailable, kept',path.relative(ROOT,webm));
}

await record('desktop',{width:1440,height:900},false);
await record('mobile',{width:390,height:844},true);
await record('marea-desktop',{width:1440,height:900},false,{preset:PRESET,table:'p1',other:'m1'});
await browser.close();
await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);

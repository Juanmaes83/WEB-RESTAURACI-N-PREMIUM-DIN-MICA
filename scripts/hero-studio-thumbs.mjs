/* Hero en Studio (26/12/2026) · miniaturas de los 19 heroes WOW para el selector del Studio.
     node scripts/hero-studio-thumbs.mjs <carpeta>        → <carpeta>/*.png (capturas del propio motor, fuera del repo)
     python -I scripts/hero-studio-thumbs.py <carpeta>    → assets/heroes-wow/miniaturas/*.webp + PROVENANCE.json
   Cada miniatura es una captura determinista del hero (paintAt(p,t)) en hero-portada.html, a 1280×800, sin textos y con el nombre de ensayo «Sabor»
   (así Liquid Typography enseña su palabra de demo).
   No se genera nada con IA ni se usa nada de terceros: solo los medios de demo que ya están en el repo. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from '../tests/static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.resolve(process.argv[2]||path.join(os.tmpdir(),'hero-studio-thumbs'));fs.mkdirSync(OUT,{recursive:true});
/* el momento de cada escena que mejor la resume: progreso p y reloj t */
export const MOMENTS={portal:[.5,2],banquete:[.5,3],ciclon:[.52,3],catedral:[.82,3],oceano:[.5,3],bigbang:[.42,3],eclipse:[.56,3],
  vermut:[.62,3],supernova:[.56,3],caleidoscopio:[.55,3],mercado:[.5,3],estaciones:[.5,3],amanecer:[.78,3],avalancha:[.45,3],
  chef:[.5,3],liquido:[.55,3],acuario:[.22,3],huerta:[.55,3],libro:[.5,3]};
const JOBS=[...Object.keys(MOMENTS).filter(k=>k!=='libro').map(k=>[k,'']),['libro','milenario'],['libro','abuela'],['libro','grimorio']];

const {server,url}=await startServer(0);
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/api/quotes',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:true})}));
const page=await ctx.newPage();
for(const [key,preset] of JOBS){
  await page.goto(`${url}/hero-portada.html?hero=${key}${preset?`&preset=${preset}`:''}&nombre=Sabor`);
  await page.waitForFunction(()=>document.documentElement.dataset.heroesReady==='1',null,{timeout:60000});
  await page.addStyleTag({content:'.hw-beats,.hw-progress,.hw-scrollhint{display:none!important}'});
  const [p,t]=MOMENTS[key];
  await page.evaluate(([p,t])=>window.heroPreview.instance.paintAt(p,t),[p,t]);
  await page.waitForTimeout(250);
  const name=key+(preset?'-'+preset:'');
  await page.screenshot({path:path.join(OUT,name+'.png')});
  console.log('miniatura',name,p,t);
}
await browser.close();server.close();
fs.writeFileSync(path.join(OUT,'momentos.json'),JSON.stringify({viewport:[1280,800],momentos:MOMENTS,trabajos:JOBS},null,1));

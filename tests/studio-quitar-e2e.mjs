/* STUDIO · escribir en un campo y pulsar «Quitar» seguido: el toque no se pierde en ningún panel.
   Al pulsar, el campo suelta su cambio y el panel se repinta. Si eso pasa con el dedo puesto, el botón se borra debajo y no ocurre nada.
     node --import ./tests/support/local-resources.mjs tests/studio-quitar-e2e.mjs   MOTOR=chromium|webkit   PARTE=1/2 */
import assert from 'node:assert/strict';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
const motor=process.env.MOTOR||'chromium',[parte,de]=(process.env.PARTE||'1/1').split('/').map(Number),{url}=await startServer(0),b=await pw[motor].launch();
/* panel → los botones que borran una fila */
const PANELES={menuWall:'mws-item-remove',loupe:'lps-item-remove',uncover:'uncs-remove',turntable:'tt-remove',composer:'cps-item-remove',cellar:'bds-wine-remove',relight:'lrs-item-remove','immersive-visit':'ivss-remove',xray:'xr-remove',reservations:'rvs-zone-remove'};
const p=await b.newPage({viewport:{width:1440,height:900}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());p.setDefaultTimeout(15000);
await p.route('**/api.met.no/**',r=>r.abort());await p.route('**/api.open-meteo.com/**',r=>r.abort());
await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>window.RestaurantStudioConfig?.get);await p.locator('.studio-open').first().click();await p.waitForFunction(()=>document.body.classList.contains('studio-open'));
await p.evaluate(()=>{window.toques=[];document.addEventListener('click',e=>{if(e.target.closest?.('#studio button'))toques.push(Object.keys(e.target.closest('button').dataset).join())},true)});
const fotogramas=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
const mal=[];let n=0;
for(const [panel,quita] of Object.entries(PANELES).filter((_,i)=>i%de===parte-1)){
  const nav=`#studio .studio-nav [data-panel="${panel}"]`;await p.waitForSelector(nav,{state:'attached'});await p.evaluate(s=>document.querySelector(s).click(),nav);const S=s=>p.locator(`#studio section:not([hidden]) ${s}`);
  /* un campo que guarda al salir de él, y el último «Quitar» que se pueda pulsar */
  await p.evaluate(()=>{for(const d of document.querySelectorAll('#studio section:not([hidden]) details'))d.open=true});
  let filas=await S(`[data-${quita}]:not(:disabled)`).count();if(!filas){const add=S(`[data-${quita.replace(/-remove$/,'-add')}]`);if(await add.count()){await add.first().click();await add.first().click();await fotogramas();filas=await S(`[data-${quita}]:not(:disabled)`).count()}}
  if(!filas){mal.push(panel+': no hay nada que quitar');continue}
  const campo=await p.evaluate(q=>{const sec=document.querySelector('#studio section:not([hidden])'),bot=[...sec.querySelectorAll(`[data-${q}]:not(:disabled)`)].at(-1);let c=bot;while(c&&c!==sec){const i=[...c.querySelectorAll('input[type=text],input[type=number],input:not([type]),textarea')].filter(x=>x.checkVisibility()&&!x.disabled);if(i.length){i.at(-1).dataset.prueba='1';return Object.entries(i.at(-1).dataset)[0]?.join('=')}c=c.parentElement}return ''},quita);
  if(!campo){console.log('SALTA',panel,'sin campo de texto junto al botón');continue}
  const antes=await S(`[data-${quita}]`).count(),i=S('[data-prueba]'),num=await i.getAttribute('type')==='number';await i.evaluate(x=>{x.scrollIntoView({block:'center'});x.focus()});if(num)await p.keyboard.press('ArrowUp');else await p.keyboard.type('x');
  const q=S(`[data-${quita}]:not(:disabled)`).last();await q.evaluate(x=>x.scrollIntoView({block:'center'}));await fotogramas();const c=await q.boundingBox();await p.mouse.move(c.x+c.width/2,c.y+c.height/2);await p.evaluate(()=>{toques.length=0});await p.mouse.down();await fotogramas();await p.waitForTimeout(60);await fotogramas();await p.mouse.up();await fotogramas();await p.waitForTimeout(60);await fotogramas();
  const despues=await S(`[data-${quita}]`).count(),bien=despues===antes-1;n++;console.log(bien?'PASS':'FAIL',`${panel}: ${antes} → ${despues} (campo ${campo})`);if(!bien)mal.push(panel);
}
await b.close();assert.deepEqual(errs,[]);assert.deepEqual(mal,[]);console.log(`studio-quitar-e2e (${motor}): ${n} paneles en verde`);process.exit(0);

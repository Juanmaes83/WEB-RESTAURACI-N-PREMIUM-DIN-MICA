/* Ficha 37 · Turnos en el Studio real.  node tests/operations-37-e2e.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const output=process.env.QA_DIR||'';
if(output)await fs.mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
let browser;const pass=(n,d='')=>console.log('PASS',n,d&&`— ${d}`);
try{
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_|net::|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.addInitScript(()=>{window.__operationsToday='2026-12-15'});
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  assert.equal(await page.evaluate(()=>!!window.RestaurantOperations),false);
  pass('la web pública no carga el panel');
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.operationsStudio==='ready',null,{timeout:20000});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.operations',{incidents:[{id:'inc-qa',title:'Cámara 2 no enfría',area:'Cocina',owner:'Jefe de cocina',due:'2026-12-13',status:'abierta'}]}));
  await page.locator('#studio .studio-nav [data-panel=operations]').click();
  const panel=page.locator('#studio section.op-panel');await panel.waitFor();
  const alertsText=()=>panel.locator('[data-op-alerts]').innerText();
  assert.match(await alertsText(),/Incidencia vencida: Cámara 2 no enfría \(Jefe de cocina, plazo 2026-12-13\)/);
  assert.match(await alertsText(),/Cierre de ayer \(14\/12\) incompleto: «Fuegos y gas cerrados» — Jefe de cocina/);
  pass('avisos: incidencia vencida y cierre de ayer incompleto');

  await panel.locator('[data-op-shift=cierre]').click();
  await panel.locator('[data-op-check=ci-alarma]').check();
  await panel.locator('[data-op-check=ci-caja]').check();
  await page.waitForFunction(()=>/falta la evidencia/.test(document.querySelector('[data-op-missing]')?.textContent||''),null,{timeout:8000});
  const miss=await panel.locator('[data-op-missing]').innerText();
  assert.match(miss,/Fuegos y gas cerrados — Jefe de cocina \(sin hacer\)/);
  assert.match(miss,/Caja cuadrada — Encargado de sala \(falta la evidencia\)/);
  pass('el cierre incompleto identifica tarea y responsable');
  await panel.locator('[data-op-note=ci-caja]').fill('Cuadra: 0 € de diferencia');
  await panel.locator('[data-op-note=ci-caja]').press('Tab');
  await panel.locator('[data-op-check=ci-fuegos]').check();
  await panel.locator('[data-op-note=ci-fuegos]').fill('Llave general cerrada');
  await panel.locator('[data-op-note=ci-fuegos]').press('Tab');
  await page.waitForFunction(()=>/3\/3/.test(document.querySelector('[data-op-summary]').textContent),null,{timeout:8000});
  assert.equal((await panel.locator('[data-op-missing]').innerText()).trim(),'');
  pass('con tareas y evidencias, cierre completo','3/3');
  if(output)await panel.screenshot({path:path.join(output,'37-cierre.png')});

  /* el aviso del cierre de AYER se puede completar desde el propio aviso (antes no había forma y no se quitaba) */
  await panel.locator('[data-op-yesterday]').click();
  await page.waitForFunction(()=>/Cierre de ayer \(14\/12\)/.test(document.querySelector('[data-op-summary]').textContent));
  for(const [id,note] of [['ci-alarma',''],['ci-caja','Cuadra con el Z'],['ci-fuegos','Llave cerrada']]){
    await panel.locator(`[data-op-check=${id}]`).check();
    if(note){await panel.locator(`[data-op-note=${id}]`).fill(note);await panel.locator(`[data-op-note=${id}]`).press('Tab')}
  }
  await page.waitForFunction(()=>!/Cierre de ayer/.test(document.querySelector('[data-op-alerts]').textContent),null,{timeout:8000});
  await panel.locator('[data-op-today]').click();
  await page.waitForFunction(()=>/de hoy \(15\/12\): 3\/3/.test(document.querySelector('[data-op-summary]').textContent));
  pass('completar el cierre de ayer desde el aviso lo quita; «Volver a hoy» conserva el de hoy');

  await panel.locator('[data-op-resolve=inc-qa]').click();
  await page.waitForFunction(()=>!/Incidencia vencida/.test(document.querySelector('[data-op-alerts]').textContent));
  pass('resolver la incidencia detiene el aviso');

  await panel.locator('[data-op-inc=title]').fill('Grifo de barra gotea');
  await panel.locator('[data-op-inc=owner]').fill('Encargado de sala');
  await panel.locator('[data-op-inc=due]').fill('2026-12-20');
  await panel.locator('[data-op-inc-form] button[type=submit]').click();
  await page.waitForFunction(()=>/Grifo de barra gotea/.test(document.querySelector('.op-inc-list').textContent));
  assert.doesNotMatch(await alertsText(),/Grifo/);
  pass('incidencia nueva en plazo, sin aviso');
  const stored=await page.evaluate(()=>JSON.stringify(window.RestaurantStudioConfig.get('modules.operations')));
  assert.doesNotMatch(stored,/@|\+34|\d{9}/);
  pass('sin datos personales guardados');
  await page.setViewportSize({width:390,height:844});
  const w=await panel.evaluate(p=>({sw:p.scrollWidth,cw:p.clientWidth}));
  assert.ok(w.sw<=w.cw+1,JSON.stringify(w));
  if(output)await page.screenshot({path:path.join(output,'37-movil.png')});
  pass('cabe en el móvil');
  assert.deepEqual(errors,[]);pass('sin errores de JS');
  console.log('PASS ficha 37 · turnos · 10/10');
}finally{await browser?.close();await new Promise(r=>server.close(r))}

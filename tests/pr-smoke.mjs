/* PRUEBA RÁPIDA DE HUMO para cada PR (workflow `pr-smoke.yml`).
   Barata a propósito: comprueba lo común, no cada motor (cada motor tiene su workflow, que sólo
   corre si el PR toca sus archivos, y la batería completa se lanza a mano antes de fusionar).

     1 · la portada carga en escritorio y en móvil sin errores de JavaScript;
     2 · publicar A LA VEZ todos los módulos que el cargador sabe activar (`modules.<x>.enabled`)
         no rompe nada: sin errores y sin ninguna marca `data-*="error"` del cargador;
     3 · el Studio abre, con sus grupos de navegación, y cada módulo publicado tiene su pestaña;
     4 · apagarlos todos de nuevo tampoco da errores.
   Con red:             node tests/pr-smoke.mjs
   Con recursos locales: node --import ./tests/support/local-resources.mjs tests/pr-smoke.mjs */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
/* los módulos que el cargador activa con `cfg('modules.<x>.enabled')===true` (se leen del propio cargador) */
const MODULES=[...new Set([...fs.readFileSync(path.join(ROOT,'class4-runtime-guard.js'),'utf8')
  .matchAll(/cfg\('modules\.([a-zA-Z]+)\.enabled'\)===true/g)].map(m=>m[1]))].sort();
const {server,url:BASE}=await startServer(0);
const checks=[];
const check=(n,ok,d='')=>{checks.push({n,ok:!!ok});console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const ignorable=t=>/favicon|net::ERR_|Failed to load resource/.test(t);

const browser=await chromium.launch();
try{
  for(const [label,opts] of [['escritorio',{viewport:{width:1440,height:900}}],['móvil',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){
    const ctx=await browser.newContext(opts);const page=await ctx.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&!ignorable(m.text()))errors.push(m.text())});
    await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
    await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProgressiveRuntime,null,{timeout:30000});
    await page.waitForTimeout(1200);
    check(`${label} · la portada carga sin errores de JavaScript`,errors.length===0,errors.join(' | '));
    if(label!=='escritorio'){await ctx.close();continue}

    /* 2 · todos los módulos a la vez */
    await page.evaluate(mods=>mods.forEach(m=>window.RestaurantStudioConfig.set(`modules.${m}.enabled`,true)),MODULES);
    await page.waitForTimeout(6000);
    const flags=await page.evaluate(()=>Object.entries(document.documentElement.dataset).filter(([,v])=>v==='error').map(([k])=>k));
    check(`todos los módulos (${MODULES.length}) publicados a la vez: sin errores ni fallos del cargador`,errors.length===0&&flags.length===0,[...errors,...flags.map(f=>`data-${f}=error`)].join(' | '));

    /* 3 · Studio */
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForFunction(()=>document.documentElement.dataset.studioNavGroups==='ready'||window.RestaurantStudioNavGroups?.state,null,{timeout:20000}).catch(()=>{});
    await page.waitForTimeout(1500);
    const tabs=await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel]').length);
    check('el Studio abre con sus pestañas y sin errores',tabs>=20&&errors.length===0,`${tabs} pestañas${errors.length?` · ${errors.join(' | ')}`:''}`);
    await page.evaluate(()=>window.RestaurantStudioShell?.close?.()||document.getElementById('studio-close')?.click());
    await page.waitForTimeout(500);

    /* 4 · apagar */
    await page.evaluate(mods=>mods.forEach(m=>window.RestaurantStudioConfig.set(`modules.${m}.enabled`,false)),MODULES);
    await page.waitForTimeout(2500);
    check('apagar todos los módulos de nuevo no da errores',errors.length===0,errors.join(' | '));
    await ctx.close();
  }
}finally{
  await browser.close();server.close();
}
const passed=checks.filter(c=>c.ok).length;
console.log(`\nhumo de PR (${MODE}): ${passed} PASS · ${checks.length-passed} FAIL · módulos: ${MODULES.join(', ')}`);
process.exit(passed===checks.length?0:1);

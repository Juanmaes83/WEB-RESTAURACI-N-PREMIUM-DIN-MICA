/* ÓRBITA DE CARTA (variante de Class 8 · Depth Carousel) · Playwright gate

   Llega de la PR #63, que vivía sobre la capa de plataforma (#60/#62) y se probaba dentro de
   su prueba de nube. Aquí se prueba sola, sobre la página real y el Studio de siempre:
     1. Studio → Motion → «Órbita de carta» monta la variante (6 platos, héroe 1/6);
     2. Studio → Platos → «Escena de Órbita de carta»: titular y color del plato se guardan,
        se ven en la escena y siguen tras recargar;
     3. adelante, atrás y continuidad al cruzar el final (de 1/6 hacia atrás → 6/6);
     4. «Descubrir plato» abre la ficha compartida de ESE plato;
     5. móvil 390×844: titular y controles visibles, nada desborda;
     6. movimiento reducido: monta y navega;
     7. MAREA (preset importado) en Órbita de carta: sus platos, sin restos de LÚMINA.

   Uso:  node tests/class8-menu-orbit-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class8-menu-orbit-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class8-menu-orbit');fs.mkdirSync(OUT,{recursive:true});
const MAREA=path.join(ROOT,'presets','MAREA-RESERVAS.json');
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const shot=(page,name)=>page.screenshot({path:path.join(OUT,name)});

async function boot(page){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
  return errors;
}
const mounted=page=>page.waitForFunction(()=>{const d=document.documentElement.dataset;
  return d.orbitalChoreography==='menu-orbit'&&d.depthCarousel==='ready'&&document.querySelectorAll('.dc-plate').length>=3},null,{timeout:20000});
/* elegir la variante como lo haría una persona: el selector de Motion del Studio */
async function chooseMenuOrbit(page){
  /* la opción la añade Class 8 al cargar: elegirla antes de que exista no hace nada (el navegador ignora el valor) */
  await page.waitForFunction(()=>!!document.querySelector('#motion-orbital-style option[value="menu-orbit"]')&&window.RestaurantMotionStudio,null,{timeout:30000});
  await page.evaluate(()=>{const s=document.querySelector('#motion-orbital-style');s.value='menu-orbit';
    s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))});
  await mounted(page);
}
const toMenu=async page=>{await page.evaluate(()=>document.querySelector('#signature').scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(900)};
const scene=page=>page.evaluate(()=>{
  const hero=document.querySelector('.dc-plate.is-hero'),i=Number(hero?.dataset.index);
  const words=[...document.querySelectorAll('.dc-word-clip')];
  return {index:i,dot:Number(document.querySelector('.dc-dot[aria-current="true"]')?.dataset.index),
    id:hero?.dataset.id||null,word:words[i]?.textContent||'',bg:document.querySelector('.dc-bg-a')?.style.background||'',
    img:hero?.querySelector('img')?.naturalWidth||0,count:document.querySelectorAll('.dc-plate').length};
});
const waitIndex=(page,i)=>page.waitForFunction(i=>Number(document.querySelector('.dc-plate.is-hero')?.dataset.index)===i&&
  Number(document.querySelector('.dc-dot[aria-current="true"]')?.dataset.index)===i,i,{timeout:8000}).then(()=>true).catch(()=>false);
const rgb=hex=>`rgb(${hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')})`;

/* ------------------------------------------------------------------ 1–4 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await chooseMenuOrbit(page);await toMenu(page);
  let s=await scene(page);
  check('Studio → Motion → «Órbita de carta» monta la variante: 6 platos, el primero al frente',s.count===6&&s.index===0&&s.dot===0&&
    await page.evaluate(()=>document.documentElement.dataset.orbitalMotion==='menu-orbit'),JSON.stringify(s));
  await shot(page,'01-escritorio.png');

  /* Studio → Platos → escena del primer plato */
  await page.locator('.topbar .studio-open, header .studio-open').first().click();
  await page.locator('.studio-nav [data-panel="dishes"]').click();
  await page.locator('.studio-dish-item').first().click();
  const fieldset=await page.locator('#dish-menu-orbit').isVisible();
  await page.getByLabel('Titular de escena').fill('Luz de brasa');
  await page.getByLabel('Color de escena').fill('#674033');
  await page.getByRole('button',{name:'Guardar ficha'}).click();
  const saved=await page.waitForFunction(()=>window.RestaurantStudioConfig.get('dishes')[0].menuOrbit?.title==='Luz de brasa'&&
    document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:10000}).then(()=>true).catch(()=>false);
  check('Studio → Platos: la «Escena de Órbita de carta» (titular y color) se ve y se guarda',fieldset&&saved);
  /* un color mal escrito no se guarda */
  await page.getByLabel('Color de escena').fill('rojo');
  await page.getByRole('button',{name:'Guardar ficha'}).click();await page.waitForTimeout(400);
  check('Studio → Platos: un color que no es #RRGGBB no se guarda',await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes')[0].menuOrbit?.color)==='#674033');
  await page.evaluate(()=>window.RestaurantStudioShell?.close?.()||document.querySelector('#studio-close,.studio-close')?.click());

  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await mounted(page);await toMenu(page);
  const ok=await page.waitForFunction(({t,c})=>{const i=Number(document.querySelector('.dc-plate.is-hero')?.dataset.index);
    return [...document.querySelectorAll('.dc-word-clip')][i]?.textContent===t&&(document.querySelector('.dc-bg-a')?.style.background||'').includes(c)},
    {t:'Luz de brasa',c:rgb('#674033')},{timeout:10000}).then(()=>true).catch(()=>false);
  s=await scene(page);
  check('recarga · sigue en Órbita de carta con el titular y el color de la escena',ok&&s.img>100,JSON.stringify({word:s.word,img:s.img}));

  await page.locator('#next-dish').click();const n1=await waitIndex(page,1);
  await page.locator('#prev-dish').click();const p0=await waitIndex(page,0);
  await page.locator('#prev-dish').click();const wrap=await waitIndex(page,5);
  await page.locator('#next-dish').click();const back=await waitIndex(page,0);
  check('adelante, atrás y continuidad al cruzar el final (1 → 2 → 1 → 6 → 1)',n1&&p0&&wrap&&back);
  await page.locator('.dc-dot').nth(3).click();
  check('los puntos llevan a ese plato',await waitIndex(page,3));
  await shot(page,'02-plato-4.png');

  const id=(await scene(page)).id;
  await page.locator('#explore-dish').click();
  const open=await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,id,{timeout:10000}).then(()=>true).catch(()=>false);
  check('«Descubrir plato» abre la ficha compartida de ESE plato',open,id);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage(),errors=await boot(page);
  await chooseMenuOrbit(page);await toMenu(page);
  const m=await page.evaluate(()=>{const vis=sel=>{const r=document.querySelector(sel)?.getBoundingClientRect();return !!r&&r.width>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth};
    return {title:vis('#dish-title')||vis('.dc-copy h2')||vis('.dc-copy'),prev:vis('#prev-dish'),next:vis('#next-dish'),hero:vis('.dc-plate.is-hero'),
      doc:document.documentElement.scrollWidth<=innerWidth+1}});
  check('móvil · titular, plato y controles a la vista, nada desborda',m.title&&m.prev&&m.next&&m.hero&&m.doc,JSON.stringify(m));
  await page.locator('#next-dish').tap();
  check('móvil · un toque en «siguiente» cambia de plato',await waitIndex(page,1));
  await shot(page,'03-movil.png');
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6 · movimiento reducido */
{
  const ctx=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await chooseMenuOrbit(page);await toMenu(page);
  await page.locator('#next-dish').click();
  check('movimiento reducido · monta y navega',await waitIndex(page,1));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7 · MAREA */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.locator('#import-config').setInputFiles(MAREA);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await chooseMenuOrbit(page);await toMenu(page);
  const want=JSON.parse(fs.readFileSync(MAREA,'utf8')).config.dishes.map(d=>d.id);
  const got=await page.evaluate(()=>[...document.querySelectorAll('.dc-plate')].map(p=>p.dataset.id));
  check('MAREA · Órbita de carta con SUS platos, sin restos de LÚMINA',JSON.stringify(got)===JSON.stringify(want.slice(0,got.length))&&got.length>=3,got.join());
  await shot(page,'04-marea.png');
  check('MAREA · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,MODE==='red'?'report.json':'report-local.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS8_MENU_ORBIT_PASS':'CLASS8_MENU_ORBIT_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

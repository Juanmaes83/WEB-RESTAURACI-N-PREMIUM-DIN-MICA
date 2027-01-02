/* CLASS 41 — RESERVAS · EDITORES DEL STUDIO (prueba automática)

   Los editores que llegaron con el rediseño de Reservas (#138) sólo se habían comprobado en
   pantalla. Esta prueba los maneja desde el panel «Reservas» del Studio real, como lo haría el
   dueño, y comprueba que cada cambio llega a la configuración Y a la página:
     1. ZONAS: forma rectangular → redonda (plano con elipse), añadir y quitar zona;
     2. ELEMENTOS DEL PLANO: añadir, cambiar tipo y rótulo (se dibuja en el plano), quitar;
     3. PREFERENCIAS POR MESA: desmarcar una que sale del plano y marcar otra; la ficha de la
        mesa en el diálogo enseña las nuevas;
     4. DÍAS CERRADOS: marcar un día lo quita de las fechas que se pueden reservar;
     5. FOTO DE CABECERA y aviso de DEMOSTRACIÓN;
     6. TIEMPO: apagado = no se pide nada; encendido = se pide a Open-Meteo con las coordenadas
        escritas en el Studio (la red está interceptada: nada sale fuera);
     7. RECARGA tras «Guardado»: todo lo anterior sigue ahí;
     8. sin errores de JS.

   Uso:  node tests/class41-reservations-studio-editors-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class41-reservations-studio-editors-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class41-studio-editors');fs.mkdirSync(OUT,{recursive:true});
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const KEY='modules.reservations';
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const page=await ctx.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource|reservations\] .*3D|net::ERR/.test(m.text()))errors.push(m.text())});
page.on('dialog',d=>d.accept().catch(()=>{}));
/* Open-Meteo nunca sale a la red: previsión fija y se anota cada petición */
const wxCalls=[],ownCalls=[],OWN='https://prevision.restaurante.test/tiempo';
await page.route('https://prevision.restaurante.test/**',r=>{ownCalls.push(r.request().url());const d=new URL(r.request().url()).searchParams.get('start_date');
  r.fulfill({json:{hourly:{time:Array.from({length:24},(_,h)=>`${d}T${String(h).padStart(2,'0')}:00`),temperature_2m:Array(24).fill(21),
    precipitation_probability:Array(24).fill(0),weather_code:Array(24).fill(0),wind_speed_10m:Array(24).fill(6)}}})});
/* MET Norway (la fuente de serie): serie horaria UTC fija, «lluvia débil» a 17 °C */
const metCalls=[];
await page.route('**/api.met.no/**',r=>{const u=new URL(r.request().url());metCalls.push({lat:u.searchParams.get('lat'),lon:u.searchParams.get('lon'),path:u.pathname,headers:r.request().headers()});
  const h0=Math.floor(Date.now()/36e5)*36e5-36e5*24;
  r.fulfill({json:{properties:{timeseries:Array.from({length:24*12},(_,i)=>({time:new Date(h0+i*36e5).toISOString().replace('.000Z','Z'),
    data:{instant:{details:{air_temperature:17.2,wind_speed:2}},next_1_hours:{summary:{symbol_code:'lightrain'},details:{precipitation_amount:0.4}}}}))}}})});
await page.route('**/api.open-meteo.com/**',r=>{const u=new URL(r.request().url());wxCalls.push({lat:u.searchParams.get('latitude'),lon:u.searchParams.get('longitude')});
  const d=u.searchParams.get('start_date');
  r.fulfill({json:{hourly:{time:Array.from({length:24},(_,h)=>`${d}T${String(h).padStart(2,'0')}:00`),temperature_2m:Array(24).fill(19),
    precipitation_probability:Array(24).fill(0),weather_code:Array(24).fill(0),wind_speed_10m:Array(24).fill(6)}}})});

const cfg=(p='')=>page.evaluate(p=>window.RestaurantStudioConfig.get(p),`${KEY}${p}`);
const st=()=>page.evaluate(()=>window.RestaurantReservations.state());
const ready=()=>page.waitForFunction(()=>document.documentElement.dataset.reservations==='ready'&&window.RestaurantReservations?.state().mounted&&!window.RestaurantReservations.state().loading,null,{timeout:20000});
const settle=async()=>{await sleep(200);await page.waitForFunction(()=>!window.RestaurantReservations.state().loading,null,{timeout:8000}).catch(()=>{})};
const S=sel=>page.locator(`#studio ${sel}`);
async function choose(sel,value){const c=S(sel);await c.scrollIntoViewIfNeeded();await c.selectOption(value);await settle()}
async function typeIn(sel,value){const c=S(sel);await c.scrollIntoViewIfNeeded();await c.fill(String(value));await c.dispatchEvent('change');await settle()}
async function toggle(sel,on){const c=S(sel);await c.scrollIntoViewIfNeeded();if(on)await c.check();else await c.uncheck();await settle()}
async function openPanel(){
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="reservations"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="reservations"]').click();
  await page.waitForSelector('#studio section.rvs-panel:not([hidden])');
}
async function closeStudio(){
  await page.evaluate(()=>window.RestaurantStudioShell.close());
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});
}
async function openDialog(){
  await page.locator('.reserve-open:visible').first().click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().open&&document.querySelector('#reservations')?.classList.contains('is-open'),null,{timeout:8000});
  await settle();
}
async function closeDialog(){await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.RestaurantReservations.state().open,null,{timeout:5000}).catch(()=>{})}

await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
await openPanel();
await toggle(`[data-rvs-path="${KEY}.enabled"]`,true);
await ready();

/* ------------------------------------------------------------------ 1 · zonas */
{
  const z0=(await cfg('.plan.zones'))[0];
  await choose('[data-rvs-zone-field="0:shape"]','round');
  const shape=(await cfg('.plan.zones'))[0].shape;
  const drawn=await page.evaluate(id=>{const g=document.querySelector(`#reservations [data-rv-zone-shape="${CSS.escape(id)}"]`);return g?{round:g.classList.contains('is-round'),ellipse:!!g.querySelector('ellipse')}:null},z0.id);
  check('zonas · «Redonda» se guarda y el plano dibuja una elipse',shape==='round'&&drawn?.round&&drawn?.ellipse,JSON.stringify({shape,drawn}));
  const n=(await cfg('.plan.zones')).length;
  await S('[data-rvs-zone-add]').click();await settle();
  const added=await cfg('.plan.zones');
  await S(`[data-rvs-zone-remove="${added.length-1}"]`).click();await settle();
  const after=await cfg('.plan.zones');
  check('zonas · «Añadir zona» y «Quitar» cambian la lista',added.length===n+1&&after.length===n&&after[0].shape==='round',`${n} → ${added.length} → ${after.length}`);
}

/* ------------------------------------------------------------------ 2 · elementos del plano */
{
  const n=(await cfg('.plan.features')||[]).length;
  await S('[data-rvs-feature-add]').click();await settle();
  const i=n;
  await choose(`[data-rvs-feature-field="${i}:type"]`,'kitchen');
  await typeIn(`[data-rvs-feature-field="${i}:label"]`,'Cocina vista');
  const f=(await cfg('.plan.features'))[i];
  const drawn=await page.evaluate(()=>[...document.querySelectorAll('#reservations .rv-f.is-kitchen text')].map(t=>t.textContent));
  check('elementos · añadir uno, tipo «Cocina» y rótulo: se guarda y se dibuja en el plano',f?.type==='kitchen'&&f?.label==='Cocina vista'&&drawn.includes('Cocina vista'),JSON.stringify({f,drawn}));
  await S(`[data-rvs-feature-remove="${i}"]`).click();await settle();
  const left=(await cfg('.plan.features')).length;
  const still=await page.evaluate(()=>[...document.querySelectorAll('#reservations .rv-f text')].some(t=>t.textContent==='Cocina vista'));
  check('elementos · «Quitar» lo borra de la configuración y del plano',left===n&&!still,`${left}/${n}`);
  /* escribir y pulsar «Quitar» sin salir antes del campo: el cambio se guarda al pulsar, y el botón tiene que seguir ahí al soltar */
  const veces=[];
  for(let k=0;k<3;k++){
    await S('[data-rvs-feature-add]').click();await settle();
    await S(`[data-rvs-feature-field="${n}:label"]`).click();await page.keyboard.type('Otra '+k);
    const q=S(`[data-rvs-feature-remove="${n}"]`);await q.hover();await page.mouse.down();
    await page.waitForFunction(([k,n])=>window.RestaurantStudioConfig.get(k+'.plan.features')[n]?.label,[KEY,n]);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
    await page.mouse.up();await settle();veces.push((await cfg('.plan.features')).length);
  }
  check('elementos · escribir y pulsar «Quitar» seguido: el toque nunca se pierde',veces.every(x=>x===n),veces.join(','));
  await S('[data-rvs-feature-add]').click();await settle();
  await S(`[data-rvs-feature-field="${n}:label"]`).fill('Con teclado');await S(`[data-rvs-feature-remove="${n}"]`).focus();await settle();
  const sigue=await page.evaluate(()=>document.activeElement?.dataset?.rvsFeatureRemove||'');await page.keyboard.press('Enter');await settle();
  check('elementos · con el teclado, «Quitar» no pierde el foco',sigue===String(n)&&(await cfg('.plan.features')).length===n,`foco ${sigue||'perdido'}`);
}

/* ------------------------------------------------------------------ 3 · preferencias por mesa */
let PREF_ON='',PREF_OFF='';
{
  const tables=await cfg('.tables');const i=tables.findIndex(t=>t.id==='s2');const id='s2';
  const card=S(`details[data-rvs-table="${id}"]`);await card.scrollIntoViewIfNeeded();await card.locator('summary').click();
  const have=await page.evaluate(id=>{const M=window.RestaurantReservationsModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.reservations'));return M.prefsOf(s,s.tables.find(t=>t.id===id))},id);
  const all=await page.evaluate(()=>window.RestaurantReservationsModel.PREFS);
  PREF_OFF=have[0]||'';PREF_ON=all.find(p=>!have.includes(p))||'';
  if(PREF_OFF)await toggle(`[data-rvs-table-field="${i}:pref.${PREF_OFF}"]`,false);
  if(PREF_ON)await toggle(`[data-rvs-table-field="${i}:pref.${PREF_ON}"]`,true);
  const t=(await cfg('.tables'))[i];
  const now=await page.evaluate(id=>{const M=window.RestaurantReservationsModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.reservations'));return M.prefsOf(s,s.tables.find(t=>t.id===id))},id);
  check('preferencias · desmarcar una que sale del plano y marcar otra queda guardado en la mesa',
    !!PREF_OFF&&!!PREF_ON&&t.notTags?.includes(PREF_OFF)&&t.tags?.includes(PREF_ON)&&!now.includes(PREF_OFF)&&now.includes(PREF_ON),
    JSON.stringify({antes:have,ahora:now,tags:t.tags,notTags:t.notTags}));
}

/* ------------------------------------------------------------------ 4 · días cerrados */
let CLOSED=-1;
{
  const closed=await cfg('.service.closed')||[];
  CLOSED=[3,4,2,5,6].find(d=>!closed.includes(d));
  await toggle(`[data-rvs-closed="${CLOSED}"]`,true);
  const after=await cfg('.service.closed');
  const dates=await page.evaluate(()=>{const M=window.RestaurantReservationsModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.reservations'));return M.dates(s).map(d=>M.parse(d).getDay())});
  check('días cerrados · marcar un día lo guarda y desaparece de las fechas reservables',after.includes(CLOSED)&&dates.length>0&&!dates.includes(CLOSED),`día ${CLOSED} · ${[...new Set(dates)].join(',')}`);
}

/* ------------------------------------------------------------------ 5 · foto de cabecera */
const COVER='assets/anchor-scenes/runtime/scene-01-gamba-roja.webp';
{
  await typeIn(`[data-rvs-path="${KEY}.cover"]`,COVER);
  await toggle(`[data-rvs-path="${KEY}.coverDemo"]`,true);
  const c=await cfg('.cover'),demo=await cfg('.coverDemo');
  await page.waitForFunction(src=>window.RestaurantReservations.state().cover.endsWith(src),COVER,{timeout:8000}).catch(()=>{});
  const s=await st();
  const note=await page.evaluate(()=>document.querySelector('#reservations .rv-cover-note')?.textContent||'');
  check('cabecera · la ruta de la foto y «de demostración» llegan a la página',c?.src===COVER&&demo===true&&s.cover.endsWith(COVER)&&/demostraci/i.test(note),JSON.stringify({cover:s.cover,note}));
}

/* ------------------------------------------------------------------ 6 · tiempo */
const LAT=40.4168,LON=-3.7038,PLACE='Madrid';
{
  await toggle(`[data-rvs-path="${KEY}.weather.enabled"]`,false);
  await closeStudio();
  wxCalls.length=0;
  await openDialog();await sleep(600);
  let s=await st();
  check('tiempo · apagado en el Studio: no se pide nada a ninguna fuente y no se ve',s.weatherState==='off'&&wxCalls.length===0&&metCalls.length===0,`${s.weatherState} · ${wxCalls.length+metCalls.length} peticiones`);
  await closeDialog();
  await openPanel();
  await toggle(`[data-rvs-path="${KEY}.weather.enabled"]`,true);
  await typeIn(`[data-rvs-path="${KEY}.weather.place"]`,PLACE);
  await typeIn(`[data-rvs-path="${KEY}.weather.lat"]`,LAT);
  await typeIn(`[data-rvs-path="${KEY}.weather.lon"]`,LON);
  const w=await cfg('.weather');
  const provUi=await S(`[data-rvs-path="${KEY}.weather.provider"]`).inputValue();
  await closeStudio();
  /* de serie: MET Norway, gratis también para uso comercial */
  await openDialog();
  await page.waitForFunction(()=>['forecast','far','none'].includes(window.RestaurantReservations.state().weatherState),null,{timeout:10000}).catch(()=>{});
  s=await st();
  const met=metCalls.at(-1)||{};
  const credit=await page.evaluate(()=>{const a=document.querySelector('#reservations .rv-wx-src');return a?{text:a.textContent,href:a.href}:null});
  check('tiempo · fuente de serie MET Norway: se pide con ESAS coordenadas (4 decimales), petición simple, y se cita «MET Norway» con enlace',
    provUi==='met-norway'&&s.weatherState==='forecast'&&Number(met.lat)===LAT&&Number(met.lon)===LON&&/locationforecast\/2\.0\/compact$/.test(met.path||'')&&
    !Object.keys(met.headers||{}).some(h=>/^x-|authorization/i.test(h))&&s.weather?.temp===17&&s.weather?.text==='Lluvia débil'&&s.weather?.mm===0.4&&
    /MET Norway/.test(credit?.text||'')&&/^https:\/\/api\.met\.no\/?$/.test(credit?.href||'')&&wxCalls.length===0,
    JSON.stringify({provUi,state:s.weatherState,met:{lat:met.lat,lon:met.lon,path:met.path},w:s.weather,credit}));
  await closeDialog();
  /* Open-Meteo, a elegir en el Studio */
  await openPanel();
  await S(`[data-rvs-path="${KEY}.weather.provider"]`).selectOption('open-meteo');await settle();
  await closeStudio();
  await openDialog();
  await page.waitForFunction(()=>window.RestaurantReservations.state().weather?.provider==='open-meteo',null,{timeout:10000}).catch(()=>{});
  s=await st();
  const asked=wxCalls.at(-1)||{};
  check('tiempo · encendido con lugar y coordenadas del Studio: se pide con ESAS coordenadas y se enseña la previsión',
    w.enabled===true&&w.place===PLACE&&Number(w.lat)===LAT&&Number(w.lon)===LON&&s.weatherState==='forecast'&&Number(asked.lat)===LAT&&Number(asked.lon)===LON&&s.weather?.temp===19,
    JSON.stringify({state:s.weatherState,asked,temp:s.weather?.temp}));
  /* servidor propio de la previsión (plan comercial detrás de un servidor del restaurante) */
  await closeDialog();
  await openPanel();
  const lic=await page.evaluate(()=>document.querySelector('#studio .rvs-licence')?.textContent||'');
  await typeIn(`[data-rvs-path="${KEY}.weather.endpoint"]`,OWN+'?plan=pro');
  await closeStudio();
  ownCalls.length=0;
  await openDialog();
  await page.waitForFunction(()=>window.RestaurantReservations.state().weatherState==='forecast',null,{timeout:10000}).catch(()=>{});
  s=await st();
  const own=ownCalls.at(-1)||'';
  check('tiempo · aviso de licencia en el Studio y «Servidor de la previsión» propio: se le pide a ESE servidor, con sus parámetros y las coordenadas',
    /no comercial/i.test(lic)&&(await cfg('.weather')).endpoint===OWN+'?plan=pro'&&s.weatherState==='forecast'&&/[?]plan=pro&latitude=40\.4168&longitude=-3\.7038/.test(own),own);
  await closeDialog();
  await openPanel();await typeIn(`[data-rvs-path="${KEY}.weather.endpoint"]`,'');
  await S(`[data-rvs-path="${KEY}.weather.provider"]`).selectOption('met-norway');await settle();await closeStudio();
  await openDialog();
  /* la ficha de la mesa enseña las preferencias corregidas */
  /* la ocupación de la demostración cambia con la fecha: se busca un día en que «s2» esté libre, para no depender del día en que corre la prueba */
  await page.evaluate(async()=>{const R=window.RestaurantReservations,free=()=>R.state().statuses.s2==='free';for(let i=1;i<=14&&!free();i++){const d=new Date();d.setDate(d.getDate()+i);await R.set({date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})}R.select('s2')});await settle();
  s=await st();
  check('preferencias → página · la ficha de «s2» enseña la marcada y no la desmarcada',s.selected==='s2'&&s.tags.includes(PREF_ON)&&!s.tags.includes(PREF_OFF),JSON.stringify(s.tags));
  await page.mouse.move(5,5);await sleep(300);
  await page.screenshot({path:path.join(OUT,'e-01-dialogo.png')});
  await closeDialog();
}

/* ------------------------------------------------------------------ 7 · recarga tras «Guardado» */
{
  await openPanel();
  await page.evaluate(()=>window.RestaurantStudioShell.close());
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready();
  const r=await page.evaluate(([k,id])=>{const c=window.RestaurantStudioConfig.get(k),M=window.RestaurantReservationsModel,s=M.normalize(c);
    return {shape:c.plan.zones[0].shape,closed:c.service.closed,cover:c.cover?.src,wx:c.weather,prefs:M.prefsOf(s,s.tables.find(t=>t.id===id))}},[KEY,'s2']);
  check('recarga · forma de zona, día cerrado, foto, tiempo y preferencias siguen guardados',
    r.shape==='round'&&r.closed.includes(CLOSED)&&r.cover===COVER&&r.wx.enabled===true&&Number(r.wx.lat)===LAT&&r.wx.provider==='met-norway'&&r.prefs.includes(PREF_ON)&&!r.prefs.includes(PREF_OFF),JSON.stringify(r));
  await openPanel();
  const ui=await page.evaluate(k=>({shape:document.querySelector('#studio [data-rvs-zone-field="0:shape"]')?.value,
    lat:document.querySelector(`#studio [data-rvs-path="${k}.weather.lat"]`)?.value,
    closed:[...document.querySelectorAll('#studio [data-rvs-closed]')].filter(c=>c.checked).map(c=>Number(c.dataset.rvsClosed))}),KEY);
  check('recarga · el panel del Studio vuelve a enseñar los valores guardados',ui.shape==='round'&&Number(ui.lat)===LAT&&ui.closed.includes(CLOSED),JSON.stringify(ui));
  await S('[data-rvs-zones]').scrollIntoViewIfNeeded();await page.mouse.move(5,5);await sleep(300);
  await page.screenshot({path:path.join(OUT,'e-02-studio.png')});
}

check('sin errores de JS',errors.length===0,errors.join(' | '));
await ctx.close();
await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,MODE==='red'?'report.json':'report-local.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS41_STUDIO_EDITORS_PASS':'CLASS41_STUDIO_EDITORS_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

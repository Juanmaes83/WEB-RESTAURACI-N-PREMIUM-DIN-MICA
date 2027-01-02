/* CLASS 41 — RESERVAS CON ELECCIÓN DE MESA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: normalización, días cerrados, horas de hoy, estados (libre, ocupada, no
        cabe por arriba y por abajo, no en línea), revalidación, vecinos de teclado, sillas
        y rótulo corto, «reservar» sólo si el proveedor confirma la mesa exacta;
     2. OFF es OFF: sin diálogo, sin motor, sin estilos, sin descargas; «Reservar» sigue
        abriendo el formulario de siempre;
     3. ESCRITORIO con RATÓN: «Reservar» (cabecera, portada, ficha de plato) abre el diálogo,
        aviso de SIMULADA, plano + lista + ficha + 3D con la MISMA mesa; ocupada y «no cabe»
        no se eligen; cambiar comensales revalida; retener (cuenta atrás) → datos → reserva
        confirmada → cancelar libera; solicitud para la mesa que asigna el personal;
        caducidad y «volver a retener»; cambiar la hora suelta la retención; Escape cierra y
        el foco vuelve al botón;
     4. TECLADO: horas con flechas, plano con flechas (vecino en el plano), lista con
        flechas, Intro elige, foco atrapado en el diálogo;
     5. MÓVIL táctil: hoja a pantalla completa, plano deslizable, toque en la lista;
     6. movimiento reducido; fallo de la vista 3D → plano y lista siguen;
     7. DOS PESTAÑAS en la demo: la segunda no puede retener la mesa de la primera;
     8. SERVIDOR SIMULADO (contrato del proxy OpenResto) en DOS NAVEGADORES: carrera por la
        misma mesa = una sola retención y una sola reserva; reintento tras un corte = la
        misma reserva (idempotencia); restaurantes separados; reinicio del servidor
        (retenciones perdidas → «caducada»; reservas confirmadas siguen);
     9. Studio → página → Preview real → recarga; MAREA (preset) con sus fotos.

   La prueba real entre dos dispositivos contra un OpenResto de pruebas autorizado NO se
   hace aquí: queda PENDIENTE (docs/CLASS-41-RESERVATIONS.md).

   Uso:  node tests/class41-reservations-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class41-reservations-e2e.mjs
*/
import {chromium,devices} from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';
import {startReservationsMock} from './support/reservations-mock-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class41-reservations');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-RESERVAS.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class41-reservations-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
/* la ocupación de la demo depende de la fecha y la hora (hash fecha|hora|mesa) y la página usa «hoy»:
   sin fijarlas, el resultado cambiaba según el día de la CI (el 11/12/2026 «Barra 2» salía ocupada).
   En las secciones de demo el reloj de la página arranca en un momento fijo y luego corre con normalidad. */
const DEMO_NOW=new Date(2026,11,8,10,0);   // martes 08/12/2026, 10:00
/* serie de MET Norway (horas UTC) alrededor de una fecha: f(fecha local) → {t,sym,mm} */
const metFake=(center,f,until=center)=>{const h0=Math.floor(center.getTime()/36e5)*36e5-36e5*48,n=Math.ceil((until.getTime()-h0)/36e5)+24*12;
  return {properties:{timeseries:Array.from({length:n},(_,i)=>{const d=new Date(h0+i*36e5),v=f(d);
    return {time:d.toISOString().replace('.000Z','Z'),data:{instant:{details:{air_temperature:v.t,wind_speed:2.5}},
      next_1_hours:{summary:{symbol_code:v.sym},details:{precipitation_amount:v.mm}}}}})}}};
const demoClock=async(ctx,now=DEMO_NOW)=>{await ctx.addInitScript(t=>{const D=Date,off=t-D.now();class F extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=F},now.getTime());return ctx};   // sólo desplaza Date; los temporizadores siguen reales
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.reservations';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=(page,name)=>page.screenshot({path:path.join(OUT,name)});
let LUMINA_RESERVATIONS=null;   // copia de los valores por defecto (sección 1) para la sección 10

/* ------------------------------------------------------------------ 1 · modelo */
{
  global.window={};createRequire(import.meta.url)(path.join(ROOT,'class4-config.js'));
  const RAW=window.RestaurantDefaults.modules.reservations;
  const s=M.normalize({...RAW,enabled:true});
  check('modelo · LÚMINA por defecto: apagado, válido al encenderlo, 4 zonas y 19 mesas',!M.normalize(RAW).enabled&&M.ready(s)&&s.plan.zones.length===4&&s.tables.length===19);
  const fri=new Date(2026,11,11,12,0);   // viernes 11/12/2026, 12:00
  const ds=M.dates(s,fri);
  check('modelo · fechas sin domingo ni lunes (Tue — Sat)',ds.every(d=>![0,1].includes(M.parse(d).getDay()))&&ds[0]==='2026-12-11'&&!ds.includes('2026-12-13')&&!ds.includes('2026-12-14'),ds.slice(0,5).join());
  const late=new Date(2026,11,11,21,10);
  check('modelo · hoy sólo las horas que aún no han pasado (30 min de margen)',M.times(s,'2026-12-11',late).join()==='22:00,22:30'&&M.times(s,'2026-12-12',late).length===7);
  const T=id=>s.tables.find(t=>t.id===id);
  check('modelo · estados: libre, ocupada, no cabe (por arriba y por abajo), no en línea',
    M.statusOf(s,T('s1'),2,new Set())==='free'&&M.statusOf(s,T('s1'),2,new Set(['s1']))==='busy'&&M.statusOf(s,T('s1'),3,new Set())==='capacity'&&
    M.statusOf(s,T('s6'),2,new Set())==='capacity'&&M.statusOf(s,T('t6'),2,new Set())==='closed'&&
    M.reason(s,T('s1'),3,'capacity').includes('hasta 2')&&M.reason(s,T('s6'),2,'capacity').includes('desde 5'));
  const zoneOff=M.normalize({...RAW,enabled:true,plan:{...RAW.plan,zones:RAW.plan.zones.map(z=>z.id==='terraza'?{...z,bookable:false}:z)}});
  check('modelo · una zona sin reserva en línea cierra sus mesas',M.statusOf(zoneOff,zoneOff.tables.find(t=>t.id==='t1'),2,new Set())==='closed');
  check('modelo · revalidar: la mesa sigue si cabe y está libre; si no, motivo',M.revalidate(s,'s1',2,new Set()).keep&&!M.revalidate(s,'s1',3,new Set()).keep&&M.revalidate(s,'s1',3,new Set()).status==='capacity');
  check('modelo · teclado del plano: la vecina en la dirección de la flecha',M.neighbour(s.tables,'s1','ArrowRight')==='s2'&&M.neighbour(s.tables,'s1','ArrowDown')==='s5'&&M.neighbour(s.tables,'s1','ArrowLeft')===null);
  check('modelo · rótulo corto y sillas (redonda en círculo, barra a un lado)',M.short(T('s1'))==='1'&&M.short(T('t3'))==='T3'&&M.short(T('r1'))==='R'&&
    M.chairs(T('s5'),'sala').length===6&&M.chairs(T('b1'),'barra').every(p=>p.y>100));
  const srv=M.normalize({...RAW,enabled:true,provider:{type:'server',endpoint:'https://x/api/',exactTable:false}});
  check('modelo · «Reservar esta mesa» sólo si el proveedor confirma la mesa exacta; servidor sin dirección = no publicado',
    M.canBook(s,T('s1'))&&!M.canBook(s,T('r1'))&&!M.canBook(srv,srv.tables[0])&&srv.provider.endpoint==='https://x/api'&&!M.ready(M.normalize({...RAW,enabled:true,provider:{type:'server'}})));
  check('modelo · ocupación de la demo determinista y con mesas siempre libres / siempre ocupadas',
    M.demoBusy(s,'2026-12-12','20:00','s4')&&!M.demoBusy(s,'2026-12-12','20:00','s1')&&M.demoBusy(s,'2026-12-12','21:00','s7')===M.demoBusy(s,'2026-12-12','21:00','s7'));
  check('modelo · dos franjas se pisan si distan menos que la duración',M.overlaps({date:'2026-12-12',time:'20:00'},{date:'2026-12-12',time:'21:30'},105)&&!M.overlaps({date:'2026-12-12',time:'20:00'},{date:'2026-12-12',time:'22:00'},105));
  LUMINA_RESERVATIONS=JSON.parse(JSON.stringify(window.RestaurantDefaults.modules.reservations));
delete global.window;
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true,weather=true}={}){
  const errors=[];
  /* el tiempo de las reservas (Open-Meteo) nunca sale a la red en las pruebas: previsión fija y despejada */
  if(weather&&!page.__rvWx){page.__rvWx=true;await page.route('**/api.open-meteo.com/**',r=>{const d=new URL(r.request().url()).searchParams.get('start_date');
    r.fulfill({json:{hourly:{time:Array.from({length:24},(_,h)=>`${d}T${String(h).padStart(2,'0')}:00`),temperature_2m:Array(24).fill(18),
      precipitation_probability:Array(24).fill(0),weather_code:Array(24).fill(0),wind_speed_10m:Array(24).fill(8)}}})});
    await page.route('**/api.met.no/**',r=>r.fulfill({json:metFake(DEMO_NOW,()=>({t:18,sym:'clearsky_day',mm:0}),new Date(Math.max(Date.now(),DEMO_NOW.getTime())))}))}
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource|reservations\] .*3D|net::ERR/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
/* «Importar JSON» escucha solo cuando boot() ya leyó el almacenamiento (bindStudio). Un archivo
   elegido antes se pierde sin error. #undo-btn recibe su manejador en la misma instrucción. */
const importable=page=>page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.reservations==='ready'&&window.RestaurantReservations?.state().mounted&&!window.RestaurantReservations.state().loading,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantReservations.state());
const idle=page=>page.waitForFunction(()=>{const s=window.RestaurantReservations.state();return !s.loading},null,{timeout:8000}).catch(()=>{});
const phase=(page,p)=>page.waitForFunction(p=>window.RestaurantReservations.state().phase===p,p,{timeout:10000}).catch(()=>{});
const cta=page=>page.locator('.reserve-open:visible').first();
async function openDialog(page,loc=null){
  await (loc||cta(page)).click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().open&&document.querySelector('#reservations')?.classList.contains('is-open'),null,{timeout:8000});
  await idle(page);
}
const plan=(page,id)=>page.locator(`#reservations .rv-ptable[data-rv-table="${id}"]`);
const list=(page,id)=>page.locator(`#reservations .rv-ltable[data-rv-table="${id}"]`);
const act=(page,a)=>page.locator(`#reservations [data-rv-act="${a}"]`);
const agree=s=>s.planSelected.join()===s.selected&&s.listSelected.join()===s.selected&&s.card===s.selected;
async function fillForm(page,{name='Ana Prueba',email='ana@example.com'}={}){
  /* el formulario se lleva el foco al nombre un momento después de abrirse: escribir antes mezcla los dos campos */
  await page.waitForFunction(()=>document.activeElement?.matches('#reservations .rv-form input'),null,{timeout:5000}).catch(()=>{});
  await page.fill('#reservations .rv-form input[name="name"]',name);
  await page.fill('#reservations .rv-form input[name="email"]',email);
  await page.locator('#reservations .rv-submit').click();
}
const freeTime=async(page,id)=>page.evaluate(id=>{   // una hora en la que la mesa está libre en la demo
  const R=window.RestaurantReservations,M=window.RestaurantReservationsModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.reservations'));
  const st=R.state();return M.times(s,st.date).find(t=>!M.demoBusy(s,st.date,t,id))||''},id);

/* ------------------------------------------------------------------ 2 · OFF */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();const reqs=[];page.on('request',r=>{if(/class41|styles-v41|assets\/reservations/.test(r.url()))reqs.push(r.url())});
  const errors=await boot(page,{enable:false});
  await sleep(800);
  const off=await page.evaluate(()=>({dlg:!!document.querySelector('#reservations'),eng:!!window.RestaurantReservations,css:!!document.querySelector('link[href*="styles-v41"]')}));
  check('OFF · sin diálogo, sin motor, sin estilos y sin descargas de Reservas',!off.dlg&&!off.eng&&!off.css&&reqs.length===0,reqs.join(' '));
  await cta(page).click();
  const legacy=await page.evaluate(()=>!!document.querySelector('#reserve-dialog')?.open);
  check('OFF · «Reservar» sigue abriendo el formulario de siempre',legacy);
  check('OFF · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3 · escritorio, ratón */
let consoleErrors=[];
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1440,height:900}}));
  const page=await ctx.newPage();
  const errors=await boot(page);consoleErrors=errors;
  await openDialog(page,page.locator('header .reserve-open'));
  let s=await st(page);
  check('escritorio · «Reservar» de la cabecera abre el diálogo de mesas, no el formulario antiguo',s.open&&!(await page.evaluate(()=>!!document.querySelector('#reserve-dialog')?.open)));
  check('escritorio · aviso de disponibilidad SIMULADA visible',s.provider.simulated&&/SIMULADA/.test(s.notice)&&await page.locator('#reservations .rv-notice').isVisible());
  const dates=await page.$$eval('#reservations .rv-date option',o=>o.map(x=>x.value));
  check('escritorio · el selector de fecha no ofrece días cerrados',dates.length>0&&dates.every(d=>![0,1].includes(new Date(`${d}T12:00`).getDay())),dates.slice(0,4).join());
  /* elegir con el ratón en el plano */
  await plan(page,'s1').click();await idle(page);
  s=await st(page);
  check('escritorio · clic en el plano: plano, lista y ficha señalan la MISMA mesa',s.selected==='s1'&&agree(s)&&s.phase==='selected',JSON.stringify({p:s.planSelected,l:s.listSelected,c:s.card}));
  check('escritorio · la ficha enseña la foto desde esa mesa, marcada como demostración',/assets\/reservations\/lumina\/ventana\.webp$/.test(s.photo)&&/demostración/.test(await page.locator('#reservations .rv-photo figcaption').textContent()));
  const imgOk=await page.locator('#reservations .rv-photo img').evaluate(async i=>{if(!i.complete)await new Promise(r=>i.onload=i.onerror=r);return i.naturalWidth>0});
  check('escritorio · la foto carga',imgOk);
  await shot(page,'d-01-plano.png');
  /* ocupada y «no cabe» no se eligen */
  await plan(page,'s4').click({force:true});await idle(page);
  s=await st(page);
  check('escritorio · una mesa ocupada no se elige (la selección no cambia)',s.selected==='s1'&&s.statuses.s4==='busy'&&await plan(page,'s4').getAttribute('aria-disabled')==='true');
  await plan(page,'s6').click({force:true});
  s=await st(page);
  check('escritorio · una mesa en la que no cabe el grupo no se elige y dice por qué',s.selected==='s1'&&s.statuses.s6==='capacity'&&/desde 5/.test(await list(page,'s6').locator('.rv-lstate').textContent()));
  /* comensales revalida */
  await page.locator('#reservations [data-rv-party="1"]').click();await idle(page);
  s=await st(page);
  const why=await page.evaluate(()=>document.querySelector('#reservations .rv-live').dataset.rvWhy);
  check('escritorio · subir a 3 comensales suelta la mesa para 2 y lo explica',s.party===3&&s.selected===''&&why==='capacity');
  await page.locator('#reservations [data-rv-party="-1"]').click();await idle(page);
  /* 3D */
  await plan(page,'s1').click();await idle(page);
  await page.locator('#reservations [data-rv-view="3d"]').click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().three.mounted,null,{timeout:10000}).catch(()=>{});
  await sleep(1300);
  s=await st(page);
  check('3D · se carga sólo al pedirla y señala la misma mesa',s.mode==='3d'&&s.three.loaded&&s.threeSelected==='s1');
  await shot(page,'d-02-3d.png');
  await page.locator('#reservations .r3-table[data-r3-table="t2"]').click({force:true});await idle(page);await sleep(400);
  s=await st(page);
  check('3D · clic en una mesa de la vista 3D la elige también en plano, lista y ficha',s.selected==='t2'&&s.threeSelected==='t2'&&agree(s));
  /* filtro de zona: lo que se ve y lo elegido cuentan lo mismo (aviso del 11/12/2026) */
  const zoneBtn=id=>page.locator(`#reservations .rv-zone[data-rv-zone="${id}"]`);
  const cam=()=>page.evaluate(()=>{const w=document.querySelector('#reservations .r3-world'),c=window.RestaurantStudioConfig.get('modules.reservations')||window.RestaurantDefaults.modules.reservations;
    const z=id=>{const q=c.plan.zones.find(x=>x.id===id);return q?((q.x+q.w/2)*1000/c.plan.width).toFixed(1):''};
    return {fx:parseFloat(w.style.getPropertyValue('--fx')).toFixed(1),barra:z('barra'),cap:document.querySelector('#reservations .r3-cap').textContent,
      dimOut:[...document.querySelectorAll('#reservations .r3-table')].every(b=>b.classList.contains('is-dim')===!/^b/.test(b.dataset.r3Table))}});
  await zoneBtn('barra').click();await sleep(500);
  s=await st(page);let c3=await cam();
  check('zona · elegir «Barra del chef» con Terraza 2 elegida la suelta: ni ficha ni 3D enseñan una mesa que no está en la lista',
    s.zone==='barra'&&s.selected===''&&s.card===''&&s.threeSelected===''&&s.visible.join()==='b1,b2,b3'&&s.listSelected.length===0&&s.planSelected.length===0,JSON.stringify({sel:s.selected,card:s.card,three:s.threeSelected}));
  check('zona · la columna explica por qué y qué hacer',/Terraza 2 no está en Barra del chef/.test(s.pick)&&await page.locator('#reservations .rv-pick').isVisible(),s.pick);
  check('zona · la cámara 3D encuadra la barra, sin rótulo de mesa, y atenúa las demás zonas',c3.fx===c3.barra&&c3.cap===''&&c3.dimOut,JSON.stringify(c3));
  await shot(page,'d-02b-zona-barra.png');
  await list(page,'b2').click();await idle(page);await sleep(500);
  s=await st(page);c3=await cam();
  check('zona · elegir Barra 2 en la lista: plano, lista, 3D y ficha la señalan',s.selected==='b2'&&agree(s)&&s.threeSelected==='b2'&&/^Barra 2/.test(c3.cap)&&s.pick==='');
  await zoneBtn('terraza').click();await sleep(300);
  await page.locator('#reservations [data-rv-view="plan"]').click();
  await plan(page,'s1').click({force:true});await idle(page);
  s=await st(page);
  check('zona · con «Terraza» filtrada, una mesa de la sala elegida en el plano lleva el filtro a la sala',s.selected==='s1'&&s.zone==='sala'&&s.visible.includes('s1')&&agree(s)&&
    await zoneBtn('sala').getAttribute('aria-pressed')==='true');
  await act(page,'hold').click();await phase(page,'holding');
  await zoneBtn('barra').click();await sleep(300);
  s=await st(page);
  check('zona · una mesa RETENIDA no se suelta al cambiar de zona (solo con su botón)',s.phase==='holding'&&s.selected==='s1'&&s.card==='s1');
  await act(page,'release').click();await sleep(400);
  s=await st(page);
  check('zona · al soltarla con «Barra del chef» filtrada, la mesa de la sala deja de estar elegida',s.phase==='idle'&&s.selected===''&&s.card===''&&/Mesa 1.* no está en Barra del chef/.test(s.pick),JSON.stringify({ph:s.phase,sel:s.selected,pick:s.pick}));
  await zoneBtn('all').click();await sleep(200);
  await page.locator('#reservations [data-rv-view="3d"]').click();await sleep(300);
  await page.locator('#reservations [data-rv-view="plan"]').click();
  /* retener → confirmar → cancelar */
  await plan(page,'s1').click();await idle(page);
  await act(page,'hold').click();await phase(page,'holding');
  s=await st(page);
  const badge=await page.locator('#reservations .rv-badge').textContent();
  check('reserva · «Reservar esta mesa» la retiene con cuenta atrás y pide los datos',s.phase==='holding'&&s.hold&&s.hold.remaining>4*60000&&/\d:\d\d/.test(badge)&&s.form,badge);
  await sleep(1200);
  const badge2=await page.locator('#reservations .rv-badge').textContent();
  check('reserva · la cuenta atrás corre',badge2!==badge,`${badge} → ${badge2}`);
  await page.locator('#reservations .rv-submit').click();
  check('reserva · sin nombre ni email no se envía y lo dice',(await st(page)).phase==='holding'&&/nombre/i.test(await page.locator('#reservations .rv-form-err').textContent()));
  await fillForm(page);await phase(page,'confirmed');
  s=await st(page);
  check('reserva · confirmada con referencia; el plano la marca',s.phase==='confirmed'&&/^DEMO-/.test(s.booking?.ref||'')&&await plan(page,'s1').evaluate(b=>b.classList.contains('is-done')),s.booking?.ref);
  await shot(page,'d-03-confirmada.png');
  await act(page,'cancel').click();await phase(page,'selected');await idle(page);
  s=await st(page);
  check('reserva · cancelar libera la mesa',s.phase==='selected'&&s.statuses.s1==='free'&&!s.booking);
  /* cambiar la hora suelta la retención */
  await act(page,'hold').click();await phase(page,'holding');
  const other=await page.locator('#reservations .rv-time[aria-checked="false"]').first();
  await other.click();await idle(page);
  s=await st(page);
  const holds=await page.evaluate(()=>Object.keys(JSON.parse(Object.entries(localStorage).find(([k])=>k.startsWith('rubik.reservations.demo.'))?.[1]||'{}').holds||{}).length);
  check('reserva · cambiar la hora suelta la retención y vuelve a validar la mesa',!s.hold&&s.phase==='selected'&&s.selected==='s1'&&holds===0,`fase ${s.phase} · retenciones ${holds}`);
  /* caducidad: aplicar la configuración antes de retener (si no, la retención sale con la duración anterior) */
  const applyConfig=(path,value)=>page.evaluate(async([k,v])=>{window.RestaurantStudioConfig.set(k,v);await window.RestaurantReservations.refresh()},[`${KEY}.${path}`,value]);
  await applyConfig('demo.holdSeconds',2);
  await page.waitForFunction(()=>window.RestaurantReservations.state().actions.includes('hold'),null,{timeout:8000}).catch(()=>{});
  await act(page,'hold').click();await phase(page,'holding');
  const short=(await st(page)).hold?.remaining??-1;
  check('reserva · la retención usa la duración configurada (2 s)',short>0&&short<=2000,`${short} ms`);
  await phase(page,'expired');
  s=await st(page);
  check('reserva · la retención caduca y ofrece «volver a retener»',s.phase==='expired'&&!s.hold&&s.actions.includes('hold'));
  await act(page,'hold').click();await phase(page,'holding');
  check('reserva · volver a retener funciona',(await st(page)).phase==='holding');
  await applyConfig('demo.holdSeconds',0);await idle(page);
  /* solicitud: mesa que asigna el personal */
  for(let i=0;i<4;i++)await page.locator('#reservations [data-rv-party="1"]').click();
  await idle(page);
  await list(page,'r1').click();await idle(page);
  s=await st(page);
  check('solicitud · el reservado ofrece «Solicitar esta mesa», no «Reservar»',s.selected==='r1'&&s.actions.includes('request')&&!s.actions.includes('hold'));
  await act(page,'request').click();
  // El formulario programa el foco al abrir. Esperarlo antes de escribir en los dos campos.
  await page.waitForFunction(()=>window.RestaurantReservations.state().phase==='requesting'&&
    document.activeElement?.matches('#reservations .rv-form input[name="name"]'),null,{timeout:5000});
  await fillForm(page,{name:'Grupo Prueba',email:'grupo@example.com'});await phase(page,'requested');
  s=await st(page);
  check('solicitud · queda pendiente con referencia',s.phase==='requested'&&s.booking?.status==='pending');
  await act(page,'cancel').click();await phase(page,'selected');
  for(let i=0;i<4;i++)await page.locator('#reservations [data-rv-party="-1"]').click();
  await idle(page);
  /* Escape cierra y devuelve el foco */
  await page.keyboard.press('Escape');
  const back=await page.evaluate(()=>({open:window.RestaurantReservations.state().open,lock:document.documentElement.classList.contains('rv-lock'),focus:document.activeElement?.matches('header .reserve-open')}));
  check('diálogo · Escape cierra, quita el bloqueo de scroll y devuelve el foco a «Reservar»',!back.open&&!back.lock&&back.focus,JSON.stringify(back));
  /* desde la ficha de un plato */
  const dish=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').find(d=>d.enabled!==false)?.id);
  await page.evaluate(id=>window.RestaurantProductDetail?.open?.(id),dish);
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:8000}).catch(()=>{});
  const dr=page.locator('.detail-reserve:visible').first();
  if(await dr.count()){
    await openDialog(page,dr);
    const top=await page.evaluate(()=>{const r=document.querySelector('#reservations .rv-sheet').getBoundingClientRect();const n=document.elementFromPoint(r.left+r.width/2,r.top+40);return !!n?.closest('#reservations')});
    check('ficha de plato · su «Reservar» abre las mesas por encima de la ficha',top);
    await page.keyboard.press('Escape');
  }else check('ficha de plato · botón «Reservar» visible',false);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4 · teclado */
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1440,height:900}}));
  const page=await ctx.newPage();const errors=await boot(page);
  await cta(page).focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>window.RestaurantReservations.state().open,null,{timeout:8000});await idle(page);
  await sleep(100);
  check('teclado · Intro en «Reservar» abre y pone el foco en la fecha',await page.evaluate(()=>document.activeElement?.classList.contains('rv-date')));
  await page.locator('#reservations .rv-time[aria-checked="true"]').focus();
  const t0=(await st(page)).time;
  await page.keyboard.press('ArrowRight');await idle(page);
  const t1=(await st(page)).time;
  check('teclado · las horas se cambian con las flechas',t1!==t0&&await page.evaluate(()=>document.activeElement?.dataset.rvTime)===t1,`${t0} → ${t1}`);
  const ft=await freeTime(page,'s2');
  if(ft&&ft!==t1){await page.locator(`#reservations .rv-time[data-rv-time="${ft}"]`).click();await idle(page)}
  await plan(page,'s1').focus();
  await page.keyboard.press('ArrowRight');
  const f1=await page.evaluate(()=>document.activeElement?.dataset.rvTable);
  await page.keyboard.press('Enter');await idle(page);
  let s=await st(page);
  check('teclado · en el plano, flecha → lleva a la mesa vecina y Intro la elige',f1==='s2'&&s.selected==='s2'&&agree(s),`foco ${f1} · elegida ${s.selected}`);
  await list(page,'s2').focus();await page.keyboard.press('ArrowDown');
  const f2=await page.evaluate(()=>document.activeElement?.dataset.rvTable);
  check('teclado · en la lista, flecha abajo pasa a la siguiente mesa',f2==='s3',f2);
  /* foco atrapado */
  await page.locator('#reservations .rv-close').focus();await page.keyboard.press('Shift+Tab');
  const inside=await page.evaluate(()=>!!document.activeElement?.closest('#reservations'));
  check('teclado · el foco no sale del diálogo',inside);
  const ax=await page.evaluate(()=>({d:document.querySelector('#reservations').getAttribute('role'),m:document.querySelector('#reservations').getAttribute('aria-modal'),
    p:document.querySelector('#reservations .rv-plan').getAttribute('role'),o:document.querySelector('#reservations .rv-ptable').getAttribute('role'),l:document.querySelector('#reservations .rv-ptable[data-rv-table="s2"]').getAttribute('aria-label')}));
  check('accesibilidad · diálogo modal, plano y lista como listas de opciones con nombre, zona, plazas y estado',ax.d==='dialog'&&ax.m==='true'&&ax.p==='listbox'&&ax.o==='option'&&/Mesa 2 · Sala · 1–2 personas/.test(ax.l),ax.l);
  check('teclado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5 · móvil táctil */
{
  const ctx=await demoClock(await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:2}));
  const page=await ctx.newPage();const errors=await boot(page);
  const mob=page.locator('.reserve-open:visible').first();
  await mob.tap();
  await page.waitForFunction(()=>window.RestaurantReservations.state().open,null,{timeout:8000});await idle(page);await sleep(400);
  const g=await page.evaluate(()=>{const r=document.querySelector('#reservations .rv-sheet').getBoundingClientRect(),st=document.querySelector('#reservations .rv-stage');
    return {w:r.width,vw:innerWidth,h:Math.round(r.height),vh:innerHeight,scroll:st.scrollWidth>st.clientWidth,doc:document.documentElement.scrollWidth<=innerWidth+1,
      t:Math.min(...[...document.querySelectorAll('#reservations .rv-time')].map(b=>b.getBoundingClientRect().height))}});
  check('móvil · hoja a pantalla completa, plano deslizable, botones de 44 px, sin desbordar la página',Math.abs(g.w-g.vw)<2&&g.h>=g.vh-2&&g.scroll&&g.doc&&g.t>=43,JSON.stringify(g));
  await shot(page,'m-01-hoja.png');
  await list(page,'t1').scrollIntoViewIfNeeded();await list(page,'t1').tap();await idle(page);
  const s=await st(page);
  check('móvil · un toque en la lista elige la mesa y enseña su foto',s.selected==='t1'&&agree(s)&&/terraza\.webp$/.test(s.photo));
  await sleep(700);
  const inView=await page.evaluate(()=>{const st=document.querySelector('#reservations .rv-stage').getBoundingClientRect(),b=document.querySelector('#reservations .rv-ptable[data-rv-table="t1"]').getBoundingClientRect();return b.left>=st.left-1&&b.right<=st.right+1});
  check('móvil · el plano deslizable se centra solo en la mesa elegida',inView);
  await page.locator('#reservations .rv-card').scrollIntoViewIfNeeded();await sleep(300);
  await shot(page,'m-02-ficha.png');
  await page.locator('#reservations [data-rv-view="3d"]').scrollIntoViewIfNeeded();await page.locator('#reservations [data-rv-view="3d"]').tap();
  await page.waitForFunction(()=>window.RestaurantReservations.state().threeSelected==='t1',null,{timeout:10000}).catch(()=>{});await sleep(1300);
  check('móvil · la vista 3D también señala la mesa elegida',(await st(page)).threeSelected==='t1');
  const mid=await page.evaluate(()=>{const st=document.querySelector('#reservations .rv-stage');return Math.abs(st.scrollLeft-(st.scrollWidth-st.clientWidth)/2)<4});
  check('móvil · la vista 3D se ve centrada (la cámara apunta a la mesa en el centro)',mid);
  await page.locator('#reservations .rv-stage').scrollIntoViewIfNeeded();
  await shot(page,'m-03-3d.png');
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6 · movimiento reducido y fallo del 3D */
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1280,height:860},reducedMotion:'reduce'}));
  const page=await ctx.newPage();const errors=await boot(page);
  await openDialog(page);await plan(page,'s1').click();await idle(page);
  await page.locator('#reservations [data-rv-view="3d"]').click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().three.mounted,null,{timeout:10000}).catch(()=>{});
  const rm=await page.evaluate(()=>({cls:document.querySelector('#reservations .r3-scene')?.classList.contains('is-reduced'),tr:getComputedStyle(document.querySelector('#reservations .r3-world')).transitionDuration,
    sheet:getComputedStyle(document.querySelector('#reservations .rv-sheet')).transitionDuration}));
  check('movimiento reducido · la cámara 3D salta sin viaje y el diálogo aparece sin animación',rm.cls&&/^0s/.test(rm.tr)&&/^0s/.test(rm.sheet),JSON.stringify(rm));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1280,height:860}}));
  const page=await ctx.newPage();await ctx.route('**/class41-reservations-3d.js',r=>r.abort());
  const errors=await boot(page);
  await openDialog(page);await plan(page,'s1').click();await idle(page);
  await page.locator('#reservations [data-rv-view="3d"]').click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().three.failed,null,{timeout:10000}).catch(()=>{});
  let s=await st(page);
  check('fallo del 3D · se avisa y se queda en el plano',s.three.failed&&s.mode==='plan'&&/3D/.test(s.message)&&await page.locator('#reservations .rv-plan').isVisible());
  await plan(page,'s3').click();await idle(page);s=await st(page);
  check('fallo del 3D · el plano y la lista siguen eligiendo',s.selected==='s3'&&agree(s));
  check('fallo del 3D · sin errores de JS (salvo la descarga fallida)',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7 · dos pestañas en la demo */
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1280,height:860}}));
  const a=await ctx.newPage(),b=await ctx.newPage();
  const ea=await boot(a),eb=await boot(b);
  await a.evaluate(()=>window.RestaurantStudioConfig.get('modules.reservations'));
  await openDialog(a);await openDialog(b);
  await plan(a,'s1').click();await idle(a);await plan(b,'s1').click();await idle(b);
  await act(a,'hold').click();await phase(a,'holding');
  await act(b,'hold').click();await b.waitForFunction(()=>!!document.querySelector('#reservations').dataset.rvFlash,null,{timeout:8000}).catch(()=>{});
  await b.waitForFunction(()=>window.RestaurantReservations.state().statuses.s1==='busy',null,{timeout:5000}).catch(()=>{});await idle(b);
  const sb=await st(b);
  check('demo · dos pestañas: la segunda no puede retener la mesa que tiene la primera y se le dice',sb.phase==='idle'&&sb.selected===''&&/Otra persona/.test(sb.flash)&&sb.statuses.s1==='busy',`${sb.phase} · ${sb.flash.slice(0,30)}`);
  check('demo · dos pestañas sin errores de JS',ea.length+eb.length===0,[...ea,...eb].join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7b · a última hora */
{
  /* viernes 11/12 a las 22:20: hoy ya no quedan horas. Por defecto se ofrece el siguiente día abierto con
     horas, y nunca se puede retener una mesa sin hora (antes se retenía con la hora vacía) */
  const ctx=await demoClock(await browser.newContext({viewport:{width:1280,height:860}}),new Date(2026,11,11,22,20));
  const page=await ctx.newPage();const errors=await boot(page);
  await openDialog(page);await idle(page);
  let s=await st(page);
  check('a última hora · el día por defecto es el siguiente con horas, no «hoy» sin horas',s.date==='2026-12-12'&&!!s.time,`${s.date} ${s.time}`);
  await page.locator('#reservations .rv-date').selectOption('2026-12-11');await idle(page);
  await plan(page,'s1').click();await idle(page);
  s=await st(page);
  const holdOff=await page.evaluate(()=>document.querySelector('#reservations [data-rv-act="hold"]')?.disabled??null);
  check('a última hora · eligiendo «hoy» (sin horas) no se puede retener',s.time===''&&holdOff===true&&s.phase!=='holding',JSON.stringify({time:s.time,holdOff,phase:s.phase}));
  check('a última hora · sin errores de JS',errors.length===0,errors.slice(0,2).join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 8 · servidor simulado, dos navegadores */
{
  const store=path.join(os.tmpdir(),`class41-mock-${process.pid}.json`);fs.rmSync(store,{force:true});
  const mock=await startReservationsMock({store,busy:{'lumina-test':['s4']}});
  const server={type:'server',endpoint:mock.url,restaurantId:'lumina-test',exactTable:true,holdMinutes:5};
  const dev=async(rid='lumina-test')=>{const ctx=await browser.newContext({viewport:{width:1280,height:860}});const page=await ctx.newPage();const errors=await boot(page,{enable:false});
    await page.evaluate(([k,p])=>{window.RestaurantStudioConfig.set(`${k}.provider`,p);window.RestaurantStudioConfig.set(`${k}.enabled`,true)},[KEY,{...server,restaurantId:rid}]);
    await ready(page);return {ctx,page,errors}};
  const A=await dev(),B=await dev();
  /* esperar a que llegue la disponibilidad del servidor antes de leerla (en una máquina lenta se leía
     el estado de carga y todo lo que sigue partía de ahí) */
  await openDialog(A.page);await openDialog(B.page);await idle(A.page);await idle(B.page);
  let sa=await st(A.page);
  check('servidor · el aviso dice que es el servidor de reservas (no la demo) y respeta su ocupación',!sa.provider.simulated&&!/SIMULADA/.test(sa.notice)&&sa.statuses.s4==='busy'&&sa.statuses.s3==='free');
  /* carrera por la misma mesa */
  await plan(A.page,'s3').click();await idle(A.page);await plan(B.page,'s3').click();await idle(B.page);
  await Promise.all([act(A.page,'hold').click(),act(B.page,'hold').click()]);
  await sleep(900);
  sa=await st(A.page);let sb=await st(B.page);
  const winners=[sa,sb].filter(x=>x.phase==='holding').length,loser=sa.phase==='holding'?sb:sa;
  check('servidor · dos navegadores a la vez por la misma mesa: UNA retención, la otra recibe «otra persona»',winners===1&&loser.phase==='idle'&&/Otra persona/.test(loser.flash)&&mock.holds().length===1,
    `A ${sa.phase} · B ${sb.phase} · retenciones ${mock.holds().length}`);
  const W=sa.phase==='holding'?A:B,L=sa.phase==='holding'?B:A;
  /* que L relea la disponibilidad: otra hora del mismo día o, si ya no queda ninguna (esta sección usa el
     reloj real y en la última media hora antes del cierre el día sólo tiene la hora elegida), otro día y vuelta */
  const reread=async()=>{const other=L.page.locator('#reservations .rv-time[aria-checked="false"]').first();
    if(await other.count()){await other.click();await idle(L.page);return}
    const day=(await st(L.page)).date,alt=(await L.page.locator('#reservations .rv-date option').evaluateAll(o=>o.map(x=>x.value))).find(v=>v&&v!==day);
    await L.page.locator('#reservations .rv-date').selectOption(alt);await idle(L.page);await L.page.locator('#reservations .rv-date').selectOption(day);await idle(L.page)};
  /* reintento tras un corte: la respuesta se pierde, la reserva no se duplica */
  let cut=true;
  await W.page.route('**/api/bookings',async r=>{if(cut&&r.request().method()==='POST'){cut=false;await r.fetch();return r.abort('connectionreset')}return r.fallback()});
  await fillForm(W.page);
  await W.page.waitForFunction(()=>!!document.querySelector('#reservations .rv-form-err')?.textContent,null,{timeout:8000}).catch(()=>{});
  const errTxt=await W.page.locator('#reservations .rv-form-err').textContent();
  await W.page.locator('#reservations .rv-submit').click();await phase(W.page,'confirmed');
  const sw=await st(W.page),bk=mock.bookings().filter(x=>x.status==='confirmed');
  check('servidor · corte de red al confirmar y reintento: UNA sola reserva, la misma referencia',sw.phase==='confirmed'&&bk.length===1&&bk[0].bookingRef===sw.booking.ref&&!!errTxt,`${errTxt} · ${bk.map(x=>x.bookingRef)}`);
  await reread();
  await L.page.locator(`#reservations .rv-time[data-rv-time="${sw.time}"]`).click();await idle(L.page);
  check('servidor · el otro navegador ve la mesa reservada como ocupada',(await st(L.page)).statuses.s3==='busy');
  /* restaurantes separados */
  const C=await dev('otro-restaurante');await openDialog(C.page);
  if((await st(C.page)).time!==sw.time){await C.page.locator(`#reservations .rv-time[data-rv-time="${sw.time}"]`).click();await idle(C.page)}
  check('servidor · otro restaurante en el mismo servidor no ve esa reserva',(await st(C.page)).statuses.s3==='free');
  /* reinicio: la retención en memoria se pierde, la reserva confirmada sigue */
  await plan(L.page,'s2').click();await idle(L.page);await act(L.page,'hold').click();await phase(L.page,'holding');
  mock.restart();
  await fillForm(L.page,{name:'Tras reinicio',email:'r@example.com'});await phase(L.page,'expired');
  const sl=await st(L.page);
  check('servidor · reinicio: la retención perdida se dice «caducada» y no se reserva',sl.phase==='expired'&&mock.bookings().filter(x=>x.status==='confirmed').length===1,
    JSON.stringify({fase:sl.phase,aviso:sl.flash||'',error:sl.formError||'',confirmadas:mock.bookings().filter(x=>x.status==='confirmed').length,log:mock.log.slice(-4)}));
  await reread();
  await L.page.locator(`#reservations .rv-time[data-rv-time="${sw.time}"]`).click();await idle(L.page);
  check('servidor · reinicio: la reserva confirmada sigue ocupando su mesa',(await st(L.page)).statuses.s3==='busy');
  await act(W.page,'cancel').click();await phase(W.page,'selected');
  check('servidor · cancelar por referencia libera la mesa en el servidor',mock.bookings().find(x=>x.bookingRef===sw.booking.ref)?.status==='cancelled');
  await shot(W.page,'d-04-servidor.png');
  check('servidor · sin errores de JS en los tres navegadores',A.errors.length+B.errors.length+C.errors.length===0,[...A.errors,...B.errors,...C.errors].join(' | '));
  for(const d of [A,B,C])await d.ctx.close();
  await mock.close();fs.rmSync(store,{force:true});
}

/* ------------------------------------------------------------------ 9 · Studio → página → Preview → recarga; MAREA */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const TITLE='Mesas escritas en el Studio',NAME='Mesa 2 · rincón';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="reservations"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="reservations"]').click();
    await page.waitForSelector('#studio section.rvs-panel:not([hidden])');
  };
  await openPanel();
  check('Studio · la pestaña «Reservas» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="reservations"]').length===1));
  await page.locator(`#studio [data-rvs-path="${KEY}.enabled"]`).check();
  await ready(page);
  await page.locator(`#studio [data-rvs-path="${KEY}.title"]`).fill(TITLE);
  const card=page.locator('#studio details[data-rvs-table="s2"]');
  await card.locator('summary').click();
  const nameIn=card.locator('[data-rvs-table-field="1:name"]');await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  /* arrastrar una mesa en el plano pequeño */
  const before=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.tables`).find(t=>t.id==='s8').x,KEY);
  const mt=page.locator('#studio [data-rvs-mini="s8"]');await mt.scrollIntoViewIfNeeded();
  const bb=await mt.boundingBox();
  await page.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await page.mouse.down();
  await page.mouse.move(bb.x+bb.width/2+40,bb.y+bb.height/2,{steps:6});await page.mouse.up();
  await page.waitForFunction(([t,n])=>{const s=window.RestaurantReservations.state();return s.title===t&&s.tables.find(x=>x.id==='s2')?.name===n},[TITLE,NAME],{timeout:8000}).catch(()=>{});
  const after=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.tables`).find(t=>t.id==='s8').x,KEY);
  let s=await st(page);
  check('Studio · titular y nombre de una mesa llegan a la página',s.title===TITLE&&s.tables.find(x=>x.id==='s2')?.name===NAME,`«${s.title}»`);
  check('Studio · arrastrar una mesa en el plano pequeño la mueve en la configuración',after>before+2,`${before} → ${after}`);
  await mt.scrollIntoViewIfNeeded();await page.mouse.move(5,5);await sleep(300);await shot(page,'s-01-studio.png');
  /* «Ver en Reservas» */
  await card.locator('[data-rvs-show="s2"]').click();
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open')&&window.RestaurantReservations.state().open,null,{timeout:15000}).catch(()=>{});
  await idle(page);await sleep(300);
  s=await st(page);
  const ok2=s.open&&(s.selected==='s2'||s.statuses.s2!=='free');
  check('Studio → página · «Ver en Reservas» cierra el Studio y abre el diálogo con esa mesa',ok2&&(s.statuses.s2!=='free'||agree(s)),`${s.selected} · ${s.statuses.s2}`);
  await page.keyboard.press('Escape');
  /* Preview real */
  await openPanel();
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(t=>window.RestaurantReservations?.state().mounted&&window.RestaurantReservations.state().title===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv=await fr.evaluate(()=>{const s=window.RestaurantReservations?.state();return {child:document.documentElement.dataset.studioPreview||'',title:s?.title||'',name:s?.tables?.find(x=>x.id==='s2')?.name||''}});
    check('Studio → Preview real · el iframe hijo tiene las reservas con el titular y el nombre nuevos',pv.child==='child'&&pv.title===TITLE&&pv.name===NAME,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  s=await st(page);
  check('recarga tras «Guardado» · titular, nombre y posición siguen ahí',s.title===TITLE&&s.tables.find(x=>x.id==='s2')?.name===NAME&&
    await page.evaluate(([k,a])=>window.RestaurantStudioConfig.get(`${k}.tables`).find(t=>t.id==='s8').x===a,[KEY,after]));
  /* MAREA */
  await importable(page);
  await page.locator('#import-config').setInputFiles(PRESET).catch(async()=>{await sleep(500);await page.locator('#import-config').setInputFiles(PRESET)});
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  const mc=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.reservations;
  await page.waitForFunction(t=>window.RestaurantReservations?.state().mounted&&window.RestaurantReservations.state().title===t,mc.title,{timeout:15000}).catch(()=>{});
  await idle(page);
  s=await st(page);
  check('MAREA · el preset publica sus reservas: su titular, sus zonas y mesas, sin restos de LÚMINA',s.title===mc.title&&s.tables.length===mc.tables.length&&!s.tables.some(t=>t.id==='s1'));
  await page.evaluate(()=>window.scrollTo(0,0));
  await openDialog(page);
  await list(page,'p1').click();await idle(page);s=await st(page);
  check('MAREA · la mesa de primera línea enseña su foto de demostración',s.selected==='p1'&&/marea\/terraza\.webp$/.test(s.photo));
  await shot(page,'marea-01-escritorio.png');
  await list(page,'m1').click();await idle(page);
  await page.locator('#reservations [data-rv-view="3d"]').click();await sleep(1400);
  await shot(page,'marea-02-3d.png');
  check('Studio y MAREA · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}
{
  const ctx=await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:2});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await importable(page);
  await page.locator('#import-config').setInputFiles(PRESET).catch(()=>{});
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000}).catch(()=>{});
  await ready(page).catch(()=>{});
  const has=await page.evaluate(()=>!!window.RestaurantReservations?.state().mounted);
  if(has){
    await page.evaluate(()=>window.RestaurantReservations.open({table:'p1'}));await idle(page);await sleep(500);
    await shot(page,'marea-03-movil.png');
    const s=await st(page);
    check('MAREA · móvil: el diálogo abre con la mesa pedida',s.open&&s.selected==='p1');
  }else check('MAREA · móvil: reservas montadas tras importar',false);
  check('MAREA móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}


/* ------------------------------------------------------------------ 10 · rediseño: foto, tiempo, pasos, preferencias, zonas redondas */
{
  /* modelo: preferencias que salen del plano y corrección a mano */
  const s=M.normalize({...LUMINA_RESERVATIONS,enabled:true});
  const P=id=>M.prefsOf(s,s.tables.find(t=>t.id===id));
  check('modelo · preferencias del plano: Mesa 1 junto a la ventana y tranquila; barra; terraza al aire libre',
    P('s1').join()==='ventana,tranquila'&&P('b1').join()==='barra'&&P('t1').join()==='terraza'&&!P('s5').includes('ventana'),
    `s1=${P('s1')} b1=${P('b1')} t1=${P('t1')} s5=${P('s5')}`);
  const fixed=M.normalize({...LUMINA_RESERVATIONS,enabled:true,
    tables:LUMINA_RESERVATIONS.tables.map(t=>t.id==='s5'?{...t,tags:['ventana','nada']}:t.id==='s1'?{...t,notTags:['tranquila']}:t)});
  const F=id=>M.prefsOf(fixed,fixed.tables.find(t=>t.id===id));
  check('modelo · a mano manda: «tags» añade, «notTags» quita, lo desconocido se ignora',F('s5').includes('ventana')&&!F('s1').includes('tranquila')&&F('s1').includes('ventana'));
  const z=M.normalize({enabled:true,plan:{zones:[{id:'a',shape:'round'},{id:'b',shape:'hexagono'}]},tables:[{id:'m',zone:'a'}]});
  check('modelo · zonas redondas o rectangulares (otra forma → rectangular)',z.plan.zones[0].shape==='round'&&z.plan.zones[1].shape==='rect');
  const w=M.normalize({enabled:true,weather:{enabled:true,lat:'38,3452',lon:-0.481,endpoint:'http://inseguro'}}).weather,
    off=M.normalize({enabled:true,weather:{enabled:true,lat:200,lon:0}}).weather;
  check('modelo · tiempo: coordenadas con coma valen; sin coordenadas válidas no se enciende; sólo endpoint https',
    w.enabled&&w.lat===38.3452&&w.endpoint===''&&!off.enabled,JSON.stringify(w));
  const W=createRequire(import.meta.url)(path.join(ROOT,'class41-reservations-weather.js'));
  const fake=async()=>({ok:true,json:async()=>({hourly:{time:Array.from({length:24},(_,h)=>`2026-12-09T${String(h).padStart(2,'0')}:00`),
    temperature_2m:Array.from({length:24},(_,h)=>10+h/4),precipitation_probability:Array.from({length:24},(_,h)=>h>=20?80:0),
    weather_code:Array.from({length:24},(_,h)=>h>=20?63:1),wind_speed_10m:Array(24).fill(9)}})});
  const r=await W.forecast({lat:38.34,lon:-0.48,date:'2026-12-09',time:'21:30',fetchImpl:fake,now:DEMO_NOW});
  const far=await W.forecast({lat:38.34,lon:-0.48,date:'2027-01-20',time:'21:30',fetchImpl:fake,now:DEMO_NOW});
  check('tiempo · la hora elegida (21:30 → 21:00): temperatura, cielo y lluvia; más de 16 días → «aún no hay previsión»',
    r?.kind==='forecast'&&r.hour==='21:00'&&r.temp===15&&r.text==='Lluvia'&&r.rain===80&&far?.kind==='far',JSON.stringify(r));
  {/* MET Norway: horas UTC → la hora local pedida; símbolo → texto, icono y código WMO; m/s → km/h; alcance 9 días */
   const mf=async()=>({ok:true,json:async()=>metFake(new Date(2026,11,9,12),d=>d.getHours()>=20&&d.getDate()===9?{t:13.6,sym:'rain_night',mm:1.26}:{t:11,sym:'fair_day',mm:0})});
   W._cache.clear();
   const m=await W.forecast({provider:'met-norway',lat:38.34,lon:-0.48,date:'2026-12-09',time:'21:30',fetchImpl:mf,now:DEMO_NOW});
   const m2=await W.forecast({provider:'met-norway',lat:38.34,lon:-0.48,date:'2026-12-09',time:'13:00',fetchImpl:mf,now:DEMO_NOW});
   const mfar=await W.forecast({provider:'met-norway',lat:38.34,lon:-0.48,date:'2026-12-18',time:'21:30',fetchImpl:mf,now:DEMO_NOW});
   const nonet=await W.forecast({provider:'met-norway',lat:1,lon:1,date:'2026-12-09',time:'21:30',fetchImpl:async()=>({ok:false,status:429}),now:DEMO_NOW});
   check('tiempo · MET Norway: la hora local pedida, «Lluvia» (código 63, avisa en terraza), mm y viento en km/h; a 10 días «aún no»; si falla, nada',
     m?.kind==='forecast'&&m.provider==='met-norway'&&m.hour==='21:00'&&m.temp===14&&m.text==='Lluvia'&&m.code===63&&m.mm===1.3&&m.wind===9&&m.rain===null&&
     m2?.text==='Casi despejado'&&m2.code===1&&mfar?.kind==='far'&&nonet===null&&W.describeMet('heavyrainshowersandthunder_day').icon==='storm'&&W.source('met-norway').horizon===9,
     JSON.stringify({m,m2:m2?.text,mfar})) }
}
{
  const ctx=await demoClock(await browser.newContext({viewport:{width:1440,height:900}}));
  const page=await ctx.newPage();
  const asked=[];
  await page.route('**/api.open-meteo.com/**',route=>{
    const u=new URL(route.request().url());asked.push(u.search);
    const d=u.searchParams.get('start_date');
    route.fulfill({json:{hourly:{time:Array.from({length:24},(_,h)=>`${d}T${String(h).padStart(2,'0')}:00`),
      temperature_2m:Array.from({length:24},()=>14.4),precipitation_probability:Array.from({length:24},(_,h)=>h>=20?75:5),
      weather_code:Array.from({length:24},(_,h)=>h>=20?61:2),wind_speed_10m:Array(24).fill(11)}}});
  });
  const errors=await boot(page,{weather:false});
  /* este bloque prueba Open-Meteo, que hay que elegir (la de serie es MET Norway) */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.weather.provider`,'open-meteo'),KEY);await ready(page);
  check('tiempo · al cargar la página no se pide nada a Open-Meteo',asked.length===0);
  await openDialog(page);await idle(page);
  await page.waitForFunction(()=>['forecast','far','none'].includes(window.RestaurantReservations.state().weatherState),null,{timeout:10000}).catch(()=>{});
  let s=await st(page);
  check('cabecera · la foto del restaurante (DEMO) y los tres pasos, en el paso 1',/immersive-visit\/sala\.webp$/.test(s.cover)&&s.step===1&&
    await page.evaluate(()=>{const i=document.querySelector('#reservations .rv-cover img');return i.complete&&i.naturalWidth>0&&document.querySelectorAll('#reservations .rv-stepn').length===3}),s.cover);
  check('cabecera · el aviso de demo sigue diciendo SIMULADA, ahora como etiqueta',/SIMULADA/.test(s.notice)&&
    await page.evaluate(()=>document.querySelector('#reservations .rv-notice').getBoundingClientRect().height<40));
  check('tiempo · al abrir, la previsión de ese día y esa hora, sólo con las coordenadas del restaurante',
    s.weatherState==='forecast'&&s.weather?.temp===14&&asked.length>=1&&/latitude=38\.3452&longitude=-0\.4810/.test(asked[0])&&!/name|email|phone/i.test(asked.join()),
    `${s.weatherState} ${JSON.stringify(s.weather)} ${asked[0]||''}`);
  const credit=await page.evaluate(()=>{const a=document.querySelector('#reservations .rv-wx-src');return a&&/open-meteo\.com/.test(a.href)&&/Open-Meteo/.test(a.textContent)});
  check('tiempo · cita la fuente (Open-Meteo, enlace) y dice que es una previsión',credit&&/Previsión/.test(await page.locator('#reservations .rv-weather').textContent()));
  const late=await page.evaluate(()=>[...document.querySelectorAll('#reservations .rv-time')].map(b=>b.dataset.rvTime).find(t=>+t.slice(0,2)>=20));
  const early=await page.evaluate(()=>[...document.querySelectorAll('#reservations .rv-time')].map(b=>b.dataset.rvTime).find(t=>+t.slice(0,2)<20));
  if(early){await page.locator(`#reservations .rv-time[data-rv-time="${early}"]`).click();await idle(page)}
  await page.waitForFunction(()=>window.RestaurantReservations.state().weather?.rain===5,null,{timeout:8000}).catch(()=>{});
  const dry=(await st(page)).weather;
  if(late){await page.locator(`#reservations .rv-time[data-rv-time="${late}"]`).click();await idle(page)}
  await page.waitForFunction(()=>window.RestaurantReservations.state().weather?.rain===75,null,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('tiempo · cambiar la hora cambia la previsión (mediodía seco, noche con lluvia)',dry?.rain===5&&s.weather?.rain===75&&s.weather?.text==='Lluvia débil',`${early}:${dry?.rain} ${late}:${s.weather?.rain}`);
  await shot(page,'r-01-cabecera-tiempo.png');
  /* preferencias */
  check('preferencias · se ofrecen las cuatro que cumple alguna mesa',s.prefs.join()==='ventana,barra,tranquila,terraza'&&
    await page.locator('#reservations .rv-pref').count()===5,s.prefs.join());
  await page.locator('#reservations .rv-pref[data-rv-pref="ventana"]').click();await idle(page);
  s=await st(page);
  const marks=await page.evaluate(()=>({pref:[...document.querySelectorAll('#reservations .rv-ptable.is-pref')].map(b=>b.dataset.rvTable),
    no:document.querySelectorAll('#reservations .rv-ptable.is-nopref').length,first:document.querySelector('#reservations .rv-ltable')?.dataset.rvTable,
    tags:document.querySelector('#reservations .rv-ltable .rv-ltags')?.textContent||''}));
  check('preferencias · «Junto a la ventana» resalta esas mesas (plano) y las pone primero (lista), sin esconder las demás',
    s.pref==='ventana'&&marks.pref.includes('s1')&&!marks.pref.includes('t1')&&marks.no>0&&['s1','s2','s3','s4'].includes(marks.first)&&/ventana/i.test(marks.tags)&&s.visible.length===19,JSON.stringify(marks));
  await plan(page,'t2').click();await idle(page);
  s=await st(page);
  check('preferencias · una mesa sin esa preferencia se sigue pudiendo elegir',s.selected==='t2'&&s.step===2);
  check('tiempo · la ficha de una mesa de terraza avisa si a esa hora es probable la lluvia',s.terraceRain&&s.tags.join()==='terraza'&&
    /lluvia/i.test(await page.locator('#reservations .rv-card-wx').textContent()));
  await plan(page,'s1').click();await idle(page);
  s=await st(page);
  check('preferencias · la ficha dice qué cumple la mesa; en sala no hay aviso de lluvia',s.tags.join()==='ventana,tranquila'&&!s.terraceRain&&
    (await page.locator('#reservations .rv-card-tags').textContent()).includes('Junto a la ventana'));
  await shot(page,'r-02-preferencia-ventana.png');
  await page.locator('#reservations .rv-pref[data-rv-pref="any"]').click();await idle(page);
  check('preferencias · «Me da igual» quita el resalte',(await st(page)).pref==='any'&&await page.locator('#reservations .rv-ptable.is-nopref').count()===0);
  /* el plano entero se ve sin desplazar el diálogo (escritorio 1440×900) */
  const fit=await page.evaluate(()=>{const p=document.querySelector('#reservations .rv-plan').getBoundingClientRect(),sh=document.querySelector('#reservations .rv-sheet');
    return {bottom:Math.round(p.bottom),h:Math.round(p.height),vh:innerHeight,scroll:sh.scrollTop}});
  check('escritorio · con el diálogo arriba, el plano cabe hasta la terraza',fit.bottom<=fit.vh-10&&fit.h>=300,JSON.stringify(fit));
  /* zona redonda: en el plano (SVG) y en 3D */
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig,z=C.get(`${k}.plan.zones`).map(z=>z.id==='terraza'?{...z,shape:'round'}:z);C.set(`${k}.plan.zones`,z)},KEY);
  await ready(page);await idle(page);
  /* se espera a que el cambio llegue al plano: hasta entonces la vista 3D se vuelve a cerrar sola */
  await page.waitForFunction(()=>document.querySelector('#reservations .rv-z.is-round[data-rv-zone-shape="terraza"] ellipse'),null,{timeout:10000}).catch(()=>{});await idle(page);
  const round=await page.evaluate(()=>{const g=document.querySelector('#reservations .rv-z[data-rv-zone-shape="terraza"]');return !!g?.querySelector('ellipse')&&g.classList.contains('is-round')});
  await page.locator('#reservations [data-rv-view="3d"]').click();
  await page.waitForFunction(()=>window.RestaurantReservations.state().three.mounted,null,{timeout:10000}).catch(()=>{});
  await page.waitForFunction(()=>document.querySelector('#reservations .r3-zone[data-r3-zone="terraza"]'),null,{timeout:10000}).catch(()=>{});
  const round3d=await page.evaluate(()=>!!document.querySelector('#reservations .r3-zone.is-round[data-r3-zone="terraza"]'));
  check('zonas · una terraza redonda se dibuja redonda en el plano y en la vista 3D',round&&round3d);
  await page.locator('#reservations [data-rv-view="plan"]').click();
  /* sin coordenadas: sin tiempo y sin peticiones */
  const before=asked.length;
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.weather.enabled`,false),KEY);await ready(page);await idle(page);
  await page.locator('#reservations .rv-time').first().click();await idle(page);await sleep(400);
  s=await st(page);
  check('tiempo · apagado en el Studio: no se ve ni se pide',s.weatherState==='off'&&asked.length===before&&await page.locator('#reservations .rv-weather').isHidden());
  check('rediseño · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}
{
  /* móvil: la foto y el tiempo arriba, las preferencias deslizables, nada desborda */
  const ctx=await demoClock(await browser.newContext({...devices['iPhone 13'],deviceScaleFactor:2}));
  const page=await ctx.newPage();
  await page.route('**/api.open-meteo.com/**',route=>route.fulfill({status:503,body:'no'}));
  await page.route('**/api.met.no/**',route=>route.fulfill({status:503,body:'no'}));
  const errors=await boot(page,{weather:false});
  await page.locator('.reserve-open:visible').first().tap();
  await page.waitForFunction(()=>window.RestaurantReservations.state().open,null,{timeout:8000});await idle(page);
  await page.waitForFunction(()=>['none','far','forecast'].includes(window.RestaurantReservations.state().weatherState),null,{timeout:10000}).catch(()=>{});
  const m=await page.evaluate(()=>{const c=document.querySelector('#reservations .rv-cover').getBoundingClientRect(),pr=[...document.querySelectorAll('#reservations .rv-pref')].map(b=>b.getBoundingClientRect().height);
    return {coverW:Math.round(c.width),vw:innerWidth,pref:Math.min(...pr),doc:document.documentElement.scrollWidth<=innerWidth+1,wx:window.RestaurantReservations.state().weatherState}});
  check('móvil · la foto ocupa el ancho, preferencias de 44 px, nada desborda; si Open-Meteo falla no se ve el tiempo',
    m.coverW>=m.vw-40&&m.pref>=43&&m.doc&&m.wx==='none',JSON.stringify(m));
  await shot(page,'r-03-movil.png');
  check('móvil (rediseño) · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,MODE==='red'?'report.json':'report-local.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS41_RESERVATIONS_PASS':'CLASS41_RESERVATIONS_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

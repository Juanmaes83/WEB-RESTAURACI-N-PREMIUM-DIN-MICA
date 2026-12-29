/* CLASS 51 — STUDIO · SECCIONES AGRUPADAS · Playwright gate

   Qué demuestra, sobre el Studio real, en MÓVIL táctil (iPhone 13) y en ESCRITORIO:
     1. la barra de pestañas ocupa UNA fila (antes, de 5 a 8 filas y hasta 345 px en móvil);
     2. las pestañas siguen siendo los mismos botones: mismo número, mismo orden de
        `data-panel`, y pulsarlas cambia de panel como siempre;
     3. «Secciones» abre una hoja con TODAS las pestañas visibles, cada una una sola vez,
        en sus grupos; la sección actual va marcada;
     4. elegir en la hoja: abre ese panel, cierra la hoja y la pestaña activa queda a la vista;
     5. buscador: sin acentos («anatomia» encuentra «Anatomía»), Intro va a la primera; sin
        coincidencias lo dice;
     6. teclado: Escape cierra y el foco vuelve a «Secciones»; Tab no sale de la hoja;
     7. una pestaña oculta no sale en la hoja; una pestaña nueva sin grupo sale en «Más»;
     8. con los efectos despiertos, son las primeras pestañas de la barra y salen con «Motion» en «Efectos para tu web»,
        justo después de «Empezar», y «Más» no sale; dormidos, el orden de la barra no cambia;
     9. botones de la hoja de 44 px; nada desborda en horizontal; sin errores de JS.

   Uso:  node tests/class51-studio-nav-groups-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class51-studio-nav-groups-e2e.mjs
*/
import {chromium,devices} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class51-studio-nav-groups');fs.mkdirSync(OUT,{recursive:true});
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
/* el cargador no pregunta por los efectos en localhost: para verlos despiertos se entra por otro nombre */
const browser=await chromium.launch({args:['--host-resolver-rules=MAP nav.test 127.0.0.1']});
const AWAKE=local?BASE.replace(/localhost|127\.0\.0\.1/,'nav.test'):BASE;

async function run(label,opts){
  const ctx=await browser.newContext(opts);
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource|net::ERR/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept().catch(()=>{}));
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForFunction(()=>document.documentElement.dataset.studioNavGroups==='ready',null,{timeout:30000});
  /* los motores añaden sus pestañas al cargar: se espera a que el número deje de crecer */
  await page.waitForFunction(()=>new Promise(r=>{let last=-1,same=0;const t=setInterval(()=>{const n=document.querySelectorAll('#studio .studio-nav button[data-panel]').length;
    same=n===last?same+1:0;last=n;if(same>=6){clearInterval(t);r(true)}},250)}),null,{timeout:40000});
  const G=()=>page.evaluate(()=>window.RestaurantStudioNavGroups.state());
  const tabsNow=()=>page.evaluate(()=>[...document.querySelectorAll('#studio .studio-nav button[data-panel]')].filter(b=>!b.hidden&&getComputedStyle(b).display!=='none').map(b=>b.dataset.panel));

  /* 1 · una fila */
  const bar=await page.evaluate(()=>{const w=document.querySelector('#studio .snav'),bs=[...document.querySelectorAll('#studio .studio-nav button[data-panel]')].filter(b=>b.offsetParent);
    return {h:Math.round(w.getBoundingClientRect().height),rows:new Set(bs.map(b=>Math.round(b.offsetTop))).size,vh:innerHeight}});
  check(`${label} · la barra de pestañas ocupa una sola fila`,bar.rows===1&&bar.h<=64,JSON.stringify(bar));
  await page.mouse.move(2,2);await shot(page,label,'01-barra');

  /* 2 · las pestañas siguen siendo los mismos botones */
  const tabs=await tabsNow();
  check(`${label} · las pestañas siguen ahí (más de 25, sin repetir) y «Secciones» cuenta las visibles`,tabs.length>25&&new Set(tabs).size===tabs.length&&(await G()).count===tabs.length,`${tabs.length} pestañas`);
  await page.locator('#studio .studio-nav [data-panel="dishes"]').click();
  const viaTab=await page.evaluate(()=>({active:document.querySelector('#studio .studio-nav button.active')?.dataset.panel,shown:[...document.querySelectorAll('#studio .studio-panel')].filter(p=>!p.hidden).map(p=>p.dataset.panel)}));
  check(`${label} · pulsar una pestaña de la fila cambia de panel como siempre`,viaTab.active==='dishes'&&viaTab.shown.join()==='dishes',JSON.stringify(viaTab));

  /* 3 · la hoja: todas, una vez, en grupos */
  await page.locator('#studio .snav-all').click();
  await page.waitForFunction(()=>window.RestaurantStudioNavGroups.state().open,null,{timeout:5000});
  let g=await G();
  const inSheet=g.sheet.flatMap(x=>x.panels);
  const groups=Object.fromEntries(g.sheet.map(x=>[x.group,x.panels]));
  const exp=await page.evaluate(()=>window.RestaurantStudioNavGroups.state().sheet.length);
  check(`${label} · «Secciones» abre la hoja con TODAS las pestañas visibles, cada una una vez`,
    inSheet.length===tabs.length&&new Set(inSheet).size===inSheet.length&&tabs.every(t=>inSheet.includes(t)),`${inSheet.length}/${tabs.length} en ${exp} grupos`);
  check(`${label} · grupos con sentido: Empezar, Tu restaurante, Servicio, Escaparates, Ajustes`,
    groups.start?.includes('gallery')&&groups.brand?.includes('brand')&&groups.service?.includes('reservations')&&groups.engines?.includes('cellar')&&groups.settings?.includes('modules')&&!groups.other&&(groups.effects||[]).every(p=>p==='motion'),
    Object.entries(groups).map(([k,v])=>`${k}:${v.length}`).join(' '));
  const cur=await page.evaluate(()=>[...document.querySelectorAll('#studio .snav-go[aria-current="page"]')].map(b=>b.dataset.snavGo));
  const a11y=await page.evaluate(()=>{const s=document.querySelector('#studio .snav-sheet'),t=document.querySelector('#studio .snav-all');
    const go=[...s.querySelectorAll('.snav-go')].map(b=>b.getBoundingClientRect().height);
    return {role:s.getAttribute('role'),modal:s.getAttribute('aria-modal'),exp:t.getAttribute('aria-expanded'),min:Math.min(...go),trigger:Math.round(t.getBoundingClientRect().height),
      overflow:document.documentElement.scrollWidth>innerWidth+1}});
  check(`${label} · la sección actual va marcada; diálogo accesible; botones de 44 px; nada desborda`,
    cur.join()==='dishes'&&a11y.role==='dialog'&&a11y.modal==='true'&&a11y.exp==='true'&&a11y.min>=43.5&&a11y.trigger>=44&&!a11y.overflow,JSON.stringify(a11y));
  await shot(page,label,'02-hoja');

  /* 4 · elegir en la hoja */
  await page.locator('#studio .snav-go[data-snav-go="anatomy"]').scrollIntoViewIfNeeded();
  await page.locator('#studio .snav-go[data-snav-go="anatomy"]').click();
  // La barra se desplaza con scroll suave. Esperar al destino, también con movimiento reducido.
  await page.waitForFunction(()=>{
    const nav=document.querySelector('#studio .studio-nav');
    const tab=nav?.querySelector('[data-panel="anatomy"].active');
    if(!tab||window.RestaurantStudioNavGroups.state().open)return false;
    const n=nav.getBoundingClientRect(),r=tab.getBoundingClientRect();
    return r.width>0&&r.left>=n.left-1&&r.right<=n.right+1;
  },null,{timeout:5000});
  const picked=await page.evaluate(()=>{const b=document.querySelector('#studio .studio-nav [data-panel="anatomy"]'),n=document.querySelector('#studio .studio-nav').getBoundingClientRect(),r=b.getBoundingClientRect();
    return {active:b.classList.contains('active'),inView:r.left>=n.left-1&&r.right<=n.right+1,shown:[...document.querySelectorAll('#studio .studio-panel')].filter(p=>!p.hidden).map(p=>p.dataset.panel).join(),
      open:window.RestaurantStudioNavGroups.state().open,focus:document.activeElement?.dataset?.panel||''}});
  check(`${label} · elegir «Anatomía» en la hoja abre su panel, cierra la hoja y la pestaña queda a la vista`,
    picked.active&&picked.inView&&picked.shown==='anatomy'&&!picked.open,JSON.stringify(picked));
  await shot(page,label,'03-elegida');

  /* 5 · buscador */
  await page.locator('#studio .snav-all').click();
  await page.locator('#studio .snav-search').fill('bodega');
  g=await G();
  check(`${label} · buscar «bodega» deja sólo Bodega`,g.sheet.flatMap(x=>x.panels).join()==='cellar',JSON.stringify(g.sheet));
  await page.locator('#studio .snav-search').fill('xyz-nada');
  const none=await page.evaluate(()=>document.querySelector('#studio .snav-none')?.textContent||'');
  check(`${label} · sin coincidencias lo dice`,/ninguna/i.test(none),none);
  await page.locator('#studio .snav-search').fill('reservas');
  await page.locator('#studio .snav-search').press('Enter');
  await page.waitForFunction(()=>!window.RestaurantStudioNavGroups.state().open&&
    document.querySelector('#studio .studio-nav button.active')?.dataset.panel==='reservations',null,{timeout:5000});
  const viaEnter=await page.evaluate(()=>({active:document.querySelector('#studio .studio-nav button.active')?.dataset.panel,open:window.RestaurantStudioNavGroups.state().open}));
  check(`${label} · Intro en el buscador va a la primera coincidencia`,viaEnter.active==='reservations'&&!viaEnter.open,JSON.stringify(viaEnter));
  await page.locator('#studio .snav-all').click();
  /* el foco llega a la hoja un fotograma después de abrirla: se espera, o llegaría tarde y desharía el Tab de más abajo */
  await page.waitForFunction(()=>document.activeElement?.closest('#studio-sections'));
  await page.locator('#studio .snav-search').fill('anatomia');
  g=await G();
  check(`${label} · el buscador no distingue acentos («anatomia» → Anatomía)`,g.sheet.flatMap(x=>x.panels).includes('anatomy'),JSON.stringify(g.sheet));

  /* 6 · teclado */
  await page.locator('#studio .snav-search').fill('');
  await page.locator('#studio .snav-search').focus();
  await page.keyboard.press('Shift+Tab');
  const wrapped=await page.evaluate(()=>document.activeElement?.classList.contains('snav-go'));
  await page.keyboard.press('Escape');
  const esc=await page.evaluate(()=>({open:window.RestaurantStudioNavGroups.state().open,focus:document.activeElement?.classList.contains('snav-all'),studio:document.body.classList.contains('studio-open')}));
  check(`${label} · Tab no sale de la hoja; Escape la cierra, devuelve el foco a «Secciones» y no cierra el Studio`,wrapped&&!esc.open&&esc.focus&&esc.studio,JSON.stringify({wrapped,...esc}));

  /* con la hoja abierta llega una pestaña: el foco no se pierde */
  await page.locator('#studio .snav-all').click();
  await page.waitForTimeout(150);await page.locator('#studio .snav-go[data-snav-go="cellar"]').focus();
  const kept=await page.evaluate(async()=>{const b=document.createElement('button');b.dataset.panel='zz-tarde';b.textContent='Llega tarde';document.querySelector('#studio .studio-nav').append(b);
    await new Promise(r=>setTimeout(r,120));const f=document.activeElement?.dataset.snavGo||'';b.remove();return f});
  check(`${label} · una pestaña que llega con la hoja abierta no quita el foco`,kept==='cellar',kept);
  await page.keyboard.press('Escape');

  /* 7 · pestaña oculta y pestaña nueva sin grupo */
  /* «Motion» la vuelve a enseñar su gobernanza en cuanto se oculta: se prueba con una pestaña propia */
  await page.evaluate(()=>{const nav=document.querySelector('#studio .studio-nav');
    const h=document.createElement('button');h.dataset.panel='zz-oculta';h.textContent='Pestaña oculta';h.hidden=true;nav.append(h);
    const b=document.createElement('button');b.dataset.panel='zz-prueba';b.textContent='Pestaña nueva';nav.append(b)});
  await page.locator('#studio .snav-all').click();
  g=await G();
  const other=g.sheet.find(x=>x.group==='other')?.panels||[];
  check(`${label} · una pestaña oculta no sale; una nueva sin grupo sale en «Más»`,
    !g.sheet.flatMap(x=>x.panels).includes('zz-oculta')&&other.join()==='zz-prueba'&&g.count===tabs.length+1,JSON.stringify({other,count:g.count}));
  await page.keyboard.press('Escape');
  await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel^="zz-"]').forEach(b=>b.remove()));

  /* cerrar el Studio cierra la hoja */
  await page.locator('#studio .snav-all').click();
  await page.evaluate(()=>window.RestaurantStudioShell?.close?.()??document.querySelector('#studio .studio-close, #studio [data-close]')?.click());
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:8000}).catch(()=>{});
  check(`${label} · cerrar el Studio cierra también la hoja`,!(await G()).open);

  check(`${label} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}
async function shot(page,label,name){await page.screenshot({path:path.join(OUT,`${label==='móvil'?'m':'d'}-${name}.png`)})}

/* 8 · los efectos despiertos (la respuesta del servidor se simula): arriba, juntos y sin «Más» */
async function efectos(label,opts,corte=0){
  const ctx=await browser.newContext(opts),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/quotes',r=>r.fulfill({json:{status:200,ok:true,enabled:true}}));
  /* un corte de red de un instante al bajar una pieza no puede dejarla fuera hasta recargar (28/12) */
  let cut=0;if(corte)await page.route('**/carta-pop-studio.js*',r=>cut++<corte?r.abort('connectionreset'):r.fallback());
  await page.goto(`${AWAKE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  const tabs=t=>page.waitForFunction(()=>['hero-portada','momentos','carta-pop','carta-pantalla','katana','casa-abierta','archivo-etiquetas','services'].every(p=>document.querySelector(`#studio .studio-nav [data-panel="${p}"]`)),null,{timeout:t}).then(()=>true,()=>false);
  if(corte){
    const solo=await tabs(corte>1?6000:40000);
    if(corte>1)await page.evaluate(()=>document.querySelector('.studio-open').click());
    const ok=await tabs(40000);check(`${label} · corte de red de ${corte===1?'un instante: la pestaña llega sola':'dos intentos: llega al volver a abrir el Studio'}`,ok&&solo===(corte===1),JSON.stringify({cut,solo,ok}));
    await ctx.close();return;
  }
  await tabs(40000);
  await page.waitForTimeout(400);
  const bar=await page.evaluate(()=>{const n=document.querySelector('#studio .studio-nav'),r=n.getBoundingClientRect(),b=[...n.querySelectorAll('button[data-panel]')],h=b[0].getBoundingClientRect();return {first:b.slice(0,9).map(x=>x.dataset.panel).join(),seen:h.left>=r.left-1&&h.right<=r.right+1,rows:new Set(b.filter(x=>x.offsetParent).map(x=>Math.round(x.offsetTop))).size}});
  check(`${label} · efectos despiertos: son las primeras pestañas de la barra y se ven al abrir el Studio`,bar.first==='hero-portada,momentos,carta-pop,carta-pantalla,katana,casa-abierta,archivo-etiquetas,motion,gallery'&&bar.seen&&bar.rows===1,JSON.stringify(bar));
  /* en un equipo lento el deslizamiento suave dejaba la primera pestaña fuera de la vista: la vuelta al inicio es inmediata */
  const back=await page.evaluate(async()=>{const n=document.querySelector('#studio .studio-nav');n.scrollTo({left:300,behavior:'instant'});const from=n.scrollLeft;n.append(n.firstElementChild);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const h=n.querySelector('button[data-panel]');return {from:Math.round(from),first:h.dataset.panel,off:Math.round(n.getBoundingClientRect().left-h.getBoundingClientRect().left)}});
  check(`${label} · cuando llega un efecto, la barra vuelve al inicio de golpe`,back.from>200&&back.first==='hero-portada'&&back.off<=1,JSON.stringify(back));
  await shot(page,label,'04-barra-efectos');
  await page.locator('#studio .snav-all').click();
  const g=await page.evaluate(()=>window.RestaurantStudioNavGroups.state().sheet);
  const title=await page.evaluate(()=>document.querySelector('#studio [data-snav-group="effects"] h4')?.textContent||'');
  check(`${label} · efectos despiertos: «Efectos para tu web» va justo después de «Empezar», con los tres y «Motion», y «Más» no sale`,
    g[0]?.group==='start'&&g[1]?.group==='effects'&&g[1].panels.join()==='hero-portada,momentos,carta-pop,carta-pantalla,katana,casa-abierta,archivo-etiquetas,motion'&&title==='Efectos para tu web'&&!g.some(x=>x.group==='other'),JSON.stringify(g.slice(0,2)));
  const hints=await page.evaluate(()=>[...document.querySelectorAll('#studio [data-snav-group="effects"] .snav-hint')].map(n=>n.textContent.trim().length));
  await page.locator('#studio .snav-search').fill('horario');
  const byHint=await page.evaluate(()=>window.RestaurantStudioNavGroups.state().sheet.flatMap(x=>x.panels).join());
  await page.locator('#studio .snav-search').fill('');
  check(`${label} · cada efecto dice qué es, y se encuentra buscando por esa frase`,hints.length===8&&hints.every(n=>n>10)&&byHint==='momentos',JSON.stringify({hints,byHint}));
  await shot(page,label,'04-efectos');
  await page.locator('#studio .snav-go[data-snav-go="momentos"]').click();
  const shown=await page.evaluate(()=>[...document.querySelectorAll('#studio .studio-panel')].filter(p=>!p.hidden).map(p=>p.dataset.panel).join());
  check(`${label} · «Momentos» se abre desde su grupo, sin errores de JS`,shown==='momentos'&&!errors.length,JSON.stringify({shown,errors}));
  await ctx.close();
}

await run('móvil',{...devices['iPhone 13']});
await run('escritorio',{viewport:{width:1440,height:900}});
await efectos('móvil',{...devices['iPhone 13']});
await efectos('escritorio',{viewport:{width:1440,height:900}});
await efectos('móvil',{...devices['iPhone 13']},1);
await efectos('móvil',{...devices['iPhone 13']},2);

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,MODE==='red'?'report.json':'report-local.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS51_STUDIO_NAV_PASS':'CLASS51_STUDIO_NAV_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

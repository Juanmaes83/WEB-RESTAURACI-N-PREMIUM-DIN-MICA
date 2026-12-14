/* CLASS 52 — Del obrador al horno · prueba e2e
   Apagado por defecto (sin DOM ni descargas) → publicado: recorrido con el scroll en cinco etapas,
   planos que se funden, producto que se dora con el scroll, calor y vapor sólo cuando tocan,
   fotos sólo del producto elegido, raíl de etapas, Pedido (plato de la carta y pizza de Pizza
   Slice Orbit por su id), movimiento reducido, móvil, Studio y apagado.
   Con red:             node tests/class52-oven-journey-e2e.mjs
   Con recursos locales: node --import ./tests/support/local-resources.mjs tests/class52-oven-journey-e2e.mjs */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class52-oven-journey');fs.mkdirSync(OUT,{recursive:true});
const {server,url:BASE}=await startServer(0);
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
const checks=[];
const check=(n,ok,d='')=>{checks.push({n,ok:!!ok});console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const norm=s=>String(s||'').replace(/[\u00a0\u202f]/g,' ');
const KEY='modules.ovenJourney';

const browser=await chromium.launch();
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  const requested=[];page.on('request',r=>{if(/oven-journey|class52/.test(r.url()))requested.push(r.url())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.waitForTimeout(1200);

  /* 1 · apagado por defecto */
  const off=await page.evaluate(()=>({sec:!!document.getElementById('oven-journey'),api:!!window.RestaurantOvenJourney,enabled:window.RestaurantStudioConfig.get('modules.ovenJourney.enabled')}));
  check('apagado · por defecto no hay sección, ni motor, ni descargas',!off.sec&&!off.api&&off.enabled===false&&requested.length===0,JSON.stringify({...off,requested:requested.length}));

  /* 2 · publicar */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  await page.waitForFunction(()=>window.RestaurantOvenJourney?.state().mounted,null,{timeout:20000});
  const st0=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('publicar · la sección aparece con 4 productos y 5 etapas en el raíl',st0.picker.join()==='pizza,pan,croissant,lasana'&&st0.rail===5,JSON.stringify({picker:st0.picker,rail:st0.rail}));
  check('carga diferida · sin acercarse a la sección no se pide ninguna foto',!st0.near&&st0.loaded.length===0&&!requested.some(u=>/\.webp/.test(u)),JSON.stringify(st0.loaded));
  check('demostración · avisa de que las imágenes son de demostración',st0.demo===true);

  /* el sitio recoloca el scroll tras cargar: repetir hasta que la sección esté cerca */
  const reach=async()=>page.waitForFunction(()=>{if(window.RestaurantOvenJourney.state().near)return true;document.getElementById('oven-journey').scrollIntoView();return false},null,{timeout:20000,polling:400});
  await reach();
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().src.raw&&window.RestaurantOvenJourney.state().src.baked,null,{timeout:20000});
  const st1=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('fotos · sólo las del producto elegido y las tres escenas comunes',st1.loaded.length===6&&st1.loaded.every(k=>/^scene:|^pizza:/.test(k)),st1.loaded.join(', '));

  /* 3 · la línea de tiempo (sin depender de la velocidad del scroll) */
  const at=async p=>{await page.evaluate(p=>window.RestaurantOvenJourney.paintAt(p),p);await page.waitForTimeout(120);return page.evaluate(()=>window.RestaurantOvenJourney.state())};
  let s=await at(.3);
  check('etapa 1 · ingredientes: su foto a pantalla completa y el producto aún no está',s.stage==='ingredientes'&&s.layers.ingredientes>.99&&s.layers.mesa<.01,JSON.stringify(s.layers));
  s=await at(1.5);
  check('etapa 2 · preparación: la mesa, el producto crudo, sin calor',s.stage==='preparacion'&&s.layers.mesa>.99&&s.bake<.01&&s.glow<.01&&s.heat===0,JSON.stringify({l:s.layers,bake:s.bake}));
  s=await at(2.5);
  check('etapa 3 · al horno: la boca del horno y su luz empiezan',s.stage==='entrada'&&s.layers.boca>.99&&s.glow>.1&&s.bake<.01,JSON.stringify({l:s.layers,glow:s.glow}));
  s=await at(3.5);
  await page.waitForTimeout(300);
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('etapa 4 · horneado: interior del horno, a medio dorar, con calor y bucle activo',s.stage==='horneado'&&s.layers.interior>.99&&s.bake>.35&&s.bake<.75&&s.heat>1&&s.looping,JSON.stringify({bake:s.bake,heat:s.heat,looping:s.looping}));
  check('etapa 4 · el título dice temperatura y tiempo del producto',norm(s.card.title)==='450 °C · 90 s',s.card.title);
  await page.screenshot({path:path.join(OUT,'01-horneado.png')});
  s=await at(4.6);
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().particles>10,null,{timeout:5000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('etapa 5 · sale humeante: horneado del todo, vapor en marcha y el pedido a la vista',s.stage==='salida'&&s.bake>.99&&s.steam>.5&&s.particles>10&&s.order.on&&s.heat===0,JSON.stringify({bake:s.bake,steam:s.steam,particles:s.particles,order:s.order.on}));
  await page.screenshot({path:path.join(OUT,'02-salida.png')});

  /* 4 · el scroll real manda y el raíl lleva a cada etapa */
  await page.evaluate(()=>window.RestaurantOvenJourney.paintAt(null));
  await page.evaluate(()=>{const e=document.getElementById('oven-journey'),r=e.getBoundingClientRect(),run=r.height-innerHeight;window.scrollTo({top:scrollY+r.top+run*3.5/5,behavior:'instant'})});
  /* el desplazamiento puede ir suavizado: esperar a que el progreso llegue, no sólo a la etapa */
  await page.waitForFunction(()=>Math.abs(window.RestaurantOvenJourney.state().progress-3.5)<.12,null,{timeout:8000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('scroll · bajar hasta el 70 % del tramo deja el producto horneándose',s.stage==='horneado'&&Math.abs(s.progress-3.5)<.12,`p=${s.progress.toFixed(2)} · ${s.stage}`);
  await page.locator('#oven-journey [data-ovj-step="1"]').click();
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().stage==='preparacion',null,{timeout:8000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('raíl · «Preparación» lleva el scroll a esa etapa y la marca',s.stage==='preparacion'&&await page.evaluate(()=>document.querySelector('#oven-journey [data-ovj-step="1"]').getAttribute('aria-current')==='step'),`${s.stage} p=${s.progress.toFixed(2)}`);

  /* 5 · cambiar de producto: sólo se piden sus fotos y sus textos cambian */
  await page.locator('#oven-journey [data-ovj-product="pan"]').click();
  await page.waitForFunction(()=>/pan-crudo/.test(window.RestaurantOvenJourney.state().src.raw),null,{timeout:10000}).catch(()=>{});
  s=await at(3.5);
  check('producto · «Hogaza» cambia los recortes, la foto de ingredientes y el título del horneado',/pan-crudo/.test(s.src.raw)&&/pan-horneado/.test(s.src.baked)&&/pan-ingredientes/.test(s.src.ingredientes)&&norm(s.card.title)==='240 °C · 45 min',JSON.stringify({src:s.src,t:s.card.title}));
  check('producto · el selector es un grupo de radio con el elegido marcado',await page.evaluate(()=>document.querySelector('#oven-journey .ovj-picker').getAttribute('role')==='radiogroup'&&document.querySelector('[data-ovj-product="pan"]').getAttribute('aria-checked')==='true'));
  await page.locator('#oven-journey [data-ovj-product="pan"]').focus();
  await page.keyboard.press('ArrowRight');
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('teclado · la flecha pasa al producto siguiente',s.product==='croissant',s.product);
  await page.evaluate(()=>window.RestaurantOvenJourney.select('pan'));

  /* 6 · Pedido (Class 32): plato de la carta y pizza de Pizza Slice Orbit, por su id */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().mounted,null,{timeout:20000});
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().order.reason==='noDish'&&/carta/.test(document.querySelector('#oven-journey .ovj-status').textContent),null,{timeout:8000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('pedido · sin plato de la carta, «Añadir» explica que no está en la carta',s.order.reason==='noDish'&&!s.order.ok&&/carta/.test(s.order.status),JSON.stringify(s.order));
  await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,d=JSON.parse(JSON.stringify(C.get('dishes')));
    d.push({...JSON.parse(JSON.stringify(d[0])),id:'hogaza-masa-madre',name:'Hogaza de masa madre',price:'6,50',enabled:true});
    C.set('dishes',d);
    const p=JSON.parse(JSON.stringify(C.get('modules.ovenJourney.products')));p[1].dishId='hogaza-masa-madre';C.set('modules.ovenJourney.products',p);
  });
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().order.ok,null,{timeout:8000}).catch(()=>{});
  s=await at(4.6);
  check('pedido · con su plato de la carta muestra el precio con «€» y se puede añadir',s.order.ok&&norm(s.order.text)==='6,50 €'&&s.order.dish==='hogaza-masa-madre',JSON.stringify(s.order));
  await page.locator('#oven-journey [data-ovj-act="add"]').click();
  await page.waitForTimeout(300);
  const bag=await page.evaluate(()=>window.RestaurantOrder.state());
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('pedido · «Añadir al pedido» mete el plato en la bolsa por su id y lo anuncia',bag.count===1&&JSON.stringify(bag).includes('hogaza-masa-madre')&&/Añadido/.test(s.order.status),`${bag.count} · ${s.order.status}`);
  await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,l=JSON.parse(JSON.stringify(C.get('pizzaSliceOrbit.products')||[]));
    const i=l.findIndex(p=>p.id==='margarita');if(i>=0){l[i].price='11'}C.set('pizzaSliceOrbit.products',l);
    const p=JSON.parse(JSON.stringify(C.get('modules.ovenJourney.products')));p[0].dishId='margarita';C.set('modules.ovenJourney.products',p);
  });
  await page.evaluate(()=>window.RestaurantOvenJourney.select('pizza'));
  await page.waitForFunction(()=>window.RestaurantOvenJourney.state().order.dish==='margarita'&&window.RestaurantOvenJourney.state().order.ok,null,{timeout:8000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('pedido · una pizza de Pizza Slice Orbit también se pide por su id (margarita · 11,00 €)',s.order.ok&&s.order.dish==='margarita'&&norm(s.order.text)==='11,00 €',JSON.stringify(s.order));
  await page.evaluate(()=>{window.RestaurantOrder.clear?.();window.RestaurantOrder.close?.()});

  /* 7 · fuera de pantalla no corre nada */
  await page.evaluate(()=>{window.RestaurantOvenJourney.paintAt(null);window.scrollTo(0,0)});
  await page.waitForTimeout(700);
  s=await page.evaluate(()=>window.RestaurantOvenJourney.state());
  check('rendimiento · con la sección fuera de la vista el bucle de calor y vapor está parado',!s.visible&&!s.looping&&s.particles===0,JSON.stringify({visible:s.visible,looping:s.looping,particles:s.particles}));

  /* 8 · Studio «Horno» */
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="oven-journey"]',{state:'attached',timeout:20000});
  await page.evaluate(()=>document.querySelector('#studio .studio-nav [data-panel="oven-journey"]').click());
  await page.waitForSelector('#studio section.ovjs-panel:not([hidden])',{timeout:10000});
  const studio=await page.evaluate(()=>({cards:document.querySelectorAll('#studio [data-ovjs-product]').length,stages:document.querySelectorAll('#studio [data-ovjs-stage]').length,
    scenes:document.querySelectorAll('#studio [data-ovjs-scenes] .ovjs-media').length,ready:document.querySelector('#studio [data-ovjs-ready]')?.textContent||''}));
  check('Studio · panel «Horno» con 4 productos, 5 etapas y 3 escenas',studio.cards===4&&studio.stages===5&&studio.scenes===3&&/Publicado con 4/.test(studio.ready),JSON.stringify(studio));
  const temp=page.locator('#studio [data-ovjs-product-field="1:temp"]');
  /* abrir la ficha como lo haría una persona y esperar a que el campo se vea */
  await page.locator('#studio details[data-ovjs-product="pan"] > summary').click();
  await temp.waitFor({state:'visible',timeout:10000});
  await page.waitForTimeout(300);
  const kept=await temp.isVisible();
  check('Studio · una ficha abierta sigue abierta cuando el panel se vuelve a pintar',kept&&await page.evaluate(()=>{window.RestaurantOvenJourneyStudio.render();return document.querySelector('#studio details[data-ovjs-product="pan"]').open}));
  await temp.fill('250 °C');await temp.dispatchEvent('change');
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.ovenJourney.products')[1].temp==='250 °C',null,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>window.RestaurantOvenJourney.select('pan'));
  s=await at(3.5);
  check('Studio · cambiar la temperatura de la hogaza se ve en su etapa de horneado',norm(s.card.title)==='250 °C · 45 min',s.card.title);
  await page.evaluate(()=>window.RestaurantStudioShell?.close?.()||document.getElementById('studio-close')?.click());
  await page.waitForTimeout(600);

  /* 9 · movimiento reducido */
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(400);
  await reach().catch(()=>{});
  await page.waitForTimeout(500);
  const red=await page.evaluate(()=>{const e=document.getElementById('oven-journey');return {cls:e.classList.contains('is-reduced'),steps:e.querySelectorAll('.ovj-all-step').length,imgs:[...e.querySelectorAll('.ovj-all-step img')].filter(i=>i.getAttribute('src')).length,
    sticky:getComputedStyle(e.querySelector('.ovj-sticky')).position,looping:window.RestaurantOvenJourney.state().looping}});
  check('movimiento reducido · sin sticky ni bucle: las cinco etapas en lista, con sus fotos',red.cls&&red.steps===5&&red.imgs>=8&&red.sticky!=='sticky'&&!red.looping,JSON.stringify(red));
  await page.screenshot({path:path.join(OUT,'03-reducido.png'),fullPage:false});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(300);

  /* 10 · móvil: el producto no queda tapado por la tarjeta de texto */
  const mob=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const mp=await mob.newPage();
  mp.on('pageerror',e=>errors.push(`[móvil] ${e.message}`));
  await mp.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await mp.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await mp.evaluate(()=>window.RestaurantStudioConfig.set('modules.ovenJourney.enabled',true));
  await mp.waitForFunction(()=>window.RestaurantOvenJourney?.state().mounted,null,{timeout:20000});
  await mp.waitForFunction(()=>{if(window.RestaurantOvenJourney.state().near)return true;document.getElementById('oven-journey').scrollIntoView();return false},null,{timeout:20000,polling:400});
  await mp.waitForFunction(()=>window.RestaurantOvenJourney.state().src.raw,null,{timeout:20000});
  await mp.evaluate(()=>{const e=document.getElementById('oven-journey'),r=e.getBoundingClientRect(),run=r.height-innerHeight;window.scrollTo(0,scrollY+r.top+run*3.5/5)});
  await mp.waitForTimeout(900);
  const geo=await mp.evaluate(()=>{const p=document.querySelector('#oven-journey .ovj-product').getBoundingClientRect(),c=document.querySelector('#oven-journey .ovj-card').getBoundingClientRect();
    return {pTop:Math.round(p.top),pBottom:Math.round(p.bottom),cTop:Math.round(c.top),overlap:Math.max(0,Math.round(p.bottom-c.top)),h:Math.round(p.height),rail:getComputedStyle(document.querySelector('#oven-journey .ovj-rail')).display,stage:window.RestaurantOvenJourney.state().stage}});
  check('móvil · en el horneado el producto queda sobre la tarjeta (solape ≤ 12 % de su alto) y sin raíl',geo.stage==='horneado'&&geo.overlap<=geo.h*.12&&geo.rail==='none',JSON.stringify(geo));
  await mp.screenshot({path:path.join(OUT,'04-movil.png')});
  await mob.close();

  /* 11 · apagar */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.getElementById('oven-journey'),null,{timeout:8000}).catch(()=>{});
  const gone=await page.evaluate(()=>({sec:!!document.getElementById('oven-journey'),ds:document.documentElement.dataset.ovenJourney||'',st:window.RestaurantOvenJourney.state().mounted}));
  check('apagar · la sección y sus marcas desaparecen',!gone.sec&&!gone.ds&&!gone.st,JSON.stringify(gone));
  check('cero errores de JavaScript',errors.length===0,errors.join(' | '));
  await ctx.close();
}finally{
  await browser.close();server.close();
}
const passed=checks.filter(c=>c.ok).length;
console.log(`\nclass52 del obrador al horno (${MODE}): ${passed} PASS · ${checks.length-passed} FAIL`);
process.exit(passed===checks.length?0:1);

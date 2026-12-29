/* CLASS 53 — Del asador al rollo · prueba e2e
   Apagado por defecto (sin DOM ni descargas) → publicado: recorrido con el scroll en seis etapas,
   el cono gira (bucle sólo en el asador y con la sección a la vista) y está sobre el espetón,
   cuchillo y virutas en el corte, pan, relleno, salsas elegibles que se dibujan, cierre, Pedido
   (plato de la carta + pan × carne como UNA variante + salsas como extras), selector de carne, movimiento reducido, móvil,
   Studio y apagado.
   Con red:             node tests/class53-doner-journey-e2e.mjs
   Con recursos locales: node --import ./tests/support/local-resources.mjs tests/class53-doner-journey-e2e.mjs */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class53-doner-journey');fs.mkdirSync(OUT,{recursive:true});
const {server,url:BASE}=await startServer(0);
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
const checks=[];
const check=(n,ok,d='')=>{checks.push({n,ok:!!ok});console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const norm=s=>String(s||'').replace(/[  ]/g,' ');
const KEY='modules.doner';

const browser=await chromium.launch();
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  const requested=[];page.on('request',r=>{if(/assets\/kebab|class53/.test(r.url()))requested.push(r.url())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.waitForTimeout(1200);
  const st=()=>page.evaluate(()=>window.RestaurantDonerJourney.state());

  /* 1 · apagado por defecto */
  const off=await page.evaluate(()=>({sec:!!document.getElementById('doner-journey'),api:!!window.RestaurantDonerJourney,enabled:window.RestaurantStudioConfig.get('modules.doner.enabled')}));
  check('apagado · por defecto no hay sección, ni motor, ni descargas',!off.sec&&!off.api&&off.enabled===false&&requested.length===0,JSON.stringify({...off,requested:requested.length}));

  /* 2 · publicar */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  await page.waitForFunction(()=>window.RestaurantDonerJourney?.state().mounted,null,{timeout:20000});
  const s0=await st();
  check('publicar · la sección aparece con 2 panes y 6 etapas en el raíl',s0.picker.join()==='pita,durum'&&s0.rail===6,JSON.stringify({picker:s0.picker,rail:s0.rail}));
  check('carga diferida · sin acercarse a la sección no se pide ninguna foto',!s0.near&&s0.loaded.length===0&&!requested.some(u=>/\.webp/.test(u)),JSON.stringify(s0.loaded));
  check('demostración · avisa de que las imágenes son de demostración',s0.demo===true);

  const reach=async()=>page.waitForFunction(()=>{if(window.RestaurantDonerJourney.state().near)return true;document.getElementById('doner-journey').scrollIntoView();return false},null,{timeout:20000,polling:400});
  await reach();
  await page.waitForFunction(()=>{const s=window.RestaurantDonerJourney.state();return s.src.open&&s.src.closed&&s.cone.tex},null,{timeout:20000});
  const s1=await st();
  check('fotos · las comunes y sólo el pan elegido (nada del dürüm)',s1.loaded.length===11&&!s1.loaded.some(k=>/^durum:/.test(k))&&s1.loaded.includes('pita:abierto'),s1.loaded.join(', '));

  /* 3 · la línea de tiempo (sin depender de la velocidad del scroll) */
  await page.evaluate(()=>{const e=document.getElementById('doner-journey');window.scrollTo(0,e.getBoundingClientRect().top+scrollY+innerHeight)});
  await page.waitForTimeout(500);
  const at=async p=>{await page.evaluate(p=>window.RestaurantDonerJourney.paintAt(p),p);await page.waitForTimeout(150);return st()};
  let s=await at(.5);
  const o1=s.cone.offset;await page.waitForTimeout(500);s=await st();
  check('etapa 1 · asador: el cono está a la vista y GIRA con el tiempo (bucle activo)',s.stage==='asador'&&s.scenes.asador>.99&&s.cone.opacity>.99&&s.looping&&s.cone.offset!==o1&&s.knife===0,JSON.stringify({o1,o2:s.cone.offset,looping:s.looping}));
  const geo=await page.evaluate(()=>{const c=document.querySelector('#doner-journey .dnj-cone').getBoundingClientRect(),sc=document.querySelector('#doner-journey [data-dnj-scene="asador"]').getBoundingClientRect(),sp=window.RestaurantDonerModel.normalize(window.RestaurantStudioConfig.get('modules.doner')).spit;
    return {cx:(c.left+c.width/2-sc.left)/sc.width,top:(c.top-sc.top)/sc.height,spx:sp.x,spt:sp.top}});
  check('etapa 1 · el cono está sobre el espetón de la foto (centro y alto registrados)',Math.abs(geo.cx-geo.spx)<.004&&Math.abs(geo.top-geo.spt)<.004,JSON.stringify(geo));
  await page.screenshot({path:path.join(OUT,'01-asador.png')});
  s=await at(1.45);
  check('etapa 2 · corte: cuchillo a la vista y virutas cayendo',s.stage==='corte'&&s.knife>.9&&s.shavings>=2,JSON.stringify({knife:s.knife,shavings:s.shavings}));
  await page.screenshot({path:path.join(OUT,'02-corte.png')});
  s=await at(2.6);
  check('etapa 3 · pan: encimera, pan abierto, cono y cuchillo fuera y el giro parado',s.stage==='pan'&&s.scenes.encimera>.99&&s.bread.opacity>.99&&s.bread.open>.99&&s.cone.opacity<.01&&s.knife<.01&&!s.looping,JSON.stringify({bread:s.bread,looping:s.looping}));
  s=await at(3.95);
  check('etapa 4 · relleno: la carne y los cuatro ingredientes ya están en el pan',s.stage==='relleno'&&s.fillings.length===5&&s.fillings.every(f=>f.opacity>.99&&f.src),JSON.stringify(s.fillings));
  check('etapa 4 · el texto nombra la ensalada',s.card.text==='Lechuga, tomate, cebolla y lombarda.',s.card.text);
  s=await at(4.97);
  check('etapa 5 · salsas: las dos marcadas se dibujan del todo y se pueden elegir',s.stage==='salsas'&&s.sauces.drawn.length===2&&s.sauces.drawn.every(d=>d.draw>.99)&&s.sauces.chips,JSON.stringify(s.sauces));
  check('etapa 5 · el texto nombra las salsas elegidas',s.card.text==='Salsa de yogur y salsa picante.',s.card.text);
  await page.screenshot({path:path.join(OUT,'03-salsas.png')});
  await page.locator('#doner-journey [data-dnj-sauce="picante"]').click();
  await page.locator('#doner-journey [data-dnj-sauce="tahini"]').click();
  s=await at(4.97);
  const pressed=await page.evaluate(()=>[...document.querySelectorAll('#doner-journey [data-dnj-sauce]')].map(b=>`${b.dataset.dnjSauce}:${b.getAttribute('aria-pressed')}`).join());
  check('salsas · quitar picante y poner tahini cambia el dibujo, el texto y los botones',s.sauces.chosen.join()==='yogur,tahini'&&s.sauces.drawn.map(d=>d.id).join()==='yogur,tahini'&&s.card.text==='Salsa de yogur y tahini.'&&pressed==='yogur:true,picante:false,tahini:true',JSON.stringify({c:s.sauces.chosen,t:s.card.text,pressed}));
  s=await at(5.8);
  check('etapa 6 · cierre: pan cerrado, relleno y salsas fuera y el pedido a la vista',s.stage==='cierre'&&s.bread.closed>.99&&s.bread.open<.01&&s.fillings.every(f=>f.opacity<.01)&&s.order.on,JSON.stringify({bread:s.bread,order:s.order.on}));
  await page.screenshot({path:path.join(OUT,'04-cierre.png')});

  /* 4 · el scroll real manda y el raíl lleva a cada etapa */
  await page.evaluate(()=>window.RestaurantDonerJourney.paintAt(null));
  await page.evaluate(()=>{const e=document.getElementById('doner-journey'),r=e.getBoundingClientRect(),run=r.height-innerHeight;window.scrollTo({top:scrollY+r.top+run*3.5/6,behavior:'instant'})});
  await page.waitForFunction(()=>Math.abs(window.RestaurantDonerJourney.state().progress-3.5)<.12,null,{timeout:8000}).catch(()=>{});
  s=await st();
  check('scroll · bajar al 58 % del tramo deja el kebab en el relleno',s.stage==='relleno'&&Math.abs(s.progress-3.5)<.12,`p=${s.progress.toFixed(2)} · ${s.stage}`);
  await page.locator('#doner-journey [data-dnj-step="1"]').click();
  await page.waitForFunction(()=>window.RestaurantDonerJourney.state().stage==='corte',null,{timeout:8000}).catch(()=>{});
  s=await st();
  check('raíl · «El corte» lleva el scroll a esa etapa y la marca',s.stage==='corte'&&await page.evaluate(()=>document.querySelector('#doner-journey [data-dnj-step="1"]').getAttribute('aria-current')==='step'),`${s.stage} p=${s.progress.toFixed(2)}`);

  /* 5 · cambiar de pan */
  await page.locator('#doner-journey [data-dnj-product="durum"]').click();
  await page.waitForFunction(()=>/durum-abierto/.test(window.RestaurantDonerJourney.state().src.open),null,{timeout:10000}).catch(()=>{});
  s=await at(5.8);
  check('pan · «Dürüm» cambia los recortes y el título del cierre',/durum-abierto/.test(s.src.open)&&/durum-cerrado/.test(s.src.closed)&&s.card.title==='Dürüm enrollado',JSON.stringify({src:s.src,t:s.card.title}));
  await page.locator('#doner-journey [data-dnj-product="durum"]').focus();
  await page.keyboard.press('ArrowRight');
  s=await st();
  check('teclado · el selector es un grupo de radio y la flecha pasa al otro pan',s.product==='pita'&&await page.evaluate(()=>document.querySelector('#doner-journey .dnj-picker').getAttribute('role')==='radiogroup'&&document.querySelector('[data-dnj-product="pita"]').getAttribute('aria-checked')==='true'),s.product);

  /* 5b · la carne: segundo selector (pollo, ternera, mixto) */
  s=await at(3.5);
  check('carne · segundo selector con 3 carnes, pollo marcada y nombrada en el relleno',s.meats.join()==='pollo,ternera,mixto'&&!s.meatsHidden&&s.meat==='pollo'&&s.card.title==='Pollo y ensalada'&&await page.evaluate(()=>document.querySelector('#doner-journey .dnj-meats').getAttribute('role')==='radiogroup'),JSON.stringify({m:s.meats,meat:s.meat,t:s.card.title}));
  const tonePollo=s.coneFilter;
  await page.locator('#doner-journey [data-dnj-meat="ternera"]').click();
  s=await at(3.5);
  const s0b=await at(.5);
  check('carne · «Ternera» cambia el título del relleno y el tono del cono',s.meat==='ternera'&&s.card.title==='Ternera y ensalada'&&s0b.coneFilter!==tonePollo&&/brightness\(0\.9/.test(s0b.coneFilter),JSON.stringify({t:s.card.title,pollo:tonePollo,ternera:s0b.coneFilter}));
  await page.locator('#doner-journey [data-dnj-meat="ternera"]').focus();
  await page.keyboard.press('ArrowRight');
  s=await st();
  check('teclado · la flecha pasa a la carne siguiente sin tocar el pan',s.meat==='mixto'&&s.product==='pita',JSON.stringify({meat:s.meat,p:s.product}));
  await page.evaluate(()=>window.RestaurantDonerJourney.meat('pollo'));

  /* 6 · Pedido (Class 32): cada pan × carne es UNA variante del plato; salsas como extras */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().mounted,null,{timeout:20000});
  await page.waitForFunction(()=>window.RestaurantDonerJourney.state().order.reason==='noDish'&&/carta/.test(document.querySelector('#doner-journey .dnj-status').textContent),null,{timeout:8000}).catch(()=>{});
  s=await st();
  check('pedido · sin plato de la carta, «Añadir» explica que no está en la carta',s.order.reason==='noDish'&&!s.order.ok&&/carta/.test(s.order.status),JSON.stringify(s.order));
  await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,d=JSON.parse(JSON.stringify(C.get('dishes')));
    d.push({...JSON.parse(JSON.stringify(d[0])),id:'doner-kebab',name:'Döner kebab',price:'7,50',enabled:true});
    C.set('dishes',d);
    /* sin «mixto» a propósito; la del dürüm con pollo tiene un id que no dice «pollo» (mapa explícito) */
    C.set('modules.order.variants',[{dishId:'doner-kebab',options:[{id:'pita-pollo',label:'Pita · Pollo',price:'7,50'},{id:'pita-ternera',label:'Pita · Ternera',price:'7,90'},
      {id:'dp1',label:'Dürüm de la casa',price:'8,20'},{id:'durum-ternera',label:'Dürüm · Ternera',price:'8,60'}]}]);
    C.set('modules.order.dishExtras',[{dishId:'doner-kebab',extras:[{id:'salsa-yogur',label:'Salsa de yogur',price:'0,40'},{id:'salsa-picante',label:'Salsa picante',price:'0,40'}]}]);
    const p=JSON.parse(JSON.stringify(C.get('modules.doner.products')));p[0].dishId='doner-kebab';p[1].dishId='doner-kebab';p[1].variants={pollo:'dp1'};C.set('modules.doner.products',p);
    const x=JSON.parse(JSON.stringify(C.get('modules.doner.sauces')));x[0].extra='salsa-yogur';x[1].extra='salsa-picante';C.set('modules.doner.sauces',x);
  });
  await page.waitForFunction(()=>window.RestaurantDonerJourney.state().order.ok,null,{timeout:8000}).catch(()=>{});
  s=await at(5.8);
  check('pedido · pan × carne elige la variante y su precio (Pita · Pollo · 7,50 €)',s.order.ok&&s.order.variant==='pita-pollo'&&s.order.variantLabel==='Pita · Pollo'&&norm(s.order.text)==='7,50 €'&&s.order.dish==='doner-kebab',JSON.stringify(s.order));
  check('pedido · sólo las salsas elegidas que el plato admite van como extras (yogur; tahini no es extra)',s.order.extras.join()==='salsa-yogur',JSON.stringify(s.order.extras));
  await page.locator('#doner-journey [data-dnj-act="add"]').click();
  await page.waitForTimeout(300);
  let bag=await page.evaluate(()=>window.RestaurantOrder.state());
  s=await st();
  const line=bag.lines[0]||{};
  check('pedido · «Añadir» mete el kebab con su variante y su extra (7,90 €) y lo anuncia con la carne',bag.count===1&&line.dishId==='doner-kebab'&&line.variant==='pita-pollo'&&line.extras.join()==='salsa-yogur'&&Math.abs(line.unit-7.9)<.001&&/Añadido.*Pollo/.test(s.order.status),JSON.stringify({line,status:s.order.status}));
  await page.evaluate(()=>window.RestaurantDonerJourney.meat('ternera'));
  s=await st();
  check('pedido · Pita · Ternera es otra variante (7,90 €)',s.order.ok&&s.order.variant==='pita-ternera'&&norm(s.order.text)==='7,90 €',JSON.stringify(s.order));
  await page.evaluate(()=>window.RestaurantDonerJourney.meat('mixto'));
  s=await st();
  const addOff=await page.locator('#doner-journey [data-dnj-act="add"]').isDisabled();
  check('pedido · una combinación que no está en la carta (Pita · Mixto) no se puede añadir y lo explica',!s.order.ok&&s.order.reason==='noVariant'&&addOff&&/combinación/.test(s.order.status),JSON.stringify(s.order));
  await page.evaluate(()=>{window.RestaurantDonerJourney.meat('pollo');window.RestaurantDonerJourney.select('durum')});
  await page.waitForFunction(()=>window.RestaurantDonerJourney.state().order.variant==='dp1',null,{timeout:8000}).catch(()=>{});
  s=await st();
  check('pedido · el mapa del Studio manda: Dürüm · Pollo es «dp1» (8,20 €)',s.order.ok&&s.order.variant==='dp1'&&norm(s.order.text)==='8,20 €',JSON.stringify(s.order));
  await page.evaluate(()=>window.RestaurantDonerJourney.meat('ternera'));
  s=await st();
  check('pedido · y sin mapa la busca por el nombre: Dürüm · Ternera (8,60 €)',s.order.ok&&s.order.variant==='durum-ternera'&&norm(s.order.text)==='8,60 €',JSON.stringify(s.order));
  await page.evaluate(()=>window.RestaurantDonerJourney.meat('pollo'));
  await page.evaluate(()=>{window.RestaurantOrder.clear?.();window.RestaurantOrder.close?.();window.RestaurantDonerJourney.select('pita')});

  /* 7 · fuera de pantalla no corre nada */
  await page.evaluate(()=>{
    window.RestaurantDonerJourney.paintAt(null);
    window.scrollTo({top:0,behavior:'instant'});
  });
  // El observador de intersección se entrega después del desplazamiento.
  await page.waitForFunction(()=>{
    const section=document.getElementById('doner-journey');
    const state=window.RestaurantDonerJourney.state();
    return section&&section.getBoundingClientRect().top>=innerHeight&&!state.visible&&!state.looping;
  },null,{timeout:5000});
  s=await st();
  check('rendimiento · con la sección fuera de la vista el bucle de giro está parado',!s.visible&&!s.looping,JSON.stringify({visible:s.visible,looping:s.looping}));

  /* 8 · Studio «Kebab» */
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="doner-journey"]',{state:'attached',timeout:20000});
  await page.evaluate(()=>document.querySelector('#studio .studio-nav [data-panel="doner-journey"]').click());
  await page.waitForSelector('#studio section.dnjs-panel:not([hidden])',{timeout:10000});
  const studio=await page.evaluate(()=>({cards:document.querySelectorAll('#studio [data-dnjs-product]').length,stages:document.querySelectorAll('#studio [data-dnjs-stage]').length,
    salad:document.querySelectorAll('#studio [data-dnjs-salad]').length,sauces:document.querySelectorAll('#studio [data-dnjs-sauce]').length,spit:document.querySelectorAll('#studio [data-dnjs-spit-field]').length,
    ready:document.querySelector('#studio [data-dnjs-ready]')?.textContent||'',
    variants:[...document.querySelectorAll('#studio [data-dnjs-product-field="0:variants:pollo"] option')].map(o=>o.value).join(),
    meats:document.querySelectorAll('#studio [data-dnjs-meat]').length,
    perMeat:document.querySelectorAll('#studio [data-dnjs-product="durum"] [data-dnjs-product-field^="1:variants:"]').length,
    durumPollo:document.querySelector('#studio [data-dnjs-product-field="1:variants:pollo"]')?.value||'',
    badge:document.querySelector('#studio details[data-dnjs-product="pita"] summary')?.textContent||'',
    extras:[...document.querySelectorAll('#studio [data-dnjs-sauce-field="0:extra"] option')].map(o=>o.value).join()}));
  check('Studio · panel «Kebab» con 2 panes, 6 etapas, 4 ingredientes, 3 salsas y el espetón',studio.cards===2&&studio.stages===6&&studio.salad===4&&studio.sauces===3&&studio.spit===5&&/Publicado con 2/.test(studio.ready),JSON.stringify(studio));
  check('Studio · 3 carnes; cada pan elige su variante por carne (dürüm · pollo = dp1) y avisa de las que faltan (pita: 2/3)',studio.meats===3&&studio.perMeat===3&&studio.durumPollo==='dp1'&&/2\/3 carnes/.test(studio.badge),JSON.stringify({m:studio.meats,per:studio.perMeat,dp:studio.durumPollo,b:studio.badge}));
  check('Studio · ofrece las variantes del plato y los extras del Pedido',studio.variants===',pita-pollo,pita-ternera,dp1,durum-ternera'&&studio.extras.includes('salsa-yogur')&&studio.extras.includes('salsa-picante'),JSON.stringify({v:studio.variants,e:studio.extras}));
  const shape=page.locator('#studio [data-dnjs-product-field="1:shape"]');
  await page.locator('#studio details[data-dnjs-product="durum"] > summary').click();
  await shape.waitFor({state:'visible',timeout:10000});
  check('Studio · una ficha abierta sigue abierta cuando el panel se vuelve a pintar',await page.evaluate(()=>{window.RestaurantDonerStudio.render();return document.querySelector('#studio details[data-dnjs-product="durum"]').open})&&await shape.isVisible());
  const nm=page.locator('#studio [data-dnjs-sauce-field="2:name"]');
  await nm.fill('Salsa de ajo');await nm.dispatchEvent('change');
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.doner.sauces')[2].name==='Salsa de ajo',null,{timeout:5000}).catch(()=>{});
  /* el motor pinta el cambio cuando acaba con las fotos que tiene a medias: con la red cargada tarda más que un instante (29/12) */
  for(let i=0;i<40;i++){s=await at(4.97);if(/salsa de ajo/i.test(s.card.text))break}
  check('Studio · renombrar la tercera salsa se ve en el texto de la etapa',s.card.text==='Salsa de yogur y salsa de ajo.',s.card.text);
  await page.evaluate(()=>window.RestaurantStudioShell?.close?.()||document.getElementById('studio-close')?.click());
  await page.waitForTimeout(600);

  /* 9 · movimiento reducido */
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(400);
  await reach().catch(()=>{});
  await page.waitForTimeout(500);
  const red=await page.evaluate(()=>{const e=document.getElementById('doner-journey');return {cls:e.classList.contains('is-reduced'),steps:e.querySelectorAll('.dnj-all-step').length,imgs:[...e.querySelectorAll('.dnj-all-step img')].filter(i=>i.getAttribute('src')).length,
    sticky:getComputedStyle(e.querySelector('.dnj-sticky')).position,looping:window.RestaurantDonerJourney.state().looping}});
  check('movimiento reducido · sin sticky ni giro: las seis etapas en lista, con sus fotos',red.cls&&red.steps===6&&red.imgs>=11&&red.sticky!=='sticky'&&!red.looping,JSON.stringify(red));
  await page.screenshot({path:path.join(OUT,'05-reducido.png')});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForTimeout(300);

  /* 10 · móvil: el cono entero a la vista y el pan sobre la tarjeta */
  const mob=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const mp=await mob.newPage();
  mp.on('pageerror',e=>errors.push(`[móvil] ${e.message}`));
  await mp.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await mp.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await mp.evaluate(()=>window.RestaurantStudioConfig.set('modules.doner.enabled',true));
  await mp.waitForFunction(()=>window.RestaurantDonerJourney?.state().mounted,null,{timeout:20000});
  await mp.waitForFunction(()=>{if(window.RestaurantDonerJourney.state().near)return true;document.getElementById('doner-journey').scrollIntoView();return false},null,{timeout:20000,polling:400});
  await mp.waitForFunction(()=>window.RestaurantDonerJourney.state().src.open,null,{timeout:20000});
  await mp.evaluate(()=>{const e=document.getElementById('doner-journey');window.scrollTo(0,e.getBoundingClientRect().top+scrollY+innerHeight)});
  await mp.waitForTimeout(500);
  await mp.evaluate(()=>window.RestaurantDonerJourney.paintAt(.5));
  await mp.waitForTimeout(300);
  const g1=await mp.evaluate(()=>{const c=document.querySelector('#doner-journey .dnj-cone').getBoundingClientRect(),k=document.querySelector('#doner-journey .dnj-card').getBoundingClientRect();
    return {w:Math.round(c.width),vw:innerWidth,bottom:Math.round(c.bottom),cardTop:Math.round(k.top),rail:getComputedStyle(document.querySelector('#doner-journey .dnj-rail')).display}});
  check('móvil · el cono cabe (≤ 45 % del ancho) y no queda bajo la tarjeta; sin raíl',g1.w<=g1.vw*.45&&g1.bottom<=g1.cardTop&&g1.rail==='none',JSON.stringify(g1));
  await mp.screenshot({path:path.join(OUT,'06-movil-asador.png')});
  await mp.evaluate(()=>window.RestaurantDonerJourney.paintAt(3.95));
  await mp.waitForTimeout(300);
  const g2=await mp.evaluate(()=>{const p=document.querySelector('#doner-journey .dnj-build').getBoundingClientRect(),c=document.querySelector('#doner-journey .dnj-card').getBoundingClientRect();
    return {overlap:Math.max(0,Math.round(p.bottom-c.top)),h:Math.round(p.height),stage:window.RestaurantDonerJourney.state().stage}});
  check('móvil · en el relleno el pan queda sobre la tarjeta (solape ≤ 12 % de su alto)',g2.stage==='relleno'&&g2.overlap<=g2.h*.12,JSON.stringify(g2));
  await mp.screenshot({path:path.join(OUT,'07-movil-relleno.png')});
  await mob.close();

  /* 11 · apagar */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.getElementById('doner-journey'),null,{timeout:8000}).catch(()=>{});
  const gone=await page.evaluate(()=>({sec:!!document.getElementById('doner-journey'),ds:document.documentElement.dataset.donerJourney||'',st:window.RestaurantDonerJourney.state().mounted}));
  check('apagar · la sección y sus marcas desaparecen',!gone.sec&&!gone.ds&&!gone.st,JSON.stringify(gone));
  check('cero errores de JavaScript',errors.length===0,errors.join(' | '));
  await ctx.close();
}finally{
  await browser.close();server.close();
}
const passed=checks.filter(c=>c.ok).length;
console.log(`\nclass53 del asador al rollo (${MODE}): ${passed} PASS · ${checks.length-passed} FAIL`);
process.exit(passed===checks.length?0:1);

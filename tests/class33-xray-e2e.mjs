/* CLASS 33 — RAYOS X · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: escenas desde la carta o elegidas, foto de dentro → «foto», lente, muelle;
     2. OFF es OFF: sin sección, sin motor, sin estilos;
     3. la lente sigue al ratón REAL y lo que enseña dentro es distinto de lo de fuera
        (se comparan píxeles); al salir, se cierra; «Ver dentro» destapa todo;
     4. escenas = los platos de la carta (leídos de la configuración), «Ver la ficha»
        abre ESE plato; con foto de dentro, la lente enseña esa foto;
     5. teclado; móvil (tocar deja la lente); movimiento reducido (sin lente, conmutador);
     6. ráfaga de cambios = UNA sección; apagar lo retira;
     7. Studio → página → Preview real → recarga; MAREA sin contaminación; LÚMINA intacta.

   Uso:  node tests/class33-xray-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class33-xray');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-XRAY.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class33-xray-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.xray';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'a',name:'A',meta:'ma',image:'a.jpg'},{id:'b',name:'B',image:'b.jpg',enabled:false},{id:'c',name:'C',image:'c.jpg'},{id:'d',name:'D'},{id:'e',name:'E',image:'e.jpg'}];
  const auto=M.normalize({enabled:true,fromMenu:3},menu);
  check('modelo · sin escenas propias toma los platos encendidos y con foto de la carta',
    auto.items.map(i=>i.id).join()==='a,c'&&auto.items[0].caption==='ma'&&auto.items[0].look==='radiografia'&&!auto.explicit,auto.items.map(i=>i.id).join());
  const ex=M.normalize({enabled:true,look:'calor',items:[{id:'x',dishId:'e'},{id:'y',outer:'o.jpg',inner:{ref:'r'}},{id:'z'},{id:'w',dishId:'c',look:'radiografia'}]},menu);
  check('modelo · escenas propias: plato → su foto; foto de dentro → «foto»; sin foto fuera, fuera',
    ex.items.map(i=>`${i.id}:${i.look}`).join()==='x:calor,y:foto,w:radiografia'&&ex.items[0].outer.src==='e.jpg'&&ex.items[1].inner.ref==='r'&&ex.explicit,ex.items.map(i=>`${i.id}:${i.look}`).join());
  const n=M.normalize({enabled:true,lens:{size:9,edge:-1,ring:'red',follow:0}},menu);
  check('modelo · la lente se queda en rangos sanos',n.lens.size===.7&&n.lens.edge===0&&n.lens.ring==='#f3ece2'&&n.lens.follow===.05);
  let c={x:0,y:0,r:0},k=0;while(!c.settled&&k<400){c=M.follow(c,{x:100,y:50,r:40},.2);k++}
  check('modelo · el muelle llega y se para',c.settled&&c.x===100&&c.r===40&&k<120,`${k} pasos`);
  check('modelo · radio y titular',M.radius(800,500,.4)===100&&M.words('  Lo que no   se ve ').length===5&&!M.ready(M.normalize({enabled:true,fromMenu:0},menu)));
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.xray==='ready'&&window.RestaurantXray?.state().mounted&&window.RestaurantXray.state().outer,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantXray.state());
/* `active` cambia al instante, pero la escena (foto, pie, mirada) se pinta cuando la
   foto nueva ya está decodificada: se espera a que el escenario muestre ESA escena y
   su pie correcto */
const shown=(page,id,cap)=>page.waitForFunction(([id,cap])=>window.RestaurantXray?.state().active===id&&
  document.querySelector('#xray .xr-stage')?.dataset.item===id&&document.querySelector('#xray .xr-caption')?.textContent===cap,[id,cap],{timeout:15000}).catch(()=>{});
const settle=page=>page.waitForFunction(()=>window.RestaurantXray.state().lens.settled,null,{timeout:5000}).catch(()=>{});
async function toStage(page){
  await page.evaluate(()=>document.querySelector('#xray .xr-stage').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>{const i=document.querySelector('#xray .xr-outer');return i.complete&&i.naturalWidth>0},null,{timeout:20000});
  await sleep(300);
  return page.evaluate(()=>{const r=document.querySelector('#xray .xr-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
}
/* la carta, leída sin el motor */
const menuFirst=(page,n)=>page.evaluate(n=>window.RestaurantStudioConfig.get('dishes').filter(d=>d.enabled!==false&&d.image).slice(0,n).map(d=>({id:d.id,image:d.image})),n);

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#xray'),engine:!!window.RestaurantXray,css:!!document.querySelector('link[href*="styles-v33"]')}));
  check('apagado · sin sección, sin motor, sin estilos',!off.sec&&!off.engine&&!off.css,JSON.stringify(off));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------- 3-5 · recorrido de escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const s0=await st(page),fromMenu=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.fromMenu`),KEY);
  const menu=await menuFirst(page,fromMenu);
  check('escenas · son los primeros platos de la carta (de la configuración)',s0.count===menu.length&&s0.active===menu[0].id&&s0.outer===menu[0].image,`${s0.count} · ${s0.active}`);
  const place=await page.evaluate(()=>{const x=document.querySelector('#xray'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#xray').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  const b=await toStage(page);
  await page.waitForFunction(()=>document.querySelector('#xray').classList.contains('is-in'),null,{timeout:5000}).catch(()=>{});
  await sleep(1300);
  const words=await page.evaluate(k=>{const t=window.RestaurantStudioConfig.get(`${k}.title`);const w=[...document.querySelectorAll('#xray .xr-word-in')];
    return {cfg:t.split(/\s+/).filter(Boolean).length,dom:w.length,moved:w.filter(n=>getComputedStyle(n).transform!=='none'&&getComputedStyle(n).transform!=='matrix(1, 0, 0, 1, 0, 0)').length}},KEY);
  check('titular · una pieza por palabra y todas han entrado',words.dom===words.cfg&&words.moved===0,JSON.stringify(words));
  const clip={x:Math.round(b.x+b.w*.5-40),y:Math.round(b.y+b.h*.5-40),width:80,height:80};
  const before=await page.screenshot({clip});
  await page.mouse.move(b.x+b.w*.2,b.y+b.h*.2);
  await page.mouse.move(b.x+b.w*.5,b.y+b.h*.5,{steps:8});
  await settle(page);
  const s1=await st(page);
  const after=await page.screenshot({clip});
  check('lente · sigue al ratón real y se queda donde está',Math.abs(s1.lens.x-b.w*.5)<2&&Math.abs(s1.lens.y-b.h*.5)<2&&s1.lens.r>40,`${s1.lens.x.toFixed(0)},${s1.lens.y.toFixed(0)} r=${s1.lens.r.toFixed(0)}`);
  check('lente · lo que enseña dentro NO es la foto de fuera (píxeles distintos)',!before.equals(after),`${before.length} vs ${after.length} bytes`);
  const fx=await page.evaluate(()=>getComputedStyle(document.querySelector('#xray .xr-inner-img')).filter);
  check('lente · sin foto de dentro, revela el plato como radiografía',s1.look==='radiografia'&&s1.inner===s1.outer&&/xr-f-radiografia/.test(fx),fx);
  await page.screenshot({path:path.join(OUT,'d-01-lente.png')});
  await page.mouse.move(b.x+b.w*.5,b.y-60,{steps:4});
  await settle(page);
  check('lente · al salir el ratón se cierra',(await st(page)).lens.r<1);
  await page.locator('#xray [data-xr-toggle]').click();
  await settle(page);
  const s2=await st(page);
  const pressed=await page.locator('#xray [data-xr-toggle]').getAttribute('aria-pressed');
  check('«Ver dentro» destapa la foto entera y el botón cambia a «Ver fuera»',s2.full&&s2.lens.r>=Math.hypot(b.w,b.h)-2&&pressed==='true'&&s2.toggle==='Ver fuera',`r=${s2.lens.r.toFixed(0)}`);
  await page.screenshot({path:path.join(OUT,'d-02-ver-dentro.png')});
  await page.locator('#xray [data-xr-toggle]').click();await settle(page);
  check('«Ver fuera» vuelve',!(await st(page)).full&&(await st(page)).lens.r<1);

  await page.locator('#xray .xr-tab').nth(1).click();
  await page.waitForFunction(d=>window.RestaurantXray.state().outer===d.image,menu[1],{timeout:8000}).catch(()=>{});
  const s3=await st(page);
  check('escenas · la segunda pestaña cambia a ESE plato',s3.active===menu[1].id&&s3.outer===menu[1].image&&s3.activeIndex===1,s3.active);
  await page.locator('#xray [data-xr-dish]').click();
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,menu[1].id,{timeout:15000}).catch(()=>{});
  const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('«Ver la ficha» abre la ficha de ESE plato',opened.open==='open'&&opened.id===menu[1].id,JSON.stringify(opened));
  await page.evaluate(()=>window.RestaurantProductDetail?.close?.());await sleep(600);

  await toStage(page);
  await page.locator('#xray .xr-stage').focus();
  await settle(page);
  const k0=await st(page);
  await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await settle(page);
  const k1=await st(page);
  await page.keyboard.press('Escape');await settle(page);
  check('teclado · foco = lente en el centro; flechas la mueven; Escape la cierra',k0.lens.r>1&&Math.abs(k0.lens.x-b.w/2)<2&&k1.lens.x>k0.lens.x+10&&(await st(page)).lens.r<1,`${k0.lens.x.toFixed(0)} → ${k1.lens.x.toFixed(0)}`);

  /* foto de DENTRO propia: la del tercer plato hace de «corte» del primero (sólo para probar el cableado) */
  await page.evaluate(([k,a,c])=>window.RestaurantStudioConfig.set(`${k}.items`,[{id:'corte',dishId:a.id,inner:{src:c.image},label:'Con foto de dentro'}]),[KEY,menu[0],menu[2]]);
  await page.waitForFunction(c=>window.RestaurantXray.state().inner===c,menu[2].image,{timeout:8000}).catch(()=>{});
  const s4=await st(page);
  check('foto de dentro · la lente enseña ESA foto, sin filtro',s4.look==='foto'&&s4.inner===menu[2].image&&s4.outer===menu[0].image&&s4.count===1
    &&await page.evaluate(()=>getComputedStyle(document.querySelector('#xray .xr-inner-img')).filter==='none'),`${s4.look} · ${s4.count}`);
  check('una sola escena · sin pestañas',await page.evaluate(()=>document.querySelector('#xray .xr-tabs').hidden));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.items`,[]),KEY);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=await boot(page);
  const b=await toStage(page);
  const s0=await st(page);
  check('móvil · foto en vertical (4:5) y aviso para tocar',Math.abs(b.w/b.h-.8)<.02&&s0.coarse&&/Toca/.test(s0.hint),`${b.w.toFixed(0)}×${b.h.toFixed(0)} · ${s0.hint}`);
  await page.touchscreen.tap(b.x+b.w*.35,b.y+b.h*.4);
  await settle(page);await sleep(300);
  const s1=await st(page);
  check('móvil · tocar deja la lente donde tocas (y se queda)',s1.lens.r>20&&Math.abs(s1.lens.x-b.w*.35)<3&&Math.abs(s1.lens.y-b.h*.4)<3,`${s1.lens.x.toFixed(0)},${s1.lens.y.toFixed(0)} r=${s1.lens.r.toFixed(0)}`);
  await page.screenshot({path:path.join(OUT,'m-01-lente.png')});
  const fit=await page.evaluate(()=>{const r=document.querySelector('#xray .xr-actions').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth});
  check('móvil · los botones caben en pantalla',fit);
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  const b=await toStage(page);
  await page.mouse.move(b.x+b.w*.5,b.y+b.h*.5,{steps:5});await sleep(400);
  const s0=await st(page);
  await page.locator('#xray [data-xr-toggle]').click();await sleep(120);
  const s1=await st(page);
  const w=await page.evaluate(()=>[...document.querySelectorAll('#xray .xr-word-in')].every(n=>{const c=getComputedStyle(n);return c.transform==='none'&&parseFloat(c.transitionDuration)<.01}));
  check('movimiento reducido · no hay lente que persiga; «Ver dentro» cambia de golpe',s0.lens.r<1&&!s0.hint&&s1.full&&s1.lens.r>=Math.hypot(b.w,b.h)-2&&w,`r=${s0.lens.r} → ${s1.lens.r.toFixed(0)} · hint:${s0.hint} · full:${s1.full} · palabras quietas:${w}`);
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ---------------------------------------- carrera: otra configuración mientras se decodifican las fotos */
{
  /* Lo que fallaba en la CI de la integración (#92): una pasada se cancela a mitad porque llega otra
     configuración idéntica mientras se decodifican las fotos; la segunda veía la misma firma y salía
     sin pintar, y Rayos X se quedaba sin foto para siempre. Las fotos se sirven con retraso. */
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await page.route('**/*',async r=>{if(r.request().resourceType()==='image')await sleep(1500);await r.fallback()});
  const errors=await boot(page,{enable:false});
  await page.evaluate(k=>{window.RestaurantStudioConfig.set(`${k}.enabled`,true)},KEY);
  await sleep(400);
  await page.evaluate(()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied')));
  await sleep(300);
  await page.evaluate(()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied')));
  const ok=await ready(page).then(()=>true,()=>false);
  const s=ok?await st(page):null;
  check('REGRESIÓN · una configuración que llega a mitad de las fotos no deja Rayos X sin foto',ok&&!!s?.outer,ok?String(s.outer).split('/').pop():'sin foto tras 20 s');
  check('carrera · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await sleep(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#xray').length,t:document.querySelector('#xray .xr-title').getAttribute('aria-label'),f:document.querySelectorAll('#xr-f-radiografia').length}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular',storm.n===1&&storm.t==='Titular 11'&&storm.f===1,JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await sleep(500);
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#xray').length,flag:document.documentElement.dataset.xray}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const CAP='Pie escrito en el Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="xray"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="xray"]').click();
  await page.waitForSelector('#studio section.xr-s-panel:not([hidden])');
  check('Studio · la pestaña «Rayos X» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="xray"]').length===1));
  await page.locator(`#studio [data-xr-path="${KEY}.enabled"]`).check();
  await ready(page);
  const ids=await page.evaluate(()=>window.RestaurantXray.state().tabs.length&&[...document.querySelectorAll('#studio details[data-xr-item]')].map(d=>d.dataset.xrItem));
  const B=ids[1];
  const card=page.locator(`#studio details[data-xr-item="${B}"]`);
  await card.locator('summary').click();
  await card.locator(`[data-xr-item-field="${B}:caption"]`).fill(CAP);
  await card.locator(`[data-xr-item-field="${B}:caption"]`).dispatchEvent('change');
  await page.waitForFunction(([k,id,c])=>(window.RestaurantStudioConfig.get(`${k}.items`)||[]).some(x=>x.id===id&&x.caption===c),[KEY,B,CAP]);
  const c2=page.locator(`#studio details[data-xr-item="${B}"]`);
  if(!await c2.evaluate(d=>d.open))await c2.locator('summary').click();
  await c2.locator(`[data-xr-item-field="${B}:look"]`).selectOption('calor');
  await page.waitForFunction(([k,id])=>(window.RestaurantStudioConfig.get(`${k}.items`)||[]).some(x=>x.id===id&&x.look==='calor'),[KEY,B]);
  await page.locator('#studio section.xr-s-panel').screenshot({path:path.join(OUT,'s-01-studio-control.png')});
  const saved=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`),KEY);
  check('Studio · al editar una escena, las de la carta pasan a ser escenas propias (y se guarda pie y mirada)',saved.length===ids.length&&saved.map(x=>x.id).join()===ids.join(),saved.map(x=>`${x.id}:${x.look||''}`).join());

  const c3=page.locator(`#studio details[data-xr-item="${B}"]`);
  if(!await c3.evaluate(d=>d.open))await c3.locator('summary').click();
  await c3.locator(`[data-xr-show="${B}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantXray.state().active===id&&window.RestaurantXray.state().lens.r>1,B,{timeout:15000}).catch(()=>{});
  await shown(page,B,CAP);
  const seen=await page.evaluate(()=>({s:window.RestaurantXray.state(),cap:document.querySelector('#xray .xr-caption').textContent,look:document.querySelector('#xray .xr-inner').dataset.look}));
  await sleep(400);
  await page.screenshot({path:path.join(OUT,'s-02-pagina-desde-el-studio.png')});
  check('Studio → página · «Ver en la página» lleva a ESA escena, con su pie y su mirada',seen.s.active===B&&seen.cap===CAP&&seen.look==='calor'&&seen.s.lens.r>1,JSON.stringify({a:seen.s.active,cap:seen.cap,look:seen.look}));

  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(c=>window.RestaurantXray?.state().mounted&&[...document.querySelectorAll('#xray .xr-tab')].length>1,CAP,{timeout:30000}).catch(()=>{});
    await fr.evaluate(id=>window.RestaurantXray.select([...document.querySelectorAll('#xray .xr-tab')].findIndex(b=>b.dataset.xrItem===id)),B).catch(()=>{});
    await fr.waitForFunction(c=>document.querySelector('#xray .xr-caption')?.textContent===c,CAP,{timeout:15000}).catch(()=>{});
    const pv=await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',cap:document.querySelector('#xray .xr-caption')?.textContent||'',look:document.querySelector('#xray .xr-inner')?.dataset.look||''}));
    check('Studio → Preview real · el iframe hijo muestra la escena editada',pv.child==='child'&&pv.cap===CAP&&pv.look==='calor',JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  // El guardado del Studio es diferido (450 ms) y asíncrono (IndexedDB): se recarga sólo
  // cuando el propio Studio declara «Guardado» y no queda ninguna revisión pendiente.
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await page.evaluate(id=>window.RestaurantXray.select(window.RestaurantXray.state().tabs.length&&[...document.querySelectorAll('#xray .xr-tab')].findIndex(b=>b.dataset.xrItem===id)),B);
  await shown(page,B,CAP);
  const after=await page.evaluate(()=>({active:window.RestaurantXray.state().active,cap:document.querySelector('#xray .xr-caption').textContent,look:document.querySelector('#xray .xr-inner').dataset.look}));
  check('recarga · el pie y la mirada siguen ahí',after.cap===CAP&&after.look==='calor',JSON.stringify(after));

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class33-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  const mareaFile=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.xray;
  await ready(page);await shown(page,mareaFile.items[0].id,mareaFile.items[0].caption);
  const marea=await page.evaluate(()=>({s:window.RestaurantXray.state(),cap:document.querySelector('#xray .xr-caption').textContent}));
  check('MAREA · sus escenas, sus textos y su mirada',marea.s.count===mareaFile.items.length&&marea.s.active===mareaFile.items[0].id&&marea.s.look===mareaFile.look&&marea.s.title===mareaFile.title&&marea.cap===mareaFile.items[0].caption,
    `${marea.s.count} · ${marea.s.active} · ${marea.s.look}`);
  check('MAREA · nada de LÚMINA',!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).includes(CAP));
  const mb=await toStage(page);
  await page.mouse.move(mb.x+mb.w*.5,mb.y+mb.h*.55,{steps:6});await settle(page);
  await page.screenshot({path:path.join(OUT,'s-03-marea-calor.png')});
  await page.mouse.move(mb.x+mb.w*.5,mb.y-80);
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);
  const back=await page.evaluate(([k,id,c])=>(window.RestaurantStudioConfig.get(`${k}.items`)||[]).some(x=>x.id===id&&x.caption===c&&x.look==='calor'),[KEY,B,CAP]);
  check('LÚMINA reimportada · conserva su escena editada',back);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS33_XRAY_PASS':'CLASS33_XRAY_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

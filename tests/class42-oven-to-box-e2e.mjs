/* CLASS 42 — DEL OBRADOR A LA CAJA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: normalización, pizzas completas, búsqueda por id de carta / Half Orbit,
        colocación registrada (el círculo de la pizza cae en el centro con el mismo tamaño),
        textos con {ingredientes}, motivos del pedido;
     2. OFF es OFF: sin sección, sin motor, sin estilos y sin descargar sus fotos;
     3. ESCRITORIO con el preset de prueba (pizzas con precio FICTICIO, Pedido en modo de
        prueba): las fotos se piden al acercarse; las cuatro etapas por clic en la tabla y
        por botones, REGISTRADAS (la pizza no se mueve entre fotos); «Llevar a la caja»
        anima la pizza hasta la caja; «Añadir al pedido» mete el id de la carta con su
        cantidad y su precio en el Pedido (Class 32);
     4. CAMBIAR DE PIZZA cambia a la vez foto, ingredientes, relato e id del pedido;
     5. TECLADO: tabla, pestañas de etapa y selector con flechas, Inicio y Fin;
     6. HALF ORBIT (Class 24): la pizza que queda al frente del arco se elige aquí;
     7. MÓVIL táctil; 8. movimiento reducido (todas las etapas a la vez, sin animación);
     9. LÚMINA: sin esas pizzas en la carta el botón lo explica y no añade nada;
    10. Studio → página → recarga tras «Guardado».

   Uso:  node tests/class42-oven-to-box-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class42-oven-to-box-e2e.mjs
*/
import {chromium,devices} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class42-oven-to-box');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','OBRADOR-PRUEBA.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class42-oven-to-box-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.ovenToBox';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shot=(page,name)=>page.screenshot({path:path.join(OUT,name)});

/* ------------------------------------------------------------------ 1 · modelo */
let RAW=null;
{
  global.window={};createRequire(import.meta.url)(path.join(ROOT,'class4-config.js'));
  RAW=window.RestaurantDefaults.modules.ovenToBox;
  const s=M.normalize({...RAW,enabled:true});
  check('modelo · LÚMINA por defecto: apagado; al encenderlo, 2 pizzas con sus 4 etapas y caja',!M.normalize(RAW).enabled&&M.ready(s)&&M.usable(s).length===2&&s.pizzas.every(p=>p.media.caja&&p.media.masa?.src==='assets/oven-to-box/masa.webp'));
  check('modelo · la pizza se encuentra por su id, por el id de la carta y por el del Half Orbit',
    M.match(s,'diavola')?.id==='diavola'&&M.match(s,'pizza-margarita')?.id==='margarita'&&M.match(s,'margarita')?.dishId==='pizza-margarita'&&M.match(s,'barbacoa')===null);
  const a=s.board.anchor,pl=M.place(a,.8);
  const cx=pl.left+a.x*pl.width,cy=pl.top+a.y*pl.width,d=a.size*pl.width;
  check('modelo · registro: el círculo de la pizza cae en el centro y ocupa el 80 % del marco',Math.abs(cx-50)<.01&&Math.abs(cy-50)<.01&&Math.abs(d-80)<.01,JSON.stringify(pl));
  const b=s.box.anchor,pb=M.place(b,.8);
  check('modelo · la caja se coloca con su papel en el mismo círculo (la pizza cae dentro)',Math.abs(pb.left+b.x*pb.width-50)<.01&&Math.abs(b.size*pb.width-80)<.01);
  check('modelo · recorte circular de la pizza para la animación',M.circle(a)==='circle(33.66% at 49.6% 49.2%)',M.circle(a));
  const dia=M.match(s,'diavola');
  check('modelo · el texto de etapa lleva los ingredientes de ESA pizza',M.text('{ingredientes}, repartidos.',dia)==='Tomate San Marzano, fior di latte, salami picante, albahaca, repartidos.');
  const cat=new Map([['pizza-diavola',{orderable:true,price:12}],['pizza-margarita',{orderable:false,price:null}]]);
  check('modelo · pedido: activo / sin plato en la carta / sin precio / pedido apagado',
    M.orderInfo(dia,cat,true).ok&&M.orderInfo(dia,cat,true).price===12&&M.orderInfo(M.match(s,'margarita'),cat,true).reason==='noPrice'&&
    M.orderInfo(dia,new Map(),true).reason==='noDish'&&M.orderInfo(dia,cat,false).reason==='noOrder');
  const broken=M.normalize({...RAW,enabled:true,pizzas:[{id:'x',name:'Sin fotos'}]});
  check('modelo · una pizza sin sus cuatro fotos no se publica',!M.ready(broken)&&broken.pizzas.length===1);
  delete global.window;
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{url='/',enable=false,preset=false}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource|net::ERR/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}${url}`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(preset){
    /* RestaurantStudioConfig exists as soon as app-v4.js runs, but the import input
       only listens after boot() has read storage (bindStudio). A file set before that
       is lost without an error. #undo-btn gets its handler in the same synchronous
       statement as the import listener, so it marks the moment importing works. */
    await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
    await page.locator('#import-config').setInputFiles(PRESET).catch(async()=>{await sleep(600);await page.locator('#import-config').setInputFiles(PRESET)});
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.ovenToBox.enabled')===true,null,{timeout:15000});
    await ready(page);
    await page.waitForFunction(()=>window.RestaurantOrder?.state?.().mounted,null,{timeout:15000});
  }else if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.ovenToBox==='ready'&&window.RestaurantOvenToBox?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantOvenToBox.state());
async function reveal(page){
  await page.locator('#oven-to-box').scrollIntoViewIfNeeded();
  await page.evaluate(()=>{const s=document.querySelector('#oven-to-box');window.scrollTo(0,s.getBoundingClientRect().top+scrollY-10)});
  await page.waitForFunction(()=>{const s=window.RestaurantOvenToBox.state();return s.near&&s.src},null,{timeout:15000});
  await page.waitForFunction(()=>[...document.querySelectorAll('#oven-to-box .otb-layer.is-on')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  await sleep(700);
}
/* centro y diámetro en pantalla del círculo de la pizza de la capa visible */
const pizzaOnScreen=page=>page.evaluate(()=>{
  const S=window.RestaurantOvenToBox.state(),M=window.RestaurantOvenToBoxModel,s=M.normalize(window.RestaurantStudioConfig.get('modules.ovenToBox'));
  const p=s.pizzas.find(x=>x.id===S.pizza),img=document.querySelector('#oven-to-box .otb-layer.is-on'),r=img.getBoundingClientRect();
  const a=M.anchorFor(s,p,S.stage==='caja'?'caja':S.stage),f=document.querySelector('#oven-to-box .otb-frame').getBoundingClientRect();
  return {x:r.left+a.x*r.width-(f.left+f.width/2),y:r.top+a.y*r.height-(f.top+f.height/2),d:a.size*r.width/f.width};
});
const lines=page=>page.evaluate(()=>window.RestaurantOrder.state().lines.map(l=>`${l.dishId}×${l.qty}`).join(','));

/* ------------------------------------------------------------------ 2 · OFF */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();const reqs=[];page.on('request',r=>{if(/class42|styles-v42|assets\/oven-to-box/.test(r.url()))reqs.push(r.url())});
  const errors=await boot(page);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await sleep(900);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#oven-to-box'),eng:!!window.RestaurantOvenToBox,css:!!document.querySelector('link[href*="styles-v42"]')}));
  check('OFF · sin sección, sin motor, sin estilos y sin descargar sus fotos',!off.sec&&!off.eng&&!off.css&&reqs.length===0,reqs.join(' '));
  check('OFF · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3 · escritorio con el preset de prueba */
let deskErrors=[];
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();const imgs=[];page.on('request',r=>{if(/assets\/oven-to-box\/.+\.webp/.test(r.url()))imgs.push(r.url().split('/').pop())});
  deskErrors=await boot(page,{preset:true});
  await page.evaluate(()=>window.scrollTo(0,0));await sleep(400);
  let s=await st(page);
  const early=imgs.filter(n=>!/-horno\.webp$/.test(n));
  check('escritorio · montado con el preset; lejos de la pantalla aún no pide las fotos de las etapas',s.mounted&&s.pizza==='diavola'&&!s.near&&early.length===0,imgs.join());
  check('escritorio · aviso «Imágenes de demostración» y selector con las dos pizzas',s.demo&&s.picker.join()==='diavola,margarita'&&s.checked==='diavola');
  const before=await page.evaluate(()=>{const v=document.getElementById('visit'),o=document.getElementById('oven-to-box');return !!(o&&v&&o.compareDocumentPosition(v)&Node.DOCUMENT_POSITION_FOLLOWING)});
  check('escritorio · la sección va justo antes de «Visita»',before);
  await reveal(page);
  s=await st(page);
  check('escritorio · al acercarse pide sólo las fotos de la pizza elegida (más las miniaturas)',s.near&&/masa\.webp$/.test(s.src)&&s.layer==='masa'&&!imgs.some(n=>/^margarita-(ingredientes|corte|caja)/.test(n)),imgs.join());
  await shot(page,'d-01-masa.png');
  const pos=[];pos.push(await pizzaOnScreen(page));
  await page.locator('#oven-to-box .otb-frame').click();await sleep(650);
  s=await st(page);pos.push(await pizzaOnScreen(page));
  check('escritorio · el resumen del pedido sólo aparece en la caja',!s.order.visible&&!(await page.locator('#oven-to-box .otb-order').isVisible()));
  check('escritorio · clic en la tabla → «Ingredientes», con el texto de esa pizza',s.stage==='ingredientes'&&/salami picante/.test(s.card.text)&&s.selectedTab===1,s.card.text);
  await shot(page,'d-02-ingredientes.png');
  await page.locator('#oven-to-box [data-otb-act="next"]').click();await sleep(650);pos.push(await pizzaOnScreen(page));
  s=await st(page);
  check('escritorio · «Siguiente etapa» → «Horno»',s.stage==='horno'&&/diavola-horno\.webp$/.test(s.src));
  await page.locator('#oven-to-box [data-otb-act="next"]').click();await sleep(650);pos.push(await pizzaOnScreen(page));
  s=await st(page);
  const label=await page.locator('#oven-to-box .otb-nav .otb-primary').textContent();
  check('escritorio · «Corte»: el botón pasa a «Llevar a la caja»',s.stage==='corte'&&label==='Llevar a la caja');
  const drift=Math.max(...pos.map(p=>Math.hypot(p.x,p.y))),size=pos.map(p=>p.d);
  check('escritorio · REGISTRO: en las cuatro fotos la pizza queda en el mismo sitio y con el mismo tamaño',drift<1.5&&size.every(d=>Math.abs(d-size[0])<.005),`desvío máx ${drift.toFixed(2)} px · diámetros ${size.map(d=>d.toFixed(3)).join('/')}`);
  await shot(page,'d-03-corte.png');
  await page.locator('#oven-to-box [data-otb-act="box"]').click();
  await sleep(380);
  s=await st(page);
  check('escritorio · «Llevar a la caja»: la pizza cortada se levanta y cae en la caja (animación en curso)',s.flying&&s.scene==='box');
  await shot(page,'d-04-vuelo.png');
  await page.waitForFunction(()=>!window.RestaurantOvenToBox.state().flying,null,{timeout:5000});await sleep(500);
  s=await st(page);pos.push(await pizzaOnScreen(page));
  check('escritorio · en la caja: foto de la pizza en su caja, registrada en el mismo círculo',s.stage==='caja'&&/diavola-caja\.webp$/.test(s.src)&&Math.hypot(pos.at(-1).x,pos.at(-1).y)<1.5&&Math.abs(pos.at(-1).d-size[0])<.005);
  check('escritorio · resumen: ingredientes y precio de la carta (ficticio, del preset)',s.order.visible&&s.order.ok&&s.order.price===12&&/12/.test(s.order.text)&&s.order.dish==='pizza-diavola',JSON.stringify(s.order));
  await shot(page,'d-05-caja.png');
  await page.locator('#oven-to-box [data-otb-qty="1"]').click();
  await page.locator('#oven-to-box [data-otb-act="add"]').click();await sleep(300);
  s=await st(page);
  check('escritorio · «Añadir al pedido» mete el id de la carta con su cantidad en el Pedido (Class 32)',await lines(page)==='pizza-diavola×2'&&/Añadida al pedido: 2 × Diavola/.test(s.order.status),await lines(page));
  const sub=await page.evaluate(()=>window.RestaurantOrder.state().subtotal);
  check('escritorio · el Pedido cobra el precio de la carta (2 × 12 = 24, ficticio)',sub===24,String(sub));
  await page.locator('#oven-to-box [data-otb-act="order"]').click();await sleep(400);
  const open=await page.evaluate(()=>window.RestaurantOrder.state().open);
  check('escritorio · «Ver el pedido» abre la bolsa del Pedido',open);
  await shot(page,'d-06-pedido.png');
  await page.keyboard.press('Escape');await sleep(250);

  /* 4 · cambiar de pizza */
  await page.locator('#oven-to-box .otb-pick[data-otb-pizza="margarita"]').click();await sleep(700);
  s=await st(page);
  check('cambio de pizza · en la caja: foto, ingredientes, color e id del pedido cambian juntos',s.pizza==='margarita'&&/margarita-caja\.webp$/.test(s.src)&&s.ingredients.includes('aceite de oliva')&&s.accent==='#e8443f'&&s.order.dish==='pizza-margarita'&&s.order.price===10,JSON.stringify({src:s.src,dish:s.order.dish}));
  await page.locator('#oven-to-box .otb-tab[data-otb-step="1"]').click();await sleep(600);
  s=await st(page);
  check('cambio de pizza · el relato de «Ingredientes» es el de la Margarita',s.stage==='ingredientes'&&/aceite de oliva/.test(s.card.text)&&!/salami/.test(s.card.text)&&/margarita-ingredientes\.webp$/.test(s.src));
  await shot(page,'d-07-margarita.png');
  await page.evaluate(()=>window.RestaurantOvenToBox.box());await sleep(300);
  await page.locator('#oven-to-box [data-otb-act="add"]').click();await sleep(300);
  check('cambio de pizza · la Margarita entra en el Pedido con su propio id',await lines(page)==='pizza-diavola×2,pizza-margarita×1',await lines(page));

  /* 5 · teclado */
  await page.locator('#oven-to-box .otb-stage').focus().catch(()=>{});
  await page.evaluate(()=>window.RestaurantOvenToBox.go(0));await sleep(200);
  await page.locator('#oven-to-box .otb-stage').focus();
  await page.keyboard.press('ArrowRight');await sleep(150);const k1=(await st(page)).index;
  await page.keyboard.press('End');await sleep(150);const k2=(await st(page)).stage;
  await page.keyboard.press('Home');await sleep(150);const k3=(await st(page)).index;
  check('teclado · en la tabla: flecha avanza, Fin lleva a la caja, Inicio vuelve a la masa',k1===1&&k2==='caja'&&k3===0,`${k1} ${k2} ${k3}`);
  await page.locator('#oven-to-box .otb-tab[aria-selected="true"]').focus();
  await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await sleep(150);
  s=await st(page);
  const tabFocus=await page.evaluate(()=>document.activeElement?.dataset.otbStep);
  check('teclado · pestañas de etapa con flechas (foco y etapa van juntos)',s.index===2&&tabFocus==='2');
  await page.locator('#oven-to-box .otb-pick[aria-checked="true"]').focus();
  await page.keyboard.press('ArrowLeft');await sleep(400);
  s=await st(page);
  check('teclado · selector de pizzas con flechas (radio con foco itinerante)',s.pizza==='diavola'&&await page.evaluate(()=>document.activeElement?.dataset.otbPizza)==='diavola');
  check('escritorio · sin errores de JS',deskErrors.length===0,deskErrors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6 · Half Orbit */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=await boot(page,{url:'/?review=half-orbit&source=pizzas',enable:true});
  await page.waitForFunction(()=>window.RestaurantHalfOrbit?.state?.().ready&&window.RestaurantHalfOrbit.state().count>0,null,{timeout:30000}).catch(()=>{});
  const items=await page.evaluate(()=>window.RestaurantHalfOrbit?.items?.().map(x=>x.id)||[]);
  const i=items.indexOf('margarita');
  if(i>=0){
    await page.evaluate(i=>window.RestaurantHalfOrbit.goTo(i),i);
    await page.waitForFunction(()=>window.RestaurantOvenToBox.state().pizza==='margarita',null,{timeout:8000}).catch(()=>{});
    let s=await st(page);
    check('Half Orbit · la pizza que queda al frente del arco se elige en el obrador',s.pizza==='margarita'&&s.from==='half-orbit'&&s.halfOrbit.attached,JSON.stringify(s.halfOrbit));
    const j=items.indexOf('barbacoa');
    if(j>=0){await page.evaluate(j=>window.RestaurantHalfOrbit.goTo(j),j);await sleep(1200)}
    s=await st(page);
    check('Half Orbit · una pizza sin fotos del obrador no cambia la elegida',s.pizza==='margarita');
  }else check('Half Orbit · arco de pizzas disponible',false,items.join());
  check('Half Orbit · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7 · móvil */
{
  const ctx=await browser.newContext({...devices['iPhone 13']});
  const page=await ctx.newPage();
  const errors=await boot(page,{preset:true});
  await reveal(page);
  const lay=await page.evaluate(()=>{const f=document.querySelector('#oven-to-box .otb-frame').getBoundingClientRect();
    const btn=[...document.querySelectorAll('#oven-to-box .otb-nav .otb-btn')].map(b=>b.getBoundingClientRect().height);
    return {fw:f.width,vw:innerWidth,over:document.documentElement.scrollWidth>innerWidth+1,btn:Math.min(...btn)}});
  check('móvil · la tabla cabe en el ancho, sin desbordar la página, botones de 44 px',lay.fw<=lay.vw&&lay.fw>lay.vw*.8&&!lay.over&&lay.btn>=44,JSON.stringify(lay));
  await page.locator('#oven-to-box .otb-frame').tap();await sleep(650);
  let s=await st(page);
  check('móvil · un toque en la tabla avanza a «Ingredientes»',s.stage==='ingredientes');
  await page.locator('#oven-to-box .otb-frame').scrollIntoViewIfNeeded();
  await shot(page,'m-01-ingredientes.png');
  await page.evaluate(()=>window.RestaurantOvenToBox.go(3));await sleep(300);
  await page.locator('#oven-to-box [data-otb-act="box"]').tap();
  await page.waitForFunction(()=>!window.RestaurantOvenToBox.state().flying&&window.RestaurantOvenToBox.state().stage==='caja',null,{timeout:5000});await sleep(500);
  await page.locator('#oven-to-box .otb-order').scrollIntoViewIfNeeded();
  await shot(page,'m-02-caja.png');
  await page.locator('#oven-to-box [data-otb-act="add"]').tap();await sleep(300);
  check('móvil · «Añadir al pedido» con el dedo',(await lines(page))==='pizza-diavola×1');
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 8 · movimiento reducido */
{
  const ctx=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage();
  const errors=await boot(page,{preset:true});
  await page.locator('#oven-to-box').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>window.RestaurantOvenToBox.state().near,null,{timeout:10000});
  await page.waitForFunction(()=>[...document.querySelectorAll('#oven-to-box .otb-all img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  const r=await page.evaluate(()=>({all:getComputedStyle(document.querySelector('#oven-to-box .otb-all')).display,items:document.querySelectorAll('#oven-to-box .otb-all-item').length,
    loaded:[...document.querySelectorAll('#oven-to-box .otb-all img')].filter(i=>i.naturalWidth>0).length,stage:getComputedStyle(document.querySelector('#oven-to-box .otb-stage')).display}));
  check('movimiento reducido · se ven todas las etapas y la caja a la vez (5 fotos cargadas)',r.all==='grid'&&r.items===5&&r.loaded===5&&r.stage==='none',JSON.stringify(r));
  await page.locator('#oven-to-box .otb-tab[data-otb-step="3"]').click();
  await page.locator('#oven-to-box [data-otb-act="box"]').click();await sleep(60);
  const s=await st(page);
  check('movimiento reducido · «Llevar a la caja» sin animación; la caja queda marcada y el pedido disponible',!s.flying&&s.reduced&&s.stage==='caja'&&s.order.visible&&await page.locator('#oven-to-box .otb-all-item.is-on[data-otb-all-step="4"]').count()===1);
  await page.locator('#oven-to-box .otb-all').scrollIntoViewIfNeeded();
  await shot(page,'r-01-todas.png');
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 9 · LÚMINA (sin pizzas en su carta) */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=await boot(page,{enable:true});
  await page.evaluate(()=>window.RestaurantOvenToBox.box());await sleep(200);
  const s=await st(page);
  const disabled=await page.locator('#oven-to-box [data-otb-act="add"]').isDisabled();
  check('LÚMINA · sin Pedido ni esas pizzas en la carta: el botón está desactivado y lo explica',disabled&&!s.order.ok&&s.order.reason==='noOrder'&&/no está activo/.test(s.order.status),JSON.stringify(s.order));
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().mounted,null,{timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>/no está en la carta/.test(window.RestaurantOvenToBox.state().order.status),null,{timeout:8000}).catch(()=>{});
  const s2=await st(page);
  check('LÚMINA · con el Pedido encendido: «Esta pizza no está en la carta»',s2.order.reason==='noDish'&&/no está en la carta/.test(s2.order.status),JSON.stringify(s2.order));
  check('LÚMINA · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 10 · Studio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=await boot(page,{preset:true});
  await page.locator('.studio-open').first().click();
  await page.waitForSelector('#studio .studio-nav [data-panel="oven-to-box"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="oven-to-box"]').click();
  const panel=page.locator('#studio .studio-panel[data-panel="oven-to-box"]');
  await panel.waitFor({state:'visible',timeout:10000});
  const counts=await page.evaluate(()=>({stages:document.querySelectorAll('[data-otbs-stage]').length,pizzas:document.querySelectorAll('[data-otbs-pizza]').length,medias:document.querySelectorAll('[data-otbs-pizza="diavola"] [data-otbs-media]').length,
    dish:document.querySelector('[data-otbs-pizza-field="0:dishId"]')?.value}));
  check('Studio · pestaña «Obrador»: 4 etapas, 2 pizzas, 5 fotos por pizza y su plato de la carta',counts.stages===4&&counts.pizzas===2&&counts.medias===5&&counts.dish==='pizza-diavola',JSON.stringify(counts));
  const TITLE='Del horno de prueba a tu mesa';
  await panel.locator(`[data-otbs-path="${KEY}.title"]`).fill(TITLE);
  const name=panel.locator('[data-otbs-pizza-field="0:name"]');await name.fill('Diavola de la casa');await name.dispatchEvent('change');
  const text=panel.locator('[data-otbs-stage-field="horno:text"]');await text.fill('Horno de leña a {pizza}.');await text.dispatchEvent('change');
  await sleep(500);
  await page.evaluate(()=>window.RestaurantStudioShell.close());
  await page.waitForFunction(t=>document.querySelector('#oven-to-box .otb-title')?.textContent===t,TITLE,{timeout:10000}).catch(()=>{});
  const pg=await page.evaluate(()=>({t:document.querySelector('#oven-to-box .otb-title')?.textContent,n:document.querySelector('#oven-to-box .otb-pick[data-otb-pizza="diavola"] .otb-pick-name')?.textContent}));
  await page.evaluate(()=>window.RestaurantOvenToBox.go(2));await sleep(200);
  const story=(await st(page)).card.text;
  check('Studio → página · titular, nombre de la pizza y relato de etapa nuevos',pg.t===TITLE&&pg.n==='Diavola de la casa'&&story==='Horno de leña a Diavola de la casa.',JSON.stringify({...pg,story}));
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  const after=await st(page);
  const t2=await page.evaluate(()=>document.querySelector('#oven-to-box .otb-title')?.textContent);
  check('recarga tras «Guardado» · siguen el titular y el nombre (Project Model)',t2===TITLE&&after.name==='Diavola de la casa');
  /* «Ver en el obrador ↗» */
  await page.locator('.studio-open').first().click();
  await page.locator('#studio .studio-nav [data-panel="oven-to-box"]').click();
  await page.locator('[data-otbs-pizza="margarita"] summary').click();
  await page.locator('[data-otbs-show="margarita"]').click();
  await page.waitForFunction(()=>window.RestaurantOvenToBox.state().pizza==='margarita',null,{timeout:8000}).catch(()=>{});
  check('Studio · «Ver en el obrador ↗» cierra el Studio y lleva a esa pizza',(await st(page)).pizza==='margarita'&&!(await page.evaluate(()=>document.body.classList.contains('studio-open'))));
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
await local?.close?.();
const pass=checks.filter(c=>c.ok).length;
fs.writeFileSync(path.join(OUT,MODE==='red'?'report.json':'report-local.json'),JSON.stringify({commit:COMMIT,mode:MODE,pass,total:checks.length,checks},null,2));
console.log(`\n${pass}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${pass===checks.length?'CLASS42_OVEN_TO_BOX_PASS':'CLASS42_OVEN_TO_BOX_FAIL'}`);
process.exit(pass===checks.length?0:1);

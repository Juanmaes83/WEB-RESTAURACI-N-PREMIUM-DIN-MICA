/* Variante 5.16 · Pedido (Class 32) «Contador de hornada».
   «Quedan N de hoy» en la ficha: unidades del día por plato que bajan al añadir a la bolsa; en 0 el plato sale
   «Agotado por hoy» y no se puede añadir. Un pedido de prueba confirmado cuenta como vendido HOY (nivel 1: en el
   navegador, por restaurante y por día). Apagado por defecto (`modules.order.batch.enabled`).
   Uso: node tests/variant-order-hornada-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const M=createRequire(import.meta.url)(path.join(ROOT,'class32-order-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const KEY='modules.order';

/* 1 · modelo (sin navegador) */
{
  console.log('modelo');
  const off=M.normalize({});
  ok(off.batch.enabled===false&&M.batchLeft(off,'a')===null,'apagado por defecto: sin límite');
  const c=M.normalize({batch:{enabled:true,low:2,items:[{dishId:'a',units:5},{dishId:'b',units:'0'},{dishId:'c',units:''},{dishId:'d',units:-3}]}});
  ok(JSON.stringify(c.batch.units)==='{"a":5,"b":0}','unidades: número ≥ 0; vacío o negativo = sin límite',c.batch.units);
  const bag=M.add([],{dishId:'a',qty:2});
  const i=M.batchInfo(c,'a',{sold:{a:1},bag});
  ok(i.left===2&&i.low&&i.text==='¡Últimas 2 de hoy!','quedan = unidades − vendidas hoy − en la bolsa; aviso de «últimas»',i);
  ok(M.batchInfo(c,'a',{}).text==='Quedan 5 de hoy'&&M.batchInfo(c,'b',{}).soldOut&&M.batchInfo(c,'b',{}).text==='Agotado por hoy'&&!M.batchInfo(c,'c',{}).limited,'textos: quedan, agotado y sin límite');
  const big=M.add(bag,{dishId:'a',qty:9,extras:['x']});
  ok(M.inBag(M.clampBag(big,c,{a:1}),'a')===4,'la bolsa se recorta si se pasa de lo que queda',M.clampBag(big,c,{a:1}));
  ok(JSON.stringify(M.addSold({a:1},[{dishId:'a',qty:2},{dishId:'z',qty:1}]))==='{"a":3,"z":1}','lo confirmado se suma a lo vendido hoy');
  ok(JSON.stringify(M.withBatchUnits([{dishId:'a',units:5},{dishId:'b',units:1}],'a',''))==='[{"dishId":"b","units":1}]'&&
    JSON.stringify(M.withBatchUnits([],'q','7'))==='[{"dishId":"q","units":7}]','el Studio guarda una lista; vacío quita el límite');
  ok(M.dayKey(new Date(2026,11,3))==='2026-12-03','el día es la fecha local');
}

const browser=await chromium.launch({headless:true});
async function boot({viewport={width:1440,height:900},mobile=false,ctx=null}={}){
  const context=ctx||await browser.newContext({viewport,...(mobile?{hasTouch:true,isMobile:true}:{})});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push('console: '+m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail,null,{timeout:30000});
  return {context,page,errors};
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.order==='ready'&&window.RestaurantOrder?.state().mounted,null,{timeout:20000});
const settle=page=>page.waitForTimeout(160);
/* abre la ficha del plato y espera al bloque de ESE plato; si no llega, dice qué faltaba (para el CI) */
async function openDetail(page,id){
  await page.waitForFunction(()=>window.RestaurantProductDetail?.open,null,{timeout:20000});
  await page.evaluate(id=>window.RestaurantProductDetail.open(id),id);
  const ok=await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id&&document.querySelector('[data-order-block]')?.dataset.dish===id,id,{timeout:15000}).then(()=>true).catch(()=>false);
  if(!ok){
    const why=await page.evaluate(()=>({detail:document.documentElement.dataset.dishDetail,visual:document.querySelector('#detail-visual .orbit-dish')?.dataset.id||null,
      block:document.querySelector('[data-order-block]')?.dataset.dish||null,order:document.documentElement.dataset.order,pd:window.RestaurantProductDetail?.state?.()}));
    throw new Error(`la ficha de ${id} no llegó: ${JSON.stringify(why)}`);
  }
  await settle(page);
}
/* espera a que el contador del plato cumpla una condición (los cambios del Studio pasan por un retardo y un fotograma) */
const until=(page,id,fn)=>page.waitForFunction(([id,src])=>{const b=window.RestaurantOrder?.batch?.(id);return !!b&&(0,eval)(src)(b)},[id,fn.toString()],{timeout:8000}).then(()=>true).catch(()=>false);
async function closeDetail(page){
  await page.evaluate(()=>window.RestaurantProductDetail.close());
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:8000}).catch(()=>{});
}
const blk=page=>page.evaluate(()=>{const b=document.querySelector('[data-order-block]');if(!b)return null;const p=b.querySelector('[data-order-batch]');
  return {dish:b.dataset.dish,badge:p?.textContent||'',left:p?.dataset.orderBatch??null,low:!!p?.classList.contains('is-low'),out:!!p?.classList.contains('is-out'),
    soldOut:b.dataset.orderSoldOut==='1',add:!!b.querySelector('[data-order-add]'),qty:b.querySelector('[data-order-qty]')?.textContent||'',
    incDisabled:!!b.querySelector('[data-order-inc]')?.disabled}});
const B=(page,id)=>page.evaluate(id=>window.RestaurantOrder.batch(id),id);
/* tres platos con precio legible: A y B con unidades, C sin límite */
const pickDishes=async page=>(await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes'))).filter(d=>d&&d.enabled!==false&&M.parsePrice(d.price)!==null).map(d=>d.id).slice(0,3);
async function enable(page,ids,{units=[4,1],low=2}={}){
  await page.evaluate(({k,ids,units,low})=>{const C=window.RestaurantStudioConfig;C.set(`${k}.enabled`,true);
    C.set(`${k}.batch`,{enabled:true,low,items:units.map((u,i)=>({dishId:ids[i],units:u}))})},{k:KEY,ids,units,low});
  await ready(page);
  await page.waitForFunction(([id,n])=>window.RestaurantOrder?.batch?.(id)?.units===n,[ids[0],units[0]],{timeout:8000}).catch(()=>{});
  await settle(page);
}

/* 2 · escritorio: el contador en la ficha y en la bolsa */
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
let A,Bd,Cd;
{
  const {page,errors}=await boot({ctx});
  console.log('escritorio 1440×900');
  [A,Bd,Cd]=await pickDishes(page);
  ok(A&&Bd&&Cd,'hay tres platos con precio',[A,Bd,Cd]);

  /* con Pedido encendido pero la hornada apagada (por defecto) no hay contador */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page);
  await openDetail(page,A);
  ok((await blk(page)).badge===''&&(await B(page,A)).limited===false,'hornada apagada por defecto: la ficha no muestra contador');
  await closeDetail(page);

  await enable(page,[A,Bd]);
  await openDetail(page,A);
  let b=await blk(page);
  ok(b.badge==='Quedan 4 de hoy'&&b.left==='4'&&!b.low&&b.add,'la ficha dice «Quedan 4 de hoy» y deja añadir',b);
  for(let i=0;i<5;i++)await page.click('[data-order-block] [data-order-inc]').catch(()=>{});
  b=await blk(page);
  ok(b.qty==='4'&&b.incDisabled,'la cantidad no pasa de lo que queda (4) y «+» se apaga',b);
  await page.click('[data-order-block] [data-order-dec]');await page.click('[data-order-block] [data-order-dec]');
  await page.click('[data-order-block] [data-order-add]');await settle(page);
  b=await blk(page);
  ok(b.badge==='¡Últimas 2 de hoy!'&&b.low&&b.left==='2','al añadir 2 baja a «¡Últimas 2 de hoy!» (aviso desde 2)',b);
  await page.click('[data-order-block] [data-order-inc]');await page.click('[data-order-block] [data-order-add]');await settle(page);
  b=await blk(page);
  ok(b.badge==='Agotado por hoy'&&b.out&&b.soldOut&&!b.add,'al llegar a 0: «Agotado por hoy» y sin botón de añadir',b);
  ok(await page.evaluate(id=>(document.documentElement.dataset.orderSoldOut||'').split(',').includes(id),A),'la página marca el plato como agotado (para otros motores)');
  ok(await page.evaluate(id=>window.RestaurantOrder.add(id)===false,A)&&(await page.evaluate(()=>window.RestaurantOrder.state().count))===4,'tampoco se puede añadir desde fuera de la ficha');

  /* en la bolsa: «+» apagado; quitar uno lo devuelve */
  await page.evaluate(()=>window.RestaurantOrder.open());await settle(page);
  const line=await page.evaluate(id=>{const li=[...document.querySelectorAll('[data-order-line]')].find(l=>l.dataset.orderLine.split('|')[0]===id);return {inc:li?.querySelector('[data-order-line-inc]')?.disabled,key:li?.dataset.orderLine}},A);
  ok(line.inc===true,'en la bolsa, «+» de ese plato está apagado',line);
  await page.click(`[data-order-line-dec="${line.key}"]`);await settle(page);
  ok((await B(page,A)).left===1&&(await page.evaluate(k=>!document.querySelector(`[data-order-line-inc="${k}"]`).disabled,line.key)),'quitar uno de la bolsa lo devuelve (queda 1) y «+» vuelve',await B(page,A));
  await page.evaluate(()=>window.RestaurantOrder.close());await settle(page);
  b=await blk(page);
  ok(b.badge==='¡Últimas 1 de hoy!'&&b.add,'la ficha abierta sigue al contador',b);

  /* plato sin unidades: sin contador ni límite */
  await closeDetail(page);await openDetail(page,Cd);
  ok((await blk(page)).badge===''&&(await B(page,Cd)).limited===false,'un plato sin unidades no tiene contador');
  await closeDetail(page);

  /* confirmar el pedido de prueba: cuenta como vendido hoy */
  await page.evaluate(id=>window.RestaurantOrder.add(id),A);await settle(page);
  await page.evaluate(()=>window.RestaurantOrder.open());await settle(page);
  await page.click('[data-order-checkout="simulated"]');await settle(page);
  let s=await page.evaluate(()=>window.RestaurantOrder.state());
  ok(s.count===0&&s.batch.sold[A]===4&&s.batch.items[A].left===0&&s.batch.items[A].soldOut,'el pedido de prueba confirmado suma 4 vendidas hoy y el plato sigue agotado',s.batch);
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem(window.RestaurantOrder.batchKey())));
  ok(stored.day===M.dayKey()&&stored.sold[A]===4,'se guarda en el navegador, con el día',stored);
  await page.evaluate(()=>window.RestaurantOrder.close());
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await page.close();
}

/* 3 · recarga: mismo día = se conserva; otro día = vuelve a empezar */
{
  const {page,errors}=await boot({ctx});
  console.log('recarga y cambio de día');
  await enable(page,[A,Bd]);
  ok((await B(page,A)).soldOut===true,'al recargar el mismo día, sigue agotado');
  await page.evaluate(()=>{const k=window.RestaurantOrder.batchKey(),v=JSON.parse(localStorage.getItem(k));v.day='2000-01-01';localStorage.setItem(k,JSON.stringify(v))});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail,null,{timeout:30000});
  await enable(page,[A,Bd]);
  const a=await B(page,A);
  ok(a.left===4&&a.sold===0,'otro día: las vendidas vuelven a 0 («Quedan 4 de hoy»)',a);

  /* bajar las unidades por debajo de lo que hay en la bolsa recorta la bolsa */
  await page.evaluate(id=>window.RestaurantOrder.add(id),Bd);await settle(page);
  ok((await B(page,Bd)).soldOut===true,'con 1 unidad, añadir una lo agota');
  await page.evaluate(([k,A,Bd])=>window.RestaurantStudioConfig.set(`${k}.batch.items`,[{dishId:A,units:4},{dishId:Bd,units:0}]),[KEY,A,Bd]);
  await page.waitForFunction(id=>!window.RestaurantOrder.bag().some(l=>l.dishId===id),Bd,{timeout:5000}).catch(()=>{});
  ok(!(await page.evaluate(()=>window.RestaurantOrder.bag())).some(l=>l.dishId===Bd),'si el restaurante baja las unidades a 0, ese plato sale de la bolsa');

  /* apagar la hornada quita el límite */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.batch.enabled`,false),KEY);await until(page,A,b=>b.limited===false);
  for(let i=0;i<6;i++)await page.evaluate(id=>window.RestaurantOrder.add(id),A);
  ok((await page.evaluate(id=>window.RestaurantOrder.bag().filter(l=>l.dishId===id).reduce((s,l)=>s+l.qty,0),A))===6&&!(await page.evaluate(()=>document.documentElement.dataset.orderSoldOut)),'con la hornada apagada no hay límite ni agotados');
  await page.evaluate(()=>window.RestaurantOrder.clear());
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await page.close();
}

/* 4 · Studio */
{
  const {page,errors}=await boot({ctx});
  console.log('Studio');
  await enable(page,[A,Bd]);
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.waitForSelector('#studio section.ord-s-panel:not([hidden])');
  ok(await page.locator(`#studio [data-ord-path="${KEY}.batch.enabled"]`).isChecked(),'el panel Pedido tiene «Contar las unidades del día» marcado');
  await page.evaluate(id=>{const d=document.querySelector(`#studio details[data-ord-dish="${id}"]`);if(d)d.open=true},A);
  ok(await page.inputValue(`#studio [data-ord-batch-units="${A}"]`)==='4','cada plato muestra sus unidades de hoy');
  ok(/Quedan 4 de hoy/.test(await page.textContent(`#studio [data-ord-batch-now="${A}"]`)),'y lo que queda ahora',await page.textContent(`#studio [data-ord-batch-now="${A}"]`));
  await page.evaluate(id=>{const d=document.querySelector(`#studio details[data-ord-dish="${id}"]`);if(d)d.open=true},Cd);
  await page.fill(`#studio [data-ord-batch-units="${Cd}"]`,'7');await page.press(`#studio [data-ord-batch-units="${Cd}"]`,'Tab');await until(page,Cd,b=>b.left===7);
  ok((await B(page,Cd)).left===7,'escribir 7 unidades en un plato sin límite lo limita a 7',await B(page,Cd));
  await page.fill(`#studio [data-ord-batch-units="${Cd}"]`,'');await page.press(`#studio [data-ord-batch-units="${Cd}"]`,'Tab');await until(page,Cd,b=>b.limited===false);
  ok((await B(page,Cd)).limited===false,'dejarlo vacío le quita el límite');
  /* DIAGNÓSTICO 23/12 (rama diag/hornada-23-12, no se fusiona): estado antes y después de confirmar */
  const snap=(id)=>page.evaluate(id=>{const s=(()=>{try{return window.RestaurantOrder.state()}catch(e){return 'state-error:'+e.message}})();
    return {bag:window.RestaurantOrder.bag(),batch:window.RestaurantOrder.batch(id),
      state:JSON.stringify(s).slice(0,600),
      btn:[...document.querySelectorAll('[data-order-checkout]')].map(b=>({mode:b.dataset.orderCheckout,dis:b.disabled,tag:b.tagName})),
      cfgBatch:(()=>{try{return JSON.stringify(window.RestaurantStudioConfig.get('modules.order.batch')).slice(0,300)}catch(e){return 'get-error:'+e.message}})(),
      ls:Object.fromEntries(Object.entries(localStorage).filter(([k])=>/order|batch|sold|hornada/i.test(k)).map(([k,v])=>[k,String(v).slice(0,200)])),
      html:{order:document.documentElement.dataset.order,soldOut:document.documentElement.dataset.orderSoldOut||null,detail:document.documentElement.dataset.dishDetail||null,studio:document.body.classList.contains('studio-open')}}},id);
  const pre0=await snap(A);
  await page.evaluate(id=>window.RestaurantOrder.add(id),A);
  const pre=await snap(A);
  await page.evaluate(()=>{window.RestaurantOrder.open();window.__diagBtn=[...document.querySelectorAll('[data-order-checkout]')].map(b=>({mode:b.dataset.orderCheckout,dis:b.disabled}));document.querySelector('[data-order-checkout="simulated"]').click();window.RestaurantOrder.close()});
  const waited=await until(page,A,b=>b.sold===1);
  const post=await snap(A);
  ok((await B(page,A)).sold===1,'(vende 1)',{waited,pre0,pre,atClick:await page.evaluate(()=>window.__diagBtn),post,errors:errors.slice(0,5)});
  await page.click('#studio [data-ord-batch-reset]');await until(page,A,b=>b.sold===0);
  ok((await B(page,A)).sold===0,'«Empezar el día de nuevo» pone las vendidas a 0');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await page.close();
}
await ctx.close();

/* 5 · móvil 390 */
{
  const {context,page,errors}=await boot({viewport:{width:390,height:844},mobile:true});
  console.log('móvil 390×844');
  [A,Bd]=await pickDishes(page);
  await enable(page,[A,Bd],{units:[3,1]});
  await openDetail(page,A);
  const r=await page.evaluate(()=>{const p=document.querySelector('[data-order-batch]');const b=p?.getBoundingClientRect();return p&&{text:p.textContent,l:b.left,r:b.right,w:innerWidth}});
  ok(r&&r.text==='Quedan 3 de hoy'&&r.l>=0&&r.r<=r.w,'en el móvil el contador se ve dentro de la pantalla',r);
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal',ow);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nvariante 5.16 contador de hornada: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

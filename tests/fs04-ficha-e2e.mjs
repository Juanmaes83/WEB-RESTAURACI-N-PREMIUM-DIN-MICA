/* FS04 · Ficha comprable (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs04-ficha-e2e.mjs · FS04_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS04_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[],leaks=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};
const ORDER={'modules.storefront.blocks':null,'modules.order.enabled':true,
  'modules.order.variants':[{dishId:'dish-01',options:[{id:'media',label:'Media',price:'14'},{id:'entera',label:'Entera',price:'26'}]}],
  'modules.order.commonExtras':[{id:'pan',label:'Pan de masa madre',price:'2'},{id:'trufa',label:'Trufa',price:'6'}],
  'modules.order.unavailable':['trufa']};

async function boot(ctx,q){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  page.on('request',r=>{const s=r.url()+' '+(r.postData()||'');if(/sin%20cebolla|sin cebolla|muy%20hecha|muy hecha/i.test(s))leaks.push(r.url())});
  await page.goto(url+'/'+q,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantProductDetail);
  await page.evaluate(o=>{
    window.RestaurantStudioConfig.patch(o,{immediate:true});
    const ds=window.RestaurantStudioConfig.get('dishes').map(d=>d.id==='dish-02'?{...d,price:'según mercado'}:d);
    window.RestaurantStudioConfig.patch({dishes:ds},{immediate:true});
  },ORDER);
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled,null,{timeout:15000});
  return page;
}
const openDish=async(page,id)=>{
  if(await page.evaluate(()=>window.RestaurantProductDetail.isOpen())){await page.evaluate(()=>window.RestaurantProductDetail.close());await page.waitForFunction(()=>!window.RestaurantProductDetail.isOpen());await page.waitForTimeout(300)}
  await page.evaluate(i=>window.RestaurantProductDetail.open(i),id);await page.waitForFunction(i=>window.RestaurantProductDetail.state().product===i&&document.querySelector(`[data-order-block][data-dish="${i}"]`),id);
  const b=page.locator(`[data-order-block][data-dish="${id}"] [data-order-add], [data-order-block][data-dish="${id}"] [data-order-reason]`).first();
  await b.waitFor({state:'visible'});await page.waitForTimeout(250)};
const count=p=>p.evaluate(()=>window.RestaurantOrder.state().count);

try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await openDish(page,'dish-01');
  const B=page.locator('[data-order-block][data-dish="dish-01"]');

  /* pestañas */
  await page.locator('#dish-detail [role="tablist"]').waitFor();
  const tab1=page.getByRole('tab',{name:'Ingredientes'}),tab2=page.getByRole('tab',{name:'Alérgenos'});
  assert.equal(await tab1.getAttribute('aria-selected'),'true');
  await tab1.focus();await page.keyboard.press('ArrowRight');
  assert.equal(await tab2.getAttribute('aria-selected'),'true');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'fs-tab-alg');
  await page.keyboard.press('Home');
  assert.equal(await tab1.getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('#fs-panel-alg').isHidden(),true);
  ok('pestañas accesibles: tablist, flechas e Inicio');

  await page.keyboard.press('End');
  assert.equal(await page.locator('#fs-panel-alg').getAttribute('data-allergens'),'pending');
  assert.match(await page.locator('#fs-panel-alg').innerText(),/Pendiente de confirmar/);
  assert.equal(await page.locator('#detail-allergens').isVisible(),false);
  ok('alérgenos sin revisión de cocina: «Pendiente de confirmar»; el texto libre no se muestra');

  /* revisión de cocina aprobada → se muestra; si cambia la receta → vuelve a pendiente */
  await page.evaluate(async()=>{
    const K=await import('/kitchen-review.mjs');
    const d=window.RestaurantStudioConfig.get('dishes').find(x=>x.id==='dish-01');
    const rec=K.review(d,{contains:['Crustáceos','Frutos de cáscara'],owner:'Cocina (ficticio)',approved:true});
    const key=JSON.stringify(['kitchen11',new URLSearchParams(location.search).get('restaurant'),window.RestaurantStudioConfig.get('brand.name'),d.id]);
    sessionStorage.setItem(key,JSON.stringify(rec));
    document.dispatchEvent(new CustomEvent('restaurant:config-applied'));
  });
  await page.waitForFunction(()=>document.querySelector('#fs-panel-alg')?.dataset.allergens==='reviewed');
  assert.match(await page.locator('#fs-panel-alg').textContent(),/Crustáceos, Frutos de cáscara/);
  await page.evaluate(()=>{const ds=window.RestaurantStudioConfig.get('dishes').map(d=>d.id==='dish-01'?{...d,ingredients:d.ingredients+' · mantequilla'}:d);window.RestaurantStudioConfig.patch({dishes:ds},{immediate:true})});
  await page.waitForFunction(()=>document.querySelector('#fs-panel-alg')?.dataset.allergens==='pending',null,{timeout:15000});
  ok('alérgenos revisados se muestran; si cambia un ingrediente vuelven a «Pendiente de confirmar»');

  /* variante obligatoria */
  await openDish(page,'dish-01');
  assert.equal(await B.locator('[data-order-variant]:checked').count(),0);
  assert.equal(await B.locator('[data-order-add]').getAttribute('aria-disabled'),'true');
  /* aria-disabled: sigue siendo enfocable y, al pulsarlo, explica por qué no añade */
  await B.locator('[data-order-add]').click({force:true});
  assert.equal(await count(page),0);
  assert.match(await B.locator('[data-order-why]').innerText(),/Elige una opción/);
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.orderVariant),'media');
  ok('variante obligatoria sin elegir bloquea añadir y lleva el foco a las opciones');

  /* extra agotado */
  assert.equal(await B.locator('[data-order-extra="trufa"]').isDisabled(),true);
  assert.match(await B.locator('.ord-extra.is-off').innerText(),/Agotado/);
  ok('extra agotado: desactivado y rotulado');

  /* teclado: variante → extras → instrucciones → cantidad → añadir */
  await page.keyboard.press('Space');
  await B.locator('[data-order-extra]:not([disabled])').last().focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.orderLineNote),'1');
  const ta=B.locator('[data-order-line-note]');
  assert.equal(await ta.getAttribute('maxlength'),'200');
  await ta.fill('x'.repeat(230));
  assert.equal((await ta.inputValue()).length,200);
  assert.equal(await B.locator('.fs-note-count').innerText(),'200/200');
  await ta.fill('sin cebolla');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.orderInc),'1'); /* «−» está desactivado con 1 */
  ok('teclado: el orden de tabulación es lógico; instrucciones con tope de 200');

  /* dos líneas iguales con instrucciones distintas */
  await B.locator('[data-order-variant="media"]').check();
  await ta.fill('sin cebolla');await B.locator('[data-order-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===1);
  assert.equal(await ta.inputValue(),'');
  await B.locator('[data-order-variant="media"]').check();
  await ta.fill('muy hecha');await B.locator('[data-order-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===2);
  const lines=()=>page.evaluate(()=>window.RestaurantOrder.state().lines.map(l=>[l.note||'',l.qty]));
  assert.deepEqual((await lines()).sort(),[['muy hecha',1],['sin cebolla',1]]);
  ok('dos líneas iguales con instrucciones distintas quedan separadas');

  /* editar una sola línea desde la bolsa */
  await page.evaluate(()=>window.RestaurantProductDetail.close());
  await page.evaluate(()=>window.RestaurantOrder.open?.());
  const L=page.locator('[data-order-line]').filter({hasText:'muy hecha'});
  await L.locator('[data-order-note-edit]').click();
  await L.locator('[data-order-note-input]').fill('poco hecha');
  await L.locator('[data-order-note-input]').press('Enter');
  await page.waitForFunction(()=>window.RestaurantOrder.state().lines.some(l=>l.note==='poco hecha'));
  await page.locator('[data-order-line]').filter({hasText:'poco hecha'}).locator('[data-order-line-inc]').click();
  assert.deepEqual((await lines()).sort(),[['poco hecha',2],['sin cebolla',1]]);
  if(out)await shot(page,out+'/fs04-bolsa.png');
  ok('cada línea se edita por separado (instrucción y cantidad)');

  /* texto del pedido: la instrucción va en su línea; la nota general aparte */
  const txt=await page.evaluate(()=>{
    const M=window.RestaurantOrderModel,C=window.RestaurantStudioConfig,cfg=M.normalize(C.get('modules.order'));
    const k=Object.keys(localStorage).find(x=>x.startsWith('restaurant-order:'));
    const bag=JSON.parse(localStorage.getItem(k)).bag;
    return M.orderText(M.totals(bag,M.catalog(C.get('dishes'),cfg),cfg),cfg,{note:'General'});
  });
  assert.match(txt,/Media\) — 14,00\s€\n   · sin cebolla/);
  assert.match(txt,/General/);
  ok('el pedido lleva cada instrucción en su línea y la nota general separada');

  /* «Consultar» */
  await page.keyboard.press('Escape');
  await page.evaluate(()=>window.RestaurantProductDetail.open('dish-02'));
  await page.waitForFunction(()=>document.querySelector('[data-order-block][data-dish="dish-02"] [data-order-reason="ask"]'));
  assert.equal(await page.locator('[data-order-block][data-dish="dish-02"] [data-order-add]').count(),0);
  ok('un plato sin precio válido queda a consultar y no se puede añadir');

  /* móvil: zoom, teclado virtual */
  await page.setViewportSize({width:390,height:844});
  await openDish(page,'dish-01');
  const fs=await page.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('[data-order-line-note]')).fontSize));
  assert.ok(fs>=16,'16px evita el zoom automático del teclado en iOS');
  const over=await page.evaluate(()=>{const c=document.querySelector('#dish-detail .detail-copy');return c.scrollWidth-c.clientWidth});
  assert.ok(over<=1,'sin desbordamiento horizontal: '+over);
  await page.locator('[data-order-line-note]').focus();
  await page.setViewportSize({width:390,height:480});
  await page.locator('[data-order-add]').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('[data-order-add]').isVisible(),true);
  await page.evaluate(()=>{document.documentElement.style.zoom='2'});
  const over2=await page.evaluate(()=>{const c=document.querySelector('#dish-detail .detail-copy');return c.scrollWidth-c.clientWidth});
  await page.evaluate(()=>{document.documentElement.style.zoom=''});
  assert.ok(over2<=2,'con zoom 200 % no hay desbordamiento: '+over2);
  if(out)await shot(page,out+'/fs04-390.png');
  ok('móvil: 16 px en el campo, sin desbordar, «Añadir» alcanzable con el teclado abierto y con zoom');

  assert.deepEqual(leaks,[]);
  ok('las instrucciones no salen en ninguna petición (analítica incluida)');
  await ctx.close();

  /* fuera del ensayo: el pedido de siempre */
  const ctx2=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const p2=await boot(ctx2,'');
  await openDish(p2,'dish-01');
  const B2=p2.locator('[data-order-block][data-dish="dish-01"]');
  assert.equal(await B2.locator('[data-order-variant]:checked').getAttribute('value'),'media');
  assert.equal(await B2.locator('[data-order-line-note]').count(),0);
  assert.equal(await p2.locator('#dish-detail [role="tablist"]').count(),0);
  assert.equal(await B2.locator('[data-order-extra="trufa"]').isDisabled(),false);
  await B2.locator('[data-order-add]').click();
  await p2.waitForFunction(()=>window.RestaurantOrder.state().count===1);
  assert.equal(await p2.evaluate(()=>window.RestaurantOrder.state().lines[0].key),'dish-01@media');
  ok('sin ?tienda=ensayo el pedido y la ficha son los de siempre');
  await ctx2.close();

  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  console.log(`PASS FS04 · ficha comprable e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

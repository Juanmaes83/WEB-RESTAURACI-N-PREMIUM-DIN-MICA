/* FS07 · Bolsa, promociones y sugerencias (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs07-bolsa-e2e.mjs · FS07_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS07_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};
const OFFER={id:'menu-1',revision:1,name:'Menú del día',baseMinor:2190,groups:[{id:'p',label:'Principal',min:1,max:1,options:[{itemId:'dish-01',deltaMinor:0}]}]};
const COMBO={type:'combo',v:1,key:'combo:menu-1@1|p=dish-01',offerId:'menu-1',revision:1,qty:2,choices:[{groupId:'p',itemId:'dish-01'}]};
const CHECKOUT={delivery:{enabled:true,feeMinor:299},taxPercent:10,promos:[
  {code:'MENU5',kind:'fixed',valueMinor:500},
  {code:'VIEJO',kind:'fixed',valueMinor:300,until:'2020-01-31'},
  {code:'MIN50',kind:'percent',percent:10,minSubtotalMinor:5000},
  {code:'UNAVEZ',kind:'fixed',valueMinor:200,maxUses:1}]};

async function boot(ctx,q,{checkout=CHECKOUT}={}){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/'+q,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(([O,CK])=>{window.RestaurantStudioConfig.patch({'modules.order.enabled':true,'modules.order.variants':[],'modules.order.unavailable':[],
    'modules.order.batch':{enabled:false,items:[]},'modules.composer.combo':{enabled:true,offers:[O]},'modules.storefront.checkout':CK},{immediate:true})},[OFFER,checkout]);
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled&&window.RestaurantOrder.state().mounted,null,{timeout:20000});
  return page;
}
const total=p=>p.locator('#order-bag [data-order-subtotal]').innerText();
const fill=async p=>{
  await p.waitForFunction(()=>!!window.RestaurantOrderModel.lineType?.('combo')&&!!window.RestaurantOrderExtras,null,{timeout:15000});
  await p.evaluate(L=>{const R=window.RestaurantOrder;R.clear();R.addLine(L)},COMBO);
  await p.waitForFunction(()=>window.RestaurantOrder.state().count===2);
  await p.evaluate(()=>window.RestaurantOrder.open());
  await p.locator('#order-bag [data-fs-bag]').waitFor();
};
const apply=async(p,code)=>{const i=p.locator('#fs-bag-code');await i.fill(code);await i.press('Enter')};
const live=p=>p.locator('#order-bag [data-fs-bag-live]');

try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await fill(page);

  /* criterio de la guía */
  await page.locator('input[name="fs-bag-mode"][value="delivery"]').check();
  await apply(page,'menu5');
  await page.waitForFunction(()=>document.querySelector('#order-bag [data-order-subtotal]').textContent.includes('41,79'));
  assert.equal(await page.locator('#order-bag [data-order-total-label]').innerText(),'Total a pagar');
  assert.match(await page.locator('#order-bag .fs-bag-sum').innerText(),/Artículos\s+43,80\s€[\s\S]*Descuento \(MENU5\)\s+− 5,00\s€[\s\S]*Entrega\s+2,99\s€[\s\S]*IVA incluido \(10 %\)\s+3,80\s€/);
  assert.equal(await page.evaluate(()=>window.RestaurantOrderExtras.state().totalMinor),4179);
  await page.locator('input[name="fs-bag-mode"][value="pickup"]').check();
  await page.waitForFunction(()=>document.querySelector('#order-bag [data-order-subtotal]').textContent.includes('38,80'));
  ok('dos menús de 21,90 − 5,00 + entrega 2,99 = 41,79 €; con recogida 38,80 €');
  if(out)await shot(page,out+'/fs07-bolsa.png');

  /* el teclado: Enter aplica y el foco vuelve al campo */
  assert.equal(await page.evaluate(()=>document.activeElement?.closest('[data-fs-bag]')?'dentro':'fuera'),'dentro');

  /* código caducado, mínimo incumplido y no acumulable */
  await apply(page,'VIEJO');
  await page.waitForFunction(()=>/caducado/.test(document.querySelector('#order-bag [data-fs-bag-live]').textContent));
  assert.match(await total(page),/38,80/);
  await page.getByRole('button',{name:'Quitar el código MENU5'}).click();
  await page.waitForFunction(()=>document.querySelector('#order-bag [data-order-subtotal]').textContent.includes('43,80'));
  await apply(page,'MIN50');
  await page.waitForFunction(()=>/Faltan 6,20\s€/.test(document.querySelector('#order-bag [data-fs-bag-live]').textContent));
  assert.match(await total(page),/43,80/);
  await apply(page,'MENU5');await apply(page,'UNAVEZ');
  await page.waitForFunction(()=>/no se puede acumular/.test(document.querySelector('#order-bag [data-fs-bag-live]').textContent));
  assert.deepEqual(await page.evaluate(()=>window.RestaurantOrderExtras.state().applied.map(a=>a.code)),['MENU5']);
  ok('código caducado, mínimo incumplido (dice cuánto falta) y un solo código no acumulable');

  /* recalcular al cambiar artículos: con un solo menú MENU5 sigue (21,90 − 5,00) */
  await page.locator('#order-bag [data-order-line-dec^="combo:"]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===1);
  await page.waitForFunction(()=>document.querySelector('#order-bag [data-order-subtotal]').textContent.includes('16,90'));
  ok('al cambiar artículos se recalcula (un menú: 16,90 €)');

  /* el mensaje de WhatsApp lleva el desglose */
  await page.evaluate(()=>window.RestaurantStudioConfig.patch({'modules.order.output':{mode:'whatsapp',whatsapp:{phone:'+34600000000'}}},{immediate:true}));
  await page.waitForFunction(()=>document.querySelector('#order-bag [data-order-checkout="whatsapp"]')?.getAttribute('href'));
  const msg=decodeURIComponent((await page.locator('#order-bag [data-order-checkout="whatsapp"]').getAttribute('href')).split('text=')[1]);
  assert.match(msg,/Descuento MENU5: -5,00\s€/);assert.match(msg,/Recogida en el local: 0,00\s€/);assert.match(msg,/Total a pagar: 16,90\s€/);
  assert.match(msg,/pendiente de validar/);
  await page.evaluate(()=>window.RestaurantStudioConfig.patch({'modules.order.output':{mode:'simulated'}},{immediate:true}));
  ok('WhatsApp y enlace se conservan; el mensaje lleva descuento, entrega y total a pagar');

  /* doble canje: UNAVEZ se consume con el pedido de prueba */
  await page.getByRole('button',{name:'Quitar el código MENU5'}).click();
  await apply(page,'UNAVEZ');
  await page.waitForFunction(()=>window.RestaurantOrderExtras.state().applied[0]?.code==='UNAVEZ');
  await page.locator('#order-bag [data-order-checkout="simulated"]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.lastOrder()?.ref);
  const last=await page.evaluate(()=>window.RestaurantOrder.lastOrder());
  assert.equal(last.total,19.9);assert.match(last.text,/Descuento UNAVEZ/);
  await page.evaluate(()=>window.RestaurantOrder.close());
  await fill(page);
  await apply(page,'UNAVEZ');
  await page.waitForFunction(()=>/ya se ha usado/.test(document.querySelector('#order-bag [data-fs-bag-live]').textContent));
  assert.deepEqual(await page.evaluate(()=>window.RestaurantOrderExtras.state().applied),[]);
  ok('doble canje: un código de un uso no vale en el segundo pedido');

  /* sugerencias: disponibles, sin alérgenos, «Añadir» suma */
  const sug=page.locator('#order-bag .fs-bag-sug li');
  assert.ok(await sug.count()>0);
  assert.doesNotMatch(await page.locator('#order-bag .fs-bag-sug').innerText(),/alérg|allerg|sin gluten|apto/i);
  const ids=await sug.evaluateAll(ns=>ns.map(n=>n.dataset.fsSug));
  assert.ok(!ids.includes('dish-01'),'no sugiere lo que ya va en el menú');
  const add=page.locator('#order-bag .fs-bag-sug li button',{hasText:'Añadir'}).first();
  if(await add.count()){const before=(await page.evaluate(()=>window.RestaurantOrder.state().count));await add.click();
    await page.waitForFunction(b=>window.RestaurantOrder.state().count===b+1,before)}
  ok('sugerencias: solo platos disponibles fuera de la bolsa, sin afirmar nada de alérgenos');

  /* móvil: el cajón no se desborda */
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>{const p=document.querySelector('#order-bag .ord-panel');return p.scrollWidth<=p.clientWidth+1}),true);
  ok('móvil 390 px: el cajón con desglose no se desborda');
  if(out)await shot(page,out+'/fs07-movil.png');
  await ctx.close();

  /* sin configuración de cobro el cajón queda como antes */
  const ctx2=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const p2=await boot(ctx2,'?tienda=ensayo',{checkout:null});
  await p2.waitForFunction(()=>!!window.RestaurantOrderModel.lineType?.('combo')&&!!window.RestaurantOrderExtras,null,{timeout:15000});
  await p2.evaluate(()=>{const R=window.RestaurantOrder;R.clear();R.add('dish-01',{qty:1});R.open()});
  await p2.waitForTimeout(400);
  assert.equal(await p2.locator('#order-bag [data-fs-bag]').count(),0);
  assert.notEqual(await p2.locator('#order-bag [data-order-total-label]').innerText(),'Total a pagar');
  ok('sin configuración de cobro: el cajón de siempre');
  await ctx2.close();

  /* fuera del ensayo nada cambia */
  const ctx3=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx3.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const p3=await boot(ctx3,'');
  await p3.evaluate(()=>{const R=window.RestaurantOrder;R.clear();R.add('dish-01',{qty:1});R.open()});
  await p3.waitForTimeout(400);
  assert.equal(await p3.evaluate(()=>!!window.RestaurantOrderExtras),false);
  assert.equal(await p3.locator('#order-bag [data-fs-bag]').count(),0);
  ok('sin ?tienda=ensayo: ni código, ni desglose, ni sugerencias');
  await ctx3.close();

  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  console.log(`PASS FS07 · bolsa, promociones y sugerencias e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

/* Pedido (Class 32) en la ficha propia de Pizza (Class 21 · `#product-detail`).

   Pizza Slice Orbit tiene su propio modelo de producto (`pizzaSliceOrbit.products`) y su
   propio diálogo. Hasta ahora sólo se podía pedir por la API. Se comprueba que:
     · con precio, la ficha de Pizza enseña el bloque (cantidad, «Añadir» con el total) y
       añade ESA pizza (su id, su precio) a la bolsa; el botón de la bolsa va con la ficha;
     · sin precio (`price:null`, como en la demo) dice «a consultar» y no deja añadir;
     · variantes (media / entera) y extras configurados por su id funcionan igual que en
       la ficha compartida;
     · cambiar de pizza y reabrir rehace el bloque con la nueva;
     · al cerrar, el bloque se va; apagar el Pedido lo retira todo;
     · cero errores de JavaScript.

   node tests/variant-order-pizza-e2e.mjs
   node --import ./tests/support/local-resources.mjs tests/variant-order-pizza-e2e.mjs */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','variant-order-pizza');fs.mkdirSync(OUT,{recursive:true});
const {server,url:BASE}=await startServer(0);
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
const checks=[];
const check=(n,ok,d='')=>{checks.push({n,ok:!!ok});console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const euro=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n).replace(/ /g,' ');
const norm=s=>String(s||'').replace(/ /g,' ');

const browser=await chromium.launch();
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail,null,{timeout:30000});

  /* Pizza Slice Orbit en la página y precios de prueba en dos pizzas (la tercera sigue sin precio) */
  const ids=await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,list=JSON.parse(JSON.stringify(C.get('pizzaSliceOrbit.products')||[]));
    list[0].price='14,50';list[1].price='12';list[2].price=null;
    C.set('pizzaSliceOrbit.products',list);
    C.set('motion.orbitalStyle','pizza-slice-orbit');
    return list.slice(0,3).map(p=>p.id);
  });
  await page.waitForFunction(()=>document.documentElement.dataset.orbitalMotion==='pizza-slice-orbit'&&document.documentElement.dataset.pizzaSliceOrbit==='ready'&&window.RestaurantPizzaSliceOrbit,null,{timeout:30000});
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('modules.order.enabled',true)});
  await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:20000});
  check('arranque · Pizza Slice Orbit activo y Pedido montado',await page.evaluate(()=>window.RestaurantProductDetail.activeAdapter()==='pizza'));
  check('catálogo · las pizzas entran en el pedido por su id: con precio se pueden pedir; sin precio, no',
    await page.evaluate(i=>window.RestaurantOrder.orderable(i[0])&&window.RestaurantOrder.orderable(i[1])&&!window.RestaurantOrder.orderable(i[2]),ids));

  const goTo=async i=>{
    await page.evaluate(i=>{const P=window.RestaurantPizzaSliceOrbit;(P.goTo||P.select||P.setActive)?.call(P,i)},i);
    await page.waitForFunction(i=>window.RestaurantPizzaSliceOrbit.state().activeIndex===i,i,{timeout:8000}).catch(()=>{});
    await page.waitForTimeout(500);
  };
  const openPizza=async()=>{
    await page.evaluate(()=>window.RestaurantProductDetail.open(null,{via:'api'}));
    await page.waitForFunction(()=>document.querySelector('#product-detail')?.getAttribute('aria-hidden')==='false',null,{timeout:10000});
    await page.waitForFunction(()=>{const b=document.querySelector('#product-detail [data-order-block]');return b&&b.dataset.dish===document.querySelector('#product-detail').dataset.product},null,{timeout:8000}).catch(()=>{});
  };
  const closePizza=async()=>{
    await page.evaluate(()=>window.RestaurantProductDetail.close());
    await page.waitForFunction(()=>document.querySelector('#product-detail')?.getAttribute('aria-hidden')==='true',null,{timeout:8000}).catch(()=>{});
  };
  const blk=()=>page.evaluate(()=>{
    const d=document.querySelector('#product-detail'),b=d?.querySelector('[data-order-block]');
    const bag=d?.querySelector('.ord-bag-detail');
    return {product:d?.dataset.product||'',dish:b?.dataset.dish||'',inCopy:!!b?.closest('.upd-copy'),
      afterDesc:b?.previousElementSibling?.dataset?.upd==='description',
      add:b?.querySelector('[data-order-add]')?.textContent||'',reason:b?.querySelector('[data-order-reason]')?.dataset.orderReason||'',
      variants:[...(b?.querySelectorAll('[data-order-variant]')||[])].map(i=>i.value),extras:[...(b?.querySelectorAll('[data-order-extra]')||[])].map(i=>i.value),
      bagVisible:!!bag&&getComputedStyle(bag).display!=='none',color:b?getComputedStyle(b).color:'',
      shared:document.querySelectorAll('#dish-detail [data-order-block]').length};
  });

  /* 1 · con precio */
  await goTo(0);await openPizza();
  let b=await blk();
  check('ficha de Pizza · el bloque va en la ficha propia, tras la descripción, con la pizza que enseña',b.dish===ids[0]&&b.product===ids[0]&&b.inCopy&&b.afterDesc&&b.shared===0,JSON.stringify(b));
  check('ficha de Pizza · «Añadir al pedido» con su precio (14,50 €) y en tinta sobre la ficha clara',norm(b.add).includes(euro(14.5))&&/rgb\(21, 21, 19\)/.test(b.color),`${norm(b.add)} · ${b.color}`);
  check('ficha de Pizza · el botón de la bolsa está visible en la ficha',b.bagVisible);
  const shown=await page.evaluate(()=>document.querySelector('#product-detail [data-upd="price"]')?.textContent||'');
  check('ficha de Pizza · el precio escrito «14,50» se enseña con su moneda (14,50 €)',norm(shown)===euro(14.5),norm(shown));
  await closePizza();
  await page.evaluate(()=>window.RestaurantStudioConfig.set('pizzaSliceOrbit.products.0.price','14,50'));
  await page.waitForTimeout(400);
  const stage=await page.evaluate(()=>{const p=document.querySelector('.pp-price');return {t:p?.textContent||'',hidden:!!p?.hidden}});
  check('escaparate de Pizza · el precio de la pizza activa también lleva su moneda',norm(stage.t)===euro(14.5)&&!stage.hidden,JSON.stringify(stage));
  await openPizza();
  await page.screenshot({path:path.join(OUT,'01-ficha-pizza.png')});
  await page.locator('#product-detail [data-order-inc]').click();
  await page.locator('#product-detail [data-order-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===2,null,{timeout:5000}).catch(()=>{});
  let s=await page.evaluate(()=>window.RestaurantOrder.state());
  check('ficha de Pizza · «+» y «Añadir» llevan 2 × ESA pizza a su precio',s.count===2&&s.lines.length===1&&s.lines[0].dishId===ids[0]&&s.lines[0].unit===14.5&&s.lines[0].total===29,JSON.stringify(s.lines));

  /* 2 · otra pizza: el bloque se rehace */
  await closePizza();
  check('cerrar · el Pedido deja de seguir la ficha (sin plato en el bloque)',(await page.evaluate(()=>window.RestaurantOrder.state().block))===null);
  await goTo(1);await openPizza();
  b=await blk();
  const shown12=await page.evaluate(()=>document.querySelector('#product-detail [data-upd="price"]')?.textContent||'');
  check('ficha de Pizza · el precio «12» se enseña como 12,00 €',norm(shown12)===euro(12),norm(shown12));
  check('otra pizza · al reabrir, el bloque es de la nueva (12 €)',b.dish===ids[1]&&norm(b.add).includes(euro(12)),`${b.dish} · ${norm(b.add)}`);
  await closePizza();

  /* 3 · sin precio */
  await goTo(2);await openPizza();
  b=await blk();
  const shownNull=await page.evaluate(()=>{const p=document.querySelector('#product-detail [data-upd="price"]');return {t:p?.textContent||'',hidden:!!p?.hidden}});
  check('ficha de Pizza · sin precio, la ficha no enseña ninguna cifra',shownNull.t===''&&shownNull.hidden,JSON.stringify(shownNull));
  check('sin precio · «a consultar» y sin «Añadir»',b.dish===ids[2]&&b.reason==='ask'&&!b.add,JSON.stringify(b));
  await closePizza();

  /* 4 · variantes y extras por id de pizza */
  await page.evaluate(id=>{
    const C=window.RestaurantStudioConfig;
    C.set('modules.order.variants',{[id]:[{id:'media',label:'Media',price:9},{id:'entera',label:'Entera',price:16}]});
    C.set('modules.order.dishExtras',{[id]:[{id:'burrata',label:'Burrata',price:3}]});
  },ids[0]);
  await page.waitForFunction(id=>window.RestaurantOrder.variants(id).length===2,ids[0],{timeout:8000});
  await goTo(0);await openPizza();
  await page.waitForFunction(()=>document.querySelectorAll('#product-detail [data-order-variant]').length===2,null,{timeout:8000}).catch(()=>{});
  b=await blk();
  check('variantes y extras · la ficha de Pizza ofrece Media/Entera y el extra configurado por su id (además de los comunes)',b.variants.join()==='media,entera'&&b.extras.includes('burrata')&&norm(b.add).includes(euro(9)),`${b.variants} · ${b.extras} · ${norm(b.add)}`);
  await page.locator('#product-detail [data-order-variant="entera"]').check();
  await page.locator('#product-detail [data-order-extra="burrata"]').check();
  b=await blk();
  check('variantes y extras · Entera + Burrata = 19 € en el botón',norm(b.add).includes(euro(19)),norm(b.add));
  await page.locator('#product-detail [data-order-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().lines.some(l=>l.variant==='entera'),null,{timeout:5000}).catch(()=>{});
  s=await page.evaluate(()=>window.RestaurantOrder.state());
  const line=s.lines.find(l=>l.variant==='entera');
  check('variantes y extras · la bolsa lleva Entera con Burrata a 19 €',line&&line.dishId===ids[0]&&line.unit===19&&line.extras.join()==='burrata',JSON.stringify(s.lines));
  await page.screenshot({path:path.join(OUT,'02-ficha-pizza-variantes.png')});

  /* 5 · el pedido se abre desde la ficha y queda por encima */
  await page.locator('#product-detail .ord-bag-detail').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().open,null,{timeout:5000}).catch(()=>{});
  await page.waitForTimeout(900);
  const top=await page.evaluate(()=>{const p=document.querySelector('#order-bag .ord-panel').getBoundingClientRect();const e=document.elementFromPoint(p.left+p.width/2,p.top+80);
    return {ok:!!e?.closest('#order-bag'),open:window.RestaurantOrder.state().open,hit:e?(e.id||e.className||e.tagName):'',rect:[Math.round(p.left),Math.round(p.top),Math.round(p.width)]}});
  check('bolsa · se abre desde la ficha de Pizza y queda encima',top.ok&&top.open,JSON.stringify(top));
  const imgs=await page.evaluate(()=>[...document.querySelectorAll('#order-bag img')].map(i=>i.getAttribute('src')||''));
  check('bolsa · cada línea de pizza lleva la foto de su porción',imgs.length>=2&&imgs.every(src=>/pizza|slice/i.test(src)),imgs.join(' | '));
  await page.screenshot({path:path.join(OUT,'03-bolsa-sobre-pizza.png')});
  await page.evaluate(()=>window.RestaurantOrder.close());

  /* 6 · apagar */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',false));
  await page.waitForFunction(()=>!window.RestaurantOrder.state().mounted,null,{timeout:8000}).catch(()=>{});
  const left=await page.evaluate(()=>document.querySelectorAll('[data-order-block],.ord-bag-btn').length);
  check('apagar · con la ficha de Pizza abierta, el bloque y los botones se retiran',left===0,String(left));
  await closePizza();
  check('cero errores de JavaScript',errors.length===0,errors.join(' | '));
  await ctx.close();
}finally{
  await browser.close();server.close();
}
const passed=checks.filter(c=>c.ok).length;
console.log(`\nvariante pedido en Pizza (${MODE}): ${passed} PASS · ${checks.length-passed} FAIL`);
process.exit(passed===checks.length?0:1);

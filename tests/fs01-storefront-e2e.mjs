/* FS01 · Carta comercial (?tienda=ensayo) — recorrido en Chromium con datos ficticios.
   node tests/fs01-storefront-e2e.mjs                 (con red)
   FS01_MODE=local node tests/fs01-storefront-e2e.mjs (solo recursos del servidor local)
   QA_DIR=<carpeta fuera de Git> guarda capturas a 390 y 1440. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS01_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[],requests=[];
const watch=page=>{
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  page.on('request',r=>requests.push(r.url()));
};
async function context(viewport){
  const ctx=await browser.newContext({viewport});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  return ctx;
}
/* carta ficticia del local A: mismo id «p1» que en B, con precio distinto */
const seedA=()=>{
  const c=window.RestaurantStudioConfig,img=c.get('dishes')[0]?.image||'';
  c.set('brand.name','Local A');
  c.set('modules.order.unavailable',['p2']);
  c.set('modules.order.variants',[{dishId:'p5',options:[{id:'media',label:'Media',price:9},{id:'entera',label:'Entera',price:16}]}]);
  c.set('dishes',[
    {id:'p1',name:'Pizza de rúcula',short:'Rúcula fresca y parmesano',category:'Pizzas',price:'18',image:img},
    {id:'p2',name:'Pizza blanca',short:'Ricotta y limón',category:'Pizzas',price:'15',image:img},
    {id:'p3',name:'Plato oculto',short:'No se ve',category:'Principales',price:'30',enabled:false},
    {id:'p4',name:'Pescado del día',short:'Según lonja',category:'Principales',price:''},
    {id:'p5',name:'Lasaña de verduras',short:'Media o entera',category:'Principales',price:''},
    {id:'p6',name:'Postre helado',short:'Vainilla',category:'Postres',price:'6'}
  ]);
};
const visible=page=>page.evaluate(()=>window.RestaurantStorefront.state().visible);
const store=page=>page.locator('#fs-tienda');

try{
  /* 1 · sin parámetro: nada de la tienda */
  {
    const ctx=await context({width:390,height:844}),page=await ctx.newPage();watch(page);
    await page.goto(url+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
    await page.waitForTimeout(1500);
    assert.equal(await store(page).count(),0);
    assert.ok(!requests.some(u=>/\/commerce\//.test(u)),'sin ?tienda no se pide nada de commerce/');
    assert.equal(await page.evaluate(()=>!!window.RestaurantStorefront),false);
    assert.ok(await page.locator('.hero').count()>0);
    ok('apagado: ni sección, ni descargas, portada intacta');
    await ctx.close();
  }
  /* 2 · móvil 390 */
  const ctx=await context({width:390,height:844}),page=await ctx.newPage();watch(page);
  page.setDefaultTimeout(9000);
  requests.length=0;
  await page.goto(url+'/?tienda=ensayo',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.evaluate(seedA);
  await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-a');
  assert.deepEqual(await visible(page),['p1','p2','p4','p5','p6']);
  assert.equal(await page.locator('.hero + #fs-tienda').count(),1,'se añade tras la portada, no la sustituye');
  ok('carta A: oculto fuera, orden editorial, tras la portada');

  const card=id=>page.locator(`[data-fs-id="${id}"]`);
  assert.match(await card('p2').innerText(),/Agotado/);
  assert.match(await card('p4').locator('.fs-price').innerText(),/^Consultar$/);
  assert.match(await card('p5').locator('.fs-price').innerText(),/^Desde 9,00/);
  assert.equal(await card('p5').locator('.fs-open').innerText(),'Ver opciones');
  ok('agotado, «Consultar» y «Ver opciones»');

  const search=page.getByLabel('Buscar en la carta');
  await search.fill('rucula');
  assert.deepEqual(await visible(page),['p1']);
  assert.equal(await page.locator('#fs-count').innerText(),'1 resultado');
  await page.getByRole('button',{name:'Limpiar'}).click();
  assert.equal((await visible(page)).length,5);
  assert.ok(await search.evaluate(n=>n===document.activeElement));
  ok('búsqueda sin tilde con contador anunciado; limpiar devuelve el foco');

  await search.fill('pizza');
  await page.locator('[data-fs-cat="postres"]').click();
  await page.locator('.fs-empty').waitFor();
  assert.deepEqual(await visible(page),[]);
  await page.getByRole('button',{name:'Ver toda la carta'}).click();
  assert.equal((await visible(page)).length,5);
  ok('texto y categoría juntos; vacío con salida');

  /* ficha por teclado y vuelta del foco */
  const open=card('p1').locator('.fs-open');
  await open.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>window.RestaurantProductDetail?.isOpen?.());
  assert.equal(await page.evaluate(()=>window.RestaurantProductDetail.state().product),'p1');
  if(out)await page.screenshot({path:out+'/fs01-ficha-390.png'});
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!window.RestaurantProductDetail.isOpen());
  await page.waitForFunction(()=>document.activeElement?.dataset?.fsOpen==='p1');
  ok('teclado: abre la ficha compartida (Class 21) y el foco vuelve a la tarjeta');

  /* precio en vivo conservando el foco */
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('dishes',c.get('dishes').map(d=>d.id==='p1'?{...d,price:'19'}:d))});
  await page.waitForFunction(()=>/19,00/.test(document.querySelector('[data-fs-id="p1"] .fs-price')?.textContent||''));
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.fsOpen),'p1');
  ok('precio 18 → 19 € sin perder el foco');

  /* apagar el plato con su ficha abierta */
  await open.click();
  await page.waitForFunction(()=>window.RestaurantProductDetail.isOpen());
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('dishes',c.get('dishes').map(d=>d.id==='p1'?{...d,enabled:false}:d))});
  await page.waitForFunction(()=>!document.querySelector('[data-fs-id="p1"]'));
  await page.evaluate(()=>window.RestaurantProductDetail.close());
  await page.waitForFunction(()=>document.activeElement?.id==='fs-title');
  ok('plato apagado con la ficha abierta: desaparece y el foco va al título');

  /* favoritos separados de la ficha */
  const fav=card('p6').locator('.fs-fav');
  await fav.click();
  assert.equal(await fav.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.RestaurantProductDetail.isOpen()),false);
  ok('favorito no abre la ficha');

  /* recarga: conserva búsqueda del local; datos A siguen en el Studio local */
  await search.fill('postre');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-a');
  assert.equal(await search.inputValue(),'postre');
  assert.deepEqual(await visible(page),['p6']);
  assert.equal(await card('p6').locator('.fs-fav').getAttribute('aria-pressed'),'true');
  ok('recarga: conserva búsqueda y favorito del local A');

  /* local B: mismo id p1 con su propio precio; favoritos de A no pasan */
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;
    c.set('brand.name','Local B');c.set('modules.order.unavailable',[]);c.set('modules.order.variants',[]);
    c.set('dishes',[{id:'p1',name:'Pizza de rúcula',short:'Rúcula y burrata',category:'Pizzas',price:'21'},{id:'p6',name:'Postre helado',category:'Postres',price:'7'}])});
  await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-b');
  await search.fill('');
  await search.dispatchEvent('input');
  assert.match(await card('p1').locator('.fs-price').innerText(),/21,00/);
  assert.equal(await card('p6').locator('.fs-fav').getAttribute('aria-pressed'),'false');
  ok('local B aislado: precio propio y favoritos propios');

  /* id repetido: la carta no se publica */
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.set('dishes',[...c.get('dishes'),{id:'p1',name:'Duplicado',price:'3'}])});
  await page.locator('.fs-blocked').waitFor();
  assert.deepEqual(await visible(page),[]);
  ok('id repetido bloquea la carta con aviso');

  if(out){
    await page.evaluate(seedA);
    await page.waitForFunction(()=>window.RestaurantStorefront.state().locationId==='local-a');
    await store(page).scrollIntoViewIfNeeded();
    await page.evaluate(()=>window.scrollTo(0,document.querySelector('#fs-tienda').offsetTop));
    await page.screenshot({path:out+'/fs01-390.png'});
    await page.setViewportSize({width:1440,height:900});
    await page.evaluate(()=>window.scrollTo(0,document.querySelector('#fs-tienda').offsetTop));
    await page.screenshot({path:out+'/fs01-1440.png'});
  }
  /* 320: una columna sin desbordes */
  await page.setViewportSize({width:320,height:700});
  const overflow=await page.evaluate(()=>document.querySelector('#fs-tienda').scrollWidth>document.documentElement.clientWidth+1);
  assert.equal(overflow,false);
  ok('320 px sin desbordamiento horizontal');

  /* sin pedidos ni llamadas de servidor */
  assert.ok(!requests.some(u=>/\/api\//.test(u)),'ninguna llamada a /api/');
  const bag=await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('restaurant-order:')).map(k=>localStorage.getItem(k)).filter(v=>v&&v!=='[]'&&!/"bag":\[\]/.test(v)));
  assert.deepEqual(bag,[]);
  ok('sin pedidos ni llamadas a servidor');
  await ctx.close();

  /* la carta sencilla sigue funcionando con la tienda activa */
  {
    const c2=await context({width:390,height:844}),p2=await c2.newPage();watch(p2);
    await p2.goto(url+'/?tienda=ensayo&carta=lectura',{waitUntil:'domcontentloaded'});
    await p2.locator('#reading-menu').waitFor({state:'attached'});
    await p2.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
    assert.ok(await p2.locator('#reading-open').count()===1);
    ok('?carta=lectura sigue funcionando junto a la tienda');
    await c2.close();
  }
  assert.deepEqual(errors,[],'sin errores de consola');
  ok('sin errores en consola');
  console.log(`PASS FS01 · tienda de ensayo e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{
  await browser.close();
  server.close();
}

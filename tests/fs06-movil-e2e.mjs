/* FS06 · Móvil, temas e idiomas (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs06-movil-e2e.mjs · FS06_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS06_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};

async function boot(ctx,q){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/'+q,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantOrder?.state);
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;
    C.patch({'modules.order.enabled':true,'modules.order.variants':[],'modules.order.unavailable':[],'modules.storefront.theme':null},{immediate:true})});
  await page.waitForFunction(()=>window.RestaurantOrder.state().enabled&&window.RestaurantOrder.state().mounted,null,{timeout:15000});
  return page;
}
const render=p=>p.evaluate(()=>window.RestaurantStorefront?.render());
/* contraste real de un elemento: color del texto contra el primer fondo opaco hacia arriba */
const contrastOf=(p,sel)=>p.evaluate(sel=>{
  const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
  const lin=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};
  const L=({r,g,b})=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b);
  const n=document.querySelector(sel);if(!n)return null;
  const fg=parse(getComputedStyle(n).color);
  let e=n,bg=null;while(e){const c=parse(getComputedStyle(e).backgroundColor);if(c.a>.9){bg=c;break}e=e.parentElement}
  bg=bg||{r:255,g:255,b:255};
  const a=L(fg),b=L(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
},sel);

try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  const R=page.locator('#fs-tienda');

  /* barra móvil: Inicio, Carta (a la tienda), Pedido si está activo, Reservar y Visita; sin Cuenta */
  const bar=page.locator('.mobile-actions[data-fs-bar="on"]');
  await bar.waitFor();
  assert.equal(await bar.locator('[data-fs-bar-home]').getAttribute('href'),'#top');
  assert.equal(await bar.locator('[data-mobile-menu]').getAttribute('href'),'#fs-tienda');
  assert.equal(await bar.locator('.reserve-open').count(),1);
  assert.equal(await bar.locator('[data-mobile-visit]').count(),1);
  assert.equal(await bar.locator('[data-fs-bar-order]').isVisible(),true);
  assert.equal(await bar.getByText(/Cuenta/).count(),0);
  const bb=await bar.boundingBox();
  assert.ok(bb.y+bb.height<=844,'la barra cabe en pantalla');
  ok('barra móvil: Inicio, Carta, Pedido, Reservar y Visita (sin Cuenta, que no está activa)');

  /* cambiar de idioma con el pedido lleno no pierde cantidades */
  await page.evaluate(()=>{const R=window.RestaurantOrder;R.clear?.();R.add('dish-01',{qty:2});R.add('dish-02',{qty:1})});
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===3);
  await page.waitForFunction(()=>document.querySelector('[data-fs-bar-order]')?.getAttribute('aria-label')==='Pedido: 3',null,{timeout:4000});
  const before=await page.evaluate(()=>window.RestaurantOrder.state().lines.map(l=>[l.key,l.qty]));
  await page.locator('#fs-lang').selectOption('en');
  await page.waitForFunction(()=>document.documentElement.lang==='en'&&document.querySelector('#fs-tienda .fs-title').textContent==='Order in a moment');
  assert.deepEqual(await page.evaluate(()=>window.RestaurantOrder.state().lines.map(l=>[l.key,l.qty])),before);
  await page.waitForFunction(()=>document.querySelector('[data-fs-bar-home]').textContent==='Home');
  assert.equal(await R.locator('.fs-label').innerText(),'Search the menu');
  await page.locator('#fs-lang').selectOption('ar');
  await page.waitForFunction(()=>document.getElementById('fs-tienda').dir==='rtl');
  assert.equal(await R.getAttribute('lang'),'ar');
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'en','el árabe es solo una demostración de la tienda');
  assert.equal(await R.locator('.fs-demo-lang').isVisible(),true);
  assert.deepEqual(await page.evaluate(()=>window.RestaurantOrder.state().lines.map(l=>[l.key,l.qty])),before);
  ok('cambiar de idioma (ES → EN → AR demo) conserva las cantidades del pedido');

  /* RTL: precio con dígitos latinos aislado en <bdi>; flechas invertidas; teclado */
  const price=await R.locator('.fs-card .fs-price bdi').first().innerText();
  assert.match(price,/\d/);assert.doesNotMatch(price,/[٠-٩]/);
  const chips=R.locator('.fs-chip');
  await chips.nth(0).focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#fs-tienda .fs-chip')].indexOf(document.activeElement)),1,'en RTL la flecha izquierda avanza');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#fs-tienda .fs-chip')].indexOf(document.activeElement)),0);
  await page.keyboard.press('End');
  const last=await chips.count()-1;
  assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#fs-tienda .fs-chip')].indexOf(document.activeElement)),last);
  await page.keyboard.press('Enter');
  assert.equal(await chips.nth(last).getAttribute('aria-pressed'),'true');
  const xs=await page.evaluate(()=>{const a=document.querySelector('#fs-tienda .fs-chip').getBoundingClientRect(),b=document.querySelectorAll('#fs-tienda .fs-chip')[1].getBoundingClientRect();return [a.left,b.left]});
  assert.ok(xs[0]>xs[1],'en RTL la primera categoría está a la derecha');
  ok('RTL: importes legibles, flechas invertidas, Inicio/Fin y Enter con teclado');
  if(out)await shot(page,out+'/fs06-rtl.png');

  /* textos largos y zoom 200 % sin desbordar en árabe */
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.patch({dishes:C.get('dishes').map((d,i)=>i===0?{...d,name:'Pizza de temporada con burrata, tomate asado, albahaca fresca y aceite de oliva virgen extra'}:d)},{immediate:true})});
  await page.locator('#fs-lang').selectOption('es');
  await page.waitForFunction(()=>document.getElementById('fs-tienda').dir==='ltr');
  await render(page);
  for(const L of ['es','ar']){
    await page.locator('#fs-lang').selectOption(L);await render(page);
    /* zoom del navegador al 200 % = la mitad de píxeles CSS de ancho (las media queries lo ven) */
    for(const [zoom,w,h] of [['100 %',390,844],['200 %',195,422]]){
      await page.setViewportSize({width:w,height:h});await render(page);
      const over=await page.evaluate(()=>{const R=document.getElementById('fs-tienda');return [...R.querySelectorAll('.fs-card')].filter(c=>c.scrollWidth>c.clientWidth+1).length+(R.scrollWidth>R.clientWidth+1?1:0)+(document.documentElement.scrollWidth>innerWidth+1?1:0)});
      assert.equal(over,0,`sin desbordes en ${L} con zoom ${zoom}`);
    }
    await page.setViewportSize({width:390,height:844});
  }
  ok('textos largos y zoom 200 %: nada se desborda en español ni en árabe');

  /* tema: claro, oscuro y preferencia del dispositivo; contraste AA medido en pantalla */
  await page.locator('#fs-lang').selectOption('es');await render(page);
  for(const [mode,media,expect] of [['light','dark','light'],['dark','light','dark'],['auto','dark','dark'],['auto','light','light']]){
    await page.emulateMedia({colorScheme:media});
    await page.evaluate(m=>window.RestaurantStudioConfig.patch({'modules.storefront.theme':{mode:m,accent:'#ff5a36',radius:8}},{immediate:true}),mode);
    await render(page);
    assert.equal(await R.getAttribute('data-theme'),expect,`${mode} con dispositivo ${media}`);
    for(const sel of ['#fs-tienda .fs-title','#fs-tienda .fs-lede','#fs-tienda .fs-card .fs-name','#fs-tienda .fs-card .fs-price','#fs-tienda .fs-card .fs-open','#fs-tienda .fs-label']){
      const c=await contrastOf(page,sel);
      assert.ok(c>=4.5,`${sel} ${c?.toFixed(2)}:1 en ${expect}`);
    }
  }
  ok('tema claro, oscuro y según el dispositivo; contraste AA medido en pantalla');
  if(out)await shot(page,out+'/fs06-oscuro.png');
  await page.evaluate(()=>window.RestaurantStudioConfig.patch({'modules.storefront.theme':null},{immediate:true}));
  await render(page);
  assert.equal(await R.getAttribute('data-theme'),null);
  assert.equal(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--fs-t-paper')),'');
  ok('«colores del sitio»: sin tema la tienda vuelve a sus colores de siempre');

  /* teclado virtual abierto: la barra no tapa el campo */
  await page.evaluate(()=>{document.documentElement.dataset.fsKeyboard='open'});
  assert.equal(await bar.evaluate(n=>getComputedStyle(n).visibility),'hidden');
  await page.evaluate(()=>{delete document.documentElement.dataset.fsKeyboard});
  assert.equal(await bar.evaluate(n=>getComputedStyle(n).visibility),'visible');
  ok('con el teclado abierto la barra se oculta (no tapa el campo ni el botón)');

  /* lector: idioma y nombres accesibles */
  assert.equal(await page.locator('label[for="fs-lang"]').innerText(),'Idioma de la tienda');
  assert.equal(await R.locator('.fs-chips').getAttribute('aria-label'),'Categorías');
  assert.equal(await page.locator('#fs-lang option[value="ar"]').getAttribute('lang'),'ar');
  ok('lector: selector con etiqueta, grupo con nombre y opciones con su idioma');
  await ctx.close();

  /* movimiento reducido: la tienda funciona igual */
  const ctx3=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  if(local)await ctx3.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const p3=await boot(ctx3,'?tienda=ensayo&tiendalang=ar');
  await p3.waitForFunction(()=>document.getElementById('fs-tienda')?.dir==='rtl');
  assert.equal(await p3.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);
  ok('movimiento reducido y enlace directo ?tiendalang=ar');
  await ctx3.close();

  /* fuera del ensayo: nada cambia */
  const ctx2=await browser.newContext({viewport:{width:390,height:844}});
  if(local)await ctx2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const p2=await ctx2.newPage();p2.on('pageerror',e=>errors.push(e.message));
  await p2.goto(url+'/',{waitUntil:'domcontentloaded'});
  await p2.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await p2.waitForTimeout(1500);
  assert.equal(await p2.locator('#fs-tienda').count(),0);
  assert.equal(await p2.locator('.mobile-actions[data-fs-bar]').count(),0);
  assert.equal(await p2.locator('.mobile-actions > *').count(),3);
  assert.equal(await p2.locator('[data-mobile-menu]').getAttribute('href'),'#signature');
  ok('sin ?tienda=ensayo: la barra y la portada de siempre');
  await ctx2.close();

  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  console.log(`PASS FS06 · móvil, temas e idiomas e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

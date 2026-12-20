/* FS09 · Localizador y capacidad (?tienda=ensayo) — Chromium, datos ficticios, hora fija.
   node tests/fs09-localizador-e2e.mjs · FS09_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS09_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[],leaks=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const BASE={timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:4,hours:WEEK([['13:00','16:00'],['20:00','23:30']])};
const NOW=new Date('2026-12-16T21:00:00+01:00');            /* miércoles, 21:00 en Alicante */
const SITES=({centroClosed=true}={})=>[
  {...BASE,id:'centro',name:'Lúmina Centro',lat:38.345,lon:-0.481,postcodes:['03001','03002'],
    delivery:{enabled:true,postcodes:['03001'],feeMinor:299},exceptions:centroClosed?[{date:'2026-12-16',closed:true}]:[]},
  {...BASE,id:'puerto',name:'Lúmina Puerto',lat:38.339,lon:-0.476,postcodes:['03001'],capacityPerSlot:0,
    delivery:{enabled:true,postcodes:['03001'],feeMinor:349}},
  {...BASE,id:'playa',name:'Lúmina Playa',lat:38.37,lon:-0.41,postcodes:['03540'],unavailable:['dish-01'],
    delivery:{enabled:true,postcodes:['03540']}}];

async function boot(ctx,q,{locations=SITES()}={}){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  await page.clock.setFixedTime(NOW);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  page.on('request',r=>{const s=r.url()+' '+(r.postData()||'');if(/0300[12]|03540|28001/.test(s)&&!/\.(js|mjs|css|png|jpe?g|webp|svg|woff2?)(\?|$)/.test(r.url()))leaks.push(r.url())});
  await page.goto(url+'/'+q,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(L=>{const C=window.RestaurantStudioConfig;
    C.patch({'modules.order.enabled':true,'modules.order.variants':[],'modules.order.unavailable':[],'modules.order.batch':{enabled:false,items:[]},
      ...(L?{'modules.storefront.locations':L}:{})},{immediate:true})},locations);
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled&&window.RestaurantOrder.state().mounted,null,{timeout:20000});
  return page;
}
const msg=p=>p.locator('#fs-loc-msg').innerText();
const searchCp=async(p,cp,mode='pickup')=>{
  await p.locator(`#fs-locator input[name="fs-loc-mode"][value="${mode}"]`).check();
  await p.locator('#fs-loc-cp').fill(cp);await p.locator('#fs-loc-cp').press('Enter');
};
const item=(p,id)=>p.locator(`#fs-locator [data-loc-id="${id}"]`);

try{
  /* 1 · sin configuración: nada nuevo */
  {
    const ctx=await browser.newContext({viewport:{width:1280,height:900}});
    if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
    const p=await boot(ctx,'?tienda=ensayo',{locations:null});
    await p.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');await p.waitForTimeout(600);
    assert.equal(await p.locator('#fs-locator').count(),0);
    assert.equal(await p.evaluate(()=>!!window.RestaurantLocator),false);
    ok('sin `modules.storefront.locations` no aparece el localizador');
    await ctx.close();
  }

  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  await page.locator('#fs-locator').waitFor();
  assert.match(await page.locator('#fs-loc-current').innerText(),/Aún no has elegido local/);

  /* 2 · formato y cobertura */
  await searchCp(page,'123');
  assert.match(await msg(page),/5 cifras/);
  assert.equal(await page.locator('#fs-loc-cp').getAttribute('aria-invalid'),'true');
  await searchCp(page,'28001');
  assert.match(await msg(page),/Aún no llegamos/);
  assert.equal(await page.locator('#fs-locator .fs-loc-item').count(),0);
  ok('código mal escrito y código no cubierto: mensaje claro y sin resultados');

  /* 3 · dos sedes con el mismo código: una cerrada (festivo) y otra sin plazas → no se promete reparto */
  await searchCp(page,'03001','delivery');
  assert.match(await msg(page),/Ningún local puede atenderte/);
  assert.equal(await page.locator('#fs-locator .fs-loc-item').count(),2);
  assert.match(await item(page,'centro').locator('.fs-loc-next').innerText(),/Hoy está cerrado\. Vuelve a abrir el 17\/12 a las 13:00\./);
  assert.match(await item(page,'puerto').locator('.fs-loc-next').innerText(),/Hoy ya no quedan horas libres/);
  assert.equal(await item(page,'centro').locator('[data-loc-pick]').isDisabled(),true);
  assert.equal(await item(page,'puerto').locator('[data-loc-pick]').isDisabled(),true);
  assert.equal(await page.locator('#fs-locator').getByText(/Primera entrega/).count(),0);
  ok('dos sedes comparten código: una cerrada y otra sin plazas; no se promete entrega');

  /* 4 · reparto sin tarifa no se ofrece; recogida sí */
  await searchCp(page,'03540','delivery');
  assert.match(await item(page,'playa').locator('.fs-loc-next').innerText(),/aún no tiene tarifa/);
  await searchCp(page,'03540','pickup');
  assert.match(await item(page,'playa').locator('.fs-loc-next').innerText(),/Primera recogida: hoy a las 21:30 \(hora del local\)/);
  assert.match(await item(page,'playa').locator('.fs-loc-state').innerText(),/Abierto ahora/);
  ok('recogida y reparto separados: reparto sin tarifa no se ofrece, recogida a las 21:30 (21:00 + 20 min)');

  /* 5 · elegir con teclado */
  await page.evaluate(L=>window.RestaurantStudioConfig.patch({'modules.storefront.locations':L},{immediate:true}),SITES({centroClosed:false}));
  await searchCp(page,'03001','pickup');
  await item(page,'centro').locator('[data-loc-pick]').waitFor();
  assert.equal(await item(page,'centro').locator('[data-loc-pick]').isDisabled(),false);
  await item(page,'centro').locator('[data-loc-pick]').focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>window.RestaurantLocator.state().selected?.id==='centro');
  assert.match(await page.locator('#fs-loc-current').innerText(),/Pedido para: Lúmina Centro · recogida/);
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.storeLocation),'centro');
  ok('elegir un local con el teclado: queda indicado y anunciado');

  /* 6 · cambiar de sede con un plato que allí no se puede pedir: aviso, cancelar y confirmar */
  await page.evaluate(()=>{window.RestaurantOrder.clear();window.RestaurantOrder.add('dish-01')});
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===1);
  await searchCp(page,'03540','pickup');
  await item(page,'playa').locator('[data-loc-pick]').click();
  const dlg=page.locator('#fs-locator [role="alertdialog"]');
  await dlg.waitFor();
  assert.match(await dlg.innerText(),/No se pueden pedir allí/);
  const dishName=await page.evaluate(()=>window.RestaurantStorefront.catalog().find(i=>i.id==='dish-01').name);
  assert.ok((await dlg.innerText()).includes(`1 × ${dishName}`),'el aviso nombra el plato, no su id');
  assert.equal(await page.evaluate(()=>document.activeElement.className),'fs-loc-no');
  await page.keyboard.press('Escape');
  await dlg.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.RestaurantLocator.state().selected.id),'centro');
  assert.equal(await page.evaluate(()=>window.RestaurantOrder.state().count),1);
  assert.match(await page.evaluate(()=>document.activeElement.textContent),/Elegir Lúmina Playa/);
  ok('cambiar a una sede sin ese plato: se enseña antes; Escape cancela y no cambia nada');
  await item(page,'playa').locator('[data-loc-pick]').click();
  await dlg.waitFor();
  if(out)await shot(page.locator('#fs-locator'),out+'/fs09-aviso-cambio.png');
  await page.locator('#fs-locator .fs-loc-yes').click();
  await page.waitForFunction(()=>window.RestaurantLocator.state().selected?.id==='playa');
  assert.equal(await page.evaluate(()=>window.RestaurantOrder.state().count),0);
  assert.match(await msg(page),/El pedido se ha vaciado/);
  ok('al confirmar, cambia de sede y el pedido empieza de cero');

  /* 7 · sin platos en el pedido no hace falta confirmar */
  await searchCp(page,'03001','pickup');
  await item(page,'centro').locator('[data-loc-pick]').click();
  await page.waitForFunction(()=>window.RestaurantLocator.state().selected?.id==='centro');
  assert.equal(await dlg.isHidden(),true);
  ok('con el pedido vacío se cambia sin diálogo');

  /* 8 · geolocalización denegada: la lista sigue */
  await page.locator('#fs-locator .fs-loc-geo').click();
  await page.waitForFunction(()=>/permiso/.test(document.getElementById('fs-loc-msg').textContent));
  assert.ok(await page.locator('#fs-locator .fs-loc-item').count()>0);
  ok('ubicación denegada: se explica y la lista sigue disponible');

  /* 9 · móvil y zoom */
  await page.setViewportSize({width:390,height:844});
  await page.locator('#fs-locator').scrollIntoViewIfNeeded();
  const over=await page.evaluate(()=>{const b=document.getElementById('fs-locator');return b.scrollWidth-b.clientWidth});
  assert.ok(over<=1,'sin desbordar a 390 px: '+over);
  const fs=await page.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('fs-loc-cp')).fontSize));
  assert.ok(fs>=16,'16 px en el campo (sin zoom automático en iOS)');
  const tgt=await page.evaluate(()=>Math.min(...[...document.querySelectorAll('#fs-locator button')].map(b=>b.getBoundingClientRect().height)));
  assert.ok(tgt>=44,'botones de al menos 44 px: '+tgt);
  if(out)await shot(page.locator('#fs-locator'),out+'/fs09-390.png');
  ok('móvil: sin desbordar, campo a 16 px y botones de 44 px');
  await ctx.close();

  /* 10 · ubicación concedida (solo al pulsar): orden por cercanía */
  {
    const ctx3=await browser.newContext({...(out?{recordVideo:{dir:out}}:{}),viewport:{width:1280,height:900},geolocation:{latitude:38.3395,longitude:-0.4765},permissions:['geolocation']});
    if(local)await ctx3.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
    const p=await boot(ctx3,'?tienda=ensayo',{locations:SITES({centroClosed:false})});
    await p.locator('#fs-locator').waitFor();
    assert.equal(await p.locator('#fs-locator .fs-loc-item').count(),0,'no se pide la ubicación sin pulsar');
    await p.locator('#fs-locator .fs-loc-geo').click();
    try{await p.waitForFunction(()=>/cercanía/.test(document.getElementById('fs-loc-msg').textContent),null,{timeout:30000});}   /* la ubicación simulada tarda más en CI */
    catch(error){
      const permission=await p.evaluate(async()=> (await navigator.permissions.query({name:'geolocation'})).state);
      console.log('FS09 ubicación',permission,'mensaje',await msg(p));
      if(out)await shot(p.locator('#fs-locator'),out+'/fs09-fallo.png');
      throw error;
    }
    const ids=await p.locator('#fs-locator [data-loc-id]').evaluateAll(n=>n.map(x=>x.dataset.locId));
    assert.deepEqual(ids,['puerto','centro','playa']);
    assert.equal(await p.locator('#fs-locator [data-loc-id="puerto"] .fs-loc-km').count(),1);
    assert.match(await p.locator('#fs-locator [data-loc-id="puerto"] .fs-loc-km').innerText(),/^A \d+ m$/);
    if(out)await shot(p.locator('#fs-locator'),out+'/fs09-cercania.png');
    ok('ubicación concedida: solo al pulsar, distancia en cada local y sin guardarla');
    // Una actualización de Studio sin cambios de sedes no debe borrar el orden por distancia (#257 y #245).
    await p.evaluate(()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied')));
    assert.match(await msg(p),/cercanía/);
    assert.deepEqual(await p.locator('#fs-locator [data-loc-id]').evaluateAll(n=>n.map(x=>x.dataset.locId)),['puerto','centro','playa']);
    // Si cambian las coordenadas de una sede, la lista por distancia ya no vale.
    const moved=SITES({centroClosed:false});
    moved[0].lat+=0.1;
    await p.evaluate(L=>window.RestaurantStudioConfig.patch({'modules.storefront.locations':L},{immediate:true}),moved);
    await p.getByText(/Han cambiado los locales/).waitFor({timeout:5000});
    assert.equal(await p.locator('#fs-locator [data-loc-id]').count(),0);
    ok('Studio: sin cambios de sedes se conserva el orden; con sedes movidas se pide buscar otra vez');
    // Respuesta de ubicación que llega tarde y espera agotada (#245).
    await p.evaluate(()=>{navigator.geolocation.getCurrentPosition=(success,fail)=>{window.pendingGeo={success,fail}}});
    const geo=p.locator('#fs-locator .fs-loc-geo');
    await geo.click();
    await searchCp(p,'03540','pickup');
    const before=await p.evaluate(()=>window.RestaurantLocator.state());
    await p.evaluate(()=>window.pendingGeo.success({coords:{latitude:38.34,longitude:-0.48}}));
    assert.deepEqual(await p.evaluate(()=>window.RestaurantLocator.state()),before);
    await geo.click();
    await p.evaluate(()=>window.pendingGeo.fail({code:3}));
    assert.match(await msg(p),/tiempo/);
    assert.deepEqual(await p.evaluate(()=>window.RestaurantLocator.state().results),before.results);
    if(out)await shot(p.locator('#fs-locator'),out+'/fs09-tiempo.png');
    ok('respuesta tardía descartada y espera agotada sin perder la búsqueda postal');
    const video=p.video();
    await ctx3.close();
    if(out)await video.saveAs(out+'/fs09-ubicacion.webm');
  }

  /* 11 · fuera del ensayo: la web de siempre */
  {
    const ctx2=await browser.newContext({viewport:{width:1280,height:900}});
    if(local)await ctx2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
    const p2=await boot(ctx2,'');
    await p2.waitForTimeout(800);
    assert.equal(await p2.locator('#fs-locator').count(),0);
    ok('sin ?tienda=ensayo no hay localizador');
    await ctx2.close();
  }

  assert.deepEqual(leaks,[]);
  ok('el código postal no sale en ninguna petición');
  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  console.log(`PASS FS09 · localizador y capacidad e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

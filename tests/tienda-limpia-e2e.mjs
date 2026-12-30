/* C4 · la tienda y «monta tu plato» con dirección de cliente (?tienda=1, ?configurador=1): sin la palabra «ensayo» y dormidas.
   Las de probar (?tienda=ensayo, ?configurador=ensayo, ?cocina=ensayo) siguen como estaban.
     node --import ./tests/support/local-resources.mjs tests/tienda-limpia-e2e.mjs · MOTOR=webkit|chromium · FOTOS=carpeta */
import assert from 'node:assert/strict';
import * as PW from 'playwright';
import {startServer} from './static-server.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';
const M=process.env.MOTOR||'chromium',FOTOS=process.env.FOTOS||'',A='11111111-2222-4333-8444-555555555555',NIL='00000000-0000-4000-8000-000000000000',WEB='http://local-ficticio.test';
const {server,url}=await startServer(0),browser=await PW[M].launch();
let n=0,mal=0;const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'·',String(e.stack||e.message).slice(0,900))}};
const foto=(p,k)=>FOTOS?p.screenshot({path:`${FOTOS}/${M}-${k}.png`}):0;

/* una web fuera de localhost (ahí es donde el Studio pregunta), servida desde la carpeta, con el servidor simulado */
async function abre(path,{on=[],status=200,site=null,view=[390,844],cookie='',antes=null}={}){
  const c=await browser.newContext({viewport:{width:view[0],height:view[1]},reducedMotion:'reduce'}),asked=[],got=[],fallos=[];
  if(cookie)await c.addCookies([{name:'fs_local',value:cookie,url:WEB}]);
  await c.route(WEB+'/**',async r=>{const u=new URL(r.request().url());
    if(u.pathname.startsWith('/api/')){
      let b={};try{b=JSON.parse(r.request().postData()||'{}')}catch{}
      if(u.pathname==='/api/quotes')asked.push([b.action,b.restaurantId]);
      if(status!==200)return r.fulfill({status,json:{ok:false}});
      if(b.action==='site'&&site)return r.fulfill({json:{status:200,ok:true,projectId:b.restaurantId,version:1,snapshot:site}});
      return r.fulfill({json:{status:200,ok:true,enabled:on.includes(b.action)}});
    }
    got.push(u.pathname);const f=await fetch(url+u.pathname+u.search);
    await r.fulfill({status:f.status,contentType:f.headers.get('content-type')||'text/plain',body:Buffer.from(await f.arrayBuffer())})});
  const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>fallos.push(e.message));
  if(antes)await p.addInitScript(antes);
  await p.goto(WEB+path,{waitUntil:'load'});
  return {p,asked,got,fallos,cierra:async()=>{assert.deepEqual(fallos,[]);await c.close()}};
}
const lista=p=>p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail);
const tienda=p=>p.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
const pedido=p=>p.evaluate(()=>window.RestaurantStudioConfig.patch({'modules.order.enabled':true,'modules.order.unavailable':[]},{immediate:true}));
/* lo que lee una persona: texto a la vista, etiquetas y título */
const leido=p=>p.evaluate(()=>[document.title,document.body.innerText,...[...document.querySelectorAll('[aria-label],[placeholder],[title],[alt]')].filter(e=>e.offsetParent).flatMap(e=>['aria-label','placeholder','title','alt'].map(k=>e.getAttribute(k)||''))].join('\n'));
const sinTienda=async(p,got)=>{await lista(p);await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>document.documentElement.dataset.storefront||''),'');assert.equal(await p.locator('#fs-tienda').count(),0);assert.ok(!got.some(x=>x.endsWith('/commerce/storefront.mjs')),'se ha descargado la tienda')};

await ok('?tienda=1 dormida: la carta de siempre, sin descargar la tienda',async()=>{const x=await abre('/?tienda=1');await pedido(await lista(x.p).then(()=>x.p));await sinTienda(x.p,x.got);
  await x.p.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled);assert.deepEqual(x.asked.filter(a=>a[0]==='tienda-status'),[['tienda-status',NIL]]);await x.cierra()});
await ok('?tienda=1 si el servidor falla: la carta de siempre',async()=>{const x=await abre('/?tienda=1',{status:503});await sinTienda(x.p,x.got);await x.cierra()});
await ok('sin parámetro, ni se pregunta',async()=>{const x=await abre('/',{on:['tienda-status']});await sinTienda(x.p,x.got);assert.ok(!x.asked.some(a=>a[0]==='tienda-status'));await x.cierra()});
let igual='';
await ok('?tienda=ensayo sigue igual y no pregunta por la tienda',async()=>{const x=await abre('/?tienda=ensayo');await lista(x.p);await pedido(x.p);await tienda(x.p);igual=await x.p.locator('#fs-tienda').innerText();assert.ok(igual.length>80,igual);assert.ok(!x.asked.some(a=>a[0]==='tienda-status'));await x.cierra()});
await ok('?tienda=1 encendida: la misma tienda, con la ficha comprable, y nadie lee «ensayo»',async()=>{const x=await abre('/?tienda=1',{on:['tienda-status']});await lista(x.p);await pedido(x.p);await tienda(x.p);
  assert.equal(await x.p.locator('#fs-tienda').innerText(),igual);
  await x.p.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled);
  /* solo la tienda acepta líneas con tipo (menús, platos para montar): es la prueba de que Class 32 sabe que está en ella */
  await x.p.waitForFunction(()=>!!window.RestaurantOrderModel?.lineType?.('config'));
  assert.doesNotMatch(await leido(x.p),/ensayo/i);assert.ok(await x.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await x.p.locator('#fs-tienda').scrollIntoViewIfNeeded();await foto(x.p,'tienda-390');await x.cierra()});
await ok('pregunta por el local de la dirección, y en su dominio por el de la cookie',async()=>{for(const o of [['/?tienda=1&restaurantSite='+A,{}],['/?tienda=1',{cookie:A}]]){const x=await abre(o[0],o[1]);await x.p.waitForTimeout(700);assert.deepEqual(x.asked.filter(a=>a[0]==='tienda-status'),[['tienda-status',A]],o[0]);await x.p.context().close()}});
await ok('dentro de un marco (la vista previa del Studio) no se monta',async()=>{const x=await abre('/robots.txt',{on:['tienda-status']});await x.p.setContent(`<iframe src="${WEB}/?tienda=1&studioPreview=1" width=390 height=800></iframe>`).catch(()=>{});const f=await (await x.p.waitForSelector('iframe')).contentFrame();await f.waitForFunction(()=>window.RestaurantStudioConfig?.get);await x.p.waitForTimeout(900);assert.equal(await f.evaluate(()=>document.documentElement.dataset.storefront||''),'');await x.p.context().close()});

await ok('?configurador=1 dormida: «no está disponible», sin decir «ensayo»',async()=>{const x=await abre('/configurador.html?configurador=1&restaurantSite='+A);await x.p.waitForFunction(()=>document.documentElement.dataset.ensayo==='off');
  assert.equal(await x.p.evaluate(()=>getComputedStyle(document.body,'::before').content),'"Esta página no está disponible."');assert.equal(await x.p.locator('#app').isVisible(),false);assert.doesNotMatch(await x.p.title(),/ensayo/i);await x.cierra()});
await ok('en localhost ?configurador=1 también pregunta; ?configurador=ensayo no',async()=>{for(const [v,quiero] of [['1','off'],['ensayo','on']]){const c=await browser.newContext(),p=await c.newPage();await p.route('**/api/**',r=>r.fulfill({json:{ok:true,enabled:false}}));await p.goto(url+'/configurador.html?configurador='+v);await p.waitForFunction(q=>document.documentElement.dataset.ensayo===q,quiero);await c.close()}});
await ok('?configurador=1 encendida: el plato llega a la tienda por su dirección, sin leer «ensayo»',async()=>{
  const x=await abre('/configurador.html?configurador=1&restaurantSite='+A,{on:['configurador-status','tienda-status'],site:{schemaVersion:1,config:{brand:{name:'Trattoria Ficticia'},modules:{order:{enabled:true},configurator:{enabled:true,templates:[PASTA_DEMO]}}}}});
  await x.p.locator('.opt input').first().waitFor();assert.equal(await x.p.locator('.tag').innerText().then(t=>t.toLowerCase()),'trattoria ficticia');assert.doesNotMatch(await leido(x.p),/ensayo/i);await foto(x.p,'monta-390');
  for(const s of PASTA_DEMO.steps)for(let i=0;i<(s.min||0);i++){const o=x.p.locator('fieldset',{hasText:s.label}).locator('input:not(:disabled):not(:checked)').first();if(await o.count())await o.click()}   /* la página se vuelve a pintar con cada elección */
  await x.p.locator('.bar .btn').click();await x.p.waitForURL(u=>u.searchParams.get('tienda')==='1');assert.equal(new URL(x.p.url()).searchParams.get('restaurantSite'),A);await x.p.context().close()});

/* el Studio: los títulos ya no dicen «ensayo», y la firma de cocina aparece sola si el servidor la enciende */
const studio=async p=>{await p.evaluate(()=>{window.RestaurantStudioConfig.patch({'modules.order.enabled':true},{immediate:true});document.querySelector('.studio-open').click()});
  await p.locator('html[data-order-studio="ready"]').waitFor({state:'attached',timeout:30000});await p.waitForSelector('#studio .studio-nav [data-panel="order"]');await p.locator('#studio .studio-nav [data-panel="order"]').click();await p.waitForTimeout(1200)};
await ok('Studio en ?tienda=1: ningún título del panel Pedido dice «ensayo»',async()=>{const x=await abre('/?tienda=1',{on:['tienda-status'],view:[1280,900]});await lista(x.p);await tienda(x.p);await studio(x.p);const partes=['Carta comercial','Portada de la tienda','Menú combinado','Tema de la tienda'];
  /* los cuatro editores se cargan al abrir el Studio: se espera a que estén, no un tiempo fijo (30/12: un Mac lento) */
  await x.p.waitForFunction(q=>q.every(q=>[...document.querySelectorAll('#studio h4')].some(e=>e.textContent.trim().startsWith(q))),partes).catch(()=>{});
  const t=await x.p.evaluate(()=>[...document.querySelectorAll('#studio :is(h2,h3,h4,h5,summary,legend,p,button,label)')].map(e=>e.textContent.trim()));
  for(const q of partes)assert.ok(t.some(x=>x.startsWith(q)),'falta «'+q+'»');assert.deepEqual(t.filter(t=>/ensayo/i.test(t)),[]);await foto(x.p,'studio-1280');await x.cierra()});
for(const on of [false,true])await ok(`firma de cocina en el Studio normal: ${on?'encendida aparece':'dormida no aparece'}`,async()=>{const x=await abre('/',{on:on?['cocina-status']:[],view:[1280,900]});await lista(x.p);
  await x.p.evaluate(()=>{window.RestaurantCloudPreview={...(window.RestaurantCloudPreview||{}),projectId:()=>'11111111-2222-4333-8444-555555555555',saveKitchen:async()=>1}});await studio(x.p);
  assert.equal(await x.p.locator('.kitchen-review').count(),on?1:0);assert.deepEqual(x.asked.filter(a=>a[0]==='cocina-status'),[['cocina-status',A]]);if(on)assert.doesNotMatch(await x.p.locator('.kitchen-review').evaluate(e=>e.textContent),/ensayo/i);await x.cierra()});

await browser.close();server.close?.();console.log(`tienda-limpia-e2e (${M}): ${n} bien, ${mal} mal`);process.exit(mal?1:0);

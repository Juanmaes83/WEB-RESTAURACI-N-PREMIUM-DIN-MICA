/* C25 · Cupones (docs/CUPONES.md): las reglas, el Studio de verdad, el servidor que lo aplica y apagado. Datos inventados, sin red ni cobros.
   node --import ./tests/support/local-resources.mjs tests/cupones-e2e.mjs [reglas] [studio] [estrecho] [dormida]   (MOTOR=webkit para el de Safari · FOTOS=<carpeta>) */
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
import {moduleOn} from '../server/encendido.mjs';
import {quotesService} from '../server/quotes.mjs';
import {centimos,estado,revisa} from '../studio-cupones.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
const {server,url}=await startServer(0),port=new URL(url).port,MOTOR=process.env.MOTOR||'chromium',WK=MOTOR==='webkit',HOST=WK?`http://localhost:${port}`:`http://cu.test:${port}`;
const br=await pw[MOTOR].launch(WK?{}:{args:['--no-sandbox','--host-resolver-rules=MAP cu.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure=http://cu.test:'+port]});
const want=process.argv.slice(2),part=k=>!want.length||want.includes(k),FOTOS=process.env.FOTOS;if(FOTOS)mkdirSync(FOTOS,{recursive:true});
let n=0,mal=0;const ok=async(t,f)=>{try{await f();n++;console.log('PASS',t)}catch(e){mal++;console.log('FAIL',t,'\n',e.stack)}};
const HOY='2026-12-30',R='11111111-1111-4111-8111-111111111111',Q='#studio .cup',f0={code:'hola10',kind:'percent',valor:'10',min:'',from:'',until:'',usos:'',fuera:[]};

async function boot({on=true,ancho=1280,alto=1000}={}){
  const x=await br.newContext({viewport:{width:ancho,height:alto},locale:'es-ES',timezoneId:'Europe/Madrid'}),p=await x.newPage();p.fallos=[];p.pedidas=[];
  await p.clock.setFixedTime(new Date(HOY+'T12:00:00+01:00'));
  await p.addInitScript(()=>{window.__copia=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.__copia.push(s)}}})});
  p.on('pageerror',e=>p.fallos.push(e.message));p.on('request',r=>{if(/studio-cupones/.test(r.url()))p.pedidas.push(r.url())});
  await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:a==='studio-orden-status'?{ok:true,enabled:true,menu:'zonas'}:a==='accesos-status'?{ok:true,enabled:true,services:[]}:{ok:true,enabled:a==='cupones-status'&&on}})});
  await p.goto(HOST+'/');await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:45000});
  await p.evaluate(()=>document.querySelector('.studio-open').click());
  /* en localhost el producto no pregunta: se cargan los mismos ficheros a mano */
  if(WK){for(const f of ['dos-idiomas.js','accesos-datos.js','accesos-studio.js','studio-orden-datos.js','studio-orden.js'])await p.addScriptTag({url:HOST+'/'+f});if(on)await p.evaluate(()=>import('/studio-cupones.mjs'))}
  await p.waitForFunction(on=>document.documentElement.dataset.studioOrden==='listo'&&(!on||document.documentElement.dataset.cupones==='listo'),on,{timeout:40000});return p;
}
const abre=async o=>{const p=await boot(o);await p.evaluate(()=>RestaurantStudioOrden.va('cupones'));await p.locator(`${Q} [data-cup=code]`).waitFor();return p};
const q=(p,k)=>p.locator(`${Q} [data-cup="${k}"]`),promos=p=>p.evaluate(()=>RestaurantStudioConfig.get('modules.storefront.checkout.promos')||[]),dice=(p,x)=>p.locator(`${Q} .cup-di span`,{hasText:x}).waitFor(),foto=(p,k)=>FOTOS?p.screenshot({path:`${FOTOS}/${MOTOR}-${k}.png`}):null;
const foco=p=>p.evaluate(()=>document.activeElement?.dataset?.cup||document.activeElement?.id||'');

if(part('reglas')){
  await ok('reglas · euros con coma, con punto o con su signo; lo que no se entiende no se adivina',()=>{assert.deepEqual(['5','5,50','5.5 €','','0'].map(centimos),[500,550,550,0,0]);for(const x of ['cinco','1.200,50','-3','5,555'])assert.ok(Number.isNaN(centimos(x)),x)});
  await ok('reglas · un cupón bien escrito se guarda con la forma que lee el servidor',()=>{const r=revisa({...f0,min:'20',usos:'50',until:'2027-01-31',fuera:['a','a']},{hoy:HOY});assert.equal(r.ok,true);assert.deepEqual([r.cupon.code,r.cupon.kind,r.cupon.percent,r.cupon.minSubtotalMinor,r.cupon.maxUses,r.cupon.until,r.cupon.excludeIds],['HOLA10','percent',10,2000,50,'2027-01-31',['a']])});
  await ok('reglas · cada fallo dice qué casilla mirar',()=>{const c=(x,o)=>revisa({...f0,...x},{hoy:HOY,...o}).campo;
    assert.deepEqual([c({code:'ab'}),c({code:'AÑO'}),c({valor:''}),c({valor:'0'}),c({valor:'71'}),c({valor:'100'}),c({min:'x'}),c({until:'2026-12-29'}),c({from:'2027-02-01',until:'2027-01-01'}),c({usos:'0'}),c({usos:'1,5'}),c({},{promos:[{code:'Hola 10'}]})],['code','code','valor','valor','valor','valor','min','until','until','usos','usos','code'])});
  await ok('reglas · en euros, el pedido mínimo deja siempre algo por pagar',()=>{const c=min=>revisa({...f0,kind:'fixed',valor:'5',min},{hoy:HOY});assert.equal(c('').campo,'min');assert.equal(c('5').campo,'min');assert.equal(c('5').datos.n,600);assert.equal(c('6').ok,true)});
  await ok('reglas · cambiar uno conserva lo que la pantalla no enseña y deja guardar uno ya caducado',()=>{const antes={code:'VIEJO',kind:'percent',percent:5,locationId:'centro',stackable:true,until:'2026-01-01'};const r=revisa({...f0,code:'viejo',until:'2026-01-01'},{promos:[antes],antes,hoy:HOY});assert.deepEqual([r.ok,r.cupon.locationId,r.cupon.stackable,r.cupon.percent],[true,'centro',true,10])});
  await ok('reglas · activo, caducado y el que aún no empieza; el último día cuenta entero',()=>{assert.deepEqual([estado({from:'',until:HOY},HOY),estado({until:'2026-12-29'},HOY),estado({from:'2026-12-31'},HOY)],['activo','caducado','pronto'])});
  await ok('interruptor · apagado sin variable; en Producción, solo por la lista del local',()=>{const F='CUPONES_TEST';assert.equal(moduleOn(F,R,{}),false);assert.equal(moduleOn(F,R,{[F]:'1',VERCEL_ENV:'preview'}),true);assert.equal(moduleOn(F,R,{[F]:'1',VERCEL_ENV:'production'}),false);assert.equal(moduleOn(F,R,{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R+':cupones'}),true)});
}

if(part('studio')){
  const p=await abre();
  await ok('Studio · se crea con tres casillas y sin tocar nada más del proyecto',async()=>{
    const antes=await p.evaluate(()=>{const c=RestaurantStudioConfig.snapshot();delete c.modules?.storefront;return JSON.stringify(c)});
    await foto(p,'vacio');await q(p,'code').fill('hola 10');await q(p,'valor').fill('10');await q(p,'crear').click();await dice(p,'Cupón HOLA10 creado. Contará cuando publiques tu web.');
    const L=await promos(p);assert.equal(L.length,1);assert.deepEqual([L[0].code,L[0].percent],['HOLA10',10]);assert.equal(await p.locator(`${Q} li`).count(),1);assert.equal(await q(p,'code').inputValue(),'');
    assert.equal(await p.evaluate(()=>{const c=RestaurantStudioConfig.snapshot();delete c.modules?.storefront;return JSON.stringify(c)}),antes)});
  await ok('Studio · un fallo se dice al lado, lleva a su casilla y no guarda nada',async()=>{
    await q(p,'code').fill('HOLA10');await q(p,'valor').fill('5');await q(p,'crear').click();await p.locator('#cup-mal',{hasText:'Ya tienes un cupón con ese código.'}).waitFor();assert.equal(await foco(p),'code');assert.equal(await q(p,'code').getAttribute('aria-invalid'),'true');
    await q(p,'code').fill('CINCO');await q(p,'kind').selectOption('fixed');assert.ok(await q(p,'min').isVisible(),'en euros, el mínimo sale a la vista');await q(p,'crear').click();await p.locator('#cup-mal',{hasText:/Pon un pedido mínimo de 6\s€ o más/}).waitFor();assert.equal(await foco(p),'min');await foto(p,'aviso');
    assert.equal((await promos(p)).length,1)});
  await ok('Studio · con todas las opciones: mínimo, fechas, usos y platos fuera',async()=>{
    await q(p,'min').fill('20');assert.equal(await p.locator('#cup-mal').textContent(),'','el aviso se va al corregir');await p.locator(`${Q} summary`).click();await q(p,'from').fill('2027-01-02');await q(p,'until').fill('2027-01-31');await q(p,'usos').fill('50');await p.locator(`${Q} [data-fuera]`).first().check();await foto(p,'opciones');await q(p,'crear').click();await dice(p,'Cupón CINCO creado');
    const c=(await promos(p))[1];assert.deepEqual([c.kind,c.valueMinor,c.minSubtotalMinor,c.from,c.until,c.maxUses,c.excludeIds.length],['fixed',500,2000,'2027-01-02','2027-01-31',50,1]);
    const li=await p.locator(`${Q} li[data-cupon=CINCO]`).innerText();assert.match(li,/Empieza el 2 de enero de 2027/);assert.match(li,/5\s€ de descuento · Pedido mínimo 20\s€ · Del 2 de enero de 2027 al 31 de enero de 2027 · 50 usos en total · 1 plato no entra/)});
  await ok('Studio · cambiar trae sus datos; «Dejarlo como estaba» no toca nada; guardar cambia solo ese',async()=>{
    const de0=await promos(p);await p.locator('[data-cambia=HOLA10]').click();assert.equal(await foco(p),'cup-t');assert.equal(await q(p,'valor').inputValue(),'10');await q(p,'valor').fill('15');await q(p,'dejar').click();assert.deepEqual(await promos(p),de0);
    await p.locator('[data-cambia=HOLA10]').click();await q(p,'valor').fill('12,5');await q(p,'crear').click();await dice(p,'Cupón HOLA10 guardado');const L=await promos(p);assert.equal(L[0].percent,12.5);assert.deepEqual(L[1],de0[1])});
  await ok('Studio · quitar se puede recuperar, en su sitio, y con el teclado',async()=>{
    const de0=await promos(p);await p.locator(`${Q} li[data-cupon=HOLA10] [data-cup=quitar]`).focus();await p.keyboard.press('Enter');await dice(p,'Cupón HOLA10 quitado');assert.equal((await promos(p)).length,1);assert.equal(await foco(p),'recuperar');await p.keyboard.press('Enter');await dice(p,'Cupón HOLA10 recuperado');assert.deepEqual(await promos(p),de0)});
  await ok('Studio · copiar da la frase hecha, sin prometer usos ni prisas',async()=>{await p.locator(`${Q} li[data-cupon=CINCO] [data-cup=copiar]`).click();await dice(p,'Copiado');assert.match(await p.evaluate(()=>window.__copia[0]),/^Con el código CINCO tienes 5\s€ de descuento en tu pedido\. Pedido mínimo 20\s€\. Del 2 de enero/)});
  await ok('Studio · si cambia por otro lado, la lista se pone al día sin borrar lo que se escribe',async()=>{
    await q(p,'code').fill('A MEDIAS');await p.evaluate(()=>{const k='modules.storefront.checkout.promos';RestaurantStudioConfig.set(k,[...RestaurantStudioConfig.get(k),{code:'DEFUERA',kind:'percent',percent:5,locationId:'centro'}])});await p.locator(`${Q} li[data-cupon=DEFUERA]`).waitFor();assert.equal(await q(p,'code').inputValue(),'A MEDIAS');await foto(p,'lista')});
  await ok('servidor · lo creado en la pantalla y publicado baja el precio; fuera de fecha o sin el mínimo, no',async()=>{
    await p.evaluate(()=>{RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map(d=>({...d,price:'25 €'})))});
    const config=await p.evaluate(()=>RestaurantStudioConfig.snapshot()),snapshot=projectModel.normalize({config});
    const dia=['mon','tue','wed','thu','fri','sat','sun'];config.modules.storefront.locations=[{id:'local-a',name:'Uno',timezone:'Europe/Madrid',pickup:true,hours:Object.fromEntries(dia.map(d=>[d,[['12:00','23:00']]]))}];
    const pub=projectModel.normalize({config}),fuera=config.modules.storefront.checkout.promos.find(x=>x.code==='CINCO').excludeIds[0],plato=config.dishes.find(d=>d.id!==fuera).id;assert.ok(snapshot);
    const s=dia=>quotesService({restaurantId:R,now:()=>Date.parse(dia+'T12:00:00Z'),rpc:async k=>k==='quotes_context'?{publication:{version:3,snapshot:pub},bookings:[],redemptions:{}}:{}}),pide=(d,coupon,id=plato)=>s(d).create({locationId:'local-a',revision:3,mode:'pickup',lines:[{id,qty:1}],coupon,contact:{name:'Cliente inventado',phone:'600000000'}});
    const a=await pide('2027-01-10','cinco');assert.equal(a.status,201,JSON.stringify(a));assert.deepEqual([a.quote.breakdown.itemsMinor,a.quote.breakdown.discountMinor,a.quote.breakdown.totalMinor],[2500,500,2000]);
    const b=await pide('2027-01-10','HOLA10');assert.equal(b.quote.breakdown.discountMinor,313);
    for(const [d,c,id,por] of [['2027-02-01','CINCO',plato,'expired'],['2027-01-01','CINCO',plato,'early'],['2027-01-10','CINCO',fuera,'empty'],['2027-01-10','NOEXISTE',plato,'unknown']]){const r=await pide(d,c,id);assert.deepEqual([r.status,r.reason,r.detail?.reason],[422,'coupon',por],por)}});
  await ok('Studio · en inglés, sin una frase por traducir',async()=>{
    await p.evaluate(()=>dispatchEvent(new CustomEvent('restaurant:locale-request',{detail:{lang:'en'}})));await p.getByText('New coupon',{exact:true}).waitFor();const x=await p.locator(Q).innerText();assert.match(x,/Starts on 2 January 2027/);assert.doesNotMatch(x,/descuento|Pedido|usos|Cambiar|Quitar/);await foto(p,'en');assert.deepEqual(p.fallos,[])});
  await p.context().close();
}

if(part('estrecho')){
  const p=await abre({ancho:320,alto:760});
  await ok('Studio · 320 px: nada se sale, todo mide 44 o más y nada baja de 15 px',async()=>{
    await p.evaluate(()=>RestaurantStudioConfig.set('modules.storefront.checkout.promos',[{code:'UNCODIGOMUYLARGO-24-ABCD',kind:'percent',percent:10,until:'2026-01-01'},{code:'CINCO',kind:'fixed',valueMinor:500,minSubtotalMinor:2000}]));await p.locator(`${Q} summary`).click();await p.waitForTimeout(200);
    const r=await p.evaluate(()=>{const c=document.querySelector('#studio .cup'),b=c.getBoundingClientRect(),v=[...c.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().width);return {b:b.right,fuera:v.filter(e=>{const x=e.getBoundingClientRect();return x.right>b.right+1||x.left<b.left-1}).map(e=>e.className||e.tagName),bajos:[...c.querySelectorAll('button,summary,select,input:not([type=checkbox]),.cup-platos label')].filter(e=>{const h=e.getBoundingClientRect().height;return h&&h<43.9}).map(e=>e.dataset.cup||e.tagName),letra:Math.min(...v.map(e=>parseFloat(getComputedStyle(e).fontSize)))}});
    assert.deepEqual(r.fuera,[]);assert.deepEqual(r.bajos,[]);assert.ok(r.b<=321,String(r.b));assert.ok(r.letra>=15,String(r.letra));await foto(p,'320');await p.locator(`${Q} li`).last().scrollIntoViewIfNeeded();await foto(p,'320-lista');assert.deepEqual(p.fallos,[])});
  await p.context().close();
}

if(part('dormida'))await ok('apagada · ni una descarga, ni una sección, ni un dato',async()=>{const p=await boot({on:false});await p.waitForTimeout(500);assert.deepEqual(p.pedidas,[]);assert.equal(await p.locator('#studio [data-panel=cupones]').count(),0);assert.equal((await promos(p)).length,0);assert.deepEqual(p.fallos,[]);await p.context().close()});
await br.close();server.close();
console.log(`cupones (${MOTOR}): ${n} PASS${mal?` · ${mal} FAIL`:''}`);if(mal)process.exit(1);

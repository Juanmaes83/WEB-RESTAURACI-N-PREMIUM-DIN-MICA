import {journey} from '../restaurant-journey.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const test=journey();
test.mark('ventas');test.mark('plato');test.mark('plato');
assert.equal(test.report().ventas,null);
assert.equal(test.report().plato,1);
const out=process.env.QA_DIR;
if(out) await mkdir(out,{recursive:true});
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce',
   viewport:{width:1280,height:850},...(out?{recordVideo:{dir:out}}:{})});
 const exits=[], errors=[];
 // Solo en el ensayo local sin red. En CI se sigue comprobando la foto real.
 if(process.env.QA_OFFLINE_PHOTO==='1')await ctx.route('https://d8j0ntlcm91z4.cloudfront.net/**',r=>r.request().resourceType()==='image'
   ? r.fulfill({path:'assets/depth-carousel/dish-01-food.webp',contentType:'image/webp'}) : r.continue());
 await ctx.route('**/assets/retirada.webp',r=>r.fulfill({status:404,body:''}));
 await ctx.route('https://wa.me/**',async route=>{
   const request=route.request();
   const target=new URL(request.url());
   exits.push({phone:target.pathname,hasText:!!target.searchParams.get('text'),
     referrer:await request.headerValue('referer')});
   await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Salida simulada</title><p>Sin envío ni cobro</p>'});
 });
 const page=await ctx.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(8000);
 await page.goto(url+'/?carta=lectura&recorrido=ensayo');
 await page.locator('#reading-menu summary').first().click();
 await page.waitForFunction(()=>window.restaurantJourneyReport?.().plato===1);
 await page.keyboard.press('Escape');
 await page.locator('#reading-menu').waitFor({state:'hidden'});
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('modules.whatsapp.phone','');
   c.set('modules.order.output.whatsapp.phone','');
   c.set('modules.order.output.mode','whatsapp');
   c.set('modules.order.enabled',true);
 });
 await page.waitForFunction(()=>window.RestaurantOrder.state().mounted && window.RestaurantOrder.state().mode==='whatsapp');
 await page.evaluate(()=>{
   const order=window.RestaurantOrder;
   const dish=order.dishes().find(d=>d && order.orderable(d.id));
   order.add(dish.id,{qty:1});
   order.open();
 });
 // El botón puede estar listo antes de que Chromium decodifique la foto.
 // Cada cambio de configuración puede sustituir la fila y su imagen.
 async function checkThumbnail(stage,expectedPath){
   const thumb=page.locator('[data-order-lines] img.ord-thumb').first();
   await thumb.waitFor({state:'visible'});
   const started=Date.now();
   const readyAtStart=await thumb.evaluate(img=>img.complete && img.naturalWidth>0);
   await page.waitForFunction(path=>{
     const img=document.querySelector('[data-order-lines] img.ord-thumb');
     return img?.complete && img.naturalWidth>0 && img.naturalHeight>0 &&
       (!path || new URL(img.currentSrc).pathname===path);
   },expectedPath||null);
   const image=await thumb.evaluate(async img=>{
     await img.decode();
     const rect=img.getBoundingClientRect();
     return {connected:img.isConnected,width:img.naturalWidth,height:img.naturalHeight,
       visible:rect.width>0 && rect.height>0,local:new URL(img.currentSrc).origin===location.origin};
   });
   assert.ok(image.connected && image.visible && image.width>0 && image.height>0);
   if(expectedPath)assert.ok(image.local);
   console.log('Miniatura',stage,JSON.stringify({readyAtStart,elapsedMs:Date.now()-started,...image}));
 }
 const disabled=page.locator('button[data-order-checkout="whatsapp"]:disabled');
 await disabled.waitFor();
 const launch=page.locator('#reading-open');
 assert.equal(await launch.isVisible(),false,'La carta no debe tapar el total ni la salida');
 await disabled.evaluate(button=>button.click());
 const snapshot=()=>page.evaluate(()=>window.restaurantJourneyReport());
 assert.deepEqual(await snapshot(),{carta:1,plato:1,reserva:0,salidaPedido:0,salidaWhatsApp:0,ventas:null,reservasConfirmadas:null});
 assert.equal(exits.length,0);
 await checkThumbnail('sin-telefono');
 if(out)await page.screenshot({path:out+'/13-sin-telefono.png'});
 await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.output.whatsapp.phone','+1 202 555 0142'));
 const checkout=page.locator('a[data-order-checkout="whatsapp"]');
 const back=page.locator('[data-order-back]');
 for(let i=0;i<2;i++){
   if(i)await page.evaluate(()=>window.RestaurantOrder.open());
   await checkout.waitFor();
   assert.equal(await back.isVisible(),false,'La salida anterior no debe acompañar al pedido');
   assert.equal(await launch.isVisible(),false);
   await checkThumbnail('whatsapp-'+i);
   if(!i && out)await page.screenshot({path:out+'/13-salida.png'});
   const popup=ctx.waitForEvent('page',{timeout:8000});
   const [tab]=await Promise.all([popup,checkout.click()]);
   await tab.waitForLoadState();
   assert.equal(await tab.title(),'Salida simulada');
   await tab.close();
   await back.waitFor();
   assert.deepEqual(exits[i],{phone:'/12025550142',hasText:true,referrer:null});
   assert.deepEqual(await snapshot(),{carta:1,plato:1,reserva:0,salidaPedido:1,salidaWhatsApp:1,ventas:null,reservasConfirmadas:null});
   if(!i && out)await page.screenshot({path:out+'/13-tras-salida.png'});
   await back.click();
   await launch.waitFor({state:'visible'});
 }
 assert.equal(exits.length,2);
 await page.locator('.reserve-open:visible').first().click();
 const report=await page.evaluate(()=>window.restaurantJourneyReport());
 assert.deepEqual(report,{carta:1,plato:1,reserva:1,salidaPedido:1,salidaWhatsApp:1,ventas:null,reservasConfirmadas:null});
 // Una visita nueva separa el enlace de pedidos de la salida por WhatsApp.
 const destinations=[];
 await ctx.route('https://pedidos.example/**',async route=>{
   const request=route.request();
   destinations.push([request.url(),await request.headerValue('referer')]);
   await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Pedidos de prueba</title>'});
 });
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'/?carta=lectura&recorrido=ensayo');
 await page.locator('#reading-menu[open]').waitFor();
 await page.keyboard.press('Escape');
 await page.locator('#reading-menu').waitFor({state:'hidden'});
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('modules.order.output.link.url','');
   c.set('modules.order.output.mode','link');
   c.set('modules.order.enabled',true);
 });
 await page.waitForFunction(()=>window.RestaurantOrder.state().mounted && window.RestaurantOrder.state().mode==='link');
 await page.evaluate(()=>{
   const order=window.RestaurantOrder;
   order.clear();
   const dish=order.dishes().find(d=>d && order.orderable(d.id));
   order.add(dish.id,{qty:1});
   order.open();
 });
 await page.locator('button[data-order-checkout="link"]:disabled').waitFor();
 const beforeLink={carta:1,plato:0,reserva:0,salidaPedido:0,salidaWhatsApp:0,ventas:null,reservasConfirmadas:null};
 assert.deepEqual(await snapshot(),beforeLink);
 const destination='https://pedidos.example/carta';
 await page.evaluate(value=>window.RestaurantStudioConfig.set('modules.order.output.link.url',value),destination);
 const link=page.locator('a[data-order-checkout="link"]');
 await link.focus();
 assert.equal(await launch.isVisible(),false);
 assert.deepEqual(destinations,[]);
 await checkThumbnail('enlace-movil');
 if(out)await page.screenshot({path:out+'/13-enlace-movil.png'});
 const opened=ctx.waitForEvent('page',{timeout:8000});
 const [orders]=await Promise.all([opened,link.press('Enter')]);
 await orders.waitForLoadState();
 assert.equal(await orders.title(),'Pedidos de prueba');
 assert.equal(await orders.evaluate(()=>window.opener===null),true);
 await orders.close();
 await back.waitFor();
 assert.deepEqual(destinations,[[destination,null]]);
 assert.equal(exits.length,2);
 assert.deepEqual(await snapshot(),{...beforeLink,salidaPedido:1});
 if(out)await page.screenshot({path:out+'/13-enlace-regreso.png'});
 await back.click();
 await launch.waitFor({state:'visible'});
 // Cambiar la fotografía en el borrador local sin alterar el pedido.
 const asset='assets/depth-carousel/dish-01-food.webp';
 const original=await page.evaluate(()=>{
   const order=window.RestaurantOrder;
   return {id:order.state().lines[0].dishId,subtotal:order.state().subtotal,qty:order.state().count};
 });
 assert.ok(original.subtotal>0 && original.qty===1);
 const changePhoto=asset=>page.evaluate(({asset,id})=>{
   const c=window.RestaurantStudioConfig;
   c.set('dishes',c.get('dishes').map(d=>d?.id===id?{...d,image:{src:asset}}:d));
   window.RestaurantOrder.open();
 },{asset,id:original.id});
 await changePhoto('assets/retirada.webp');
 const broken=page.locator('[data-order-lines] img.ord-thumb').first();
 await page.waitForFunction(()=>{
   const img=document.querySelector('[data-order-lines] img.ord-thumb');
   return img?.src.endsWith('/assets/retirada.webp')&&img.complete&&!img.naturalWidth;
 });
 if(out)await page.screenshot({path:out+'/13-foto-retirada.png'});
 assert.equal(await broken.isVisible(),false,'La foto retirada no debe mostrar un icono roto');
 assert.deepEqual(await page.evaluate(()=>{
   const state=window.RestaurantOrder.state();
   return {id:state.lines[0].dishId,subtotal:state.subtotal,qty:state.count};
 }),original);
 await changePhoto(asset);
 await checkThumbnail('foto-local','/'+asset);
 const previousExit=page.locator('[data-order-done]');
 assert.equal(await previousExit.evaluate(n=>n.hidden),true);
 assert.equal(await previousExit.isVisible(),false,'El aviso oculto no debe ocupar espacio');
 assert.equal(await back.isVisible(),false);
 assert.deepEqual(await page.evaluate(()=>{
   const order=window.RestaurantOrder;
   return {id:order.state().lines[0].dishId,subtotal:order.state().subtotal,qty:order.state().count};
 }),original);
 assert.equal(destinations.length,1);
 if(out)await page.screenshot({path:out+'/13-foto-local.png'});
 await page.goto(url);
 assert.equal(await page.evaluate(()=>typeof window.restaurantJourneyReport),'undefined');
 assert.deepEqual(errors,[]);
 const video=page.video();
 await page.close();
 if(out)await video.saveAs(out+'/13-recorrido.webm');
 await ctx.close();
 console.log('PASS WhatsApp y enlace en visitas separadas, sin ventas atribuidas',report);
}finally{await b.close();server.close()}

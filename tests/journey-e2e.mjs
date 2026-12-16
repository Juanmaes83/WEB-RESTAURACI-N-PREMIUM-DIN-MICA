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
 const disabled=page.locator('button[data-order-checkout="whatsapp"]:disabled');
 await disabled.waitFor();
 const launch=page.locator('#reading-open');
 assert.equal(await launch.isVisible(),false,'La carta no debe tapar el total ni la salida');
 await disabled.evaluate(button=>button.click());
 const snapshot=()=>page.evaluate(()=>window.restaurantJourneyReport());
 assert.deepEqual(await snapshot(),{carta:1,plato:1,reserva:0,salidaPedido:0,salidaWhatsApp:0,ventas:null,reservasConfirmadas:null});
 assert.equal(exits.length,0);
 if(out)await page.screenshot({path:out+'/13-sin-telefono.png'});
 await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.output.whatsapp.phone','+1 202 555 0142'));
 const checkout=page.locator('a[data-order-checkout="whatsapp"]');
 const back=page.locator('[data-order-back]');
 for(let i=0;i<2;i++){
   if(i)await page.evaluate(()=>window.RestaurantOrder.open());
   await checkout.waitFor();
   assert.equal(await launch.isVisible(),false);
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
 await page.goto(url);
 assert.equal(await page.evaluate(()=>typeof window.restaurantJourneyReport),'undefined');
 assert.deepEqual(errors,[]);
 const video=page.video();
 await page.close();
 if(out)await video.saveAs(out+'/13-recorrido.webm');
 await ctx.close();
 console.log('PASS WhatsApp y enlace en visitas separadas, sin ventas atribuidas',report);
}finally{await b.close();server.close()}

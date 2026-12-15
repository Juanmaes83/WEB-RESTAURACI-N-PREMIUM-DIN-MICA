import {journey} from '../restaurant-journey.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const test=journey();
test.mark('ventas');test.mark('plato');test.mark('plato');
assert.equal(test.report().ventas,null);
assert.equal(test.report().plato,1);
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const page=await b.newPage();
 page.setDefaultTimeout(8000);
 await page.goto(url+'/?carta=lectura&recorrido=ensayo');
 await page.locator('#reading-menu summary').first().click();
 await page.waitForFunction(()=>window.restaurantJourneyReport?.().plato===1);
 await page.keyboard.press('Escape');
 await page.evaluate(()=>{
   const link=document.createElement('a');
   link.href='https://wa.me/';
   link.dataset.orderCheckout='whatsapp';
   link.onclick=e=>e.preventDefault();
   document.body.append(link);
   link.click();link.click();
   link.remove();
 });
 await page.locator('.reserve-open:visible').first().click();
 const report=await page.evaluate(()=>window.restaurantJourneyReport());
 assert.deepEqual(report,{carta:1,plato:1,reserva:1,salidaPedido:1,salidaWhatsApp:1,ventas:null,reservasConfirmadas:null});
 await page.goto(url);
 assert.equal(await page.evaluate(()=>typeof window.restaurantJourneyReport),'undefined');
 console.log('PASS',report);
}finally{await b.close();server.close()}

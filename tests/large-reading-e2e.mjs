import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const page=await b.newPage({viewport:{width:320,height:850}});
 page.setDefaultTimeout(7500);
 await page.goto(url+'/?carta=lectura');
 const menu=page.locator('#reading-menu');
 const zoom=menu.getByRole('button',{name:'Letra grande'});
 const first=menu.locator('summary').first();
 const verifyLabel=async label=>{
   const state=await first.evaluate(el=>[getComputedStyle(el,'::after').content,el.scrollWidth<=el.clientWidth]);
   assert.ok(state[0].includes(label));
   assert.ok(state[1]);
   assert.ok(await menu.evaluate(n=>n.scrollWidth<=n.clientWidth));
 };
 await verifyLabel('Ver detalles');
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/18-normal.png'});
 await first.click();
 await verifyLabel('Ocultar detalles');
 await first.click();
 await zoom.click();
 await verifyLabel('Ver detalles');
 await first.click();
 await verifyLabel('Ocultar detalles');
 assert.ok(await menu.locator('header button').evaluate(n=>n.offsetHeight<60&&n.scrollWidth<=n.clientWidth));
 assert.equal(await zoom.getAttribute('aria-pressed'),'true');
 assert.equal(await first.evaluate(el=>getComputedStyle(el).fontSize),'24px');
 assert.match(await first.ariaSnapshot(),/€.*Disponible/s);
 await menu.getByText('Ingredientes ·',{exact:true}).first().waitFor();
 assert.equal(await menu.evaluate(n=>n.scrollWidth<=n.clientWidth),true);
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/18-grande.png'});
 await zoom.click();
 assert.equal(await zoom.getAttribute('aria-pressed'),'false');
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('modules.order.unavailable',[c.get('dishes')[0].id]);
 });
 await first.getByText('Agotado',{exact:true}).waitFor();
 assert.match(await first.ariaSnapshot(),/€.*Agotado/s);
 if(!await first.evaluate(n=>n.parentElement.open))await first.click();
 await verifyLabel('Ocultar detalles');
 await menu.getByText('Ingredientes ·',{exact:true}).first().waitFor();
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/18-agotado.png'});
 console.log('PASS 320px, letra grande, precio, disponibilidad e ingredientes');
}finally{await b.close();server.close()}

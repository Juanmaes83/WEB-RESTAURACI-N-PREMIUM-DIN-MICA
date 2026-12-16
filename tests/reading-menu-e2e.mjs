import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const out=process.env.QA_DIR;
const browser=await chromium.launch();
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},...(out?{recordVideo:{dir:out}}:{})});
 const page=await ctx.newPage();
 page.setDefaultTimeout(7500);
 page.on('pageerror',e=>console.error(e.message));
 await page.goto(url+'/?carta=lectura',{waitUntil:'domcontentloaded'});
 const menu=page.locator('#reading-menu');
 await menu.waitFor();
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('modules.order.unavailable',[c.get('dishes')[0].id]);
 });
 await menu.locator('summary.limited').first().waitFor();
 const summaries=menu.locator('summary');
 const count=await summaries.count();
 assert.ok(count>=2);
 const first=summaries.first();
 console.log(await first.ariaSnapshot());
 async function audit(){
   for(const row of await summaries.all()){
     const tree=await row.ariaSnapshot();
     assert.match(tree,/€|Precio a consultar/);
     assert.match(tree,/Disponible|Agotado|Consultar en sala|Hornada agotada/);
   }
 }
 await audit();
 assert.match(await first.ariaSnapshot(),/Agotado/);
 await first.locator('small').evaluate(n=>n.hidden=true);
 await assert.rejects(audit,/Agotado/);
 await first.locator('small').evaluate(n=>n.hidden=false);
 await menu.locator('nav button').first().focus();
 await page.keyboard.press('Enter');
 for(let i=0;i<count;i++){
   await page.keyboard.press('Tab');
   assert.ok(await summaries.nth(i).evaluate(n=>n===document.activeElement));
   await page.keyboard.press('Enter');
   assert.ok(await summaries.nth(i).evaluate(n=>n.parentElement.open));
   if(!i && out)await page.screenshot({path:out+'/07-movil.png'});
   await page.keyboard.press('Enter');
 }
 await page.keyboard.press('Enter');
 await page.keyboard.press('Tab');
 await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.activeElement.tagName),'H2');
 await page.setViewportSize({width:1280,height:850});
 if(out)await page.screenshot({path:out+'/07-escritorio.png'});
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('dishes',c.get('dishes').map((d,i)=>i?d:{...d,price:'19 €',category:'Especiales'}));
   c.set('modules.order.unavailable',[]);
 });
 await menu.getByRole('button',{name:'Especiales'}).click();
 await first.getByText('Disponible').waitFor();
 assert.match(await first.ariaSnapshot(),/19,00/);
 assert.equal(await menu.locator('nav button').count(),2);
 assert.equal(await menu.evaluate(n=>n.scrollWidth<=n.clientWidth),true);
 await page.keyboard.press('Escape');
 await menu.waitFor({state:'hidden'});
 const video=page.video();
 await page.close();
 if(out)await video.saveAs(out+'/07-carta.webm');
 await ctx.close();
 console.log('PASS',count,'platos, teclado, precio, estado y contraprueba');
}finally{await browser.close();server.close()}

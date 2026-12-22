import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const page=await b.newPage({viewport:{width:1280,height:960}});
 page.setDefaultTimeout(9000);
 const open=async()=>{
   await page.goto(url+'/?cocina=ensayo',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail);
   await page.locator('.studio-open').first().click();
   await page.locator('html[data-order-studio="ready"]').waitFor({state:'attached',timeout:30000});
   await page.locator('#studio [data-panel=order]').click();
   await page.locator('.kitchen-review summary').click();
 };
 await open();
 const box=page.locator('.kitchen-review');
 await box.locator('[name=contains][value="Crustáceos"]').check();
 await box.locator('[name=traces][value="Soja"]').check();
 await box.locator('input[maxlength]').fill('PilotoQA');
 await box.locator('[name=approved]').check();
 await box.locator('button').click();
 await box.locator('output').filter({hasText:'Revisión de cocina'}).waitFor();
 await page.mouse.move(1,1);
 if(process.env.QA_DIR)await box.screenshot({path:process.env.QA_DIR+'/11-cocina.png'});
 assert.ok(!await page.evaluate(()=>JSON.stringify(RestaurantStudioConfig.snapshot()).includes('PilotoQA')));
 await page.goto(url+'/?carta=lectura');
 const row=page.locator('#reading-menu details').first();
 await row.locator('summary').click();
 await row.getByText('Posibles trazas · Soja').waitFor();
 assert.ok(!(await row.innerText()).includes('PilotoQA'));
 await open();
 await page.evaluate(()=>RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map((d,i)=>i?d:{...d,ingredients:'Nueva receta'})));
 await box.locator('output').filter({hasText:'Pendiente'}).waitFor();
 assert.equal(await box.locator('[name=approved]').isChecked(),false);
 console.log('PASS revisión, separación y cambio de receta');
}finally{await b.close();server.close()}

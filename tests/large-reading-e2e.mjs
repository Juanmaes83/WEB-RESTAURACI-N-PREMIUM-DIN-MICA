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
 await zoom.click();
 const first=menu.locator('summary').first();
 await first.click();
 assert.ok(await menu.locator('header button').evaluate(n=>n.offsetHeight<60&&n.scrollWidth<=n.clientWidth));
 assert.equal(await zoom.getAttribute('aria-pressed'),'true');
 assert.equal(await first.evaluate(el=>getComputedStyle(el).fontSize),'24px');
 assert.match(await first.ariaSnapshot(),/€.*Disponible/s);
 await menu.getByText('Ingredientes ·',{exact:true}).first().waitFor();
 assert.equal(await menu.evaluate(n=>n.scrollWidth<=n.clientWidth),true);
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/18-grande.png'});
 await zoom.click();
 assert.equal(await zoom.getAttribute('aria-pressed'),'false');
 console.log('PASS 320px, letra grande, precio, disponibilidad e ingredientes');
}finally{await b.close();server.close()}

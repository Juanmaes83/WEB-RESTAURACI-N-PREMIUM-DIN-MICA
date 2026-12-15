import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {mkdir} from 'node:fs/promises';

const {server,url}=await startServer(0);
const output=process.env.QA_DIR;
let browser;
try {
  if(output) await mkdir(output,{recursive:true});
  browser=await chromium.launch();
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  const hosts=new Set(),optional=[],errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{
    const {hostname,origin,protocol}=new URL(req.url());
    if(!/^https?:$/.test(protocol)||origin===new URL(url).origin)return;
    hosts.add(hostname);
    if(!['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com','d8j0ntlcm91z4.cloudfront.net'].includes(hostname)) optional.push(hostname);
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.set && window.RestaurantProductDetail?.open);
  await page.evaluate(async()=>{
    await window.RestaurantProgressiveRuntime.loadOptionalModules();
    const c=window.RestaurantStudioConfig;
    c.set('modules.location.address.street','Calle de prueba 1');
    c.set('modules.location.address.city','Madrid');
    c.set('modules.location.enabled',true);
  });
  const location=page.locator('#module-location');
  await location.locator('.lm-decline').click();
  assert.equal(await location.locator('iframe').count(),0);
  assert.ok(await location.getByText('Calle de prueba 1',{exact:false}).count());
  if(output) await location.locator('.lm-map-shell').screenshot({path:output+'/04-publico.png'});
  await page.evaluate(()=>window.RestaurantProductDetail.open());
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open');
  await page.locator('#detail-visual .orbit-dish').first().waitFor();
  if(output) await page.screenshot({path:output+'/04-carta.png'});
  console.log('Dominios observados', [...hosts].sort(), 'Errores', [...new Set(errors)].slice(0,5));
  assert.deepEqual(optional,[]);
  assert.deepEqual([...new Set(errors)],[]);
  console.log('PASS rechazo en carta, dirección disponible y ficha abierta');
} finally {
  await browser?.close();
  server.close();
}

import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=process.env.QA_DIR||path.join(root,'tests','screenshots','class32-order');
await fs.mkdir(output,{recursive:true});
const require=createRequire(import.meta.url);
const {server,url}=await startServer(0);
let browser;
try{
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:output,size:{width:1280,height:800}}});
  await context.route('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/*.js',route=>{
    const file=new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({path:require.resolve('gsap/dist/'+file),contentType:'text/javascript'});
  });
  await context.route('https://fonts.googleapis.com/**',route=>route.abort());
  await context.route('https://fonts.gstatic.com/**',route=>route.abort());
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail);
  const ids=await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig;
    C.set('modules.order.enabled',true);
    const current=C.get('modules.cellar')||{};
    C.set('modules.cellar',{...current,enabled:true,wines:[{id:'qa-vino',name:'Vino QA',glass:'6 €',bottle:'24 €'}]});
    return C.get('dishes').filter(d=>d.enabled!==false).slice(0,2).map(d=>d.id);
  });
  await page.waitForFunction(()=>window.RestaurantOrderModel&&window.RestaurantOrder?.state().mounted);
  await page.locator('.studio-open').first().click();
  await page.locator('#studio .studio-nav [data-panel=order]').click();
  const capture=async name=>{
    await page.mouse.move(1,1);
    const list=page.locator('#studio .ord-s-availability-list');
    await list.evaluate(el=>el.scrollIntoView({block:'center'}));
    await list.screenshot({path:path.join(output,name)});
  };
  const first=page.locator(`#studio [data-ord-availability="${ids[0]}"]`);
  const wine=page.locator('#studio [data-ord-availability="bodega:qa-vino:copa"]');
  await first.waitFor();
  await wine.waitFor();
  await capture('06-disponibles.png');

  await first.click();
  await page.waitForFunction(id=>document.querySelector(`[data-ord-availability="${id}"]`)?.getAttribute('aria-pressed')==='true',ids[0]);
  await wine.click();
  await page.waitForFunction(()=>document.querySelector('[data-ord-availability="bodega:qa-vino:copa"]')?.getAttribute('aria-pressed')==='true');
  await capture('06-agotados.png');

  await first.click();
  await page.waitForFunction(id=>document.querySelector(`[data-ord-availability="${id}"]`)?.getAttribute('aria-pressed')==='false',ids[0]);
  await page.setViewportSize({width:390,height:844});
  await wine.scrollIntoViewIfNeeded();
  await wine.screenshot({path:path.join(output,'06-vino-movil.png')});
  await page.screenshot({path:path.join(output,'06-movil.png')});
  assert.equal(await wine.getAttribute('aria-pressed'),'true');
  assert.deepEqual(errors,[]);
  const video=page.video();
  await page.close();
  await video.saveAs(path.join(output,'06-agotado-en-un-toque.webm'));
  await context.close();
  console.log('PASS availability visual: dish off/on, wine off, PNG and WebM');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}

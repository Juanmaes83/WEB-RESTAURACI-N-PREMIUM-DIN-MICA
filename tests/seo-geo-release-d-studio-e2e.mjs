import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startServer} from './static-server.mjs';

const local=process.env.BASE_URL?null:await startServer(0),base=process.env.BASE_URL||local.url;
const review=new URL('/?review=seo-geo-d',base).href;
const out='output/playwright/seo-geo-release-d';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
try{
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.stack||String(e)));
  await page.goto(review,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RubikSEOGeoAdapters?.list?.().length>=7);
  await page.waitForFunction(()=>window.RestaurantSEOGeoStudio,{timeout:30000});
  /* This review route opens the Studio itself once the deferred SEO capability is
     ready, so reading aria-hidden and then clicking is a race: the aside can slide
     over the topbar button in between and swallow the click. Ask for it only while
     it is still closed; the contract is the wait below, which still requires the
     Studio to end up open however it got there. */
  if(await page.locator('#studio').getAttribute('aria-hidden')!=='false'){
    await page.locator('.topbar .studio-open:visible').click({timeout:5000})
      .catch(()=>{/* it opened on its own while we were asking */});
  }
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:30000});
  const seoTab=page.locator('.studio-nav [data-panel="seo-geo"]');await seoTab.scrollIntoViewIfNeeded();await seoTab.click();
  await page.waitForSelector('.seo-release-d:visible',{timeout:20000});

  assert.equal(await page.locator('#studio').count(),1,'one Studio only');
  assert.equal(await page.locator('.seo-panel').count(),1,'one SEO/GEO panel only');
  assert.equal(await page.locator('.seo-release-d').count(),1,'one Release D surface only');
  assert.equal((await page.locator('.seo-panel .panel-intro h3').textContent()).trim(),'Search-ready multi-vertical system.');
  assert.match(await page.locator('[data-seo-d-validation]').textContent(),/PREVIEW DE PORTABILIDAD/);
  assert.match(await page.locator('[data-seo-d-validation]').textContent(),/no cambia el vertical canónico/i);
  assert.equal(await page.locator('[data-seo-d-adapter]').inputValue(),'restaurant');
  assert.match(await page.locator('[data-seo-d-active]').textContent(),/Restauración/);
  assert.equal(await page.locator('[data-seo-d-schema]').textContent(),'Restaurant');
  assert.ok(await page.locator('[data-seo-d-adapters] .seo-d-chip').count()>=7);

  const initial=await page.evaluate(()=>RubikSEOGeoCore.preview(RestaurantStudioConfig.snapshot()));
  assert.equal(initial.adapter.id,'restaurant');
  assert.equal(initial.schema['@graph'].find(x=>x['@type']==='Restaurant')?.name,'LÚMINA');

  // CUSTOM belongs to Project State, not to the adapter; it must survive vertical changes.
  await page.evaluate(()=>{
    const path='seo.pages.home.seo.title',prior=RestaurantStudioConfig.get(path);
    RestaurantStudioConfig.set(path,{...prior,mode:'custom',value:'Título humano Release D',updatedAt:'2026-09-16T12:00:00Z'});
  });
  await page.locator('[data-seo-d-adapter]').selectOption('real-estate');
  await page.waitForFunction(()=>RestaurantStudioConfig.get('seo.adapterId')==='real-estate');
  await page.waitForFunction(()=>document.querySelector('[data-seo-d-schema]')?.textContent==='RealEstateAgent');
  const estate=await page.evaluate(()=>RubikSEOGeoCore.preview(RestaurantStudioConfig.snapshot()));
  assert.equal(estate.adapter.id,'real-estate');
  assert.equal(estate.adapter.schemaType,'RealEstateAgent');
  assert.equal(estate.home.seo.title.value,'Título humano Release D');
  assert.equal(estate.home.seo.title.mode,'custom');
  assert.equal(await page.locator('[data-seo-d-schema]').textContent(),'RealEstateAgent');

  // Return the restaurant review project to its canonical adapter before persistence evidence.
  await page.locator('[data-seo-d-adapter]').selectOption('restaurant');
  await page.waitForFunction(()=>RestaurantStudioConfig.get('seo.adapterId')==='restaurant');
  await page.waitForFunction(()=>document.querySelector('[data-seo-d-schema]')?.textContent==='Restaurant');
  await page.evaluate(()=>{
    const path='seo.pages.home.seo.title',prior=RestaurantStudioConfig.get(path);
    RestaurantStudioConfig.set(path,{...prior,mode:'auto'});
  });
  await page.waitForFunction(()=>RestaurantStudioConfig.get('seo.pages.home.seo.title.value')?.includes('LÚMINA'));
  const restored=await page.evaluate(()=>RubikSEOGeoCore.preview(RestaurantStudioConfig.snapshot()));
  assert.equal(restored.adapter.id,'restaurant');
  assert.equal(restored.schema['@graph'].some(x=>x['@type']==='Restaurant'),true);

  await page.locator('.seo-release-d').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${out}/desktop.png`,fullPage:false});
  assert.equal(await page.locator('.seo-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true,'desktop SEO panel has no horizontal overflow');

  await page.setViewportSize({width:390,height:844});
  await page.locator('.seo-release-d').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${out}/mobile.png`,fullPage:false});
  assert.equal(await page.locator('.seo-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true,'mobile SEO panel has no horizontal overflow');
  assert.deepEqual(errors,[]);
  console.log('SEO GEO RELEASE D STUDIO PASS: one Studio + multi-vertical review messaging + adapter switch + CUSTOM preservation + Restaurant restore + mobile');
  await context.close();
}finally{
  await browser.close();local?.server.close();
}
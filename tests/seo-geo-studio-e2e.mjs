import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {startServer} from './static-server.mjs';
const local=process.env.BASE_URL?null:await startServer(0),url=process.env.BASE_URL||local.url;
const out='output/playwright/seo-geo';fs.mkdirSync(out,{recursive:true});
try{
 for(const engine of (process.env.BROWSERS||'chromium,webkit').split(',')){
  const browser=await ({chromium,webkit}[engine]).launch();
  try{
   const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack||String(e)));
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.RestaurantStudioConfig?.get('seo.pages.home.seo.title.updatedAt'));
   assert.equal(await page.locator('.seo-panel').count(),0,'panel is built only on demand');
   await page.locator('.topbar .studio-open:visible').click();
   await page.waitForFunction(()=>window.RestaurantSEOGeoStudio,{timeout:30000});
   const seoTab=page.locator('.studio-nav [data-panel="seo-geo"]');await seoTab.scrollIntoViewIfNeeded();await seoTab.click();
   await page.waitForSelector('.seo-panel:visible');
   for(const label of ['Páginas','Media SEO','Blog','Contenido','Auditoría'])assert.ok(await page.locator('.seo-card summary').filter({hasText:label}).count(),`Release B Studio section ${label}`);
   const title=page.locator('#seo-seo-pages-home-seo-title-value');
   assert.equal(await title.getAttribute('readonly'),'');
   const edit=async(path,value)=>{const input=page.locator(`[data-seo-path="${path}"]`);await input.fill(value);await input.blur();};
   await page.locator('.seo-card summary').filter({hasText:'Negocio'}).click();
   await edit('brand.name','Mesa Clara');await edit('modules.location.address.city','Altea');
   await page.waitForFunction(()=>RestaurantStudioConfig.get('seo.pages.home.seo.title.value')==='Mesa Clara | Restaurante en Altea');
   await page.locator('[data-seo-mode="title"]').click();await edit('seo.pages.home.seo.title.value','Mi título personal');
   await edit('brand.name','Mar Nuevo');await edit('modules.location.address.city','Valencia');
   assert.equal(await title.inputValue(),'Mi título personal');
   await page.locator('[data-seo-mode="title"]').click();assert.equal(await title.inputValue(),'Mar Nuevo | Restaurante en Valencia');
   await page.locator('.studio-nav [data-panel="project"]').click();
   /* deshacer/rehacer repintan el panel SEO al recibir restaurant:config-applied: se espera al repintado antes de leer (WebKit puede tardar un fotograma) */
   const titleIs=async value=>{await page.waitForFunction(v=>document.querySelector('#seo-seo-pages-home-seo-title-value')?.value===v,value,{timeout:5000}).catch(()=>{});assert.equal(await title.inputValue(),value);};
   await page.locator('#undo-btn').click();await titleIs('Mi título personal');
   await page.locator('#redo-btn').click();await titleIs('Mar Nuevo | Restaurante en Valencia');
   /* una escritura automática (p. ej. medidas de imágenes) no es un paso de «Deshacer»: deshacer vuelve al último cambio de la persona */
   await page.evaluate(()=>RestaurantStudioConfig.patch({'seo.media.hero.width':1234,'seo.media.hero.height':567},{history:false}));
   await page.locator('#undo-btn').click();await titleIs('Mi título personal');
   await page.locator('#redo-btn').click();await titleIs('Mar Nuevo | Restaurante en Valencia');
   await page.locator('.studio-nav [data-panel="seo-geo"]').click();
   await edit('seo.site.baseUrl','https://restaurant.example.org/');
   await page.locator('.seo-card summary').filter({hasText:'Revisión y privacidad'}).click();
   await page.locator('[data-seo-confirm]').click();assert.equal(await page.evaluate(()=>RestaurantStudioConfig.get('seo.business.publicDataConfirmed')),true);
   await edit('modules.location.address.city','Calpe');assert.equal(await page.evaluate(()=>RestaurantStudioConfig.get('seo.business.publicDataConfirmed')),false);
   await page.locator('[data-seo-mode="description"]').click();await edit('seo.pages.home.seo.description.value','<img src=x onerror=alert(1)> Texto propio.');
   assert.equal(await page.locator('.seo-serp img').count(),0,'untrusted text cannot create HTML');
   const json=await page.locator('[data-seo-schema]').textContent(),schema=JSON.parse(json);assert.equal(schema['@type'],undefined);assert.ok(schema['@graph'].some(x=>x['@type']==='Restaurant'));assert.equal(schema['@graph'].find(x=>x['@type']==='Restaurant')?.aggregateRating,undefined);
   await page.evaluate(()=>RestaurantStudioConfig.flush());
   await page.waitForFunction(async expected=>(await RestaurantStore.loadProject())?.config?.seo?.pages?.home?.seo?.description?.value===expected,'<img src=x onerror=alert(1)> Texto propio.');
   const loadedAfterFlush=await page.evaluate(async()=>RestaurantStore.loadProject());
   assert.equal(loadedAfterFlush?.config?.seo?.pages?.home?.seo?.description?.value,'<img src=x onerror=alert(1)> Texto propio.');

   // Media SEO uses the same Project State and supports CUSTOM -> AUTO reset.
   await page.locator('.seo-card summary').filter({hasText:'Media SEO'}).click();
   const firstMedia=page.locator('[data-seo-media-list] [data-media-ref]').first();await firstMedia.waitFor();const mediaRef=await firstMedia.getAttribute('data-media-ref');
   const altBox=page.locator(`[data-media-ref="${mediaRef}"] .seo-generated`).nth(1);await altBox.locator('button').click();
   assert.equal(await page.evaluate(ref=>RestaurantStudioConfig.get(`seo.media.${ref}.alt.mode`),mediaRef),'custom');
   await page.locator(`[data-media-ref="${mediaRef}"] .seo-generated`).nth(1).locator('button').click();
   assert.equal(await page.evaluate(ref=>RestaurantStudioConfig.get(`seo.media.${ref}.alt.mode`),mediaRef),'auto');

   // Page Registry UI creates a real draft in the shared Project State.
   await page.locator('.seo-card summary').filter({hasText:'Páginas'}).click();
   const pageCount=await page.evaluate(()=>Object.keys(RestaurantStudioConfig.get('seo.pages')||{}).length);await page.getByRole('button',{name:'+ Nueva página draft'}).click();
   await page.waitForFunction(n=>Object.keys(RestaurantStudioConfig.get('seo.pages')||{}).length>n,pageCount);

   // Blog UI adds a real author and persists a draft article in the same Project State.
   await page.locator('.seo-card summary').filter({hasText:'Blog'}).click();
   await page.locator('[data-author-name]').fill('Ana Ruiz');await page.locator('[data-author-role]').fill('Editora');await page.getByRole('button',{name:'Añadir autor real'}).click();
   await page.waitForFunction(()=>Array.isArray(RestaurantStudioConfig.get('seo.people'))&&RestaurantStudioConfig.get('seo.people').length>0);
   await page.getByRole('button',{name:'+ Nuevo artículo draft'}).click();
   await page.waitForFunction(()=>Array.isArray(RestaurantStudioConfig.get('seo.blog.articles'))&&RestaurantStudioConfig.get('seo.blog.articles').length>0);
   await page.evaluate(()=>RestaurantStudioConfig.flush());

   await page.locator('.studio-nav [data-panel="project"]').click();
   const downloadPromise=page.waitForEvent('download');await page.locator('#export-config').click();const download=await downloadPromise;const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
   assert.equal(exported.project.seoGeo.pages.home.seo.description.mode,'custom');assert.ok(exported.project.seoGeo.blog.articles.length>=1);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>RestaurantStudioConfig.get('seo.pages.home.seo.description.mode')==='custom');
   await page.locator('.topbar .studio-open:visible').click();const seoTabReload=page.locator('.studio-nav [data-panel="seo-geo"]');await seoTabReload.scrollIntoViewIfNeeded();await seoTabReload.click();
   assert.equal(await title.inputValue(),'Mar Nuevo | Restaurante en Calpe');assert.ok(await page.evaluate(()=>RestaurantStudioConfig.get('seo.blog.articles')?.length>=1));
   // Import goes through the existing Project import, not a feature-specific loader.
   /* Wait for the import to FINISH (its alert) before asserting: the mode was already 'custom'
      before the file was read, so a bare waitForFunction could pass without testing the import
      (that is how an import that lost brand and SEO still passed in Chromium). */
   await page.locator('.studio-nav [data-panel="project"]').click();const imported=new Promise(r=>page.once('dialog',d=>{const m=d.message();d.accept().catch(()=>{});r(m)}));
   await page.locator('#import-config').setInputFiles({name:'seo-project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});
   assert.equal(await imported,'Configuración importada y guardada.');
   assert.equal(await page.evaluate(()=>RestaurantStudioConfig.get('seo.pages.home.seo.description.mode')),'custom','import keeps the custom meta description');
   assert.equal(await page.evaluate(()=>RestaurantStudioConfig.get('brand.name')),exported.project.brand.name,'import keeps the brand');
   await page.locator('.studio-nav [data-panel="seo-geo"]').click();
   await page.screenshot({path:`${out}/${engine}-desktop.png`});
   await page.setViewportSize({width:390,height:844});await page.screenshot({path:`${out}/${engine}-mobile.png`});
   assert.equal(await page.locator('.seo-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),true,'panel has no horizontal overflow');
   assert.equal(await page.locator('meta[name="keywords"]').count(),0);
   assert.deepEqual(errors,[]);await context.close();console.log(`${engine.toUpperCase()} SEO STUDIO PASS: Release A inheritance/custom/reset + durable persistence + Release B pages/media/blog/mobile`);
  }finally{await browser.close();}
 }
}finally{local?.server.close();}
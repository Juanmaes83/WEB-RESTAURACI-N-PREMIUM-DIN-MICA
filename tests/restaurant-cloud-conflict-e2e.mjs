import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

// Adapter integration. Real project model, dialog, CSS and Preview code. No external accounts.
const html = await readFile(new URL('../index.html',import.meta.url),'utf8');
const fragment = pattern => html.match(pattern)[0];
const fixture = `<!doctype html><html lang="es"><meta charset="utf-8">
<link rel="stylesheet" href="/styles-restaurant-cloud-preview.css">
<body style="background:#24221e;color:#eee7dc;font:16px/1.45 Arial">
${fragment(/<dialog id="restaurant-cloud-dialog"[\s\S]*?<\/dialog>/)}
<div hidden>${fragment(/<article [^>]*id="restaurant-cloud-actions"[\s\S]*?<\/article>/)}</div>
<script src="/project-model.js"></script><script src="/class4-config.js"></script>
<script src="/restaurant-cloud-preview.js"></script></body></html>`;
const output = process.env.QA_DIR;
if (output) await mkdir(output,{recursive:true});
const {server,url} = await startServer(0);
const id = randomUUID(), errors = [];
let browser, row, image, conflict = 'empty', denied = false;
async function openEditor(record=false){
  const page = await browser.newPage({viewport:{width:960,height:600},
    ...(record && output ? {recordVideo:{dir:output,size:{width:960,height:600}}} : {})});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('restaurant-preview-session',
    JSON.stringify({access_token:'fixture',expires_at:Date.now()/1000+3600})));
  await page.route('**/*',async route=>{
    const req=route.request(), u=new URL(req.url()), path=u.pathname;
    if(u.origin!==url) return route.abort();
    const json=data=>route.fulfill({json:data});
    if(path==='/') return route.fulfill({contentType:'text/html',body:fixture});
    if(path==='/api/restaurant-preview-config') return json({url,key:'fixture'});
    if(path.includes('/storage/v1/')){
      if(req.method()==='POST'){ image=req.postDataBuffer(); return json({}); }
      return route.fulfill({body:image,contentType:'image/png'});
    }
    if(path==='/rest/v1/restaurant_preview_publications') return json([]);
    if(path==='/rest/v1/restaurant_projects'){
      if(denied) return json([]);
      if(req.method()==='PATCH'){
        if(u.searchParams.get('version')!=='eq.'+row.version)
          return conflict==='empty'?json([]):route.fulfill({status:409,json:{code:'40001'}});
        Object.assign(row,req.postDataJSON());
      }
      return json([row]);
    }
    return route.continue();
  });
  await page.goto(url+'/?cloud=1&restaurant='+id);
  if(!row) row={id,version:1,snapshot:await page.evaluate(()=>
    RestaurantProjectModel.normalize({config:RestaurantDefaults}))};
  return page;
}
const boot=page=>page.evaluate(async()=>{
  window.localConfig=(await RestaurantCloudPreview.boot()).config;
  window.RestaurantStudioConfig={snapshot:()=>structuredClone(localConfig)};
  return localConfig.dishes[0].price;
});
try {
  browser=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
  const first=await openEditor(), second=await openEditor(true);
  await Promise.all([boot(first),boot(second)]);
  await first.evaluate(async()=>{
    const canvas=document.createElement('canvas');
    const blob=await new Promise(resolve=>canvas.toBlob(resolve));
    const ref=await RestaurantCloudPreview.upload(new File([blob],'test.png',{type:'image/png'}));
    Object.assign(localConfig.dishes[0],ref,{price:'€19'});
    await RestaurantCloudPreview.save(localConfig,1);
  });
  assert.equal(row.version,2);
  for(const mode of ['empty','40001']){
    conflict=mode;
    const message=await second.evaluate(async()=>{
      localConfig.dishes[0].price='€17';
      try { await RestaurantCloudPreview.save(localConfig,1); }
      catch(e){ return e.message; }
    });
    assert.match(message,/Conflicto/);
    const dialog=second.getByRole('dialog');
    await dialog.waitFor({timeout:3000});
    assert.equal(row.version,2);
    if(mode==='empty'){
      if(output) await second.screenshot({path:output+'/01-conflicto.png'});
      const download=second.waitForEvent('download');
      await dialog.getByText('Descargar mis cambios').click();
      const backup=JSON.parse(await readFile(await (await download).path(),'utf8'));
      assert.equal(await second.evaluate(b=>RestaurantProjectModel.importJSON(b).config.dishes[0].price,backup),'€17');
      if(output) await second.screenshot({path:output+'/01-copia.png'});
      await dialog.getByText('Volver a mis cambios').click();
      assert.equal(await second.evaluate(()=>localConfig.dishes[0].price),'€17');
    }
  }
  const reload=second.getByText('Recargar versión del otro equipo');
  second.once('dialog',d=>d.dismiss());
  await reload.click();
  assert.ok(await second.getByRole('dialog').isVisible());
  second.once('dialog',d=>d.accept());
  await Promise.all([second.waitForEvent('load'),reload.click()]);
  assert.equal(await boot(second),'€19');
  const bytes=await second.evaluate(async()=>{
    const src=RestaurantCloudPreview.url(localConfig.dishes[0].cloudPath);
    return [...new Uint8Array(await (await fetch(src)).arrayBuffer())];
  });
  assert.deepEqual(Buffer.from(bytes),image);
  if(output){
    const video=second.video();
    await second.close();
    await video.saveAs(output+'/01-recuperacion.webm');
  }
  denied=true;
  const third=await openEditor();
  await third.evaluate(()=>{void RestaurantCloudPreview.boot()});
  await third.getByText('Esta cuenta no tiene acceso al restaurante.').waitFor({timeout:3000});
  assert.equal(await third.locator('#restaurant-cloud-actions').evaluate(el=>el.hidden),true);
  assert.deepEqual(errors,[]);
  console.log('PASS Preview adapter: two contexts, conflict []/40001, JSON, cancel, reload, price + image, denied response');
}finally{
  await browser?.close();
  server.close();
}

import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const output=process.env.QA_DIR;
if(output) await mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
let browser;
try {
  browser=await chromium.launch();
  const context=await browser.newContext({
    viewport:{width:1366,height:900},serviceWorkers:'block',
    ...(output?{recordVideo:{dir:output,size:{width:1366,height:900}}}:{})
  });
  const external=[],errors=[];
  await context.route('**/*',async route=>{
    const req=route.request();
    if(new URL(req.url()).origin===url) return route.continue();
    external.push([req.url(),req.resourceType(),await req.headerValue('referer')]);
    await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Destino simulado</title>'});
  });
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url+'/labs/module-social-reputation/index.html?demo=local');
  const panel=page.locator('#sr-preview');
  await panel.locator('.sr-platform').first().waitFor();
  await page.evaluate(()=>{
    const root=document.createElement('div');
    document.querySelector('#sr-preview').replaceChildren(root);
    window.qaSocial=window.SocialReputationModule.create(document.querySelector('#sr-preview'),root);
  });
  assert.equal(await panel.locator('a').count(),0);
  await page.evaluate(()=>window.qaSocial.setConfig({...window.qaSocial.getConfig(),enabled:true}));
  const links=panel.getByRole('link');
  assert.equal(await links.count(),5);
  for(const link of await links.all()){
    const href=await link.getAttribute('href');
    const label=await link.getAttribute('aria-label');
    assert.ok(label.includes(new URL(href).hostname));
    assert.match(label,/pestaña nueva/);
    assert.equal(await link.getAttribute('referrerpolicy'),'no-referrer');
    await link.focus();
  }
  if(output) await panel.screenshot({path:output+'/04-redes.png'});
  assert.deepEqual(external,[]);
  for(const [index,href] of [[0,'https://www.instagram.com/'],[4,'https://www.google.com/maps/']]){
    if(index===4) await page.setViewportSize({width:390,height:844});
    const link=links.nth(index);
    await link.focus();
    if(output && index===4) await panel.screenshot({path:output+'/04-resenas-movil.png'});
    const opened=context.waitForEvent('page');
    await link.press('Enter');
    const popup=await opened;
    await popup.waitForLoadState();
    assert.equal(popup.url(),href);
    assert.equal(await popup.evaluate(()=>window.opener===null && document.referrer===''),true);
    await popup.close();
    assert.deepEqual(external,[[href,'document',null]]);
    external.length=0;
  }
  await page.evaluate(()=>window.qaSocial.setConfig({enabled:false}));
  assert.equal(await panel.locator('a').count(),0);
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  const video=page.video();
  await page.close();
  if(output) await video.saveAs(output+'/04-redes.webm');
  await context.close();
  console.log('PASS redes y reseñas: sin peticiones previas, dos destinos simulados, sin referencia ni ventana de origen');
} finally {
  await browser?.close();
  server.close();
}

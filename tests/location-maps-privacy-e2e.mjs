import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const output=process.env.QA_DIR;
if(output) await mkdir(output,{recursive:true});
const {server,url}=await startServer(0);
let browser,requests=0;
try{
  browser=await chromium.launch({executablePath:process.env.RESTAURANT_CHROMIUM||undefined});
  const context=await browser.newContext({
    viewport:{width:1280,height:800},
    ...(output?{recordVideo:{dir:output,size:{width:1280,height:800}}}:{})
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://www.google.com/**',route=>{
    requests++;
    return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Mapa autorizado</title><p>Mapa autorizado por el visitante</p>'});
  });
  await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  await page.route('https://fonts.gstatic.com/**',route=>route.abort());

  await page.goto(url+'/labs/module-location-maps/index.html',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Mostrar Google Maps'}).waitFor();
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(requests,0,'Google Maps must not receive a request before the visitor acts');
  assert.equal(await page.locator('select[name=privacyMode]').inputValue(),'click');
  const checkLayout=async()=>{
    const metrics=await page.locator('.lm-title').evaluate(title=>{
      const section=title.closest('.lm-location');
      const map=section.querySelector('.lm-map-shell').getBoundingClientRect();
      const bounds=title.getBoundingClientRect();
      return {
        titleFits:title.scrollWidth<=title.clientWidth+1,
        separate:bounds.right<=map.left+1 || bounds.bottom<=map.top+1,
        sectionFits:section.scrollWidth<=section.clientWidth+1
      };
    });
    assert.deepEqual(metrics,{titleFits:true,separate:true,sectionFits:true},
      'Map layout at '+page.viewportSize().width+'px: '+JSON.stringify(metrics));
  };
  for(const width of [1024,1191,1280]){
    await page.setViewportSize({width,height:800});
    await checkLayout();
  }
  if(output) await page.screenshot({path:output+'/04-mapa-bloqueado.png',fullPage:true});

  await page.getByRole('button',{name:'Continuar sin mapa'}).click();
  assert.equal(requests,0);
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Mostrar Google Maps');
  const requested=page.waitForRequest(r=>r.url().startsWith('https://www.google.com/'));
  await page.keyboard.press('Enter');
  await requested;
  await page.locator('iframe[title^="Mapa de"]').waitFor();
  await page.waitForFunction(()=>document.querySelector('iframe')?.getAttribute('referrerpolicy')==='no-referrer');
  assert.equal(requests,1,'One request is allowed after explicit activation');
  if(output) await page.screenshot({path:output+'/04-mapa-autorizado.png',fullPage:true});

  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Cerrar y retirar permiso');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(requests,1);
  await page.setViewportSize({width:390,height:844});
  await checkLayout();
  if(output) await page.locator('.lm-location').screenshot({path:output+'/04-movil.png'});
  const map=page.locator('.lm-map-shell');
  if(output) await map.screenshot({path:output+'/04-retirado.png'});
  await page.locator('.lm-load-map').click();
  await page.locator('.lm-revoke').click();
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(requests,2);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.lm-decline').waitFor();
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(requests,2);
  const video=page.video();
  await page.close();
  if(output) await video.saveAs(output+'/04-mapa-privacidad.webm');
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('PASS optional map: 0 requests before click, one per activation, rejection, revocation, reload and no-referrer');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}

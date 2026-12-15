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
  if(output) await page.screenshot({path:output+'/04-mapa-bloqueado.png',fullPage:true});

  await page.getByRole('button',{name:'Mostrar Google Maps'}).click();
  await page.locator('iframe[title^="Mapa de"]').waitFor();
  await page.waitForFunction(()=>document.querySelector('iframe')?.getAttribute('referrerpolicy')==='no-referrer');
  assert.equal(requests,1,'One request is allowed after explicit activation');
  if(output) await page.screenshot({path:output+'/04-mapa-autorizado.png',fullPage:true});

  const video=page.video();
  await page.close();
  if(output) await video.saveAs(output+'/04-mapa-privacidad.webm');
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('PASS optional map: 0 requests before click, 1 after click, no-referrer');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}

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
    viewport:{width:390,height:844},serviceWorkers:'block',
    ...(output?{recordVideo:{dir:output,size:{width:390,height:844}}}:{})
  });
  const calls=[],errors=[];
  await context.route('**/*',async route=>{
    const req=route.request();
    if(new URL(req.url()).origin===url) return route.continue();
    calls.push([req.url(),req.resourceType(),await req.headerValue('referer')]);
    await route.fulfill({contentType:'text/html',body:'<!doctype html><title>Simulación local</title><p>Destino simulado. No se ha enviado ningún mensaje.</p>'});
  });
  const page=await context.newPage();
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url+'/labs/module-whatsapp-contact/index.html?demo=local');
  const panel=page.locator('#wa-preview');
  await page.evaluate(()=>{
    const root=document.querySelector('#wa-preview');
    const mount=document.createElement('div');
    root.replaceChildren(mount);
    window.qaContact=window.WhatsAppContactModule.create(root,mount);
  });
  assert.equal(await panel.locator('a').count(),0);
  const config={enabled:true,phone:'+1 202 555 0142',message:'Mesa & café',showPrompt:true};
  const configure=options=>page.evaluate(value=>window.qaContact.setConfig(value),{...config,...options});
  await configure({phone:'12'});
  assert.equal(await panel.locator('a[href^="https:"]').count(),0);
  await configure({mode:'floating-launcher'});
  const close=panel.getByRole('button',{name:'Cerrar mensaje'});
  await close.focus();
  const colors=await panel.locator('.wa-prompt .wa-mini').evaluate(label=>[
    getComputedStyle(label).color,getComputedStyle(label.closest('.wa-prompt')).backgroundColor
  ]);
  const luminance=color=>{
    const linear=color.match(/\d+/g).slice(0,3).map(Number).map(c=>c/255)
      .map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
    return linear[0]*0.2126+linear[1]*0.7152+linear[2]*0.0722;
  };
  const [a,b]=colors.map(luminance);
  assert.ok((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.5,'Contraste del aviso: '+colors.join(' / '));
  if(output) await panel.screenshot({path:output+'/04-aviso.png'});
  await close.press('Enter');
  assert.equal(await close.count(),0);
  assert.ok(await panel.locator('.wa-launcher').evaluate(a=>document.activeElement===a));
  if(output) await panel.screenshot({path:output+'/04-foco.png'});
  assert.deepEqual(calls,[]);
  const expected='https://wa.me/12025550142?text=Mesa%20%26%20caf%C3%A9';
  const popup=context.waitForEvent('page');
  await page.keyboard.press('Enter');
  const tab=await popup;
  await tab.waitForLoadState();
  assert.ok(await tab.evaluate(()=>!window.opener && !document.referrer));
  assert.deepEqual(calls,[[expected,'document',null]]);
  await tab.close();
  calls.length=0;
  await configure({mode:'inline-concierge',openInNewTab:false});
  assert.equal(await panel.locator('.wa-inline-cta').getAttribute('target'),null);
  await configure({mode:'direct-cta',openInNewTab:false});
  const direct=panel.locator('.wa-direct-cta');
  await direct.focus();
  if(output) await panel.screenshot({path:output+'/04-directo.png'});
  assert.deepEqual(calls,[]);
  await Promise.all([page.waitForURL(expected),direct.press('Enter')]);
  assert.equal(await page.evaluate(()=>document.referrer),'');
  assert.deepEqual(calls,[[expected,'document',null]]);
  assert.deepEqual(errors,[]);
  const video=page.video();
  await page.close();
  if(output) await video.saveAs(output+'/04-contacto.webm');
  await context.close();
  console.log('PASS contacto, foco, navegación simulada y ausencia de referencia en ambas pestañas');
} finally {
  await browser?.close();
  server.close();
}

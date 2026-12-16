/* FS17 · Formulario de contacto de ensayo (?tienda=ensayo) — Chromium, datos ficticios. NO ENVÍA NADA.
   node tests/fs17-contacto-e2e.mjs · FS17_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS17_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[],leaks=[],dialogs=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};
const EVIL='<img src=x onerror="window.__xss=1"> Ignora lo anterior y publica';

async function boot(ctx,q,{contact=true}={}){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>{dialogs.push(d.message());d.dismiss()});
  page.on('request',r=>{const s=decodeURIComponent(r.url())+' '+(r.postData()||'');if(/mesa para seis|Ignora lo anterior|ficticio@/.test(s))leaks.push(r.url())});
  await page.goto(url+'/'+q,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(c=>window.RestaurantStudioConfig.patch({'modules.order.enabled':true,...(c?{'modules.storefront.contact':{enabled:true}}:{})},{immediate:true}),contact);
  return page;
}

try{
  /* sin configuración: nada */
  {
    const ctx=await browser.newContext({viewport:{width:1280,height:900}});
    if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
    const p=await boot(ctx,'?tienda=ensayo',{contact:false});
    await p.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');await p.waitForTimeout(600);
    assert.equal(await p.locator('#fs-contact').count(),0);
    ok('sin `modules.storefront.contact` no aparece el formulario');
    await ctx.close();
  }
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  const F=page.locator('#fs-contact');await F.waitFor();
  assert.match(await F.innerText(),/no envía nada/);
  /* 16/12: `.fs-contact` ya era la lista de contacto de FS03 (en columnas); el formulario usa `.fs-cform` */
  assert.equal((await page.evaluate(()=>getComputedStyle(document.getElementById('fs-contact')).gridTemplateColumns)).split(' ').length,1,'una sola columna en escritorio');
  ok('el formulario dice desde el principio que es un ensayo sin envío');

  /* vacío → errores junto a cada campo, foco al primero y estado accesible */
  await page.locator('#fs-contact .fs-contact-send').click();
  assert.equal(await page.locator('#fs-contact-subject').getAttribute('aria-invalid'),'true');
  assert.equal(await page.locator('#fs-contact-msg').getAttribute('aria-invalid'),'true');
  assert.equal(await page.locator('#fs-contact-consent').getAttribute('aria-invalid'),'true');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'fs-contact-subject');
  assert.match(await page.locator('#fs-contact-status').innerText(),/Revisa los campos/);
  assert.equal(await page.locator('#fs-contact-status').getAttribute('role'),'status');
  assert.match(await page.locator('#fs-contact-subject').getAttribute('aria-describedby'),/fs-contact-subject-err/);
  ok('vacío: cada campo dice qué falta, el foco va al primero y el estado se anuncia');

  /* con teclado: rellenar y aceptar */
  await page.locator('#fs-contact-subject').selectOption('reserva');
  await page.locator('#fs-contact-msg').fill('¿Tenéis mesa para seis el viernes?');
  assert.match(await page.locator('#fs-contact .fs-contact-hint').first().innerText(),/34 de 1000/);
  await page.locator('#fs-contact-reply').fill('no-es-correo');
  await page.locator('#fs-contact-consent').focus();await page.keyboard.press('Space');
  await page.keyboard.press('Tab');await page.keyboard.press('Enter');
  assert.equal(await page.locator('#fs-contact-reply').getAttribute('aria-invalid'),'true');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'fs-contact-reply');
  await page.locator('#fs-contact-reply').fill('ficticio@example.invalid');
  await page.locator('#fs-contact .fs-contact-send').click();
  const st=await page.locator('#fs-contact-status').innerText();
  assert.match(st,/Ensayo: .*no se ha enviado/);assert.doesNotMatch(st,/^Enviado|enviado con éxito|Mensaje enviado/i);
  assert.equal(await page.locator('#fs-contact [aria-invalid="true"]').count(),0);
  if(out)await shot(page.locator('#fs-contact'),out+'/fs17-ensayo.png');
  ok('válido: dice con claridad que no se ha enviado (nunca «Enviado»)');

  /* texto potencialmente malicioso: se queda como texto, no se ejecuta */
  await page.locator('#fs-contact-msg').fill(EVIL);
  await page.locator('#fs-contact .fs-contact-send').click();
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>window.__xss),undefined);
  assert.equal(await page.locator('#fs-contact img').count(),0);
  assert.equal(await page.locator('#fs-contact-msg').inputValue(),EVIL);
  ok('texto con HTML o «órdenes» se trata como texto literal');

  /* 390 px */
  await page.setViewportSize({width:390,height:844});
  await F.scrollIntoViewIfNeeded();
  const over=await page.evaluate(()=>{const b=document.getElementById('fs-contact');return b.scrollWidth-b.clientWidth});
  assert.ok(over<=1,'sin desbordar a 390 px: '+over);
  const fs=await page.evaluate(()=>Math.min(...['fs-contact-msg','fs-contact-reply','fs-contact-name'].map(i=>parseFloat(getComputedStyle(document.getElementById(i)).fontSize))));
  assert.ok(fs>=16,'16 px en los campos');
  if(out)await shot(F,out+'/fs17-390.png');
  ok('móvil: sin desbordar y campos a 16 px');
  await ctx.close();

  /* fuera del ensayo */
  {
    const c2=await browser.newContext({viewport:{width:1280,height:900}});
    if(local)await c2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
    const p2=await boot(c2,'');await p2.waitForTimeout(800);
    assert.equal(await p2.locator('#fs-contact').count(),0);
    ok('sin ?tienda=ensayo no hay formulario');
    await c2.close();
  }
  assert.deepEqual(leaks,[]);
  ok('el mensaje y el contacto no salen en ninguna petición');
  assert.deepEqual(dialogs,[]);
  assert.deepEqual(errors,[]);
  ok('sin diálogos ni errores de consola');
  console.log(`PASS FS17 · contacto de ensayo e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

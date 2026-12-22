import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);let browser;
const R='4b62fea3-26d2-4e49-baaf-cfbb987b692f';
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  const out=process.env.QA_DIR;
  const ctx=await browser.newContext({viewport:{width:390,height:844},...(out?{recordVideo:{dir:out}}:{})});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let allow=false,restaurant=R,requests=0,visits=0,on=false,probes=0;
  await ctx.route('https://atencion.invalid/**',r=>{visits++;return r.fulfill({body:'Atención de prueba'})});
  await page.route('**/api/kitchen',r=>{
    const req=r.request();
    assert.equal(req.headers().authorization,'Bearer prueba');
    if(req.postDataJSON().action==='atencion-status'){
      probes++;assert.deepEqual(req.postDataJSON(),{action:'atencion-status',restaurantId:R});
      return on?r.fulfill({json:{ok:true,enabled:true}}):r.fulfill({json:{ok:true,enabled:false}});
    }
    requests++;
    assert.deepEqual(req.postDataJSON(),{action:'atencion-link',restaurantId:R,name:'Café'});
    return allow?r.fulfill({json:{destination:'https://atencion.invalid',link:{restaurant,web:'https://prueba.example',name:'Café',exp:'1800000000',sig:'simulada'}}}):r.fulfill({status:404,json:{ok:false}});
  });
  await page.goto(url+'/',{waitUntil:'domcontentloaded'});
  /* Interruptor apagado (lo normal, y siempre en Producción): no aparece nada en Studio. */
  const mount=()=>page.evaluate(async R=>{
    const m=await import('/studio-atencion.mjs');
    document.querySelector('dialog')?.remove();
    const panel=document.createElement('dialog');document.body.append(panel);
    panel.style.cssText='max-width:90vw;background:white;color:black;padding:20px;cursor:auto';
    const opts={projectId:R,token:async()=>'prueba',name:'Café'};
    await m.mount(panel,{projectId:'nope',token:opts.token});
    if(panel.children.length)throw Error('id inválido');
    await Promise.all([m.mount(panel,opts),m.mount(panel,opts)]);panel.showModal();
    return panel.querySelectorAll('[data-atencion]').length;
  },R);
  assert.equal(await mount(),0);
  assert.equal(await page.locator('[data-atencion]').count(),0);
  assert.equal(requests,0);
  /* Encendido solo para el ensayo: el panel aparece una vez aunque se monte dos veces seguidas. */
  on=true;
  assert.equal(await mount(),1);
  const button=page.locator('[data-atencion] button');
  assert.equal(await button.count(),1);
  await page.evaluate(()=>{window.originalOpen=window.open;window.open=()=>null});
  await button.click();
  await page.getByText('Permite abrir una pestaña para conectar.').waitFor();
  assert.equal(requests,0);
  if(out)await page.screenshot({path:out+'/bloqueada.png'});
  await page.evaluate(()=>{window.open=window.originalOpen;delete window.originalOpen});
  await button.click();
  await page.getByText('No se pudo conectar.',{exact:false}).waitFor();
  if(out)await page.screenshot({path:out+'/permiso.png'});
  allow=true;
  restaurant='11111111-2222-4333-8444-555555555555';
  const wrong=page.waitForEvent('popup');
  await button.click();
  const rejected=await wrong;
  if(!rejected.isClosed())await rejected.waitForEvent('close');
  assert.equal(requests,2);
  assert.equal(visits,0);
  assert.ok(probes>=2);
  assert.ok(await button.isEnabled());
  restaurant=R;
  const popup=page.waitForEvent('popup');
  await button.click();
  const tab=await popup;
  await tab.waitForURL('https://atencion.invalid/dashboard/conectar?*');
  assert.equal(await tab.evaluate(()=>window.opener===null),true);
  assert.equal(visits,1);
  const q=new URL(tab.url()).searchParams;
  assert.equal(q.get('restaurant'),R);
  assert.equal(q.get('sig'),'simulada');
  assert.equal(q.get('name'),'Café');
  assert.equal(q.has('token'),false);
  assert.deepEqual(errors,[]);
  if(out)await page.screenshot({path:out+'/continua.png'});
  await ctx.close();
  if(out)await page.video().saveAs(out+'/atencion.webm');
  console.log('PASS apagado por defecto, denegación, reintento y pestaña aislada');
}finally{await browser?.close();server.close()}

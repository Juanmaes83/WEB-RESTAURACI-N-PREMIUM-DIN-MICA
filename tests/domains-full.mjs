import {chromium} from 'playwright';
import {Readable} from 'node:stream';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fixture} from './domains-fixture.mjs';
import {quotes,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';

import {createRequire} from 'node:module';
import {resolve,basename} from 'node:path';
const require=createRequire(import.meta.url);
const root=resolve(process.env.STUDIO_ROOT||'.');
const snapshot=JSON.parse(await readFile(root+'/presets/MAREA-CLASS06.json','utf8'));
const out=process.env.QA_DIR||'qa-domains';
await mkdir(out,{recursive:true});
const source=await readFile('studio-domains.mjs','utf8');
assert.match(await readFile('restaurant-cloud-preview.js','utf8'),/import\('\.\/studio-domains\.mjs'\)/);
process.env.COMMERCE_ENABLED=process.env.ENABLE_DOMAIN_PROVISIONING='1';
process.env.VERCEL_ENV='preview';
const browser=await chromium.launch();
try{
 for(const width of [390,1280]){
  const {db,q,rpc,userResolver,owners:[owner]}=await fixture();
  try{
   let paid=false,order,creates=0;
   process.env.STRIPE_SECRET_KEY='sk_test_fixture';
   process.env.DOMAIN_STRIPE_TEST='1';
   process.env.PUBLIC_BASE_URL='https://studio.invalid';
   globalThis.fetch=async (url,{method,body})=>{
     assert.ok(url.startsWith('https://api.stripe.com/v1/checkout/sessions'));
     if(method==='POST'){
       creates++;
       order=new URLSearchParams(body).get('client_reference_id');
     }
     return Response.json({id:'cs_test_demo',livemode:false,mode:'subscription',client_reference_id:order,
       metadata:{restaurant:owner.restaurantId,domain_order:order},currency:'eur',amount_total:4000,automatic_tax:{status:'complete'},total_details:{amount_tax:694},customer_details:{address:{country:'ES',postal_code:'28001'}},
       status:paid?'complete':'open',payment_status:paid?'paid':'unpaid',subscription:paid?'sub_demo':null,
       url:'https://checkout.stripe.com/test'});
   };
   setRpcFactory(()=>rpc);setUserResolver(userResolver);
   const viewport={width,height:850};
   const page=await browser.newPage({viewport,recordVideo:{dir:out,size:viewport}});
   page.setDefaultTimeout(25000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(value=>sessionStorage.setItem('restaurant-preview-session',JSON.stringify({access_token:value,expires_at:Date.now()/1000+3600})),owner.authorization.slice(7));
   await page.route('**/*',async route=>{
     const request=route.request(),path=new URL(request.url()).pathname;
     if(request.url().startsWith('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/'))return route.fulfill({path:require.resolve('gsap/dist/'+basename(path)),contentType:'text/javascript'});
     if(request.url()==='https://checkout.stripe.com/test')return route.fulfill({contentType:'text/html',body:'<p>Ensayo local de retorno de pago</p>'});
     if(!request.url().startsWith('https://studio.invalid/'))return route.abort();
     if(path==='/')return route.fulfill({path:root+'/index.html'});
     if(path==='/restaurant-cloud-preview.js')return route.fulfill({contentType:'text/javascript',body:await readFile('restaurant-cloud-preview.js','utf8')});
     if(path==='/api/restaurant-preview-config')return route.fulfill({json:{url:'https://studio.invalid',key:'demo'}});
     if(path==='/rest/v1/restaurant_preview_publications')return route.fulfill({json:[]});
     if(path==='/rest/v1/restaurant_projects')return route.fulfill({json:[{id:owner.restaurantId,version:1,snapshot}]});

     if(path==='/studio-domains.mjs')return route.fulfill({contentType:'text/javascript',body:source});
     if(path!=='/api/quotes'){
       if(path.startsWith('/rest/')||path.startsWith('/api/'))return route.fulfill({json:[]});
       const file=resolve(root,'.'+decodeURIComponent(path));
       if(!file.startsWith(root+'/'))return route.abort();
       try{return await route.fulfill({path:file,...(path.endsWith('.mjs')?{contentType:'text/javascript'}:{})})}catch{return route.abort()}
     }
     if(request.postDataJSON().action!=='domain-demo')return route.fulfill({json:[]});
     const req=Readable.from([request.postDataBuffer()]);
     req.headers=request.headers();req.method=request.method();
     let body;
     const res={setHeader(){},end(s){body=s}};
     await quotes(req,res);
     return route.fulfill({status:res.statusCode,contentType:'application/json',body});
   });
   await page.goto('https://studio.invalid/?cloud=1&dominios=1&restaurant='+owner.restaurantId,{waitUntil:'domcontentloaded'});
   const open=async()=>{
     await page.locator('#restaurant-cloud-dialog').waitFor({state:'hidden'});
     await page.locator('.topbar .studio-open').click();
     await page.locator('.studio-nav [data-panel="project"]').click();
     await page.locator('[data-domains]').scrollIntoViewIfNeeded();
   };
   await open();
   const input=page.locator('[data-domains] input:not([type=checkbox])');
   const shot=async label=>{
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     await page.locator('[data-domains]').evaluate(el=>el.scrollIntoView({block:'center'}));await page.waitForTimeout(1200);
     await page.screenshot({path:out+'/full-'+width+'-'+label+'.png',fullPage:false});
   };
   await input.fill('marea.es');await input.press('Enter');
   await page.locator('[data-domains]').getByText(/205,00/).waitFor();await shot('precio');
   const panel=page.locator('[data-domains]');
   await panel.locator('select').selectOption('individual');
   await panel.getByRole('checkbox').check();
   await panel.locator('select').selectOption('company');
   assert.ok(await panel.locator('[data-buy]').isDisabled());
   await panel.getByRole('checkbox').check();
   await panel.getByText(/DEMO-SL/).waitFor();
   await panel.locator('[data-buy]').scrollIntoViewIfNeeded();
   await shot('titular');
   const back=page.url();
   await page.locator('[data-domains]').getByText('Ir a Stripe de prueba').click();
   await page.waitForURL('https://checkout.stripe.com/test');
   paid=true;
   await page.goto(back,{waitUntil:'domcontentloaded'});await open();
   await page.getByText('Consultar pago de prueba').click();
   assert.equal(creates,1);
   await page.locator('[data-domains]').getByText(/Registro pendiente/).waitFor();await shot('pendiente');
   await page.reload({waitUntil:'domcontentloaded'});await open();
   await page.locator('[data-domains]').getByText(/Registro pendiente/).waitFor();await shot('recuperado');
   for(const [step,label] of [['dns','DNS pendiente'],['hosting','Alojamiento pendiente'],['ssl','Certificado SSL pendiente']]){
     await page.locator('[data-domains]').getByText('Comprobar estado').click();
     await page.locator('[data-domains]').getByText(label,{exact:false}).waitFor();
     await shot(step);
   }
   await page.locator('[data-domains]').getByText('Comprobar estado').click();
   await page.locator('[data-domains]').getByText(/Simulación completada/).waitFor();await shot('final');
   assert.equal((await q("select * from public.provisioning_logs where step='register' and outcome='started'")).rows.length,1);
   assert.equal((await q("select * from public.provisioning_logs where step='payment' and outcome='succeeded'")).rows.length,1);
   const card=page.locator('[data-domains] article');
   await card.getByText('Activar renovación de prueba').click();
   await card.getByText(/Renovación anual simulada/).waitFor();
   await shot('renovacion');
   await card.getByText('Desactivar renovación').click();
   await card.getByText('Mantener renovación').click();
   await card.getByText('Desactivar renovación').click();
   await card.getByText(/Condiciones del ensayo/).waitFor();
   await shot('condiciones');
   await card.getByText('Confirmar baja al vencimiento').click();
   await page.getByText(/Baja al vencimiento/).waitFor();
   await shot('baja');
   for(const p_paid of [false,true]){
     assert.equal((await rpc('domain_invoice',{p_order:order,p_project:owner.restaurantId,p_subscription:'sub_demo',p_invoice:'in_demo',p_paid,p_amount:750})).status,200);
     await page.locator('[data-domains]').getByText('Actualizar solicitudes').click();
     await card.getByText(/Facturas de alojamiento pendientes/).waitFor({state:p_paid?'hidden':'visible'});
     if(!p_paid)await card.getByText(/7,50/).waitFor();
     await shot(p_paid?'al-dia':'impago');
     if(!p_paid){
       assert.equal((await rpc('domain_credit',{p_project:owner.restaurantId,p_order:order,p_invoice:'in_demo',p_note:'cn_demo',p_amount:250})).status,200);
       await page.locator('[data-domains]').getByText('Actualizar solicitudes').click();
       await card.getByText(/Notas de crédito.*2,50/).waitFor();
       await card.getByText(/pendientes.*5,00/).waitFor();
       await shot('abono');
     }
   }
   assert.deepEqual(errors,[]);
   const video=page.video();await page.close();await video.saveAs(out+'/full-'+width+'.webm');
   console.log('PASS Studio',width,'pendiente, recarga y recuperación sin duplicados');
  }finally{await db.close()}
 }
}finally{await browser.close()}

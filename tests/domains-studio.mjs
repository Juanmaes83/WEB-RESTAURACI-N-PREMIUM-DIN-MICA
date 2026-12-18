import {chromium} from 'playwright';
import {Readable} from 'node:stream';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fixture} from './domains-fixture.mjs';
import {quotes,setRpcFactory,setUserResolver} from '../server/commerce-http.mjs';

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
   setRpcFactory(()=>rpc);setUserResolver(userResolver);
   const viewport={width,height:850};
   const page=await browser.newPage({viewport,recordVideo:{dir:out,size:viewport}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',async route=>{
     const request=route.request(),path=new URL(request.url()).pathname;
     if(path==='/')return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><main id="restaurant-cloud-actions" style="max-width:480px;margin:auto"></main>
      <script type="module">import {mount} from './studio-domains.mjs';
      await mount(document.querySelector('main'),{projectId:'${owner.restaurantId}',token:async()=>'${owner.authorization.slice(7)}'});</script>`});
     if(path==='/studio-domains.mjs')return route.fulfill({contentType:'text/javascript',body:source});
     if(path!=='/api/quotes'){errors.push(path);return route.abort()}
     const req=Readable.from([request.postDataBuffer()]);
     req.headers=request.headers();req.method=request.method();
     let body;
     const res={setHeader(){},end(s){body=s}};
     await quotes(req,res);
     return route.fulfill({status:res.statusCode,contentType:'application/json',body});
   });
   await page.goto('https://studio.invalid/');
   const input=page.getByRole('textbox');
   const shot=async label=>{
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     await page.waitForTimeout(1200);
     await page.screenshot({path:out+'/studio-'+width+'-'+label+'.png',fullPage:true});
   };
   await input.fill('marea.es');await input.press('Enter');
   await page.getByText(/205,00/).waitFor();await shot('precio');
   const panel=page.locator('[data-domains]');
   await panel.locator('select').selectOption('individual');
   await panel.getByRole('checkbox').check();
   await panel.locator('select').selectOption('company');
   assert.ok(await panel.locator('[data-buy]').isDisabled());
   await panel.getByRole('checkbox').check();
   await panel.getByText(/DEMO-SL/).waitFor();
   await panel.locator('[data-buy]').scrollIntoViewIfNeeded();
   await shot('titular');
   await page.getByText('Simular contratación').click();
   await page.getByText(/Registro pendiente/).waitFor();await shot('pendiente');
   await page.reload();
   await page.getByText(/Registro pendiente/).waitFor();await shot('recuperado');
   for(const [step,label] of [['dns','DNS pendiente'],['hosting','Alojamiento pendiente'],['ssl','Certificado SSL pendiente']]){
     await page.locator('[data-domains]').getByText('Comprobar estado').click();
     await page.locator('[data-domains]').getByText(label,{exact:false}).waitFor();
     await shot(step);
   }
   await page.getByText('Comprobar estado').click();
   await page.getByText(/Simulación completada/).waitFor();await shot('final');
   assert.equal((await q("select * from public.provisioning_logs where step='register' and outcome='started'")).rows.length,1);
   assert.equal((await q("select * from public.provisioning_logs where step='payment' and outcome='succeeded'")).rows.length,1);
   assert.deepEqual(errors,[]);
   const video=page.video();await page.close();await video.saveAs(out+'/studio-'+width+'.webm');
   console.log('PASS Studio',width,'pendiente, recarga y recuperación sin duplicados');
  }finally{await db.close()}
 }
}finally{await browser.close()}

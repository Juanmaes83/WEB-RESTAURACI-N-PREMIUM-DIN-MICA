// Desde el botón real de Class 32 hasta el presupuesto de prueba, sin confirmar ni cobrar.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {memoryQuotes} from '../commerce/quote.mjs';
import {normalizeSites} from '../commerce/locations.mjs';
import {memoryRedemptions} from '../commerce/promotions.mjs';
const {server,url}=await startServer(0);
const browser=await chromium.launch();
try{
  const page=await browser.newPage({viewport:{width:320,height:800},reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  const calls=[];
  await page.route('**/api/**',async route=>{
    const b=route.request().postDataJSON();
    if(b.action!=='create'||!route.request().url().endsWith('/api/quotes'))return route.fulfill({json:{ok:false}});
    calls.push(b);
    const r=service.create(b);
    await route.fulfill({status:r.status,json:r});
  });
  await page.goto('http://localhost:'+new URL(url).port+'/');
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail);
  const locations=['local-a','local-b'].map(id=>({id,timezone:'Europe/Madrid',hours:{tue:[['10:00','22:00']]}}));
  const offer={code:'MESA10',kind:'percent',percent:10,locationId:'local-a',minSubtotalMinor:3000,maxUses:1};
  await page.evaluate(locations=>{
    document.documentElement.dataset.restaurantId='11111111-2222-4333-8444-555555555555';
    RestaurantStudioConfig.patch({'modules.order.enabled':true,'modules.order.output.mode':'online',
      'modules.storefront.locations':locations},{immediate:true});
  },locations);
  await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted);
  const [food,drink]=await page.evaluate(()=>RestaurantOrder.dishes().filter(d=>d.id).slice(0,2).map(d=>d.id));
  const promo={...offer,excludeIds:[drink],from:'2027-01-04',until:'2027-01-10'};
  const service=memoryQuotes({sites:normalizeSites(locations),redemptions:memoryRedemptions(),now:()=>Date.parse('2027-01-05T11:00Z'),
    promos:[promo],catalogs:new Map([['local-a',{revision:1,currency:'EUR',items:new Map([[food,{priceMinor:1000,orderable:true,name:'Comida'}],
      [drink,{priceMinor:500,orderable:true,name:'Bebida'}]])}]])});
  await page.clock.setFixedTime(new Date('2027-01-05T11:00Z'));
  await page.evaluate(async({food,drink,promo})=>{
    RestaurantStudioConfig.patch({'modules.storefront.checkout.promos':[promo]},{immediate:true});
    const {start}=await import('/commerce/bag-extras.mjs');
    start();
    RestaurantOrder.add(food,{qty:3});RestaurantOrder.add(drink,{qty:1});
    RestaurantOrder.open();
  },{food,drink,promo});
  for(const [changes,reason] of [[{locationId:'local-b'},'location'],[{minSubtotalMinor:4000},'min'],[{until:'2027-01-04'},'expired']]){
    const trial=memoryQuotes({sites:normalizeSites(locations),redemptions:memoryRedemptions(),now:()=>Date.parse('2027-01-05T11:00Z'),
      promos:[{...promo,...changes}],catalogs:new Map([['local-a',{revision:1,currency:'EUR',items:new Map([[food,{priceMinor:3000,orderable:true}]])}]])});
    const rejected=trial.create({locationId:'local-a',mode:'pickup',coupon:'MESA10',lines:[{id:food,qty:1}],contact:{phone:'600000000'}});
    assert.equal(rejected.detail.reason,reason);
  }
  const result=await page.evaluate(()=>{
    let id;
    window.RestaurantLocator={state:()=>({selected:{id}})};
    const ex=RestaurantOrderExtras;
    const none=ex.applyCode('mesa 10');
    id='local-a';
    const applied=ex.applyCode('mesa 10');
    const copy=ex.codes();copy.pop();
    id='local-b';
    const other=ex.codes();
    id='local-a';
    return {none,applied,other,codes:ex.codes(),lines:RestaurantOrder.state().lines.map(l=>[l.dishId,l.total])};
  });
  assert.equal(result.none,false);
  assert.ok(result.applied,JSON.stringify(result));
  assert.deepEqual(result.other,[]);
  assert.deepEqual(result.codes,['MESA10']);
  await page.click('[data-order-checkout=online]');
  assert.equal(await page.inputValue('#oc-coupon'),'MESA10');
  await page.fill('#oc-name','Ensayo');await page.fill('#oc-phone','600000000');await page.check('#oc-terms');
  await page.click('.oc-pay');
  await page.locator('[data-oc-total]').waitFor();
  assert.equal(calls[0].coupon,'MESA10');
  assert.equal(calls[0].locationId,'local-a');
  assert.deepEqual(calls[0].lines.map(l=>Object.keys(l).sort()),[['id','kind','qty'],['id','kind','qty']]);
  assert.match(await page.innerText('[data-oc-total]'),/32,00/);
  assert.ok(await page.locator('.oc-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  if(process.env.FOTOS)await page.screenshot({path:process.env.FOTOS+'/bolsa-320.png'});
  console.log('PASS Class 32 → MESA10 → 32 € con exclusión y sede. Cero cobros.');
}finally{await browser.close();server.close()}

/* Pago online desde la bolsa (online-checkout.mjs) en Chrome con /api simulada. node tests/online-checkout-ui.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serverLines,notaCocina} from '../online-checkout.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const RID='11111111-2222-4333-8444-555555555555';
await ok('la bolsa se traduce a líneas del servidor (platos y menús); lo demás no se envía',async()=>{
  assert.deepEqual(serverLines([{dishId:'p1',qty:2},{type:'combo',offerId:'menu-1',qty:1},{type:'regalo',qty:1},{dishId:'x',qty:0}]),
    [{kind:'item',id:'p1',qty:2},{kind:'combo',id:'menu-1',qty:1}]);
  assert.deepEqual(serverLines([{dishId:'p1',qty:1,variant:'entera',extras:['pan'],unit:0.01}]),[{kind:'item',id:'p1',qty:1,variant:'entera',extras:['pan']}],'con su tamaño y sus extras, y sin precio');
});
await ok('la nota de cada plato y la del pedido llegan juntas a cocina',()=>{
  assert.equal(notaCocina([{name:'Pulpo',variantLabel:'Entera',note:'sin pimentón'},{name:'Arroz'}],' Llegamos\ntarde '),'Pulpo (Entera): sin pimentón · Llegamos tarde');
  assert.equal(notaCocina([{name:'Arroz'}],'  '),'');assert.equal(notaCocina([],'x'.repeat(2000)).length,1000);
});
const browser=await chromium.launch(process.env.RESTAURANT_CHROMIUM?{executablePath:process.env.RESTAURANT_CHROMIUM}:{});
async function open(api,options={}){
  const page=await browser.newPage({viewport:{width:390,height:844}});const calls=[];
  await page.route('https://t/**',async r=>{const u=new URL(r.request().url());
    if(u.pathname.startsWith('/api/')){const b=JSON.parse(r.request().postData());calls.push({path:u.pathname,b,h:r.request().headers()});const [s,o]=api(u.pathname,b);return r.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)})}
    if(u.pathname==='/stripe')return r.fulfill({status:200,contentType:'text/html',body:'<p>Stripe</p>'});
    const f=u.pathname==='/'?'<!doctype html><meta charset=utf-8><body></body>':await readFile(new URL('..'+u.pathname,import.meta.url),'utf8');
    return r.fulfill({status:200,contentType:/\.m?js$/.test(u.pathname)?'text/javascript':'text/html',body:f})});
  await page.goto('https://t/');
  await page.evaluate(([rid,options])=>import('/online-checkout.mjs').then(m=>{window.__dlg=m.openCheckout({restaurantId:rid,lines:[{dishId:'p1',qty:2}],locationId:'centro',...options,assign:u=>{window.__went=u}})}),[RID,options]);
  return {page,calls};
}
const QUOTE={id:'q_1',digest:'d1',currency:'EUR',slot:'2026-12-16T20:00:00Z',lines:[{name:'Arroz',qty:2,unitMinor:1200}],breakdown:{totalMinor:2400,discountMinor:0}};
await ok('datos y permisos → total del servidor → confirmar → pedido → a Stripe; guarda el enlace de seguimiento',async()=>{
  const seq={create:[201,{ok:true,quote:QUOTE}],confirm:[200,{ok:true}],orders:[200,{ok:true,order:{ref:'R-7K2'},url:'https://t/stripe',trackingToken:'tok'}]};
  const o=await open((path,b)=>path==='/api/orders'?seq.orders:b.action==='confirm'?seq.confirm:seq.create);
  await o.page.getByRole('button',{name:'Ver el total'}).click();
  await o.page.getByText('Escribe tu nombre').waitFor();
  await o.page.locator('#oc-name').fill('Cliente');await o.page.locator('#oc-email').fill('c@example.invalid');
  await o.page.getByRole('button',{name:'Ver el total'}).click();await o.page.getByText('Marca la casilla').waitFor();
  await o.page.locator('#oc-terms').check();await o.page.locator('#oc-review').check();
  await o.page.getByRole('button',{name:'Ver el total'}).click();
  await o.page.getByRole('button',{name:'Pagar 24,00 €'}).click();
  await o.page.waitForFunction(()=>window.__went==='https://t/stripe');
  const c=o.calls;assert.ok(!("coupon" in c[0].b));assert.deepEqual(c[0].b.lines,[{kind:'item',id:'p1',qty:2}]);assert.equal(c[0].b.contact.reviewConsent,true);assert.equal(c[0].b.locationId,'centro');
  assert.equal(c[1].b.action,'confirm');assert.equal(c[1].b.accept,'d1');
  assert.equal(c[2].path,'/api/orders');assert.equal(c[2].h['idempotency-key'],'web-q_1');
  assert.equal(await o.page.evaluate(()=>localStorage.getItem('rs-track:R-7K2')),'tok');
  await o.page.close();
});
await ok('restaurante sin cobros activos: lo explica y no redirige',async()=>{
  const o=await open((path,b)=>path==='/api/orders'?[409,{ok:false,reason:'restaurant-not-ready'}]:b.action==='confirm'?[200,{ok:true}]:[201,{ok:true,quote:QUOTE}]);
  await o.page.locator('#oc-name').fill('Cliente');await o.page.locator('#oc-phone').fill('600000000');await o.page.locator('#oc-terms').check();
  await o.page.getByRole('button',{name:'Ver el total'}).click();await o.page.getByRole('button',{name:/Pagar/}).click();
  await o.page.getByText('aún no puede cobrar online').waitFor();
  assert.equal(await o.page.evaluate(()=>window.__went||null),null);
  await o.page.close();
});
await ok('AR04 · una sede y un código, 422, cambio de precio y caducidad',async()=>{
  const {page,calls}=await open((_,b)=>{
    if(b.action==='create')return b.coupon==='MESA10'?[201,{quote:QUOTE}]:[422,{reason:'coupon',detail:{reason:'min'}}];
    return b.accept==='d1'?[409,{reason:'changed',quote:{...QUOTE,digest:'d2',breakdown:{totalMinor:3200}}}]:[410,{reason:'expired'}];
  },{codes:['A01','B02'],locations:[{id:'a'},{id:'b'}]});
  await page.locator('#oc-name').fill('Test');await page.locator('#oc-phone').fill('600000000');await page.locator('#oc-terms').check();
  const go=()=>page.locator('.oc-pay').click();
  await go();assert.equal(calls.length,0);
  await page.selectOption('#oc-site','b');await go();assert.equal(calls.length,0);
  await page.selectOption('#oc-choose','A01');await go();
  await page.getByText(/Falta importe/).waitFor();
  await page.fill('#oc-coupon','mesa 10');await go();
  await page.getByText(/Pagar 24/).click();
  await page.getByText(/Revisa el nuevo total/).waitFor();
  assert.equal(calls.length,3);
  assert.equal(calls[1].b.locationId,'b');
  await page.getByText(/Pagar 32/).click();
  await page.getByText(/presupuesto ha caducado/).waitFor();
  assert.deepEqual(calls.slice(2).map(c=>c.b.accept),['d1','d2']);
  await page.close();
});
await browser.close();
console.log(`PASS pago online desde la bolsa · ${n}/${n}`);

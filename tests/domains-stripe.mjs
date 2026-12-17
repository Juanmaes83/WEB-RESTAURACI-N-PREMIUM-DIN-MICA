import {fixture} from './domains-fixture.mjs';
import {domainDemo} from '../server/domains/persistent.mjs';
import {testCheckout} from '../server/domains/checkout.mjs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const {db,owners:[owner],rpc,userResolver,q}=await fixture();
try{
 const base='https://studio.invalid';
 assert.equal(testCheckout('invalid',base),null);
 let created=0,patch={},order;
 const stripe=testCheckout('sk_test_fixture',base,async(url,{method,headers,body})=>{
   if(method==='POST'){
     created++;
     const form=new URLSearchParams(body);
     assert.equal(headers['Idempotency-Key'],'studio-domain-test-'+order);
     assert.equal(form.get('line_items[0][price_data][unit_amount]'),'2500');
     assert.equal(form.get('line_items[1][price_data][unit_amount]'),'1500');
     assert.equal(form.get('line_items[1][price_data][recurring][interval]'),'month');
   }else assert.ok(url.endsWith('/cs_test_demo'));
   return Response.json({id:'cs_test_demo',livemode:false,mode:'subscription',client_reference_id:order,
     metadata:{restaurant:owner.restaurantId,domain_order:order},currency:'eur',amount_total:4000,automatic_tax:{status:'complete'},total_details:{amount_tax:694},customer_details:{address:{country:'ES',postal_code:'28001'}},
     status:'open',url:'https://checkout.stripe.com/test',...patch});
 });
 const run=(operation,provider=stripe)=>domainDemo({rpc,userResolver,stripe:provider},owner.authorization,{
   operation,restaurantId:owner.restaurantId,host:'demo.es',profile:'company',confirmHolder:true,requestId:randomUUID(),id:order,paid:true});
 order=(await run('reserve')).id;
 assert.equal((await run('advance')).state,'checkout');
 assert.equal((await run('advance',null)).status,503);
 assert.equal((await run('advance')).state,'checkout');
 for(patch of [{livemode:true},{amount_total:1},{client_reference_id:randomUUID()}])await assert.rejects(run('advance'));
 patch={status:'complete',payment_status:'unpaid'};
 assert.equal((await run('advance')).status,409);
 assert.equal((await q('select * from public.provisioning_logs')).rows.length,0);
 patch={status:'complete',payment_status:'paid',subscription:'sub_demo'};
 assert.equal((await run('advance')).state,'simulated');
 assert.equal((await run('advance')).state,'simulated');
 assert.equal(created,1);
 assert.equal((await q("select * from public.provisioning_logs where step='payment'")).rows.length,1);
 console.log('PASS Stripe REST simulado, sesión única, importe, propietario, modo y confirmación');
}finally{await db.close()}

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
   }else assert.ok(url.endsWith('/cs_test_demo')||url.endsWith('/cs_test_expiry'));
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
 const expiration={status:'expired',payment_status:'unpaid',subscription:null,payment_intent:null,after_expiration:null};
 for(const unsafe of [{payment_status:'paid'},{subscription:'sub_pending'},{payment_intent:'pi_pending'},
   {after_expiration:undefined},{after_expiration:{recovery:{enabled:true}}}]){
   patch={...expiration,...unsafe};
   assert.equal((await run('advance')).reason,'review');
 }
 patch={status:'complete',payment_status:'unpaid'};
 assert.equal((await run('advance')).status,409);
 assert.equal((await q('select * from public.provisioning_logs')).rows.length,0);
 patch={status:'complete',payment_status:'paid',subscription:'sub_demo'};
 assert.equal((await run('advance')).state,'simulated');
 assert.equal((await run('advance')).state,'simulated');
 assert.equal(created,1);
 const expire=(p_project,p_session)=>rpc('domain_checkout_expired',{p_project,p_order:order,p_session});
 assert.equal((await expire(owner.restaurantId,'cs_test_demo')).status,409);
 const reserveOther=()=>domainDemo({rpc,userResolver,stripe},owner.authorization,{
   operation:'reserve',restaurantId:owner.restaurantId,host:'otro.es',profile:'company',confirmHolder:true,requestId:randomUUID()});
 order=(await reserveOther()).id;
 patch={id:'cs_test_expiry'};
 assert.equal((await run('advance')).state,'checkout');
 assert.equal((await expire(randomUUID(),'cs_test_expiry')).status,409);
 assert.equal((await expire(owner.restaurantId,'cs_test_wrong')).status,409);
 patch={...expiration,id:'cs_test_expiry'};
 assert.equal((await run('advance')).reason,'closed');
 assert.equal((await expire(owner.restaurantId,'cs_test_expiry')).duplicate,true);
 assert.equal((await q("select status from public.domains where id=$1",order)).rows[0].status,'expired');
 assert.equal((await reserveOther()).status,200);
 await db.exec('set role authenticated');
 await assert.rejects(expire(owner.restaurantId,'cs_test_expiry'),{code:'42501'});
 await db.exec('set role service_role');
 console.log('PASS caducidad confirmada, recuperación de host y protección de reservas cobradas');
 assert.equal((await q("select * from public.provisioning_logs where step='payment'")).rows.length,1);
 console.log('PASS Stripe REST simulado, sesión única, importe, propietario, modo y confirmación');
}finally{await db.close()}

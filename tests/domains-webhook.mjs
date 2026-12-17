import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {randomUUID} from 'node:crypto';
import {fixture} from './domains-fixture.mjs';
import {webhook,setStoreFactory} from '../server/billing-http.mjs';
import {signForTest} from '../server/stripe-rest.mjs';
import {domainDemo} from '../server/domains/persistent.mjs';
const {db,rpc,q,userResolver,owners:[a]}=await fixture();
const secret='whsec_'+randomUUID().replaceAll('-','');
Object.assign(process.env,{BILLING_ENABLED:'1',DOMAIN_STRIPE_TEST:'1',ENABLE_DOMAIN_PROVISIONING:'1',
 COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'sk_test_fixture',STRIPE_WEBHOOK_SECRET:secret,
 PUBLIC_BASE_URL:'https://studio.invalid',SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_SECRET_KEY:'fixture'});
setStoreFactory(()=>({}));
const run=(operation,id)=>domainDemo({rpc,userResolver,stripe:{session:async()=>({id:'cs_test_demo',url:'https://checkout.stripe.com/demo'})}},
 a.authorization,{operation,restaurantId:a.restaurantId,host:'marea.es',profile:'company',confirmHolder:true,requestId:randomUUID(),id});
try{
 const {id}=await run('reserve');
 assert.equal((await run('advance',id)).state,'checkout');
 const session={id:'cs_test_demo',livemode:false,client_reference_id:id,mode:'subscription',
  metadata:{domain_order:id,restaurant:a.restaurantId},subscription:'sub_demo',status:'complete',
  payment_status:'paid',currency:'eur',amount_total:4000,automatic_tax:{status:'complete'},
  total_details:{amount_tax:694},customer_details:{address:{country:'ES',postal_code:'07001'}}};
 let patch={};
 globalThis.fetch=async(url,options)=>{
   if(url==='https://api.stripe.com/v1/checkout/sessions/cs_test_demo')return Response.json({...session,...patch});
   assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/domain_test_event');
   return Response.json(await rpc('domain_test_event',JSON.parse(options.body)));
 };
 const post=async(extra={},key=secret)=>{
   const raw=JSON.stringify({id:'evt_demo',livemode:false,type:'checkout.session.completed',data:{object:session},...extra});
   const req=Readable.from([Buffer.from(raw)]);
   req.method='POST';req.headers={'stripe-signature':signForTest(raw,key)};
   const res={setHeader(){},end(){}};
   await webhook(req,res);
   return res.statusCode;
 };
 assert.equal(await post({},randomUUID()),400);
 assert.equal(await post({livemode:true}),400);
 assert.equal(await post({data:{object:{...session,payment_status:'unpaid'}}}),200);
 for(patch of [{payment_status:'unpaid'},{total_details:{amount_tax:0}},{customer_details:{address:{country:'ES',postal_code:'35001'}}},{subscription:'sub_other'}]){
   assert.equal(await post(),503);
 }
 assert.equal((await q('select * from public.provisioning_logs')).rows.length,0);
 patch={};
 assert.deepEqual(await Promise.all([post(),post()]),[200,200]);
 assert.equal(await post({id:'evt_delayed',type:'checkout.session.async_payment_succeeded'}),200);
 assert.equal((await q("select * from public.domains where status='active'")).rows.length,1);
 assert.equal((await q("select * from public.provisioning_logs where outcome='succeeded'")).rows.length,5);
 await db.exec('reset role');
 assert.equal((await q('select * from public.domain_test_events')).rows.length,2);
 console.log('PASS firma, IVA, cierre sin retorno, pago diferido y duplicados');
}finally{await db.close()}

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
   if(url==='https://fixture.supabase.co/rest/v1/rpc/domain_invoice')return Response.json(await rpc('domain_invoice',JSON.parse(options.body)));
   if(url==='https://fixture.supabase.co/rest/v1/rpc/domain_payment_receipt')return Response.json(await rpc('domain_payment_receipt',JSON.parse(options.body)));
   if(url==='https://fixture.supabase.co/rest/v1/rpc/domain_checkout_expired')return Response.json(await rpc('domain_checkout_expired',JSON.parse(options.body)));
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
 assert.equal(await post({type:'checkout.session.expired'}),409);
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
 const invoice=(ref,paid,sub='sub_demo')=>post({id:'evt_'+randomUUID(),type:paid?'invoice.paid':'invoice.payment_failed',
   data:{object:{livemode:false,id:ref,currency:'eur',billing_reason:'subscription_cycle',amount_due:1500,
     amount_paid:paid?1500:0,status:paid?'paid':'open',parent:{subscription_details:{subscription:sub,metadata:session.metadata}}}}});
 const account=async()=>(await run('list',id)).items[0];
 const before=await account();
 assert.equal(await invoice('in_A',false,'sub_other'),503);
 for(const ref of ['in_A','in_A','in_B'])assert.equal(await invoice(ref,false),200);
 assert.equal((await account()).unpaid,2);
 await invoice('in_B',true);
 await invoice('in_B',false);
 assert.equal((await account()).unpaid,1);
 await invoice('in_A',true);
 assert.deepEqual(await account(),before);
 console.log('PASS mensualidades duplicadas, pago posterior y aviso tardío');
 const adjustment=(type,status,amount=750,proration=true)=>post({type:'invoice.'+type,data:{object:{
   livemode:false,id:'in_adjust',currency:'eur',billing_reason:'subscription_update',amount_due:amount,
   amount_paid:status==='paid'?amount:0,status,lines:{data:[{parent:{subscription_item_details:{proration}}}]},
   parent:{subscription_details:{subscription:'sub_demo',metadata:session.metadata}}}}});
 assert.equal(await adjustment('payment_failed','open',750,false),409);
 assert.equal(await adjustment('payment_failed','open',1501),409);
 assert.equal(await adjustment('payment_failed','open'),200);
 assert.equal(await adjustment('payment_failed','open',800),409);
 assert.equal((await account()).debtCents,750);
 await invoice('in_C',false);
 assert.equal((await account()).debtCents,2250);
 assert.equal(await adjustment('voided','void'),200);
 assert.equal(await adjustment('payment_failed','open'),200);
 assert.equal(await adjustment('paid','paid'),409);
 assert.equal((await account()).debtCents,1500);
 await invoice('in_C',true);
 assert.deepEqual(await account(),before);
 console.log('PASS prorrateo, saldo mixto, anulación y eventos tardíos');
 const credit=(p_note,p_amount,p_invoice='in_D')=>rpc('domain_credit',{p_project:a.restaurantId,p_order:id,p_invoice,p_note,p_amount});
 await invoice('in_D',false);
 assert.equal((await credit('cn_zero',0)).status,422);
 assert.equal((await credit('cn_other',100,'in_A')).status,409);
 await Promise.all([credit('cn_partial',500),credit('cn_partial',500)]);
 assert.equal((await account()).debtCents,1000);
 assert.equal((await credit('cn_partial',400)).status,409);
 assert.equal((await credit('cn_over',1001)).status,409);
 assert.equal(await invoice('in_D',true),409);
 assert.equal(await post({type:'invoice.paid',data:{object:{livemode:false,id:'in_D',currency:'eur',billing_reason:'subscription_cycle',
   amount_due:1500,amount_paid:1000,status:'paid',payments:{has_more:false,data:[{status:'paid',amount_paid:1000,payment:{type:'payment_intent',payment_intent:'pi_demo'}}]},parent:{subscription_details:{subscription:'sub_demo',metadata:session.metadata}}}}}),200);
 assert.equal((await account()).debtCents,0);
 const refund=(changes={},type='refund.updated',key=secret)=>post({type,id:'evt_'+randomUUID(),data:{object:{
   object:'refund',id:'re_first',status:'succeeded',amount:400,currency:'eur',payment_intent:'pi_demo',
   metadata:{...session.metadata,domain_invoice:'in_D'},...changes}}},key);
 assert.equal(await refund({},'refund.created',randomUUID()),400);
 assert.equal(await refund({livemode:true}),400);
 assert.equal(await refund({object:'charge'}),400);
 assert.equal(await refund({status:'pending'}),200);
 assert.equal(await refund({status:'failed'}),200);
 assert.equal(await refund({payment_intent:'pi_other'}),409);
 assert.equal(await refund({currency:'usd'}),409);
 assert.equal(await refund({metadata:{...session.metadata,domain_invoice:'in_A'}}),409);
 assert.equal(await refund({},'refund.created'),200);
 assert.equal(await refund(),200);
 assert.equal(await refund({amount:300}),409);
 assert.equal(await refund({id:'re_second',amount:601}),409);
 assert.equal(await refund({id:'re_second',amount:600}),200);
 assert.equal((await account()).debtCents,0);
 console.log('PASS devoluciones parciales y totales, límite neto y reenvío');
 await invoice('in_E',false);
 assert.equal((await credit('cn_full',1500,'in_E')).status,200);
 assert.equal((await account()).unpaid,0);
 assert.equal((await account()).creditCents,2000);
 await db.exec('set role authenticated');
 await assert.rejects(credit('cn_block',10),{code:'42501'});
 console.log('PASS abono parcial, duplicado, exceso, pago neto, abono total y acceso restringido');
 await db.exec('reset role');
 assert.equal((await q('select sum(amount)::int as total from public.domain_test_refunds')).rows[0].total,1000);
 assert.equal((await q('select * from public.domain_test_events')).rows.length,2);
 const expiryOwner=await domainDemo({rpc,userResolver,stripe:{}},a.authorization,{operation:'reserve',restaurantId:a.restaurantId,host:'vencido.es',profile:'company',confirmHolder:true,requestId:randomUUID()});
 const expired={...session,id:'cs_test_expired',client_reference_id:expiryOwner.id,
   metadata:{...session.metadata,domain_order:expiryOwner.id},status:'expired',payment_status:'unpaid',subscription:null,payment_intent:null,after_expiration:null};
 await domainDemo({rpc,userResolver,stripe:{session:async()=>({id:expired.id,url:'https://checkout.stripe.com/demo'})}},a.authorization,
   {operation:'advance',restaurantId:a.restaurantId,id:expiryOwner.id});
 const previousFetch=globalThis.fetch;
 globalThis.fetch=async(url,options)=>url==='https://api.stripe.com/v1/checkout/sessions/cs_test_expired'?
   Response.json(expired):previousFetch(url,options);
 for(let i=0;i<2;i++)assert.equal(await post({type:'checkout.session.expired',id:'evt_expired',data:{object:expired}}),200);
 assert.equal((await q("select status from public.domains where id=$1",expiryOwner.id)).rows[0].status,'expired');
 console.log('PASS caducidad por webhook firmado duplicado');
 console.log('PASS firma, IVA, cierre sin retorno, pago diferido y duplicados');
}finally{await db.close()}

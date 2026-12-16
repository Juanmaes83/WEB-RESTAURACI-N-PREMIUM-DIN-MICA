/* Facturación del SaaS con Stripe SIMULADO (sin red ni dinero). node tests/billing-stripe.mjs
   Casos del plan de Stripe: petición reintentada, reintento tras completar, webhook duplicado,
   webhook antiguo tras uno nuevo, webhook antes de que el guardado termine; más firma, sesión y
   formulario. Datos ficticios. */
import assert from 'node:assert/strict';
import {billingService,PLANS} from '../server/billing.mjs';
import {memoryBillingStore} from '../server/billing-store-memory.mjs';
import {verifyWebhook,signForTest,formEncode,stripeRest} from '../server/stripe-rest.mjs';
import {signSession,readSession,canManageBilling} from '../server/session.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const BASE='https://restaurant.example.invalid';

/* Stripe simulado: guarda las llamadas, respeta Idempotency-Key y devuelve objetos frescos */
function fakeStripe(){
  const calls=[],idem=new Map(),subs=new Map(),sessions=new Map();let seq=0;
  const products={'rubik-plan-basico':'price_basico','rubik-plan-pro':'price_pro','rubik-plan-premium':'price_premium'};
  return {calls,subs,sessions,
    products:{retrieve:async id=>{calls.push(['products.retrieve',id]);return {id,default_price:products[id]}}},
    checkout:{sessions:{
      create:async(p,{idempotencyKey}={})=>{calls.push(['sessions.create',idempotencyKey]);
        if(idem.has(idempotencyKey)){const prev=idem.get(idempotencyKey);if(JSON.stringify(prev.p)!==JSON.stringify(p))throw Object.assign(new Error('idempotency mismatch'),{status:400});return prev.r}
        const r={id:`cs_test_${++seq}`,url:`https://checkout.stripe.com/c/pay/cs_test_${seq}`,mode:p.mode,client_reference_id:p.client_reference_id,metadata:p.metadata,subscription:null};
        sessions.set(r.id,r);idem.set(idempotencyKey,{p,r});return r},
      retrieve:async id=>{calls.push(['sessions.retrieve',id]);return structuredClone(sessions.get(id))}}},
    subscriptions:{retrieve:async id=>{calls.push(['subscriptions.retrieve',id]);return structuredClone(subs.get(id))}},
    billingPortal:{sessions:{create:async p=>({url:`https://billing.stripe.com/p/session/test_${p.customer}`})}}
  };
}
const SUB=(id,status,plan='pro',rid='lumina')=>({id,status,customer:'cus_test_1',metadata:{restaurant_id:rid,plan},cancel_at_period_end:false,trial_end:null,
  items:{data:[{price:{id:'price_'+plan,product:PLANS[plan]}}]}});
const setup=()=>{const stripe=fakeStripe(),store=memoryBillingStore([{id:'lumina'},{id:'marea'}]);
  return {stripe,store,svc:billingService({stripe,store,baseUrl:BASE})}};
/* simula que el cliente pagó en Checkout: la sesión ya tiene suscripción */
const complete=(stripe,sessionId,subId,status='trialing')=>{stripe.sessions.get(sessionId).subscription=subId;stripe.subs.set(subId,SUB(subId,status))};

await ok('Checkout: plan válido → 303 a la página alojada con prueba de 14 días, IVA automático y referencia propia',async()=>{
  const {stripe,store,svc}=setup();
  const r=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0001-abcd'});
  assert.equal(r.status,303);assert.match(r.location,/^https:\/\/checkout\.stripe\.com\//);
  const op=store._ops()[0];
  assert.equal(op.params.mode,'subscription');assert.deepEqual(op.params.line_items,[{price:'price_pro',quantity:1}]);
  assert.equal(op.params.subscription_data.trial_period_days,14);assert.deepEqual(op.params.automatic_tax,{enabled:true});
  assert.equal(op.params.client_reference_id,'lumina');assert.equal(op.params.subscription_data.metadata.restaurant_id,'lumina');
  assert.match(op.params.success_url,/\{CHECKOUT_SESSION_ID\}/);
  for(const [p,e] of [['oro','plan'],['pro','restaurant']])assert.equal((await svc.startCheckout({restaurantId:e==='plan'?'lumina':'X!',plan:p,requestKey:'clic-0002-abcd'})).error,e);
  assert.equal((await svc.startCheckout({restaurantId:'nadie',plan:'pro',requestKey:'clic-0003-abcd'})).status,404);
});

await ok('petición reintentada tras un fallo: mismos parámetros y misma Idempotency-Key; una sola sesión',async()=>{
  const {stripe,store,svc}=setup();let fail=true;const orig=stripe.checkout.sessions.create;
  stripe.checkout.sessions.create=async(p,o)=>{if(fail){fail=false;await orig(p,o);throw new Error('timeout')}return orig(p,o)};
  await assert.rejects(svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0004-abcd'}));
  assert.equal(store._ops().length,1);assert.equal(store._ops()[0].result,undefined);          /* guardada antes de llamar */
  const r=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0004-abcd'});
  assert.equal(r.status,303);assert.equal(stripe.sessions.size,1);
  assert.deepEqual(stripe.calls.filter(c=>c[0]==='sessions.create').map(c=>c[1]),['checkout:lumina:clic-0004-abcd','checkout:lumina:clic-0004-abcd']);
});

await ok('reintento tras completar: devuelve el resultado original sin llamar otra vez a Stripe',async()=>{
  const {stripe,svc}=setup();
  const a=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0005-abcd'});
  const before=stripe.calls.length;
  const b=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0005-abcd'});
  assert.equal(b.location,a.location);assert.equal(b.repeat,true);assert.equal(stripe.calls.length,before);
});

await ok('webhook: checkout completado → se lee la suscripción fresca y se habilita el acceso; duplicado no repite',async()=>{
  const {stripe,store,svc}=setup();
  await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0006-abcd'});
  complete(stripe,'cs_test_1','sub_1','trialing');
  const ev={id:'evt_1',type:'checkout.session.completed',data:{object:{id:'cs_test_1',subscription:'sub_FALSO'}}};
  const r=await svc.handleEvent(ev);
  assert.equal(r.status,200);assert.equal(r.access,'enabled');
  const rec=await store.getRestaurant('lumina');
  assert.deepEqual([rec.billing.subscriptionId,rec.billing.status,rec.billing.plan,rec.billing.customerId],['sub_1','trialing','pro','cus_test_1']);
  assert.equal((await svc.handleEvent(ev)).duplicate,true);
  assert.equal(stripe.calls.filter(c=>c[0]==='subscriptions.retrieve').length,1);
});

await ok('webhook antiguo después de uno nuevo: el estado sale de Stripe en ese momento, no del evento',async()=>{
  const {stripe,store,svc}=setup();
  await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0007-abcd'});complete(stripe,'cs_test_1','sub_1','active');
  await svc.handleEvent({id:'evt_a',type:'checkout.session.completed',data:{object:{id:'cs_test_1'}}});
  stripe.subs.get('sub_1').status='past_due';
  await svc.handleEvent({id:'evt_new',type:'invoice.payment_failed',data:{object:{subscription:'sub_1'}}});
  assert.equal((await store.getRestaurant('lumina')).billing.access,'grace');
  /* llega tarde un evento viejo que decía «active»: se vuelve a leer y sigue past_due */
  await svc.handleEvent({id:'evt_old',type:'customer.subscription.updated',data:{object:{id:'sub_1',status:'active',metadata:{restaurant_id:'lumina'}}}});
  assert.equal((await store.getRestaurant('lumina')).billing.status,'past_due');
  stripe.subs.get('sub_1').status='canceled';
  await svc.handleEvent({id:'evt_del',type:'customer.subscription.deleted',data:{object:{id:'sub_1',metadata:{restaurant_id:'lumina'}}}});
  assert.equal((await store.getRestaurant('lumina')).billing.access,'disabled');
});

await ok('webhook antes de que termine el guardado: error para que Stripe reintente; después se aplica',async()=>{
  const {stripe,store,svc}=setup();
  /* la sesión existe en Stripe pero nuestra operación aún no tiene su referencia */
  stripe.sessions.set('cs_x',{id:'cs_x',mode:'subscription',client_reference_id:'lumina',metadata:{restaurant_id:'lumina',plan:'pro',op:'checkout:lumina:clic-0008-abcd'},subscription:'sub_9'});
  stripe.subs.set('sub_9',SUB('sub_9','trialing'));
  const ev={id:'evt_early',type:'checkout.session.completed',data:{object:{id:'cs_x'}}};
  assert.equal((await svc.handleEvent(ev)).status,500);assert.equal(await store.isProcessed('evt_early'),false);
  await store.putOp({key:'checkout:lumina:clic-0008-abcd',restaurantId:'lumina',params:{},result:{sessionId:'cs_x',url:'u'}});
  assert.equal((await svc.handleEvent(ev)).status,200);assert.equal((await store.getRestaurant('lumina')).billing.subscriptionId,'sub_9');
});

await ok('desajustes: suscripción de otro restaurante o con otro producto no se aplican',async()=>{
  const {stripe,store,svc}=setup();
  stripe.subs.set('sub_m',SUB('sub_m','active','pro','marea'));
  assert.equal((await svc.handleEvent({id:'e1',type:'customer.subscription.updated',data:{object:{id:'sub_m',metadata:{restaurant_id:'lumina'}}}})).error,'mismatch');
  const s=SUB('sub_p','active','pro');s.items.data[0].price.product='otro-producto';stripe.subs.set('sub_p',s);
  assert.equal((await svc.handleEvent({id:'e2',type:'customer.subscription.updated',data:{object:{id:'sub_p',metadata:{restaurant_id:'lumina'}}}})).error,'plan-mismatch');
  assert.equal((await store.getRestaurant('lumina')).billing,undefined);
  assert.equal((await svc.handleEvent({id:'e3',type:'charge.refunded',data:{object:{}}})).ignored,true);
});

await ok('ya suscrito: no se abre otro Checkout; el portal exige cliente y redirige',async()=>{
  const {stripe,svc}=setup();
  assert.equal((await svc.openPortal({restaurantId:'lumina'})).status,409);
  await svc.startCheckout({restaurantId:'lumina',plan:'basico',requestKey:'clic-0009-abcd'});complete(stripe,'cs_test_1','sub_1','active');
  stripe.subs.get('sub_1').metadata.plan='basico';stripe.subs.get('sub_1').items.data[0].price={id:'price_basico',product:PLANS.basico};
  await svc.handleEvent({id:'evt_b',type:'checkout.session.completed',data:{object:{id:'cs_test_1'}}});
  assert.equal((await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0010-abcd'})).error,'already-subscribed');
  const p=await svc.openPortal({restaurantId:'lumina'});assert.equal(p.status,303);assert.match(p.location,/billing\.stripe\.com/);
});

await ok('firma del webhook: válida, alterada, caducada y sin cabecera',()=>{
  const body=JSON.stringify({id:'evt_s',type:'invoice.paid'}),secret='whsec_prueba';
  const t=1797418000;const h=signForTest(body,secret,t);
  assert.equal(verifyWebhook(body,h,secret,{now:()=>t+10}).id,'evt_s');
  assert.throws(()=>verifyWebhook(body.replace('paid','void'),h,secret,{now:()=>t}),/firma no válida/);
  assert.throws(()=>verifyWebhook(body,h,secret,{now:()=>t+301}),/caducada/);
  assert.throws(()=>verifyWebhook(body,'',secret),/ausente/);
  assert.throws(()=>verifyWebhook(body,h,'whsec_otra',{now:()=>t}),/no válida/);
});

await ok('sesión del personal: firmada, caducable; solo propietario o responsable contratan',()=>{
  const sec='s'.repeat(32),now=()=>1000;
  const c=`rs_session=${signSession({sub:'u1',restaurantId:'lumina',role:'owner',exp:2000},sec)}`;
  assert.equal(readSession(c,sec,{now}).restaurantId,'lumina');assert.equal(canManageBilling(readSession(c,sec,{now})),true);
  assert.equal(readSession(c,sec,{now:()=>3000}),null);assert.equal(readSession(c,'otra'.repeat(8),{now}),null);
  const [pl,sg]=c.slice(11).split('.');const forged=Buffer.from(JSON.stringify({sub:'u1',restaurantId:'marea',role:'owner',exp:2000})).toString('base64url');
  assert.equal(readSession(`rs_session=${forged}.${sg}`,sec,{now}),null);assert.ok(pl!==forged);
  assert.equal(canManageBilling(readSession(`rs_session=${signSession({sub:'u2',restaurantId:'lumina',role:'editor',exp:2000},sec)}`,sec,{now})),false);
});

await ok('cliente REST: formulario anidado, Idempotency-Key, sin versión inventada y la clave nunca en la URL',async()=>{
  assert.equal(formEncode({line_items:[{price:'p',quantity:1}],automatic_tax:{enabled:true}}),'line_items%5B0%5D%5Bprice%5D=p&line_items%5B0%5D%5Bquantity%5D=1&automatic_tax%5Benabled%5D=true');
  const seen=[];const s=stripeRest({secretKey:'sk_test_ficticia',fetchImpl:async(url,o)=>{seen.push({url,o});return {ok:true,json:async()=>({id:'cs_1'})}}});
  await s.checkout.sessions.create({mode:'subscription'},{idempotencyKey:'k1'});
  assert.equal(seen[0].o.headers['Idempotency-Key'],'k1');assert.equal('Stripe-Version' in seen[0].o.headers,false);
  assert.equal(seen[0].url.includes('sk_test'),false);
  assert.throws(()=>stripeRest({secretKey:'pk_test_x'}),/no configurada/);
  assert.doesNotThrow(()=>stripeRest({secretKey:'rk_test_ficticia'}));
});

await ok('puerta HTTP: apagada por defecto; en Preview solo claves de prueba',async()=>{
  const H=await import('../server/billing-http.mjs');
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
  const call=async(envs)=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H.checkout({method:'POST',headers:{}},r);for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return JSON.parse(r.body)};
  assert.equal((await call({})).error,'facturación desactivada');
  assert.equal((await call({BILLING_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'rk_live_x'})).error,'en Preview solo se admiten claves de prueba');
  assert.equal((await call({BILLING_ENABLED:'1',VERCEL_ENV:'production',STRIPE_SECRET_KEY:'rk_test_x'})).error,'facturación no autorizada en producción');
  assert.equal((await call({BILLING_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'rk_test_x'})).error,'session');
});

console.log(`PASS Facturación SaaS con Stripe simulado · ${n}/${n}`);

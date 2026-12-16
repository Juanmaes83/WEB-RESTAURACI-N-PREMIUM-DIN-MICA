/* Facturación del SaaS con Stripe SIMULADO (sin red ni dinero). node tests/billing-stripe.mjs
   Casos del plan de Stripe: petición reintentada, reintento tras completar, webhook duplicado,
   webhook antiguo tras uno nuevo, webhook antes de que el guardado termine; más firma, dueño del
   restaurante (Supabase Auth simulado) y almacenamiento en Supabase simulado. Datos ficticios. */
import assert from 'node:assert/strict';
import {billingService,PLANS} from '../server/billing.mjs';
import {memoryBillingStore} from '../server/billing-store-memory.mjs';
import {verifyWebhook,signForTest,formEncode,stripeRest} from '../server/stripe-rest.mjs';
import {supabaseBillingStore,supabaseUser} from '../server/billing-store-supabase.mjs';
import {Readable} from 'node:stream';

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
const complete=(stripe,sessionId,subId,status='trialing')=>{Object.assign(stripe.sessions.get(sessionId),{subscription:subId,status:'complete'});stripe.subs.set(subId,SUB(subId,status))};

await ok('Checkout: plan válido → 303 a la página alojada con prueba de 14 días, IVA automático y referencia propia',async()=>{
  const {stripe,store,svc}=setup();
  const r=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-0001-abcd'});
  assert.equal(r.status,303);assert.match(r.location,/^https:\/\/checkout\.stripe\.com\//);
  const op=store._ops()[0];
  assert.equal(op.params.mode,'subscription');assert.deepEqual(op.params.line_items,[{price:'price_pro',quantity:1}]);
  assert.equal(op.params.subscription_data.trial_period_days,14);assert.deepEqual(op.params.automatic_tax,{enabled:true});
  assert.equal(op.params.client_reference_id,'lumina');assert.equal(op.params.subscription_data.metadata.restaurant_id,'lumina');
  assert.match(op.params.success_url,/^https:\/\/restaurant\.example\.invalid\/\?cloud=1&restaurant=lumina&facturacion=vuelta$/);
  assert.equal(op.params.billing_address_collection,'auto');assert.equal(op.params.locale,'es');
  assert.equal(op.params.branding_settings.display_name,'Restaurant Studio');
  assert.equal('custom_text' in op.params,false);                                   /* no admitido con Managed Payments */   /* la vuelta no da el pago por hecho */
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

await ok('vuelta de Checkout: el servidor confirma el alta leyendo Stripe, sin esperar al webhook',async()=>{
  const {stripe,store,svc}=setup();
  assert.equal((await svc.syncCheckout({restaurantId:'lumina'})).error,'no-checkout');
  const r=await svc.startCheckout({restaurantId:'lumina',plan:'pro',requestKey:'clic-sync-0001'});
  const sid=[...stripe.sessions.keys()][0];
  assert.equal((await svc.syncCheckout({restaurantId:'lumina'})).pending,true);          /* aún sin pagar */
  complete(stripe,sid,'sub_sync');
  const ok1=await svc.syncCheckout({restaurantId:'lumina'});
  assert.equal(ok1.status,200);assert.equal(ok1.access,'enabled');
  assert.equal((await store.getRestaurant('lumina')).billing.status,'trialing');
  assert.equal((await svc.syncCheckout({restaurantId:'marea'})).error,'no-checkout'); /* otro restaurante no ve ese alta */
  assert.equal(r.status,303);
});

await ok('cambio de plan en el portal: el plan sale del producto actual, no de los metadatos de alta',async()=>{
  const {stripe,store,svc}=setup();
  const s=SUB('sub_up','active','pro');s.items.data[0].price={id:'price_premium',product:PLANS.premium};stripe.subs.set('sub_up',s);
  const r=await svc.handleEvent({id:'e_up',type:'customer.subscription.updated',data:{object:{id:'sub_up',metadata:{restaurant_id:'lumina'}}}});
  assert.equal(r.status,200);
  const b=(await store.getRestaurant('lumina')).billing;
  assert.equal(b.plan,'premium');assert.equal(b.priceId,'price_premium');assert.equal(b.access,'enabled');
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
  assert.equal(verifyWebhook(body,h,' '+secret+'\n',{now:()=>t}).id,'evt_s');                 /* espacios pegados sin querer */
  assert.throws(()=>verifyWebhook(body,h,'sk_test_no',{now:()=>t}),e=>e.code==='secret-format');
  assert.throws(()=>verifyWebhook('',h,secret,{now:()=>t}),e=>e.code==='body-empty');
});

const RID='11111111-2222-4333-8444-555555555555',OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
/* PostgREST simulado: solo lo que usa el adaptador */
function fakeSupabase(){
  const db={projects:[{id:RID,owner_id:OWNER}],billing:[],ops:[],events:[]},seen=[];
  const reply=(status,data)=>({ok:status<400,status,text:async()=>data===undefined?'':JSON.stringify(data),json:async()=>data});
  const fetchImpl=async(url,o)=>{seen.push({url,o});const u=new URL(url),q=k=>(u.searchParams.get(k)||'').replace(/^eq\./,'');
    const body=o.body?JSON.parse(o.body):null;
    if(u.pathname==='/rest/v1/restaurant_projects')return reply(200,db.projects.filter(r=>r.id===q('id')));
    if(u.pathname==='/rest/v1/billing_restaurants')return reply(200,db.billing.filter(r=>r.restaurant_id===q('restaurant_id')));
    if(u.pathname==='/rest/v1/billing_operations'&&o.method==='GET')return reply(200,db.ops.filter(r=>r.op_key===q('op_key')));
    if(u.pathname==='/rest/v1/billing_operations'){db.ops=db.ops.filter(r=>r.op_key!==body.op_key).concat(body);return reply(201)}
    if(u.pathname==='/rest/v1/billing_stripe_events')return reply(200,db.events.filter(e=>e.event_id===q('event_id')));
    if(u.pathname==='/rest/v1/rpc/billing_apply'){if(db.events.some(e=>e.event_id===body.p_event))return reply(409,{code:'23505'});
      db.events.push({event_id:body.p_event});db.billing=[{restaurant_id:body.p_restaurant,customer_id:body.p_snapshot.customerId,status:body.p_snapshot.status,access:body.p_snapshot.access,plan:body.p_snapshot.plan}];return reply(204)}
    return reply(404,{})};
  return {db,seen,fetchImpl};
}

await ok('almacenamiento Supabase: lee dueño y plan, guarda la operación y aplica cada evento una sola vez',async()=>{
  const f=fakeSupabase();const st=supabaseBillingStore({url:'https://abcdefgh.supabase.co',secretKey:'sb_secret_ficticia',fetchImpl:f.fetchImpl});
  assert.deepEqual(await st.getRestaurant(RID),{id:RID,ownerId:OWNER});
  assert.equal(await st.getRestaurant('lumina'),null);                                  /* no uuid: ni consulta */
  await st.putOp({key:'checkout:x:clic-0001',restaurantId:RID,params:{plan:'pro'}});
  assert.deepEqual((await st.getOp('checkout:x:clic-0001')).params,{plan:'pro'});
  await st.applyBilling(RID,{customerId:'cus_1',status:'trialing',access:'enabled',plan:'pro'},'evt_1');
  await st.applyBilling(RID,{customerId:'cus_1',status:'canceled',access:'disabled',plan:'pro'},'evt_1');   /* repetido: sin efecto */
  assert.equal((await st.getRestaurant(RID)).billing.access,'enabled');assert.equal(await st.isProcessed('evt_1'),true);
  assert.equal(f.seen[0].o.headers.apikey,'sb_secret_ficticia');assert.equal('Authorization' in f.seen[0].o.headers,false);
  assert.equal(f.seen.some(s=>s.url.includes('sb_secret')),false);
  assert.throws(()=>supabaseBillingStore({url:'http://evil.example',secretKey:'x'}),/no válida/);
});

await ok('usuario de Supabase: token validado por Supabase; anónimo o inválido no pasa',async()=>{
  const tok=a=>['h',Buffer.from(JSON.stringify({aal:a})).toString('base64url'),'firma'.repeat(5)].join('.');
  const fx=user=>async(url,o)=>({ok:!!user,json:async()=>user,_:url+o.headers.Authorization});
  const o={url:'https://abcdefgh.supabase.co',apikey:'sb_publishable_x'};
  assert.deepEqual(await supabaseUser('Bearer '+tok('aal2'),{...o,fetchImpl:fx({id:OWNER,email:'dueno@example.invalid'})}),{id:OWNER,email:'dueno@example.invalid',emailVerified:false,aal:'aal2'});
  assert.equal((await supabaseUser('Bearer '+tok('aal1'),{...o,fetchImpl:fx({id:OWNER,email:'d@x.invalid',email_confirmed_at:'2026-12-16T10:00:00Z'})})).emailVerified,true);
  assert.equal(await supabaseUser('Bearer '+tok('aal1'),{...o,fetchImpl:fx(null)}),null);
  assert.equal(await supabaseUser('Bearer '+tok('aal1'),{...o,fetchImpl:fx({id:'x',is_anonymous:true})}),null);
  assert.equal(await supabaseUser('Basic abc',{...o,fetchImpl:fx({id:OWNER})}),null);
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

await ok('puerta HTTP: apagada por defecto; solo pruebas en Preview; solo el dueño contrata',async()=>{
  const H=await import('../server/billing-http.mjs');
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
  const req=(body,auth)=>Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:auth?{authorization:auth}:{}});
  const call=async(envs,body={},auth,fn='checkout')=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H[fn](req(body,auth),r);for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  const ON={BILLING_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'rk_test_x',PUBLIC_BASE_URL:BASE};
  assert.equal((await call({})).error,'facturación desactivada');
  assert.equal((await call({...ON,STRIPE_SECRET_KEY:'rk_live_x'})).error,'en Preview solo se admiten claves de prueba');
  assert.equal((await call({...ON,VERCEL_ENV:'production'})).error,'facturación no autorizada en producción');
  H.setUserResolver(async h=>h==='Bearer dueno'?{id:OWNER,email:null,aal:'aal1'}:h==='Bearer otro'?{id:'otro',aal:'aal2'}:null);
  assert.equal((await call(ON,{restaurantId:RID})).error,'session');
  assert.equal((await call(ON,{restaurantId:RID},'Bearer dueno')).error,'almacenamiento duradero no configurado');
  const f=fakeSupabase();H.setStoreFactory(()=>supabaseBillingStore({url:'https://abcdefgh.supabase.co',secretKey:'sb_secret_x',fetchImpl:f.fetchImpl}));
  const other=await call(ON,{restaurantId:RID,plan:'pro',requestKey:'clic-0001-abcd'},'Bearer otro');
  assert.equal(other.status,404);assert.equal(other.error,'restaurant');                 /* restaurante ajeno = inexistente */
  assert.equal((await call({...ON,BILLING_REQUIRE_MFA:'1'},{restaurantId:RID},'Bearer dueno')).error,'mfa-required');
  assert.equal((await call(ON,{restaurantId:RID},'Bearer dueno','portal')).error,'no-customer');
  assert.equal(f.db.ops.length,0);                                                       /* nada llegó a Stripe */
});

console.log(`PASS Facturación SaaS con Stripe simulado · ${n}/${n}`);

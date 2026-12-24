/* Connect: cobro de pedidos en la cuenta de Stripe de cada restaurante. Stripe SIMULADO (sin red ni dinero),
   Postgres real (PGlite) con todas las migraciones. Recorrido completo: alta del restaurante → presupuesto →
   pedido → pago en su cuenta → aviso firmado → cocina; devolución parcial; avisos de otra cuenta sin efecto.
   node tests/connect-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {signForTest} from '../server/stripe-rest.mjs';
import {canCharge,stripeConnect,V2_VERSION} from '../server/connect.mjs';
import * as H from '../server/commerce-http.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const BASE='https://restaurant.example.invalid',WHSEC='whsec_prueba_connect';
const {db,rpc}=await pgSandbox();

/* restaurante publicado con un horario que siempre tiene franja: el tramo se calcula alrededor de la hora REAL
   (las rutas HTTP usan el reloj real); antes era 00:00–23:59 y fallaba de noche (siguiente franja = otro día de servicio) */
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const hm=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms));
const AROUND_NOW=[[hm(Date.now()-2*3600e3),hm(Date.now()+8*3600e3)]];
const CONFIG={dishes:[{id:'p1',name:'Arroz',price:'12,00 €'}],modules:{order:{enabled:true},
  storefront:{locations:[{id:'local-a',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,slotMinutes:15,capacityPerSlot:50,
    hours:WEEK(AROUND_NOW),postcodes:['03001']}],checkout:{taxPercent:0}}}};
const snap=JSON.stringify(projectModel.normalize({config:CONFIG}));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const id of [R1,R2]){
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,snap]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[id,snap]);
}

/* Stripe simulado: Accounts v2, Account Links, Checkout en la cuenta conectada, cargos */
/* Contrato vigente de POST /v2/core/account_links (docs.stripe.com/api/v2/core/account-links/create, 21/12/2026):
   use_case.account_onboarding solo acepta return_url, refresh_url y collection_options. Cualquier otro campo
   Stripe lo rechaza con 400 invalid_fields («Unknown field»), como pasó en Producción con `configurations`. */
function accountLinkContract(p){
  const unknown=(o,allowed,path)=>{for(const k of Object.keys(o||{}))if(!allowed.includes(k))
    throw Object.assign(new Error(`invalid_fields: ${path}${k}: Unknown field`),{status:400,code:'invalid_fields'})};
  unknown(p,['account','use_case'],'');unknown(p.use_case,['type','account_onboarding','account_update'],'use_case.');
  unknown(p.use_case?.account_onboarding,['return_url','refresh_url','collection_options'],'use_case.account_onboarding.');
  unknown(p.use_case?.account_onboarding?.collection_options,['fields','future_requirements'],'use_case.account_onboarding.collection_options.');
}
function fakeStripe(){
  const accounts=new Map(),idem=new Map(),sessions=new Map(),charges=new Map(),calls=[],links=[];let seq=0;
  return {calls,accounts,sessions,charges,links,
    async createAccount(p,key){calls.push(['createAccount',key]);if(idem.has(key))return idem.get(key);
      const a={id:'acct_test'+(++seq),...p,configuration:{merchant:{capabilities:{card_payments:{status:'pending'}}}}};accounts.set(a.id,a);idem.set(key,a);return a},
    async retrieveAccount(id){calls.push(['retrieveAccount',id]);return structuredClone(accounts.get(id))},
    async createAccountLink(p){calls.push(['createAccountLink',p.account]);links.push(structuredClone(p));accountLinkContract(p);return {url:`https://connect.stripe.com/setup/${p.account}`}},
    async createCheckout(p,{account,idempotencyKey}){calls.push(['createCheckout',account,idempotencyKey]);
      const s={id:'cs_test'+(++seq),url:`https://checkout.stripe.com/c/pay/${seq}`,currency:p.line_items[0].price_data.currency,
        amount_total:p.line_items[0].price_data.unit_amount,metadata:p.metadata,status:'open',payment_status:'unpaid',account};
      sessions.set(s.id,s);return s},
    async retrieveCheckout(id,account){const s=sessions.get(id);assert.equal(s.account,account);return structuredClone(s)},
    async retrieveCharge(id,account){const c=charges.get(id);assert.equal(c.account,account);return structuredClone(c)}
  };
}
const stripe=fakeStripe();
H.setRpcFactory(()=>rpc);H.setStripeFactory(()=>stripe);
H.setUserResolver(async h=>h==='Bearer dueno'?{id:OWNER,email:'dueno@example.invalid',aal:'aal1'}:h==='Bearer otro'?{id:'otro'}:null);
H.setOwnerLookup(async id=>[R1,R2].includes(id)?{id,ownerId:OWNER}:null);
const ENV={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:'rk_test_x',PUBLIC_BASE_URL:BASE,STRIPE_CONNECT_WEBHOOK_SECRET:WHSEC};
const call=async(fn,body,{headers={},raw=null,envs=ENV}={})=>{const keep={...process.env};Object.assign(process.env,envs);
  const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
  await H[fn](Object.assign(Readable.from([Buffer.from(raw??JSON.stringify(body))]),{method:'POST',headers}),r);
  for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
const hook=(ev,secret=WHSEC)=>{const raw=JSON.stringify(ev);return call('paymentEvents',null,{raw,headers:{'stripe-signature':signForTest(raw,secret)}})};
const order=async(restaurantId,key)=>{
  const q=await call('quotes',{restaurantId,action:'create',locationId:'local-a',mode:'pickup',lines:[{id:'p1',qty:2}],contact:{name:'Cliente ficticio'}});
  assert.equal(q.status,201,JSON.stringify(q));
  const c=await call('quotes',{restaurantId,action:'confirm',quoteId:q.quote.id,accept:q.quote.digest});assert.equal(c.status,200);
  return call('orders',{restaurantId,quoteId:q.quote.id,lines:[{id:'p1',qty:2}]},{headers:{'idempotency-key':key}});
};
const outbox=async r=>(await rpc('orders_outbox',{p_restaurant:r})).length;

await ok('cliente Stripe: Accounts v2 con su versión, Stripe-Account en el pago y la clave nunca en la URL',async()=>{
  const seen=[];const s=stripeConnect({secretKey:'rk_test_x',fetchImpl:async(u,o)=>{seen.push({u,o});return {ok:true,json:async()=>({id:'x',url:'u'})}}});
  await s.createAccount({dashboard:'full'},'k1');await s.createCheckout({mode:'payment'},{account:'acct_1',idempotencyKey:'k2'});
  assert.equal(seen[0].u,'https://api.stripe.com/v2/core/accounts');assert.equal(seen[0].o.headers['Stripe-Version'],V2_VERSION);
  assert.equal(seen[0].o.headers['Content-Type'],'application/json');assert.equal(seen[0].o.headers['Idempotency-Key'],'k1');
  assert.equal(seen[1].o.headers['Stripe-Account'],'acct_1');assert.equal('Stripe-Version' in seen[1].o.headers,false);
  assert.ok(seen.every(x=>!x.u.includes('rk_test')));
  assert.throws(()=>stripeConnect({secretKey:'pk_test_x'}),/no configurada/);
});

await ok('alta: solo el dueño; una sola cuenta por restaurante (doble pulsación); Stripe asume riesgo y comisiones',async()=>{
  assert.equal((await call('connectRoute',{restaurantId:R1,action:'onboard'})).reason,'session');
  assert.equal((await call('connectRoute',{restaurantId:R1,action:'onboard'},{headers:{authorization:'Bearer otro'}})).status,404);
  const a=await call('connectRoute',{restaurantId:R1,action:'onboard'},{headers:{authorization:'Bearer dueno'}});
  const b=await call('connectRoute',{restaurantId:R1,action:'onboard'},{headers:{authorization:'Bearer dueno'}});
  assert.match(a.url,/^https:\/\/connect\.stripe\.com\/setup\/acct_test/);assert.equal(a.url,b.url);
  assert.equal(stripe.accounts.size,1);
  const acct=[...stripe.accounts.values()][0];
  assert.deepEqual(acct.defaults.responsibilities,{fees_collector:'stripe',losses_collector:'stripe'});
  assert.equal(acct.dashboard,'full');assert.equal(acct.configuration.merchant.capabilities.card_payments.status,'pending');
  const st=await call('connectRoute',{restaurantId:R1,action:'status'},{headers:{authorization:'Bearer dueno'}});
  assert.deepEqual([st.connected,st.ready],[true,false]);
});

await ok('enlace de alta: el cuerpo cumple la API v2 vigente de Account Links (sin «configurations»)',async()=>{
  const r=await call('connectRoute',{restaurantId:R2,action:'onboard'},{headers:{authorization:'Bearer dueno'}});
  assert.equal(r.status,200,'Stripe rechazaría el enlace: '+JSON.stringify(r));
  const l=stripe.links.at(-1);
  assert.equal(l.use_case.type,'account_onboarding');
  assert.deepEqual(Object.keys(l.use_case.account_onboarding).sort(),['collection_options','refresh_url','return_url']);
  assert.deepEqual(l.use_case.account_onboarding.collection_options,{fields:'currently_due'});
  assert.ok(l.use_case.account_onboarding.return_url.startsWith(BASE+'/')&&l.use_case.account_onboarding.return_url.endsWith('&cobros=vuelta'));
  assert.ok(l.use_case.account_onboarding.refresh_url.endsWith('&cobros=renovar'));
  stripe.links.length=0;
});

await ok('restaurante aún sin poder cobrar: el pedido se crea pero no se abre el pago (409 restaurant-not-ready)',async()=>{
  const o=await order(R1,'k-no-listo');
  assert.equal(o.status,409);assert.equal(o.reason,'restaurant-not-ready');assert.equal(o.order.payment,'pending');
});

let acctId,attemptId,sessionId;
await ok('completa el alta en Stripe → el estado sale de Stripe; pedido → pago alojado en SU cuenta con el importe del servidor',async()=>{
  acctId=[...stripe.accounts.keys()][0];
  stripe.accounts.get(acctId).configuration.merchant.capabilities.card_payments.status='active';
  const st=await call('connectRoute',{restaurantId:R1,action:'status'},{headers:{authorization:'Bearer dueno'}});
  assert.equal(st.ready,true);assert.equal(canCharge(stripe.accounts.get(acctId)),true);
  const o=await order(R1,'k-pago');
  assert.equal(o.status,201,JSON.stringify(o));assert.match(o.url,/^https:\/\/checkout\.stripe\.com\//);
  const ck=stripe.calls.filter(c=>c[0]==='createCheckout').at(-1);
  assert.equal(ck[1],acctId);assert.equal(ck[2],`order-checkout:${o.attempt.id}`);
  const s=[...stripe.sessions.values()].at(-1);assert.equal(s.amount_total,2400);assert.equal(s.currency,'eur');
  attemptId=o.attempt.id;sessionId=s.id;
});

await ok('aviso firmado de pago completado: se relee la sesión en Stripe → cobrado → un solo evento a cocina; repetido no duplica',async()=>{
  const before=await outbox(R1);
  Object.assign(stripe.sessions.get(sessionId),{status:'complete',payment_status:'paid'});
  const ev={id:'evt_conn_1',type:'checkout.session.completed',account:acctId,data:{object:{id:sessionId,payment_status:'unpaid'}}};
  const r=await hook(ev);assert.equal(r.status,200,JSON.stringify(r));assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'pending');
  assert.equal((await hook(ev)).duplicate,true);assert.equal(await outbox(R1),before+1);
});

await ok('firma inválida o de otro secreto: 400 sin efecto; aviso de OTRA cuenta conectada para este pedido: rechazado',async()=>{
  const ev={id:'evt_conn_x',type:'checkout.session.completed',account:acctId,data:{object:{id:sessionId}}};
  assert.equal((await hook(ev,'whsec_otro')).status,400);
  stripe.sessions.get(sessionId).account='acct_intrusa';
  const r=await hook({...ev,id:'evt_conn_y',account:'acct_intrusa'});assert.equal(r.reason,'account');
  stripe.sessions.get(sessionId).account=acctId;
});

await ok('devolución parcial y total desde Stripe: el acumulado de Stripe se traduce a incrementos de FS11',async()=>{
  stripe.charges.set('ch_1',{id:'ch_1',account:acctId,currency:'eur',amount_refunded:500,metadata:{attempt_id:attemptId}});
  const p=await hook({id:'evt_ref_1',type:'charge.refunded',account:acctId,data:{object:{id:'ch_1'}}});
  assert.equal(p.order.payment,'partially_refunded');assert.equal(p.order.refundedMinor,500);
  stripe.charges.get('ch_1').amount_refunded=2400;
  const t=await hook({id:'evt_ref_2',type:'charge.refunded',account:acctId,data:{object:{id:'ch_1'}}});
  assert.equal(t.order.payment,'refunded');assert.equal(t.order.refundedMinor,2400);
});

await ok('pago abandonado (sesión caducada): pago fallido, nunca a cocina; eventos ajenos o de la plataforma se ignoran',async()=>{
  const o=await order(R1,'k-caduca');const s=[...stripe.sessions.values()].at(-1);
  const before=await outbox(R1);
  s.status='expired';
  const r=await hook({id:'evt_exp',type:'checkout.session.expired',account:acctId,data:{object:{id:s.id}}});
  assert.equal(r.order.payment,'failed');assert.equal(await outbox(R1),before);
  assert.equal((await hook({id:'evt_plat',type:'checkout.session.completed',data:{object:{id:'cs_x'}}})).ignored,true);
  assert.equal((await hook({id:'evt_otro',type:'customer.created',account:acctId,data:{object:{}}})).ignored,true);
  assert.ok(o.order);
});

await ok('rutas apagadas por defecto y clave live rechazada en Preview; el dueño de R1 no ve la cuenta de otro restaurante',async()=>{
  assert.equal((await call('orders',{},{envs:{}})).reason,'compra desactivada');
  assert.equal((await call('connectRoute',{restaurantId:R1},{envs:{...ENV,STRIPE_SECRET_KEY:'rk_live_x'}})).reason,'en Preview solo se admiten claves de prueba');
  const grants=(await db.query(`select column_name from information_schema.column_privileges where grantee='authenticated' and table_name='connect_accounts' order by 1`)).rows.map(r=>r.column_name);
  assert.deepEqual(grants,['charges_enabled','restaurant_id','updated_at']);           /* el id de la cuenta no se expone */
  for(const role of ['anon','authenticated'])assert.equal((await db.query(`select has_function_privilege($1,'public.connect_put(uuid,text,boolean,jsonb)','execute') e`,[role])).rows[0].e,false);
});

console.log(`PASS Connect · cobro de pedidos en la cuenta de cada restaurante (Stripe simulado, Postgres) · ${n}/${n}`);

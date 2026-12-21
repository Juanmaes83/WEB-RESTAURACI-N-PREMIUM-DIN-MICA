/* M01 · los fallos de Stripe en las rutas de cobro dejan una línea en el registro (sin datos personales ni claves).
   Caso real del 21/12/2026: /api/connect respondió 502 «stripe» y Vercel no tenía nada; el error
   (400 invalid_fields · use_case.account_onboarding.configurations: Unknown field) solo estaba en el panel de Stripe.
   Stripe simulado con su forma real de error (fetch falso); sin red ni base de datos. Datos ficticios.
   node tests/stripe-errores-log.mjs */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {signForTest} from '../server/stripe-rest.mjs';
import {stripeConnect} from '../server/connect.mjs';
import {failureRecord,redact,setSink} from '../server/stripe-errors.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',WHSEC='whsec_prueba_log';
const KEY='rk_test_51Secreto0000000000000000';
const MSG='use_case.account_onboarding.configurations: Unknown field (cliente dueno@example.invalid, tel +34 600 000 000)';

/* Stripe falso: 400 en Account Links y 500 al leer un Checkout, con request-id como el real */
const fakeFetch=async(url,{method})=>{
  const path=new URL(url).pathname;
  const reply=(status,body,rid)=>({ok:status<400,status,headers:new Headers({'request-id':rid}),json:async()=>body});
  if(path==='/v2/core/account_links')return reply(400,{error:{type:'invalid_request_error',code:'invalid_fields',message:MSG}},'req_link123');
  if(path.startsWith('/v1/checkout/sessions/'))return reply(500,{error:{type:'api_error',message:'Algo falló en Stripe'}},'req_cs456');
  return reply(404,{error:{type:'invalid_request_error',code:'resource_missing',message:'No such thing'}},'req_x');
};
const stripe=stripeConnect({secretKey:KEY,fetchImpl:fakeFetch});
const lines=[];setSink(l=>lines.push(l));
/* base de datos falsa: el local ya tiene su cuenta conectada; el webhook apunta a un pago de esa cuenta */
const rpc=async(fn)=>{
  if(fn==='connect_get')return {accountId:'acct_prueba1',chargesEnabled:false};
  throw Object.assign(new Error('fila de dueno@example.invalid'),{code:'PGRST301',status:500});
};
H.setRpcFactory(()=>rpc);H.setStripeFactory(()=>stripe);
H.setUserResolver(async h=>h==='Bearer dueno'?{id:OWNER,email:'dueno@example.invalid'}:null);
H.setOwnerLookup(async id=>id===R?{id,ownerId:OWNER}:null);
const ENV={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',STRIPE_SECRET_KEY:KEY,PUBLIC_BASE_URL:'https://restaurant.example.invalid',STRIPE_CONNECT_WEBHOOK_SECRET:WHSEC};
const call=async(fn,{body,raw,headers={}})=>{const keep={...process.env};Object.assign(process.env,ENV);
  const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
  await H[fn](Object.assign(Readable.from([Buffer.from(raw??JSON.stringify(body))]),{method:'POST',headers}),r);
  for(const k of Object.keys(ENV))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
const clean=line=>{
  for(const bad of [KEY,'dueno@example.invalid','600 000 000','Bearer dueno','Authorization'])assert.ok(!line.includes(bad),`sin «${bad}»: ${line}`);
};

await ok('el error de Stripe lleva lo necesario para el registro (y nada de la petición)',async()=>{
  const e=await stripe.createAccountLink({account:'acct_prueba1'}).catch(x=>x);
  assert.equal(e.stripe,true);assert.equal(e.status,400);assert.equal(e.code,'invalid_fields');
  assert.equal(e.type,'invalid_request_error');assert.equal(e.requestId,'req_link123');assert.equal(e.op,'POST /v2/core/account_links');
});

await ok('/api/connect: la respuesta no cambia (502 «stripe») y queda UNA línea con código, request-id y mensaje tapado',async()=>{
  lines.length=0;
  const r=await call('connectRoute',{body:{restaurantId:R,action:'onboard'},headers:{authorization:'Bearer dueno'}});
  assert.equal(r.status,502);assert.equal(r.reason,'stripe');
  assert.equal(lines.length,1);clean(lines[0]);
  const rec=JSON.parse(lines[0]);
  assert.equal(rec.route,'connect');assert.equal(rec.kind,'stripe');assert.equal(rec.restaurantId,R);assert.equal(rec.action,'onboard');
  assert.equal(rec.status,400);assert.equal(rec.code,'invalid_fields');assert.equal(rec.requestId,'req_link123');
  assert.equal(rec.op,'POST /v2/core/account_links');
  assert.match(rec.message,/configurations: Unknown field/);assert.match(rec.message,/\[correo\]/);assert.match(rec.message,/\[número\]/);
});

await ok('webhook de cuentas conectadas: si Stripe falla al leer el pago, 500 (Stripe reintenta) y queda la línea',async()=>{
  lines.length=0;
  const ev=JSON.stringify({id:'evt_prueba',type:'checkout.session.completed',account:'acct_prueba1',data:{object:{id:'cs_prueba'}}});
  const r=await call('paymentEvents',{raw:ev,headers:{'stripe-signature':signForTest(ev,WHSEC)}});
  assert.equal(r.status,500);assert.equal(r.reason,'retry');
  assert.equal(lines.length,1);clean(lines[0]);
  const rec=JSON.parse(lines[0]);
  assert.equal(rec.route,'payments/events');assert.equal(rec.kind,'stripe');assert.equal(rec.status,500);
  assert.equal(rec.requestId,'req_cs456');assert.equal(rec.op,'GET /v1/checkout/sessions/cs_prueba');
});

await ok('un fallo que no es de Stripe: solo nombre, estado y código; nunca su mensaje',async()=>{
  const rec=failureRecord('orders',Object.assign(new Error('fila de dueno@example.invalid'),{code:'PGRST301',status:500}),{restaurantId:R});
  assert.deepEqual({kind:rec.kind,name:rec.name,status:rec.status,code:rec.code,message:rec.message},
    {kind:'other',name:'Error',status:500,code:'PGRST301',message:undefined});
  clean(JSON.stringify(rec));
});

await ok('tapado: claves, secretos de webhook, tokens, correos y teléfonos; recorte a 300',async()=>{
  const s=redact(`k ${KEY} w whsec_abc_123 Bearer abc.def-ghi jwt eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl mail a.b+c@d.es tel 600-000-000 ${'x'.repeat(400)}`);
  for(const bad of [KEY,'whsec_abc_123','abc.def-ghi','eyJhbGciOi','a.b+c@d.es','600-000-000'])assert.ok(!s.includes(bad),bad);
  assert.ok(s.length<=300);
});

console.log(`stripe-errores-log: OK · ${n}/5`);

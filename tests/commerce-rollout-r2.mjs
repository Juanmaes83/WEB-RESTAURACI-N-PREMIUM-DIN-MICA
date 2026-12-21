/* M01 · R2: en Producción la compra se enciende por locales (COMMERCE_PRODUCTION_RESTAURANTS).
   Preview no cambia. Los avisos firmados de pago no dependen de la lista. */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {restaurantAllowed,productionRestaurants} from '../server/commerce-rollout.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=name=>{n++;console.log('PASS',name)};
const A='11111111-1111-4111-8111-111111111111', B='22222222-2222-4222-8222-222222222222';

/* 1 · la regla */
{
  const P={VERCEL_ENV:'production'};
  assert.equal(restaurantAllowed(A,P),false,'sin lista: ningún local');
  assert.equal(restaurantAllowed(A,{...P,COMMERCE_PRODUCTION_RESTAURANTS:''}),false);
  assert.equal(restaurantAllowed(A,{...P,COMMERCE_PRODUCTION_RESTAURANTS:A}),true);
  assert.equal(restaurantAllowed(B,{...P,COMMERCE_PRODUCTION_RESTAURANTS:A}),false,'un local no enciende otro');
  assert.equal(restaurantAllowed(B,{...P,COMMERCE_PRODUCTION_RESTAURANTS:` ${A.toUpperCase()} , ${B} `}),true,'espacios y mayúsculas');
  assert.equal(restaurantAllowed(B,{...P,COMMERCE_PRODUCTION_RESTAURANTS:'*'}),true,'«*» = todos, a propósito');
  assert.equal(restaurantAllowed('',{...P,COMMERCE_PRODUCTION_RESTAURANTS:','}),false);
  assert.deepEqual(productionRestaurants({COMMERCE_PRODUCTION_RESTAURANTS:`${A},,${B}`}),[A,B]);
  for(const VERCEL_ENV of ['preview','development',undefined])assert.equal(restaurantAllowed(A,{VERCEL_ENV}),true);
  ok('Producción: solo los locales de la lista («*» = todos; vacía = ninguno); Preview y local: todos');
}

/* 2 · las rutas: un local fuera de la lista no llega a la base */
const calls=[];
H.setRpcFactory(()=>async(fn,args)=>{calls.push(fn);throw new Error('stub')});
const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
const call=async(fn,body,envs)=>{
  const keep=process.env;process.env={...envs};const r=res();
  const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}});
  try{await H[fn](req,r)}finally{process.env=keep}
  return {status:r.statusCode,...JSON.parse(r.body||'{}')};
};
const PROD={COMMERCE_ENABLED:'1',VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1'};
{
  for(const [fn,body] of [['quotes',{restaurantId:B,action:'site'}],['kitchen',{restaurantId:B,action:'list'}],['contact',{restaurantId:B,action:'send'}],['orders',{restaurantId:B,action:'track'}]]){
    const r=await call(fn,body,{...PROD,COMMERCE_PRODUCTION_RESTAURANTS:A});
    assert.equal(r.status,503,fn);assert.equal(r.reason,'local no habilitado en producción',fn);
  }
  assert.equal((await call('quotes',{restaurantId:A,action:'site'},PROD)).reason,'local no habilitado en producción','sin lista, ni siquiera el local de prueba');
  assert.deepEqual(calls,[],'ninguna llamada a la base para locales no habilitados');
  ok('Producción: fuera de la lista → 503 en web, presupuesto, cocina, contacto y seguimiento, sin tocar la base');
}
{
  const r=await call('quotes',{restaurantId:A,action:'site'},{...PROD,COMMERCE_PRODUCTION_RESTAURANTS:A});
  assert.notEqual(r.reason,'local no habilitado en producción');
  assert.ok(calls.length>0,'el local habilitado sí llega a la base');
  calls.length=0;
  const p=await call('quotes',{restaurantId:B,action:'site'},{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
  assert.notEqual(p.reason,'local no habilitado en producción');
  assert.ok(calls.length>0,'Preview no necesita lista');
  assert.equal((await call('quotes',{restaurantId:A,action:'site'},{VERCEL_ENV:'production',COMMERCE_PRODUCTION_RESTAURANTS:A})).reason,'compra desactivada','la lista no enciende nada sin los interruptores');
  ok('el local de la lista sí pasa; Preview igual que antes; la lista sola no enciende nada');
}
{
  /* avisos firmados de Stripe: no dependen de la lista (un pago hecho se confirma aunque se retire el local) */
  const keep=process.env;process.env={...PROD,STRIPE_SECRET_KEY:''};const r=res();
  const req=Object.assign(Readable.from([Buffer.from('{}')]),{method:'POST',headers:{}});
  try{await H.paymentEvents(req,r)}finally{process.env=keep}
  assert.notEqual(JSON.parse(r.body||'{}').reason,'local no habilitado en producción');
  ok('avisos de pago: no pasan por la lista');
}

console.log(`PASS M01 · R2 · encendido por locales en Producción · ${n}/${n}`);

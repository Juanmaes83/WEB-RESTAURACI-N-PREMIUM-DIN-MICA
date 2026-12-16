/* FS11 · contrato de pago y alta de la orden (adaptador en memoria, sin red ni dinero real).
   node tests/fs11-orders.mjs — datos ficticios; el «proveedor» es una firma HMAC de prueba */
import assert from 'node:assert/strict';
import {memoryOrders,sign} from '../commerce/orders.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const SECRET='secreto-de-prueba',ACCOUNT='acct_ficticia';
let clock=new Date('2026-12-16T21:00:00+01:00').getTime();
const conf=(total=3880,q='q_1')=>({status:200,ok:true,confirmation:{quoteId:q,totalMinor:total,currency:'EUR'}});
const BODY={contact:{name:'Cliente ficticio'},lines:[{id:'tarta',qty:1}]};
let evn=0;
const send=async(svc,ev,{secret=SECRET,t=clock,tamper=false}={})=>{
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:ev.id||`ev_${++evn}`,...ev});
  const sig=await sign(secret,t,raw);
  return svc.event(tamper?raw.replace('3880','1'):raw,`t=${t},v1=${sig}`);
};
const mk=(o={})=>memoryOrders({secret:SECRET,account:ACCOUNT,now:()=>clock,...o});

await ok('Idempotency-Key: misma clave y cuerpo → misma orden; otro cuerpo → 409; sin clave → 400',()=>{
  const s=mk();
  const a=s.create(conf(),{idempotencyKey:'k1',body:BODY});assert.equal(a.status,201);
  const b=s.create(conf(),{idempotencyKey:'k1',body:{...BODY}});assert.equal(b.status,200);assert.equal(b.repeat,true);assert.equal(b.order.ref,a.order.ref);
  assert.equal(s.create(conf(),{idempotencyKey:'k1',body:{...BODY,lines:[{id:'tarta',qty:2}]}}).status,409);
  assert.equal(s.create(conf(),{body:BODY}).status,400);
  assert.equal(a.attempt.hosted,true);assert.equal(JSON.stringify(a).match(/card|tarjeta|pan\b/i),null);
});

await ok('volver a la página de éxito no acredita el pago',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k2',body:BODY});
  assert.equal(s.returned(a.order.ref).payment,'pending');assert.equal(s.outbox().length,0);
});

await ok('aviso firmado válido: cobro → un solo evento de preparación; repetido no duplica',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k3',body:BODY});
  const r=await send(s,{id:'ev_cap',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(r.status,200);assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'pending');
  const d=await send(s,{id:'ev_cap',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(d.duplicate,true);assert.equal(s.outbox().length,1);
});

await ok('firma inválida, cuerpo alterado, aviso viejo y otra cuenta: rechazados sin efecto',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k4',body:BODY});
  const ev={type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880};
  assert.equal((await send(s,ev,{secret:'otra'})).reason,'signature');
  assert.equal((await send(s,ev,{tamper:true})).reason,'signature');
  assert.equal((await send(s,ev,{t:clock-6*60000})).reason,'stale');
  const raw=JSON.stringify({...ev,account:'acct_otra',currency:'EUR',id:'ev_x'});
  assert.equal((await s.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`)).reason,'account');
  assert.equal(s.returned(a.order.ref).payment,'pending');assert.equal(s.outbox().length,0);
});

await ok('pago rechazado: no va a cocina',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k5',body:BODY});
  const r=await send(s,{type:'payment.failed',attemptId:a.attempt.id,reason:'declined'});
  assert.equal(r.order.payment,'failed');assert.equal(r.order.preparation,'none');assert.equal(s.outbox().length,0);
});

await ok('última unidad pedida a la vez por dos clientes: solo una va a cocina, la otra a conciliación',async()=>{
  const stock=new Map([['tarta',1]]),s=mk({stock});
  const a=s.create(conf(3880,'q_a'),{idempotencyKey:'ka',body:BODY}),b=s.create(conf(3880,'q_b'),{idempotencyKey:'kb',body:BODY});
  const ra=await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  const rb=await send(s,{type:'payment.captured',attemptId:b.attempt.id,amountMinor:3880});
  assert.equal(ra.order.preparation,'pending');assert.equal(rb.order.preparation,'conciliation');
  assert.deepEqual(s.outbox().map(x=>x.ref),[a.order.ref]);assert.equal(stock.get('tarta'),0);
  assert.equal(s.history(b.order.ref).at(-1).why,'stock');
});

await ok('aviso tardío tras caducar o cancelar: cobro sin plaza → conciliación, nunca cocina',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k6',body:BODY});
  clock+=16*60000;
  const r=await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'conciliation');
  clock-=16*60000;
  const b=s.create(conf(),{idempotencyKey:'k7',body:BODY});s.cancel(b.order.ref);
  const rb=await send(s,{type:'payment.captured',attemptId:b.attempt.id,amountMinor:3880});
  assert.equal(rb.order.preparation,'conciliation');assert.equal(s.outbox().length,0);
  assert.equal(s.returned(b.order.ref).payment,'captured');                     /* cancelar no implica reembolso hecho */
});

await ok('importe distinto al del intento: a conciliación; moneda distinta: rechazado',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k8',body:BODY});
  const r=await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:100});
  assert.equal(r.order.preparation,'conciliation');assert.equal(r.order.payment,'pending');
  assert.equal((await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880,currency:'USD'})).reason,'currency');
});

await ok('devolución parcial y total; no se devuelve más de lo cobrado',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k9',body:BODY});
  await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  const p=await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:500});
  assert.equal(p.order.payment,'partially_refunded');assert.equal(p.order.refundedMinor,500);
  assert.equal((await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:4000})).reason,'refund-amount');
  const t=await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:3380});
  assert.equal(t.order.payment,'refunded');
});

await ok('evidencia: cada transición queda registrada con hora',async()=>{
  const s=mk();const a=s.create(conf(),{idempotencyKey:'k10',body:BODY});
  await send(s,{type:'payment.authorized',attemptId:a.attempt.id});
  await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.deepEqual(s.history(a.order.ref).map(e=>e.what),['created','authorized','captured','to-kitchen']);
  assert.ok(s.history(a.order.ref).every(e=>/^\d{4}-\d{2}-\d{2}T/.test(e.at)));
});

console.log(`PASS FS11 · pago y alta de la orden (contrato en memoria) · ${n}/${n}`);

/* Adaptador Square (sandbox) → libro del TPV, contra Postgres (PGlite). Avisos de Square simulados con su firma.
   node tests/square-56-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {createHmac} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {posService} from '../server/pos.mjs';
import {toLedgerEvent,verifySquare} from '../server/square.mjs';
import * as H from '../server/commerce-http.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R='11111111-2222-4333-8444-555555555555',OWNER='aaaaaaaa-0000-4000-8000-000000000001';
const {db,rpc}=await pgSandbox();
await db.query(`insert into auth.users(id,email) values ($1,'o@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[R,OWNER]);
const KEY='clave-firma-ficticia',URL_='https://preview.invalid/api/pos?restaurant='+R;
const pay=(id,status,amount,o={})=>({type:'payment.updated',event_id:'e-'+id+status+(o.v||''),data:{object:{payment:{id,status,location_id:'LOC1',created_at:'2026-12-16T21:30:00Z',updated_at:o.v||'x',amount_money:{amount,currency:'EUR'},...(o.ref?{reference_id:o.ref}:{})}}}});
const call=async(ev,{sign=true,envs={}}={})=>{
  const raw=JSON.stringify(ev),sig=sign?createHmac('sha256',KEY).update(URL_+raw).digest('base64'):'bad';
  const E={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',SQUARE_WEBHOOK_SIGNATURE_KEY:KEY,SQUARE_WEBHOOK_URL:URL_,...envs};
  const keep={...process.env};Object.assign(process.env,E);
  const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
  await H.pos(Object.assign(Readable.from([Buffer.from(raw)]),{method:'POST',headers:{'x-square-hmacsha256-signature':sig},url:'/api/pos?restaurant='+R}),r);
  for(const k of Object.keys(E))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
  return {status:r.statusCode,...JSON.parse(r.body)}};
H.setRpcFactory(()=>rpc);

await ok('traducción: solo COMPLETED cuenta; fecha comercial en hora de Madrid; devolución enlazada a su pago',async()=>{
  assert.equal(toLedgerEvent(pay('P1','APPROVED',1000)),null);
  const e=toLedgerEvent(pay('P1','COMPLETED',1000,{ref:'R-7K2'}));
  assert.deepEqual([e.eventId,e.type,e.total,e.businessDate,e.orderRef],['sq-pay-P1','sale',1000,'2026-12-16','R-7K2']);
  const late=toLedgerEvent({...pay('P9','COMPLETED',100),data:{object:{payment:{id:'P9',status:'COMPLETED',created_at:'2026-12-16T23:30:00Z',amount_money:{amount:100,currency:'EUR'}}}}});
  assert.equal(late.businessDate,'2026-12-17');   /* 00:30 en Madrid */
  const rf=toLedgerEvent({type:'refund.updated',data:{object:{refund:{id:'F1',status:'COMPLETED',payment_id:'P1',created_at:'2026-12-16T22:00:00Z',amount_money:{amount:300,currency:'EUR'}}}}});
  assert.deepEqual([rf.type,rf.refundOf,rf.total],['refund','sq-pay-P1',300]);
});

await ok('firma de Square: buena pasa, mala o sin clave → 401',async()=>{
  assert.equal(verifySquare({signatureKey:KEY,notificationUrl:'u',body:'b',signature:createHmac('sha256',KEY).update('ub').digest('base64')}),true);
  assert.equal((await call(pay('P1','COMPLETED',1000),{sign:false})).status,401);
  assert.equal((await call(pay('P1','COMPLETED',1000),{envs:{SQUARE_WEBHOOK_SIGNATURE_KEY:''}})).status,401);
});

await ok('sin enlazar el TPV → 404; enlazado: el pago entra una vez aunque Square lo reenvíe con otra hora',async()=>{
  assert.equal((await call(pay('P1','COMPLETED',1000))).reason,'not-connected');
  await posService({rpc,restaurantId:R}).connect({source:'tpv:square'});
  assert.equal((await call(pay('P1','COMPLETED',1000))).stored,true);
  assert.equal((await call(pay('P1','COMPLETED',1000,{v:'otra-hora'}))).duplicate,true);
  assert.equal((await call(pay('P2','APPROVED',500))).ignored,'payment.updated');
  assert.equal((await db.query(`select count(*)::int n from public.pos_events where restaurant_id=$1`,[R])).rows[0].n,1);
});

await ok('devolución y conciliación del día con el cierre',async()=>{
  await call({type:'refund.updated',data:{object:{refund:{id:'F1',status:'COMPLETED',payment_id:'P1',created_at:'2026-12-16T22:00:00Z',amount_money:{amount:300,currency:'EUR'}}}}});
  const z=await posService({rpc,restaurantId:R}).reconcile({businessDate:'2026-12-16',sales:1000,refunds:300,tickets:1,refundTickets:1});
  assert.equal(z.differences.filter(d=>d.kind!=='producto_sin_mapear').length,0,JSON.stringify(z.differences));
  const s=await posService({rpc,restaurantId:R}).summary({businessDate:'2026-12-16'});
  assert.deepEqual([s.salesMinor,s.refundsMinor,s.netMinor],[1000,300,700]);
});

console.log(`PASS Square (sandbox) → libro del TPV (Postgres) · ${n}/${n}`);

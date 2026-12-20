/* FS13 en el servidor: seguimiento del cliente contra Postgres (PGlite, todas las migraciones).
   Pedido real: presupuesto → pedido → cobro firmado → cocina → el cliente lo ve con su enlace. node tests/fs13-tracking-pg.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {trackingService,visibleStatus} from '../server/tracking.mjs';
import {sign} from '../commerce/orders.mjs';
import * as H from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const U={owner:'aaaaaaaa-0000-4000-8000-000000000001',man:'aaaaaaaa-0000-4000-8000-000000000002',man2:'aaaaaaaa-0000-4000-8000-000000000003',
  k:'aaaaaaaa-0000-4000-8000-000000000004',kp:'aaaaaaaa-0000-4000-8000-000000000005',x:'aaaaaaaa-0000-4000-8000-000000000006'};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
let clock=Date.parse('2026-12-16T21:00:00+01:00');const now=()=>clock;
const {db,rpc}=await pgSandbox();
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const SITE=id=>({id,timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,slotMinutes:15,capacityPerSlot:50,hours:WEEK([['00:00','23:59']]),
  postcodes:['03001'],delivery:{enabled:true,postcodes:['03001'],feeMinor:0}});
const CONFIG={dishes:[{id:'p1',name:'Arroz',price:'12 €'},{id:'tarta',name:'Tarta',price:'5 €'}],
  modules:{order:{enabled:true},storefront:{locations:[SITE('centro'),SITE('puerto')],checkout:{}}}};
const snap=JSON.stringify(projectModel.normalize({config:CONFIG}));
for(const [k,id] of Object.entries(U))await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,k+'@example.invalid']);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [r,owner] of [[R1,U.owner],[R2,U.x]]){
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,owner,snap]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[r,snap]);
}
await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'centro','manager'),($1,$3,'centro','manager'),($1,$4,'centro','kitchen'),($1,$5,'puerto','kitchen')`,[R1,U.man,U.man2,U.k,U.kp]);

const user=(id,aal='aal2')=>({id,aal});
const SECRET='s',ACCOUNT='acct_ficticia';
let seq=0;
/* pedido real cobrado: devuelve el id de la orden */
async function paid(body={}){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:2},{id:'tarta',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000',email:'ficticio@example.invalid'},...body});
  assert.equal(q.status,201,JSON.stringify(q));
  const c=await qs.confirm(q.quote.id,{accept:q.quote.digest});assert.equal(c.status,200,JSON.stringify(c));
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'k'+(++seq),body:{lines:[{id:'p1',qty:2}]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  const r=await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);assert.equal(r.order.preparation,'pending');
  return (await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
}
const K=()=>kitchenService({rpc,restaurantId:R1,now});
const T=trackingService({rpc,secret:'secreto-seguimiento',now});
let n2=0;
async function unpaid(){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000',email:'ficticio@example.invalid'}});
  await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'u'+(++n2),body:{lines:[{id:'p1',qty:1}]}});
  return {ref:o.order.ref,o,os};
}
const refOf=async id=>(await db.query(`select ref from public.orders where id=$1`,[id])).rows[0].ref;

let A,ref,tok;
await ok('pedido sin pagar: «Pendiente de pago», sin progreso; pago fallido se explica',async()=>{
  const u=await unpaid();const t=await T.token(u.ref);
  const v=await T.view(u.ref,t);assert.equal(v.order.status,'awaiting_payment');assert.equal(v.order.progress,null);
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'evf'+u.ref,type:'payment.failed',attemptId:u.o.attempt.id,amountMinor:u.o.order.amountMinor});
  const ev=await u.os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);assert.equal(ev.ok,true,JSON.stringify(ev));
  assert.equal((await T.view(u.ref,t)).order.status,'payment_failed');
});

await ok('pagado: «Recibido», copia histórica de líneas e importe, sin contacto ni dirección',async()=>{
  A=await paid();ref=await refOf(A);tok=await T.token(ref);
  const v=await T.view(ref,tok);
  assert.equal(v.order.status,'received');assert.equal(v.order.totalMinor,2900);
  assert.deepEqual(v.order.lines.map(l=>[l.name,l.qty,l.unitMinor]),[['Arroz',2,1200],['Tarta',1,500]]);
  assert.equal(JSON.stringify(v).includes('600000000'),false);assert.equal(JSON.stringify(v).includes('ficticio@'),false);
  assert.equal(v.order.progress.steps.at(-1).id,'picked_up');
});

await ok('sigue a cocina: aceptado → preparando → listo → recogido',async()=>{
  const k=K();await k.list(user(U.man),{locationId:'centro'});
  let ver=1;
  for(const to of ['accepted','preparing','ready','picked_up']){
    assert.equal((await k.transition(user(U.man),A,{expectedVersion:ver++,to})).status,200);
    const v=await T.view(ref,tok);assert.equal(v.order.status,to);
    assert.equal(v.order.progress.steps.filter(s=>s.done).at(-1).id,to);
  }
});

await ok('cancelado en cocina → «Cancelado»; un paso de otra modalidad no cuenta',async()=>{
  const B=await paid(),rb=await refOf(B),tb=await T.token(rb);
  await K().list(user(U.man),{locationId:'centro'});
  await K().transition(user(U.owner),B,{expectedVersion:1,to:'cancelled'});
  assert.equal((await T.view(rb,tb)).order.status,'cancelled');
  assert.equal(visibleStatus({payment:'captured',kitchenStatus:'out_for_delivery',mode:'pickup'}),'received');
});

await ok('token: otro pedido, manipulado, caducado (2 h) o revocado → misma respuesta 404',async()=>{
  const nf={status:404,ok:false,reason:'not-found'};
  const B=await paid(),rb=await refOf(B);
  assert.deepEqual(await T.view(rb,tok),nf);
  assert.deepEqual(await T.view(ref,tok.slice(0,-2)+'xx'),nf);
  assert.deepEqual(await T.view('NO-EXISTE',tok),nf);
  assert.deepEqual(await trackingService({rpc,secret:'otro',now}).view(ref,tok),nf);
  const t2=await T.token(rb);clock+=2*3600e3+1;assert.deepEqual(await T.view(rb,t2),nf);clock-=2*3600e3+1;
  const t3=await T.token(rb);assert.equal((await T.view(rb,t3)).ok,true);
  await T.revoke(rb);assert.deepEqual(await T.view(rb,t3),nf);
  assert.equal((await T.view(rb,await T.token(rb))).ok,true);
  const [p]=tok.split('.');assert.equal(Buffer.from(p,'base64url').toString().includes('Cliente'),false);
});

await ok('ruta: /api/orders action track; sin TRACKING_SECRET → 503; otro restaurante → 404',async()=>{
  H.setRpcFactory(()=>rpc);
  const call=async(body,envs)=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.orders(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{},url:'/api/orders'}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  const E={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'};
  assert.equal((await call({restaurantId:R1,action:'track',ref,token:tok},E)).status,503);
  const ES={...E,TRACKING_SECRET:'secreto-seguimiento'};
  /* la ruta usa el reloj real: el enlace se genera ahora (con el reloj fijo caducaba a las 23:00 del 16/12) */
  const tokNow=await trackingService({rpc,secret:'secreto-seguimiento'}).token(ref);
  const r=await call({restaurantId:R1,action:'track',ref,token:tokNow},ES);assert.equal(r.status,200);assert.equal(r.order.status,'picked_up');
  assert.equal((await call({restaurantId:R2,action:'track',ref,token:tokNow},ES)).status,404);
  assert.equal((await db.query(`select has_function_privilege('anon','public.tracking_view(text)','execute') e`)).rows[0].e,false);
});

console.log(`PASS FS13 · seguimiento del cliente en el servidor (Postgres) · ${n}/${n}`);

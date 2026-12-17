/* FS15 en el servidor: club de puntos (reglas v1 del propietario) contra Postgres (PGlite).
   node tests/fs15-club-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {customersService} from '../server/customers.mjs';
import {rewardsService} from '../server/rewards.mjs';
import {sign} from '../commerce/orders.mjs';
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
const CU='bbbbbbbb-0000-4000-8000-000000000001';
await db.query(`insert into auth.users(id,email) values ($1,'socio@example.invalid')`,[CU]);
const me={id:CU,email:'socio@example.invalid',emailVerified:true};
const RW=()=>rewardsService({rpc,restaurantId:R1,now});
async function order(qty){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty}],contact:{name:'Socio',email:'socio@example.invalid'}});
  await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'r'+(++seq),body:{lines:[]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'evr'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);
  const id=(await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
  return {id,ref:o.order.ref}}
async function finish(id){const k=kitchenService({rpc,restaurantId:R1,now});await k.ingest();let v=1;
  for(const to of ['accepted','preparing','ready','picked_up'])assert.equal((await k.transition({id:U.man,aal:'aal2'},id,{expectedVersion:v++,to})).status,200)}

let A,B;
await ok('un pedido pagado pero sin recoger no da puntos; al recogerlo, 1 punto por euro (redondeo abajo)',async()=>{
  A=await order(3);                                       /* 3 × 12 € = 36 € */
  const e=await customersService({rpc,restaurantId:R1,now}).enter(me);
  assert.equal(e.me.club.balance,0);
  await finish(A.id);
  const v=await RW().sync(CU);assert.equal(v.balance,36);assert.equal(v.moves[0].kind,'earn');
  assert.equal((await RW().sync(CU)).balance,36);                /* repetir no suma */
});

await ok('tope de 200 puntos por pedido',async()=>{
  B=await order(20);                                      /* 240 € */
  await customersService({rpc,restaurantId:R1,now}).enter(me);await finish(B.id);
  assert.equal((await RW().sync(CU)).balance,36+200);
});

await ok('devolución parcial: resta la parte proporcional una sola vez',async()=>{
  await db.query(`update public.orders set refunded_minor=1200,payment='partially_refunded' where id=$1`,[A.id]);   /* 12 de 36 € */
  assert.equal((await RW().sync(CU)).balance,236-12);
  assert.equal((await RW().sync(CU)).balance,224);
});

await ok('canje: 100 puntos = 5 €; repetir el mismo presupuesto no descuenta dos veces; sin saldo → no',async()=>{
  const r=await RW().redeem(CU,{event:'quote:q1'});assert.deepEqual([r.ok,r.discountMinor,r.balance],[true,500,124]);
  assert.equal((await RW().redeem(CU,{event:'quote:q1'})).repeat,true);
  assert.equal((await RW().redeem(CU,{event:'quote:q2',blocks:2})).reason,'balance');
  const both=await Promise.all([RW().redeem(CU,{event:'quote:q3'}),RW().redeem(CU,{event:'quote:q4'})]);
  assert.equal(both.filter(x=>x.ok).length,1);assert.ok((await RW().sync(CU)).balance>=0);
});

await ok('caducan a los 12 meses: se retira lo que quede del alta más antigua (FIFO con canjes)',async()=>{
  const before=(await RW().sync(CU)).balance;                    /* 24 */
  /* los movimientos se fechan con la hora real de la base de datos (default now()): se caduca desde ahí */
  const saved=clock;clock=Date.now()+366*864e5;
  const v=await RW().sync(CU);
  assert.equal(v.balance,0,JSON.stringify(v.moves));assert.ok(v.moves.some(m=>m.kind==='expire'));
  clock=saved;assert.equal(before,24);
});

await ok('panel del local y del cliente leen el mismo libro; tabla cerrada al navegador',async()=>{
  const l=await RW().local();assert.equal(l.points,0);assert.equal(l.earned,236);assert.equal(l.redeemed,200);
  assert.deepEqual((await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name='reward_moves'`)).rows,[]);
});
console.log(`PASS FS15 · club de puntos en el servidor (Postgres) · ${n}/${n}`);

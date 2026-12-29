/* FS16 en el servidor: resumen del día para el dueño (Postgres). Pedidos online reales + TPV firmado.
   node tests/fs16-summary-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {posService} from '../server/pos.mjs';
import {sign} from '../commerce/orders.mjs';
import {sign as posSign} from '../integrations/pos-ledger.mjs';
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
const P=posService({rpc,restaurantId:R1});
const D='2026-12-16';

await ok('sin ventas: «sin datos» (null), no cero; presupuestos aparte',async()=>{
  const s=await P.summary({businessDate:'2026-12-01'});
  assert.equal(s.state,'no-data');assert.equal(s.netMinor,null);assert.equal(s.interactions.quotes,0);
});

let A,refA;
await ok('dos pedidos online cobrados + uno sin pagar: cuentan solo los cobrados; en preparación desde cocina',async()=>{
  A=await paid();await paid();
  const qs=quotesService({rpc,restaurantId:R1,now});const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:1}],contact:{name:'X',phone:'600000009'}});
  await qs.confirm(q.quote.id,{accept:q.quote.digest});
  await ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now}).create({quoteId:q.quote.id},{idempotencyKey:'sinpagar',body:{lines:[]}});
  await kitchenService({rpc,restaurantId:R1,now}).ingest();
  /* los presupuestos se fechan con la hora real (default now()); en la prueba van con el reloj fijo del día D */
  await db.query(`update public.quotes set created_at=to_timestamp($1/1000.0) where restaurant_id=$2`,[clock,R1]);
  const s=await P.summary({businessDate:D});
  assert.deepEqual([s.salesMinor,s.orders,s.netMinor,s.avgTicketMinor],[5800,2,5800,2900]);
  assert.equal(s.inPreparation,2);assert.equal(s.interactions.quotes,3);
  assert.deepEqual(s.sources,['online:pedidos']);assert.equal(s.mix[0].category,'Pedidos online');
  refA=(await db.query(`select ref from public.orders where id=$1`,[A])).rows[0].ref;
});

await ok('TPV del mismo día suma; si el TPV registra un pedido online (misma ref) se cuenta una vez',async()=>{
  const c=await P.connect({source:'tpv:demo'});
  const send=async e=>{const raw=JSON.stringify(e);return P.event(raw,await posSign(c.secret,raw))};
  const sale=(id,total,o={})=>({eventId:id,source:'tpv:demo',type:'sale',restaurantId:'tpv-1',businessDate:D,currency:'EUR',lines:[{productId:'P1',qty:1,amount:total}],total,...o});
  assert.equal((await send(sale('V1',1500))).ok,true);
  assert.equal((await send(sale('V2',2900,{orderRef:refA}))).ok,true);
  const s=await P.summary({businessDate:D});
  assert.deepEqual([s.salesMinor,s.orders],[5800+1500,3]);
  assert.deepEqual(s.sources,['online:pedidos','tpv:demo']);
});

await ok('devolución parcial online: se resta del neto y se muestra aparte; tabla accesible',async()=>{
  await db.query(`update public.orders set refunded_minor=500,payment='partially_refunded' where id=$1`,[A]);
  const s=await P.summary({businessDate:D});
  assert.equal(s.refundsMinor,500);assert.equal(s.netMinor,7300-500);assert.equal(s.refundCount,1);
  assert.deepEqual(s.table.head,['Concepto','Importe']);assert.equal(s.table.rows.length,5);
  assert.equal((await P.summary({businessDate:'16/12'})).status,422);
});

await ok('la misma devolución anotada también en el TPV no se resta otra vez',async()=>{
  const {secret}=await P.connect({source:'tpv:demo',rotate:true});
  const raw=JSON.stringify({eventId:'D1',source:'tpv:demo',type:'refund',refundOf:'V2',restaurantId:'tpv-1',businessDate:D,currency:'EUR',lines:[{productId:'P1',qty:1,amount:500}],total:500});
  assert.equal((await P.event(raw,await posSign(secret,raw))).ok,true);
  const s=await P.summary({businessDate:D});
  assert.deepEqual([s.salesMinor,s.refundsMinor,s.netMinor,s.refundCount],[7300,500,6800,1]);
});

await ok('ruta: /api/pos action summary solo para el dueño',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>({'Bearer owner':{id:U.owner},'Bearer man':{id:U.man}})[a]||null);
  const call=async(body,headers={})=>{const keep={...process.env};Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.pos(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers,url:'/api/pos'}),r);
    for(const k of ['COMMERCE_ENABLED','VERCEL_ENV'])if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({restaurantId:R1,action:'summary',businessDate:D},{authorization:'Bearer man'})).status,403);
  const r=await call({restaurantId:R1,action:'summary',businessDate:D},{authorization:'Bearer owner'});
  assert.equal(r.status,200);assert.equal(r.netMinor,6800);
  assert.equal((await db.query(`select has_function_privilege('authenticated','public.owner_day(uuid,date)','execute') e`)).rows[0].e,false);
});

console.log(`PASS FS16 · resumen del día del dueño (Postgres) · ${n}/${n}`);

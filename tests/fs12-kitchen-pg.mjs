/* FS08 + FS12 en el servidor: bandeja de cocina contra Postgres real (PGlite, todas las migraciones).
   Los pedidos llegan por el camino real: presupuesto (FS10) → pedido (FS11) → cobro firmado → order_outbox → cocina.
   node tests/fs12-kitchen-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {sign} from '../commerce/orders.mjs';
import {Readable} from 'node:stream';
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

let A;
await ok('un pedido cobrado entra en la bandeja una sola vez; menús y líneas para preparar, importe intacto',async()=>{
  A=await paid();
  const k=K();
  const l=await k.list(user(U.man),{locationId:'centro'});
  assert.equal(l.rows.length,1);assert.equal(l.rows[0].totalMinor,2900);
  assert.deepEqual(l.rows[0].prep.map(p=>[p.name,p.qty]),[['Arroz',2],['Tarta',1]]);
  await k.ingest();assert.equal((await k.list(user(U.man),{locationId:'centro'})).rows.length,1);   /* no se duplica */
});

await ok('dos personas aceptan la misma orden: solo una transición persiste (409 a la otra)',async()=>{
  const k=K();
  const [r1,r2]=await Promise.all([k.transition(user(U.man),A,{expectedVersion:1,to:'accepted'}),k.transition(user(U.man2),A,{expectedVersion:1,to:'accepted'})]);
  assert.deepEqual([r1.status,r2.status].sort(),[200,409]);
  assert.equal((r1.status===409?r1:r2).version,2);
});

await ok('cocina: cambia estados de su sede, no cancela y no ve contacto',async()=>{
  const k=K();
  const r=await k.transition(user(U.k,'aal1'),A,{expectedVersion:2,to:'preparing'});assert.equal(r.status,200);
  assert.equal('contact' in r.order,false);assert.equal('totalMinor' in r.order,false);
  assert.equal((await k.transition(user(U.k,'aal1'),A,{expectedVersion:3,to:'cancelled'})).status,403);
  const row=(await k.list(user(U.k,'aal1'),{locationId:'centro'})).rows[0];assert.equal('contact' in row,false);
});

await ok('aislamiento: cocina de otra sede, otra organización o sin sesión → 403',async()=>{
  const k=K();
  assert.equal((await k.list(user(U.kp),{locationId:'centro'})).status,403);
  assert.equal((await k.transition(user(U.kp),A,{expectedVersion:3,to:'ready'})).status,403);
  assert.equal((await k.list(user(U.x),{locationId:'centro'})).reason,'other-location');
  assert.equal((await k.list(null,{locationId:'centro'})).reason,'anonymous');
});

await ok('transiciones imposibles (422) y versión antigua (409); el dueño puede cancelar (cocina no)',async()=>{
  const k=K();
  assert.equal((await k.transition(user(U.man),A,{expectedVersion:3,to:'delivered'})).reason,'transition');
  assert.equal((await k.transition(user(U.man),A,{expectedVersion:1,to:'ready'})).status,409);
  const B=await paid();
  assert.equal((await k.transition(user(U.k,'aal1'),B,{expectedVersion:1,to:'cancelled'})).status,403);
  assert.equal((await k.transition(user(U.owner,'aal1'),B,{expectedVersion:1,to:'cancelled'})).status,200);
});

await ok('revocar un rol tiene efecto inmediato',async()=>{
  await db.query(`delete from public.staff_roles where user_id=$1`,[U.man2]);
  assert.equal((await K().list(user(U.man2),{locationId:'centro'})).status,403);
});

await ok('tiempo real: tras un corte se recuperan los eventos de la sede desde el último confirmado',async()=>{
  const k=K(),l=await k.list(user(U.man),{locationId:'centro'});
  await k.transition(user(U.man),A,{expectedVersion:3,to:'ready'});
  const s=await k.since(user(U.man),'centro',l.lastSeq);
  assert.deepEqual(s.events.map(e=>[e.type,e.status]),[['status','ready']]);
  assert.equal((await k.since(user(U.kp),'centro',0)).status,403);
});

await ok('búsqueda, filtros y retraso respecto a la hora prometida',async()=>{
  const k=K();
  assert.equal((await k.list(user(U.man),{locationId:'centro',q:'tarta'})).rows.length,2);
  assert.equal((await k.list(user(U.man),{locationId:'centro',status:'cancelled'})).rows.length,1);
  clock+=3*3600e3;
  const r=(await k.list(user(U.man),{locationId:'centro',status:'ready'})).rows[0];assert.equal(r.late,true);assert.ok(r.lateMinutes>=60);
  clock-=3*3600e3;
});

await ok('fecha comercial en la hora de la sede: un pedido de las 00:30 cuenta en el día anterior',async()=>{
  clock=Date.parse('2026-12-17T00:20:00+01:00');
  const C=await paid({slot:new Date(Date.parse('2026-12-17T00:30:00+01:00')).toISOString()});
  const row=(await K().list(user(U.man),{locationId:'centro'})).rows.find(r=>r.id===C);
  assert.equal(row.businessDate,'2026-12-16');
});

await ok('el navegador no ve equipo, bandeja ni eventos; funciones solo service_role',async()=>{
  const g=(await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name in ('staff_roles','kitchen_orders','kitchen_events')`)).rows;
  assert.deepEqual(g,[]);
  assert.equal((await db.query(`select has_function_privilege('authenticated','public.kitchen_transition(uuid,uuid,integer,text,uuid)','execute') e`)).rows[0].e,false);
});

await ok('equipo: el dueño añade por email, cambia rol y retira; nadie más puede; sin cuenta → no-account',async()=>{
  const k=kitchenService({rpc,restaurantId:R1,now,sites:[{id:'centro',name:'Centro'},{id:'puerto',name:'Puerto'}]});
  assert.equal((await k.team(user(U.man),{op:'list'})).reason,'owner-only');
  assert.equal((await k.team(user(U.owner),{op:'add',email:'nadie@example.invalid',locationId:'centro',role:'kitchen'})).reason,'no-account');
  assert.equal((await k.team(user(U.owner),{op:'add',email:'owner@example.invalid',locationId:'centro',role:'kitchen'})).reason,'is-owner');
  assert.equal((await k.team(user(U.owner),{op:'add',email:'x@example.invalid',locationId:'luna',role:'kitchen'})).reason,'location');
  assert.equal((await k.team(user(U.owner),{op:'add',email:'x@example.invalid',locationId:'centro',role:'owner'})).reason,'role');
  let t=await k.team(user(U.owner),{op:'add',email:'X@example.invalid',locationId:'puerto',role:'attention'});
  assert.ok(t.team.some(m=>m.email==='x@example.invalid'&&m.role==='attention'&&m.locationId==='puerto'));
  assert.deepEqual((await k.locations(user(U.x))).locations.map(l=>[l.id,l.role]),[['puerto','attention']]);
  t=await k.team(user(U.owner),{op:'add',email:'x@example.invalid',locationId:'puerto',role:'manager'});
  assert.equal(t.team.filter(m=>m.email==='x@example.invalid').length,1);
  t=await k.team(user(U.owner),{op:'remove',userId:U.x,locationId:'puerto'});
  assert.ok(!t.team.some(m=>m.email==='x@example.invalid'));
  assert.equal((await k.locations(user(U.x))).status,403);
  assert.deepEqual((await k.locations(user(U.owner))).locations.map(l=>l.id),['centro','puerto']);
  assert.equal((await db.query(`select has_function_privilege('authenticated','public.staff_grant(uuid,text,text,text)','execute') e`)).rows[0].e,false);
});

await ok('ruta HTTP /api/kitchen: apagada por defecto; sin sesión 401; el encargado lista su sede',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver(async h=>h==='Bearer man'?{id:U.man,aal:'aal2'}:null);
  const call=async(body,{headers={},envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'}}={})=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.kitchen(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({},{envs:{}})).reason,'compra desactivada');
  assert.equal((await call({restaurantId:R1,action:'list',locationId:'centro'})).status,401);
  const l=await call({restaurantId:R1,action:'list',locationId:'centro'},{headers:{authorization:'Bearer man'}});
  assert.equal(l.status,200);assert.ok(l.rows.length>=3);
});

console.log(`PASS FS08+FS12 · bandeja de cocina en el servidor (Postgres) · ${n}/${n}`);

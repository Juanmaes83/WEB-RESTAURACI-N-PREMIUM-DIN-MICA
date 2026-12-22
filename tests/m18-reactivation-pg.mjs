/* M18 · propuesta de reactivación (función candidata customers_reactivation) contra Postgres (PGlite).
   node tests/m18-reactivation-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {customersService,reactivationEnabled} from '../server/customers.mjs';
import {readFile} from 'node:fs/promises';
import {reactivationText,REACTIVATION_DRAFT} from '../studio-customers.mjs';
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
await db.exec(await readFile(new URL('../supabase/candidates/customers_reactivation.sql',import.meta.url),'utf8'));
const SECRET='s',ACCOUNT='acct_ficticia';let seq=0;
const DAY=86400000;
async function visit(email,{daysAgo,finished=true,refunded=false}){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:1}],contact:{name:'Ficticio',email}});
  assert.equal(q.status,201,JSON.stringify(q));await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'m6'+(++seq),body:{lines:[]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev6'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);
  const id=(await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
  if(finished){const k=kitchenService({rpc,restaurantId:R1,now});await k.ingest();let v=1;
    for(const to of ['accepted','preparing','ready','picked_up'])assert.equal((await k.transition({id:U.man,aal:'aal2'},id,{expectedVersion:v++,to})).status,200)}
  await db.query(`update public.orders set created_at=now()-($2::int*interval '1 day')${refunded?",payment='refunded'":''} where id=$1`,[id,daysAgo]);
  return id;
}
const M={};
for(const k of ['a','b','c','d']){M[k]='cccccccc-0000-4000-8000-00000000000'+'abcd'.indexOf(k);
  await db.query(`insert into auth.users(id,email) values ($1,$2)`,[M[k],'socio-'+k+'@example.invalid'])}
const enter=k=>customersService({rpc,restaurantId:R1,now}).enter({id:M[k],email:'socio-'+k+'@example.invalid',emailVerified:true});
const staff=id=>({kind:'staff',userId:id,orgId:R1,roles:{},mfaAt:Date.now()});
const actor=async id=>({...staff(id),roles:await rpc('staff_actor',{p_restaurant:R1,p_user:id})||{}});

const consent=(k,v)=>customersService({rpc,restaurantId:R1,now}).update({id:M[k],email:'socio-'+k+'@example.invalid',emailVerified:true},{consents:{'marketing-email':v}});
const names=async(days=60)=>(await rpc('customers_reactivation',{p_restaurant:R1,p_days:days})).map(r=>r.email.slice(6,7)).join('');

await ok('escenario: A habitual (3 visitas, última hace 90 días); B una visita hace 70; C vino hace 10; D sin visitas; todos con permiso',async()=>{
  for(const d of [200,150,90])await visit('socio-a@example.invalid',{daysAgo:d});
  await visit('socio-b@example.invalid',{daysAgo:70});
  await visit('socio-c@example.invalid',{daysAgo:100});await visit('socio-c@example.invalid',{daysAgo:10});
  for(const k of ['a','b','c','d']){assert.equal((await enter(k)).status,200);assert.equal((await consent(k,true)).status,200)}
});
await ok('propuesta a 60 días: A y B (habituales primero); C vino hace poco y D nunca vino',async()=>{
  const rows=await rpc('customers_reactivation',{p_restaurant:R1,p_days:60});
  assert.deepEqual(rows.map(r=>[r.email,r.visits,r.daysAway]),[['socio-a@example.invalid',3,90],['socio-b@example.invalid',1,70]]);
  assert.deepEqual(Object.keys(rows[0]).sort(),['daysAway','email','lastVisit','name','visits']);
});
await ok('el umbral se acota a 30–365 días: 80 deja solo a A; 5 se trata como 30; 9999 como 365',async()=>{
  assert.equal(await names(80),'a');assert.equal(await names(5),'ab');assert.equal(await names(9999),'');
});
await ok('quien retira el permiso desaparece en ese momento; si lo vuelve a dar, vuelve',async()=>{
  await consent('a',false);assert.equal(await names(),'b');
  await consent('a',true);assert.equal(await names(),'ab');
});
await ok('con el permiso retirado no sale aunque cumpla; tampoco sin correo guardado',async()=>{
  await consent('b',false);assert.equal(await names(),'a');await consent('b',true);
  await db.query(`update public.customers set email='' where restaurant_id=$1 and user_id=$2`,[R1,M.b]);
  assert.equal(await names(),'a');
  await db.query(`update public.customers set email='socio-b@example.invalid' where restaurant_id=$1 and user_id=$2`,[R1,M.b]);
});
await ok('un pedido sin terminar o devuelto entero no cuenta como visita reciente',async()=>{
  await visit('socio-a@example.invalid',{daysAgo:3,finished:false});await visit('socio-a@example.invalid',{daysAgo:2,refunded:true});
  assert.equal(await names(),'ab');
});
await ok('otro local no ve a estos clientes',async()=>{
  assert.deepEqual(await rpc('customers_reactivation',{p_restaurant:R2,p_days:60}),[]);
});
await ok('solo service_role: authenticated y anon no pueden llamarla',async()=>{
  for(const role of ['authenticated','anon'])
    await assert.rejects(db.exec(`reset role; set role ${role}; select public.customers_reactivation('${R1}',60)`),/permission denied/);
  await db.exec('reset role');
});
const ON={REACTIVATION_TEST:'1',VERCEL_ENV:'preview'};
await ok('dormida: sin REACTIVATION_TEST, o en Producción aunque esté puesto, ni se ofrece ni responde (404 sin tocar la base)',async()=>{
  assert.equal(reactivationEnabled({}),false);assert.equal(reactivationEnabled({REACTIVATION_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(reactivationEnabled(ON),true);
  for(const env of [{},{REACTIVATION_TEST:'1',VERCEL_ENV:'production'}]){
    let calls=0;const spy=(f,a)=>{if(f==='customers_reactivation')calls++;return rpc(f,a)};
    const c=customersService({rpc:spy,restaurantId:R1,now,env});
    const r=await c.reactivation(await actor(U.man));assert.deepEqual([r.status,r.reason,r.rows],[404,'reactivation',undefined]);
    const club=await c.club(await actor(U.man));assert.equal(club.status,200);assert.equal(club.reactivation,false);assert.equal(calls,0);
  }
  assert.equal((await customersService({rpc,restaurantId:R1,now,env:ON}).club(await actor(U.man))).reactivation,true);
});
await ok('ruta: el encargado recibe la propuesta (días acotados); cocina 403; sin la función, 503 sin error',async()=>{
  const c=customersService({rpc,restaurantId:R1,now,env:ON});
  const d=await c.reactivation(await actor(U.man),{days:'7'});assert.equal(d.status,200);assert.equal(d.days,30);assert.equal(d.rows.length,2);
  const k=await c.reactivation(await actor(U.k));assert.equal(k.status,403);assert.equal(k.rows,undefined);
  await db.exec('drop function public.customers_reactivation(uuid, integer)');
  const u=await c.reactivation(await actor(U.man));
  await db.exec(await readFile(new URL('../supabase/candidates/customers_reactivation.sql',import.meta.url),'utf8'));
  assert.deepEqual([u.status,u.reason],[503,'unavailable']);
});
await ok('texto: pone el nombre, sin nombre saluda; el borrador recuerda la baja',async()=>{
  assert.equal(reactivationText('Hola {nombre}, {nombre}.',{name:' Ana '}),'Hola Ana, Ana.');
  assert.match(reactivationText(REACTIVATION_DRAFT,{name:''}),/^Hola hola:/);
  assert.match(REACTIVATION_DRAFT,/darte de baja/);
});
console.log(`m18-reactivation-pg: ${n}/${n} PASS`);

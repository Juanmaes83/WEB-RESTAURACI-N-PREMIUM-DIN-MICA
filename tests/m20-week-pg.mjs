/* M20 · resumen semanal de valor (función candidata owner_week) contra Postgres (PGlite).
   node tests/m20-week-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {customersService} from '../server/customers.mjs';
import {readFile} from 'node:fs/promises';
import {posService,weekEnabled} from '../server/pos.mjs';
import {readFileSync} from 'node:fs';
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
await db.exec(await readFile(new URL('../supabase/candidates/owner_week.sql',import.meta.url),'utf8'));
const SECRET='s',ACCOUNT='acct_ficticia';let seq=0;
const DAY=86400000;
async function visit(email,{daysAgo,refunded=false}){
  const qs=quotesService({rpc,restaurantId:R1,now}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create({locationId:'centro',mode:'pickup',lines:[{id:'p1',qty:1}],contact:{name:'Ficticio',email}});
  assert.equal(q.status,201,JSON.stringify(q));await qs.confirm(q.quote.id,{accept:q.quote.digest});
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'m20'+(++seq),body:{lines:[]}});
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev20'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);
  const id=(await db.query(`select id from public.orders where ref=$1`,[o.order.ref])).rows[0].id;
  const k=kitchenService({rpc,restaurantId:R1,now});await k.ingest();
  await db.query(`update public.orders set created_at=now()-($2::int*interval '1 day')${refunded?",payment='refunded',refunded_minor=amount_minor":''} where id=$1`,[id,daysAgo]);
  await db.query(`update public.kitchen_orders set business_date=((now()-($2::int*interval '1 day')) at time zone 'Europe/Madrid')::date where order_id=$1`,[id,daysAgo]);
  await db.query(`update public.quotes set created_at=now()-($2::int*interval '1 day') where id=$1`,[q.quote.id,daysAgo]);
  return id;
}
const M={};
for(const k of ['a','b','c','d']){M[k]='dddddddd-0000-4000-8000-00000000000'+'abcd'.indexOf(k);
  await db.query(`insert into auth.users(id,email) values ($1,$2)`,[M[k],'socio-'+k+'@example.invalid'])}
const enter=k=>customersService({rpc,restaurantId:R1,now}).enter({id:M[k],email:'socio-'+k+'@example.invalid',emailVerified:true});
const E=(await db.query(`select to_char((now() at time zone 'Europe/Madrid')::date,'YYYY-MM-DD') d`)).rows[0].d;
const week=(end=E,r=R1)=>rpc('owner_week',{p_restaurant:r,p_end:end});
const W=o=>({orders:0,netMinor:0,refunded:0,pickup:0,delivery:0,identified:0,repeat:0,redeems:0,quotes:0,...o});
const strip=w=>{const {from,to,...rest}=w;return rest};

await ok('escenario: A pidió hace 20 días y vuelve 2 veces esta semana (una a domicilio); B primera vez; C devuelto entero; un anónimo; D la semana pasada',async()=>{
  await visit('socio-a@example.invalid',{daysAgo:20});
  const a1=await visit('socio-a@example.invalid',{daysAgo:4});await visit('socio-a@example.invalid',{daysAgo:2});
  await db.query(`update public.kitchen_orders set mode='delivery' where order_id=$1`,[a1]);
  await visit('socio-b@example.invalid',{daysAgo:1});
  await visit('socio-c@example.invalid',{daysAgo:3,refunded:true});
  await visit('nadie@example.invalid',{daysAgo:5});
  await visit('socio-d@example.invalid',{daysAgo:10});
  for(const k of ['a','b','c','d'])assert.equal((await enter(k)).status,200);
  for(const [d,ev] of [[1,'x1'],[9,'x2']])
    await db.query(`insert into public.reward_moves(restaurant_id,user_id,program,kind,event,points,at) values ($1,$2,'club','redeem',$3,-100,now()-($4::int*interval '1 day'))`,[R1,M.a,ev,d]);
});
await ok('esta semana: 5 cobrados (1 devuelto), 48 € netos, 4 recoger / 1 domicilio, 3 identificados, 1 repite, 1 canje, 5 presupuestos',async()=>{
  const w=await week();
  assert.equal(w.end,E);assert.equal(w.currency,'EUR');
  assert.deepEqual(strip(w.current),W({orders:5,netMinor:4800,refunded:1,pickup:4,delivery:1,identified:3,repeat:1,redeems:1,quotes:5}));
});
await ok('semana anterior: solo D (1 pedido, 12 €, sin repetir) y el otro canje; las fechas son los 7 días previos',async()=>{
  const w=await week();
  assert.deepEqual(strip(w.previous),W({orders:1,netMinor:1200,pickup:1,identified:1,redeems:1,quotes:1}));
  const day=n=>new Date(Date.parse(E+'T12:00:00Z')-n*86400000).toISOString().slice(0,10);
  assert.deepEqual([w.current.from,w.current.to,w.previous.from,w.previous.to],[day(6),E,day(13),day(7)]);
});
await ok('repetir exige un pedido anterior NO devuelto: si el de A de hace 20 días se devuelve, A ya no repite',async()=>{
  await db.query(`update public.orders set payment='refunded',refunded_minor=amount_minor where restaurant_id=$1 and customer_user_id=$2 and created_at < now()-interval '15 days'`,[R1,M.a]);
  assert.equal((await week()).current.repeat,0);
  await db.query(`update public.orders set payment='captured',refunded_minor=0 where restaurant_id=$1 and customer_user_id=$2 and created_at < now()-interval '15 days'`,[R1,M.a]);
  assert.equal((await week()).current.repeat,1);
});
await ok('una semana sin nada da ceros (el panel lo dice como «sin actividad», no como 0 €); otro local no ve nada',async()=>{
  const w=await week('2026-01-07');assert.deepEqual([strip(w.current),strip(w.previous)],[W(),W()]);
  const o=await week(E,R2);assert.deepEqual([strip(o.current),strip(o.previous)],[W(),W()]);
});
await ok('solo service_role: authenticated y anon no pueden llamarla',async()=>{
  for(const role of ['authenticated','anon'])
    await assert.rejects(db.exec(`reset role; set role ${role}; select public.owner_week('${R1}','${E}')`),/permission denied/);
  await db.exec('reset role');
});
await ok('servicio: fecha mal formada 422; con la función, 200; sin ella, 503 sin error',async()=>{
  const s=posService({rpc,restaurantId:R1});
  assert.deepEqual([(await s.week({endDate:'mañana'})).status,(await s.week({})).reason],[422,'endDate']);
  const ok200=await s.week({endDate:E});assert.equal(ok200.status,200);assert.equal(ok200.current.orders,5);
  await db.exec('drop function public.owner_week(uuid, date)');
  const u=await s.week({endDate:E});
  await db.exec(await readFile(new URL('../supabase/candidates/owner_week.sql',import.meta.url),'utf8'));
  assert.deepEqual([u.status,u.reason],[503,'unavailable']);
});
await ok('dormida: sin WEEK_SUMMARY_TEST, o en Producción aunque esté puesto, la ruta week responde 404 y no toca la base',async()=>{
  assert.equal(weekEnabled({}),false);assert.equal(weekEnabled({WEEK_SUMMARY_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(weekEnabled({WEEK_SUMMARY_TEST:'yes',VERCEL_ENV:'preview'}),false);assert.equal(weekEnabled({WEEK_SUMMARY_TEST:'1',VERCEL_ENV:'preview'}),true);
  const src=readFileSync(new URL('../server/commerce-http.mjs',import.meta.url),'utf8');
  assert.match(src,/action==='week'\)return send\(res,weekEnabled\(process\.env,p\.body\.restaurantId\)\?await s\.week\(.*\):\{status:404,ok:false,reason:'week'\}\)/);
});
console.log(`m20-week-pg: ${n}/${n} PASS`);

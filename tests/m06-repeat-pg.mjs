/* M06 · club: clientes que vuelven (función candidata club_repeat) contra Postgres (PGlite).
   node tests/m06-repeat-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {customersService,repeatEnabled} from '../server/customers.mjs';
import {readFile} from 'node:fs/promises';
import {repeatText} from '../studio-customers.mjs';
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
await db.exec(await readFile(new URL('../supabase/candidates/club_repeat.sql',import.meta.url),'utf8'));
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

await ok('escenario: A repite a los 20 días; B solo una visita válida (otra sin terminar y otra devuelta); C repite hace poco; D sin visitas; un no socio no cuenta',async()=>{
  await visit('socio-a@example.invalid',{daysAgo:70});await visit('socio-a@example.invalid',{daysAgo:50});
  await visit('socio-b@example.invalid',{daysAgo:40});await visit('socio-b@example.invalid',{daysAgo:38,finished:false});
  await visit('socio-b@example.invalid',{daysAgo:35,refunded:true});
  await visit('socio-c@example.invalid',{daysAgo:10});await visit('socio-c@example.invalid',{daysAgo:5});
  await visit('nadie@example.invalid',{daysAgo:45});await visit('nadie@example.invalid',{daysAgo:44});
  for(const k of ['a','b','c','d'])assert.equal((await enter(k)).status,200);
});
await ok('club_repeat: 4 en el club, 3 con visita, 2 repiten; a 30 días 1 de 2, a 60 días 1 de 1',async()=>{
  assert.deepEqual(await rpc('club_repeat',{p_restaurant:R1}),
    {members:4,withVisit:3,returning:2,r30:{eligible:2,back:1},r60:{eligible:1,back:1}});
});
await ok('la ventana cuenta desde la primera visita: si A vuelve a los 45 días, cuenta a 60 pero no a 30',async()=>{
  await db.query(`update public.orders set created_at=now()-interval '25 days' where restaurant_id=$1 and customer_user_id=$2 and created_at > now()-interval '60 days'`,[R1,M.a]);
  const r=await rpc('club_repeat',{p_restaurant:R1});
  assert.deepEqual([r.r30,r.r60],[{eligible:2,back:0},{eligible:1,back:1}]);
});
await ok('otro local no ve nada de este: todo a cero',async()=>{
  assert.deepEqual(await rpc('club_repeat',{p_restaurant:R2}),{members:0,withVisit:0,returning:0,r30:{eligible:0,back:0},r60:{eligible:0,back:0}});
});
await ok('solo service_role: authenticated y anon no pueden llamarla',async()=>{
  for(const role of ['authenticated','anon']){
    await assert.rejects(db.exec(`reset role; set role ${role}; select public.club_repeat('${R1}')`),/permission denied/);
  }
  await db.exec('reset role');
});
const ON={CLUB_REPEAT_TEST:'1',VERCEL_ENV:'preview'};
await ok('dormida: sin CLUB_REPEAT_TEST, o en Producción aunque esté puesto, ni se llama a club_repeat',async()=>{
  assert.equal(repeatEnabled({}),false);assert.equal(repeatEnabled({CLUB_REPEAT_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(repeatEnabled({CLUB_REPEAT_TEST:'true',VERCEL_ENV:'preview'}),false);assert.equal(repeatEnabled(ON),true);
  for(const env of [{},{CLUB_REPEAT_TEST:'1',VERCEL_ENV:'production'}]){
    let calls=0;const spy=(f,a)=>{if(f==='club_repeat')calls++;return rpc(f,a)};
    const d=await customersService({rpc:spy,restaurantId:R1,now,env}).club(await actor(U.man));
    assert.equal(d.status,200);assert.equal(d.repeat,null);assert.ok(d.club);assert.equal(calls,0);
  }
});
await ok('ruta del panel: el encargado recibe club y repeat; cocina, 403 sin datos',async()=>{
  const c=customersService({rpc,restaurantId:R1,now,env:ON});
  const d=await c.club(await actor(U.man));assert.equal(d.status,200);assert.equal(d.repeat.returning,2);assert.ok(d.club);
  const k=await c.club(await actor(U.k));assert.equal(k.status,403);assert.equal(k.repeat,undefined);
});
await ok('sin la función candidata aplicada el panel sigue igual (repeat null, sin error)',async()=>{
  await db.exec('drop function public.club_repeat(uuid)');
  const d=await customersService({rpc,restaurantId:R1,now,env:ON}).club(await actor(U.man));
  await db.exec(await readFile(new URL('../supabase/candidates/club_repeat.sql',import.meta.url),'utf8'));
  assert.equal(d.status,200);assert.equal(d.repeat,null);assert.ok(d.club);
});
await ok('texto del panel: repetición, no altas; ventanas sin datos dicho tal cual',async()=>{
  assert.equal(repeatText(null),'');
  assert.equal(repeatText({members:3,withVisit:0,returning:0,r30:{eligible:0,back:0},r60:{eligible:0,back:0}}),
    'Clientes que vuelven: 3 en el club, todavía ninguno con una visita terminada.');
  assert.equal(repeatText({members:4,withVisit:3,returning:2,r30:{eligible:2,back:1},r60:{eligible:0,back:0}}),
    'Clientes que vuelven: 2 de 3 con visita han repetido · 1 de 2 (50 %) volvieron en 30 días · a 60 días, aún sin datos.');
});
console.log(`m06-repeat-pg: ${n}/${n} PASS`);

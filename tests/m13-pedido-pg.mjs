/* M13 · segundo tramo (22/12) contra Postgres real (PGlite, todas las migraciones): un plato montado recorre el camino
   real presupuesto (FS10) → pedido (FS11) → cobro firmado de prueba → cocina, SIN migración nueva.
   node tests/m13-pedido-pg.mjs — datos ficticios; el «cobro» es un evento firmado con un secreto de prueba. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {sign} from '../commerce/orders.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const U={owner:'aaaaaaaa-0000-4000-8000-000000000001',man:'aaaaaaaa-0000-4000-8000-000000000002'};
const R1='11111111-2222-4333-8444-555555555555';
let clock=Date.parse('2026-12-22T21:00:00+01:00');const now=()=>clock;
const {db,rpc}=await pgSandbox();
const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const SITE={id:'centro',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,slotMinutes:15,capacityPerSlot:50,hours:WEEK([['00:00','23:59']]),postcodes:['03001']};
const CONFIG={dishes:[{id:'p1',name:'Arroz',price:'12 €'}],
  modules:{order:{enabled:true},configurator:{templates:[PASTA_DEMO]},storefront:{locations:[SITE],checkout:{}}}};
const snap=JSON.stringify(projectModel.normalize({config:CONFIG}));
for(const [k,id] of Object.entries(U))await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,k+'@example.invalid']);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[R1,U.owner,snap]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[R1,snap]);
await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'centro','manager')`,[R1,U.man]);

const SECRET='s',ACCOUNT='acct_ficticia';
const PICKS=[{stepId:'base',optionId:'rigatoni'},{stepId:'salsa',optionId:'carbonara'},{stepId:'extras',optionId:'parmesano'}];
const BODY={locationId:'centro',mode:'pickup',contact:{name:'Cliente ficticio',phone:'600000000',email:'ficticio@example.invalid'},
  lines:[{kind:'config',id:'monta-tu-pasta',qty:2,picks:PICKS,suggestion:true},{kind:'item',id:'p1',qty:1}]};

await ok('apagado (sin CONFIGURADOR_TEST): el presupuesto con un plato montado se rechaza (422) y no se guarda nada',async()=>{
  const r=await quotesService({rpc,restaurantId:R1,now}).create(BODY);
  assert.equal(r.status,422);assert.equal(r.reason,'unknown-item');
  assert.equal((await db.query(`select count(*)::int c from public.quotes`)).rows[0].c,0);
});

await ok('encendido: presupuesto → confirmación → pedido → cobro de prueba → cocina con pasos y alérgenos; importe del servidor',async()=>{
  const qs=quotesService({rpc,restaurantId:R1,now,configurator:true}),os=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now});
  const q=await qs.create(BODY);assert.equal(q.status,201,JSON.stringify(q));
  assert.equal(q.quote.breakdown.itemsMinor,1550*2+1200);
  const c=await qs.confirm(q.quote.id,{accept:q.quote.digest});assert.equal(c.status,200,JSON.stringify(c));
  const o=await os.create({quoteId:q.quote.id},{idempotencyKey:'m13-1',body:{lines:[{id:'monta-tu-pasta',qty:2}]}});
  assert.equal(o.order.amountMinor,q.quote.breakdown.totalMinor);
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev-m13',type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});
  const r=await os.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);assert.equal(r.order.preparation,'pending');
  const k=kitchenService({rpc,restaurantId:R1,now});
  const l=await k.list({id:U.man,aal:'aal2'},{locationId:'centro'});
  assert.equal(l.rows.length,1);assert.equal(l.rows[0].totalMinor,q.quote.breakdown.totalMinor);
  const pasta=l.rows[0].prep.find(p=>p.id==='monta-tu-pasta');
  assert.equal(pasta.qty,2);assert.equal(pasta.name,'Monta tu pasta');
  assert.match(pasta.note,/Pasta: Rigatoni · Salsa: Carbonara · Extras: Parmesano · Acompañamiento: Limonada de la casa · Alérgenos: Gluten, Huevos, Lácteos/);
  assert.deepEqual(l.rows[0].prep.find(p=>p.id==='p1'),{id:'p1',name:'Arroz',qty:1});
});

await ok('al confirmar, si el local cambia el precio de una opción, el cliente ve el cambio (409) antes de pagar',async()=>{
  const qs=quotesService({rpc,restaurantId:R1,now,configurator:true});
  const q=await qs.create(BODY);assert.equal(q.status,201);
  const t2=structuredClone(PASTA_DEMO);t2.steps[1].options[1].deltaMinor=300;
  const s2=JSON.stringify(projectModel.normalize({config:{...CONFIG,modules:{...CONFIG.modules,configurator:{templates:[t2]}}}}));
  await db.query(`update public.restaurant_preview_publications set snapshot=$2::jsonb where project_id=$1`,[R1,s2]);
  const c=await qs.confirm(q.quote.id,{accept:q.quote.digest});
  assert.equal(c.status,409);assert.equal(c.reason,'changed');
  assert.equal(c.quote.lines.find(x=>x.kind==='config').unitMinor,1650);
});

console.log(`PASS M13 · plato montado en el camino real del pedido (Postgres) · ${n}/${n}`);

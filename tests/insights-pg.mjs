/* F1 · «Pregúntale a tu restaurante»: reglas (puras), base candidata (Postgres en memoria) y permisos.
   node tests/insights-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {kitchenService} from '../server/kitchen.mjs';
import {insightsService,insightsEnabled} from '../server/insights.mjs';
import {sign} from '../commerce/orders.mjs';
import {normalizeSites} from '../commerce/locations.mjs';
import * as I from '../commerce/insights.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const END='2026-12-27',FROM=I.shift(END,-55),open=[['13:00','16:00']],HOURS={mon:[],tue:open,wed:open,thu:open,fri:open,sat:open,sun:open};   /* END es domingo */
const site=(hours,exceptions=[])=>normalizeSites([{id:'a',timezone:'Europe/Madrid',hours,exceptions}]);
const sale=(d,net,lines=[],x={})=>({d,net,known:false,gone:false,lines,...x}),days=()=>{const o=[];for(let d=FROM;d<=END;d=I.shift(d,1))o.push(d);return o};
const L=(id,minor=1000,qty=1)=>({id,kind:'item',name:id,qty,minor}),W=(sales,sites,first=FROM)=>I.weakDays({sales,sites,from:FROM,to:END,first}),row=(r,d)=>r.rows.find(x=>x.day===d);

await ok('un día cerrado no es un día de cero ventas: el lunes cerrado no flojea; el martes, sí',async()=>{
  const s=days().filter(d=>I.weekday(d)!=='mon').map(d=>sale(d,I.weekday(d)==='tue'?20000:50000)),r=W(s,site(HOURS));
  assert.equal(r.state,'weak');assert.equal(r.weak,'tue');assert.equal(row(r,'mon').closed,8);assert.equal(row(r,'mon').avgMinor,null);assert.equal(r.othersMinor,50000);assert.equal(Math.round(r.gap*100),60);
});
await ok('un día abierto sin ventas sí cuenta como cero, y puede ser el flojo',async()=>{
  const s=days().filter(d=>!['mon','wed'].includes(I.weekday(d))||(I.weekday(d)==='wed'&&d>I.shift(END,-20))).filter(d=>I.weekday(d)!=='mon').map(d=>sale(d,50000)),r=W(s,site(HOURS));
  assert.equal(r.weak,'wed');assert.ok(row(r,'wed').zero>=5);assert.ok(row(r,'wed').avgMinor<20000);
});
await ok('sin horario, un día sin ventas queda como «no se sabe» y no baja la media; una fecha cerrada suelta tampoco',async()=>{
  const s=days().filter(d=>I.weekday(d)!=='mon').map(d=>sale(d,50000)),r=W(s,[]);assert.equal(r.state,'even');assert.equal(row(r,'mon').unknown,8);assert.equal(row(r,'mon').zero,0);
  const gone=I.shift(END,-4),r2=W(s.filter(x=>x.d!==gone),site(HOURS,[{date:gone,closed:true}]));assert.equal(row(r2,I.weekday(gone)).closed,1);assert.equal(row(r2,I.weekday(gone)).avgMinor,50000);
});
await ok('vender en un día que el horario da por cerrado cuenta como abierto; antes de la primera venta no se cuenta nada',async()=>{
  assert.equal(I.dayState(site(HOURS),'2026-12-21',true),'open');assert.equal(I.dayState(site(HOURS),'2026-12-21',false),'closed');
  const first=I.shift(END,-13),r=W(days().filter(d=>d>=first).map(d=>sale(d,50000)),site(HOURS),first);assert.equal(r.rows.reduce((a,x)=>a+x.open+x.closed+x.unknown,0),14);assert.equal(r.state,'short');
});
await ok('con pocos pedidos no se señala ningún día y se dice cuántos faltan; una diferencia pequeña no es «flojo»',async()=>{
  const r=W(days().slice(0,5).map(d=>sale(d,100)),site(HOURS));assert.equal(r.state,'short');assert.equal(r.missing.orders,15);assert.equal(r.weak,undefined);
  const s=days().map(d=>sale(d,I.weekday(d)==='tue'?45000:50000)),e=W(s,site({...HOURS,mon:open}));assert.equal(e.state,'even');assert.equal(e.weak,null);assert.equal(Math.round(e.gap*100),10);
});
await ok('un pedido y su reflejo en el TPV cuentan una vez; la devolución entera sale y la parcial reduce',async()=>{
  const online=[{d:END,ref:'A',total:3000,refunded:0,known:true,lines:[{id:'x',kind:'item',qty:2,totalMinor:3000}]},{d:END,ref:'B',total:1000,refunded:1000,lines:[{id:'x',kind:'item',qty:1,totalMinor:1000}]},{d:END,ref:'C',total:2000,refunded:500,lines:[{id:'y',kind:'item',qty:1,totalMinor:2000}]}];
  const pos=[{d:END,type:'sale',e:{source:'tpv:z',eventId:'1',orderRef:'A',total:2800,lines:[{productId:null,qty:1,amount:2800}]}},{d:END,type:'sale',e:{source:'tpv:z',eventId:'2',total:900,lines:[{productId:'y',qty:1,amount:900}]}},{d:END,type:'refund',e:{source:'tpv:z',refundOf:'2',total:900}}];
  const s=I.salesFrom({online,pos});assert.deepEqual(s.map(x=>[x.net,x.gone]),[[2800,false],[0,true],[1500,false],[0,true]]);assert.equal(s[2].lines[0].minor,1500);assert.equal(s[0].lines[0].id,'x');
});
await ok('concentración: cuántos platos dan la mitad; lo que el TPV no identifica se dice y no se reparte',async()=>{
  const s=Array.from({length:20},(_,i)=>sale(END,0,[L('a',5000),L(['b','c','d'][i%3],1000),...(i<5?[L('',1200)]:[])])),r=I.concentration({sales:s,from:FROM,to:END});
  assert.equal(r.state,'few');assert.equal(r.half,1);assert.equal(r.rows[0].id,'a');assert.equal(Math.round(r.unmapped*100),5);assert.equal(r.rows.reduce((a,x)=>a+x.share,0).toFixed(6),'1.000000');
  assert.equal(I.concentration({sales:s.slice(0,4),from:FROM,to:END}).missing.orders,16);
});
await ok('secciones: la del catálogo manda sobre la del plato; menús, combos y platos retirados van aparte',async()=>{
  const config={dishes:[{id:'a',category:'Tapas'},{id:'b',category:'Tapas'}],modules:{storefront:{catalog:{categories:[{id:'brasa',labels:{es:'Brasa',en:'Grill'}}],items:[{dishId:'b',categoryId:'brasa'}]}}}};
  const s=Array.from({length:20},()=>sale(END,0,[L('a'),L('b',2000),L('z',500),{...L('m1',700),kind:'config'}])),r=I.categories({sales:s,from:FROM,to:END,config});
  assert.deepEqual(r.rows.map(x=>x.key),['brasa','tapas','*menus','*fuera']);assert.equal(r.rows[0].label.en,'Grill');
});
await ok('compra conjunta: necesita repetirse y destacar; lo que todo el mundo pide no «sale junto» con nada',async()=>{
  const s=[...Array.from({length:8},()=>sale(END,0,[L('rabo'),L('tarta'),L('pan')])),...Array.from({length:30},(_,i)=>sale(END,0,[L('x'+i%6),L('pan')]))],r=I.together({sales:s,from:FROM,to:END});
  assert.equal(r.state,'ok');assert.deepEqual([r.rows[0].a,r.rows[0].b].sort(),['rabo','tarta']);assert.equal(r.rows[0].withA,1);assert.equal(r.rows[0].without,0);assert.ok(!r.rows.some(x=>x.a==='pan'||x.b==='pan'));
  assert.equal(I.together({sales:s.slice(0,8),from:FROM,to:END}).missing.baskets,12);
});
await ok('retorno: sin historial o sin gente suficiente no se dice; quien pidió hace poco no cuenta como perdido',async()=>{
  const p=(ago,gap)=>({first:I.shift(END,-ago),next:gap?I.shift(END,-ago+gap):null}),many=[...Array.from({length:6},()=>p(60,10)),...Array.from({length:4},()=>p(60,40)),...Array.from({length:10},()=>p(5))];
  const old={sales:[],from:FROM,to:END,first:I.shift(END,-90)},r=I.returns({people:many,...old});assert.deepEqual([r.state,r.cohort,r.back,r.days],['ok',10,6,10]);
  assert.equal(I.returns({people:many,...old,first:I.shift(END,-20)}).missing.history,40);assert.equal(I.returns({people:many.slice(2),...old}).missing.people,2);assert.equal(I.returns({people:[],...old}).share,undefined);
});
await ok('margen: solo de los platos con coste; el precio es el cobrado sin IVA; vender a pérdida se marca',async()=>{
  const s=[sale(END,0,[L('a',2200,2),L('b',550),L('c',900)])],r=I.margins({sales:s,from:FROM,to:END,costs:{a:300,b:600},vat:10});
  assert.deepEqual(r.rows.map(x=>[x.id,x.priceMinor,x.unitMinor,x.totalMinor]),[['a',1000,700,1400],['b',500,-100,-100]]);assert.deepEqual(r.missing.map(x=>x.id),['c']);assert.deepEqual(r.loss.map(x=>x.id),['b']);
  const e=I.margins({sales:s,from:FROM,to:END});assert.equal(e.state,'nocosts');assert.equal(e.rows.length,0);
  assert.deepEqual(I.normalizeCosts({a:300,b:null,z:1},['a','b']).costs,{a:300,b:null});assert.equal(I.normalizeCosts({a:-1},['a']).ok,false);assert.equal(I.normalizeVat('41'),null);
});

/* ---------- base y servidor ---------- */
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',O='aaaaaaaa-0000-4000-8000-000000000001',X='aaaaaaaa-0000-4000-8000-000000000006',C='dddddddd-0000-4000-8000-00000000000a';
let clock=Date.parse('2026-12-28T12:00:00+01:00');const now=()=>clock,{db,rpc}=await pgSandbox(),all={};for(const d of I.DAYS)all[d]=[['00:00','23:59']];
const snap=JSON.stringify(projectModel.normalize({config:{dishes:[{id:'p1',name:'Arroz',price:'12 €'},{id:'tarta',name:'Tarta',price:'5 €'}],modules:{order:{enabled:true},storefront:{locations:[{id:'centro',timezone:'Europe/Madrid',currency:'EUR',prepMinutes:0,slotMinutes:15,capacityPerSlot:50,hours:all}],checkout:{}}}}}));
for(const [id,e] of [[O,'o'],[X,'x'],[C,'c']])await db.query('insert into auth.users(id,email) values ($1,$2)',[id,e+'@example.invalid']);
await db.exec('alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user');
for(const [r,o] of [[R1,O],[R2,X]]){await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,o,snap]);await db.query('insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)',[r,snap])}
let seq=0;async function paid(d,lines,customer){
  const q=await quotesService({rpc,restaurantId:R1,now}).create({locationId:'centro',mode:'pickup',lines,contact:{name:'Ficticio',phone:'600000000',email:'f@example.invalid'}});assert.equal(q.status,201,JSON.stringify(q));
  await quotesService({rpc,restaurantId:R1,now}).confirm(q.quote.id,{accept:q.quote.digest});const os=ordersService({rpc,secret:'s',account:'acct_f',restaurantId:R1,now}),o=await os.create({quoteId:q.quote.id},{idempotencyKey:'i'+(++seq),body:{lines:[]}});
  const raw=JSON.stringify({account:'acct_f',currency:'EUR',id:'e'+seq,type:'payment.captured',attemptId:o.attempt.id,amountMinor:o.order.amountMinor});await os.event(raw,`t=${clock},v1=${await sign('s',clock,raw)}`);await kitchenService({rpc,restaurantId:R1,now}).ingest();
  const id=(await db.query('select id from public.orders where ref=$1',[o.order.ref])).rows[0].id;await db.query('update public.kitchen_orders set business_date=$2::date where order_id=$1',[id,d]);if(customer)await db.query('update public.orders set customer_user_id=$2 where id=$1',[id,customer]);return id;
}
const S=insightsService({rpc,restaurantId:R1,now});
await ok('sin la base candidata, «aún no está disponible»; una fecha rara, 422',async()=>{assert.equal((await S.read({endDate:END})).status,503);assert.equal((await S.costs({vat:10,costs:{}})).status,503);assert.equal((await S.read({endDate:'ayer'})).status,422)});
await db.exec(await readFile(new URL('../supabase/candidates/owner_insights.sql',import.meta.url),'utf8'));
await ok('con pedidos de verdad: salen los platos y sus importes; hoy, que va a medias, no cuenta',async()=>{
  await paid('2026-12-20',[{id:'p1',qty:2},{id:'tarta',qty:1}],C);await paid('2026-12-26',[{id:'p1',qty:1}],C);await paid('2026-12-28',[{id:'tarta',qty:3}]);
  const r=await S.read({endDate:'2026-12-28'});assert.equal(r.to,END);assert.equal(r.few.orders,2);assert.deepEqual(r.few.rows.map(x=>[x.name,x.minor,x.qty]),[['Arroz',3600,3],['Tarta',500,1]]);assert.equal(r.first,'2026-12-20');assert.equal(r.back.known,2);
});
await ok('del cliente no sale nada: ni quién es, ni su correo, ni el pedido suelto',async()=>{
  const t=JSON.stringify(await S.read({endDate:END}));assert.ok(!t.includes(C)&&!t.includes('@')&&!t.includes('Ficticio')&&!t.includes('600000000'));
  const d=await rpc('owner_sales',{p_restaurant:R1,p_from:FROM,p_to:END});assert.deepEqual(d.people,[{first:'2026-12-20',next:'2026-12-26'}]);assert.ok(!JSON.stringify(d).includes(C));
});
await ok('los costes se guardan por partes, se borran al vaciarlos y no salen en la web publicada',async()=>{
  assert.equal((await S.costs({vat:10,costs:{p1:300,tarta:200,ajeno:5}})).status,200);let r=await S.costs({vat:'4',costs:{tarta:null}});assert.deepEqual([r.vat,r.costs],[4,{p1:300}]);
  assert.equal((await S.read({endDate:END})).margin.rows[0].costMinor,300);assert.equal((await S.costs({vat:99,costs:{}})).status,422);assert.equal((await S.costs({vat:10,costs:{p1:'3'}})).status,422);
  const pub=(await db.query('select snapshot from public.restaurant_preview_publications where project_id=$1',[R1])).rows[0].snapshot;assert.ok(!JSON.stringify(pub).includes('300'));
});
await ok('si la carta no se puede leer, no dice «guardado» ni inventa días',async()=>{
  const T=insightsService({rpc:async(k,a)=>{if(k==='quotes_context')throw new Error('corte');return rpc(k,a)},restaurantId:R1,now});assert.equal((await T.costs({vat:10,costs:{p1:999}})).status,503);assert.equal((await T.read({endDate:END})).status,503);assert.equal((await S.read({endDate:END})).costs.costs.p1,300);
});
await ok('otro local no ve nada de este; las funciones y la tabla son solo del servidor; el interruptor nunca enciende en Producción',async()=>{
  const r=await insightsService({rpc,restaurantId:R2,now}).read({endDate:END});assert.equal(r.few.orders,0);assert.deepEqual(r.costs.costs,{});assert.equal(r.weak.state,'short');
  for(const role of ['anon','authenticated']){await db.exec('set role '+role);for(const q of [`select public.owner_sales('${R1}','2026-12-01','2026-12-27')`,`select public.owner_costs_set('${R1}',10,'{}')`,'select * from public.owner_costs'])await assert.rejects(db.query(q),/permission denied/);await db.exec('reset role')}
  assert.deepEqual([{},{INSIGHTS_TEST:'1'},{INSIGHTS_TEST:'1',VERCEL_ENV:'production'},{INSIGHTS_TEST:'1',VERCEL_ENV:'preview'}].map(insightsEnabled),[false,true,false,true]);
});
console.log(`insights-pg: ${n} pruebas`);process.exit(0);

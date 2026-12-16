/* FS10 en el servidor: el contrato de tests/fs10-quote.mjs contra Postgres real (PGlite) con supabase/migrations,
   calculando con la carta PUBLICADA (Project Model v5) y los mismos módulos que pintan la web; y el enlace con
   FS11: un presupuesto confirmado se puede cobrar con server/orders.mjs.
   node tests/fs10-quote-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {quotesService} from '../server/quotes.mjs';
import {ordersService} from '../server/orders.mjs';
import {sign} from '../commerce/orders.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {Readable} from 'node:stream';
import * as H from '../server/commerce-http.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
let clock=new Date('2026-12-16T20:30:00+01:00').getTime();
const {db,rpc}=await pgSandbox();

const WEEK=h=>({mon:h,tue:h,wed:h,thu:h,fri:h,sat:h,sun:h});
const BASE={timezone:'Europe/Madrid',currency:'EUR',prepMinutes:20,slotMinutes:15,capacityPerSlot:2,hours:WEEK([['13:00','16:00'],['20:00','23:30']])};
const CONFIG=(menuMinor=2190,extra=[])=>({dishes:[{id:'p1',name:'Arroz',price:'12,00 €'},{id:'agotado',name:'Agotado',price:'9 €'},...extra],
  modules:{order:{enabled:true,unavailable:['agotado']},
    composer:{combo:{enabled:true,offers:[{id:'menu-1',name:'Menú del día',baseMinor:menuMinor,groups:[{id:'g',options:[{itemId:'p1'}]}]}]}},
    storefront:{locations:[{...BASE,id:'local-a',postcodes:['03001'],delivery:{enabled:true,postcodes:['03001'],feeMinor:299}},
                           {...BASE,id:'local-b',postcodes:['03540'],delivery:{enabled:true,postcodes:['03540']}}],   /* B: reparto sin tarifa */
      checkout:{taxPercent:10,promos:[{code:'PRUEBA5',kind:'fixed',valueMinor:500},{code:'UNAVEZ',kind:'fixed',valueMinor:200,maxUses:1}]}}}});
const env=JSON.stringify(projectModel.normalize({config:CONFIG()}));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const id of [R1,R2,R3])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,env]);
const publish=(restaurant,version,config)=>db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,$2,$3::jsonb)`,
  [restaurant,version,JSON.stringify(projectModel.normalize({config}))]);
await publish(R1,7,CONFIG());
await publish(R2,7,CONFIG(2190,[{id:'solo-r2',name:'Solo R2',price:'5 €'}]));
/* R3: borrador sin publicar */

const svc=(restaurantId=R1)=>quotesService({rpc,restaurantId,now:()=>clock});
const MENU={locationId:'local-a',revision:7,mode:'pickup',lines:[{kind:'combo',id:'menu-1',qty:2}],coupon:'prueba5',contact:{name:'Cliente ficticio',phone:'600000000'}};
const booked=async slot=>(await db.query(`select coalesce(sum(booked),0)::int n from public.quote_slot_bookings where restaurant_id=$1 ${slot?'and slot=$2':''}`,slot?[R1,slot]:[R1])).rows[0].n;
const redeemed=async code=>(await db.query(`select count(*)::int n from public.coupon_redemptions where restaurant_id=$1 and code=$2`,[R1,code])).rows[0].n;

await ok('ejemplo de la guía con la carta publicada: 2 menús de 2190 − 500 = 3880 en recogida; con reparto 4179',async()=>{
  const s=svc(),p=await s.create(MENU);assert.equal(p.status,201);
  const b=p.quote.breakdown;assert.deepEqual([b.itemsMinor,b.discountMinor,b.deliveryMinor,b.totalMinor],[4380,500,0,3880]);
  assert.equal(p.quote.currency,'EUR');assert.equal(p.quote.revision,7);assert.match(p.quote.id,/^q_/);
  assert.equal(p.quote.expiresAt,new Date(clock+600000).toISOString());
  const d=await s.create({...MENU,mode:'delivery',address:{street:'Calle Ficticia 1',postcode:'03001'}});
  assert.equal(d.quote.breakdown.totalMinor,4179);assert.equal(d.quote.breakdown.deliveryMinor,299);
});

await ok('precios del cliente se ignoran; recogida sin dirección',async()=>{
  const p=await svc().create({...MENU,address:{street:'x',postcode:'03001'},lines:[{kind:'combo',id:'menu-1',qty:2,priceMinor:1}],coupon:null,totalMinor:1});
  assert.equal(p.quote.breakdown.itemsMinor,4380);assert.equal('address' in p.quote,false);
});

await ok('una tarifa desconocida bloquea el reparto (422); sin dirección o fuera de zona también',async()=>{
  const s=svc();
  const r=await s.create({locationId:'local-b',revision:7,mode:'delivery',lines:[{id:'p1',qty:1}],contact:{phone:'600'},address:{street:'C/ Ficticia',postcode:'03540'}});
  assert.equal(r.status,422);assert.equal(r.reason,'no-fee');
  assert.equal((await s.create({...MENU,mode:'delivery'})).reason,'address');
  assert.equal((await s.create({...MENU,mode:'delivery',address:{street:'C/ Ficticia',postcode:'03002'}})).reason,'no-delivery-zone');
});

await ok('elecciones imposibles: cantidad, artículo desconocido, agotado, de otro restaurante o sin contacto (422)',async()=>{
  const s=svc();
  for(const qty of [0,-1,1.5,'2',51])assert.equal((await s.create({...MENU,lines:[{kind:'combo',id:'menu-1',qty}]})).reason,'qty',String(qty));
  assert.equal((await s.create({...MENU,lines:[{id:'nada',qty:1}]})).reason,'unknown-item');
  assert.equal((await s.create({...MENU,lines:[{id:'agotado',qty:1}]})).reason,'not-orderable');
  assert.equal((await s.create({...MENU,lines:[{id:'solo-r2',qty:1}]})).reason,'unknown-item');     /* aislamiento por restaurante */
  assert.equal((await svc(R2).create({...MENU,coupon:null,lines:[{id:'solo-r2',qty:1}]})).status,201);
  assert.equal((await s.create({...MENU,contact:{}})).reason,'contact');
  assert.equal((await s.create({...MENU,lines:[]})).reason,'empty');
});

await ok('sin versión publicada no se vende (422); revisión distinta al crear: 409 con la vigente',async()=>{
  assert.equal((await svc(R3).create(MENU)).reason,'not-published');
  const r=await svc().create({...MENU,revision:6});assert.equal(r.status,409);assert.equal(r.reason,'revision');assert.equal(r.revision,7);
});

await ok('se publica otra carta antes de confirmar: 409 con diferencias; aceptar el digest nuevo confirma',async()=>{
  const s=svc(),p=await s.create(MENU);
  await publish(R1,8,CONFIG(2290));
  const c=await s.confirm(p.quote.id,{accept:p.quote.digest});
  assert.equal(c.status,409);assert.equal(c.reason,'changed');
  assert.deepEqual(c.diff.lines,[{id:'menu-1',fromMinor:2190,toMinor:2290}]);
  assert.deepEqual(c.diff.totalMinor,{from:3880,to:4080});assert.deepEqual(c.diff.revision,{from:7,to:8});
  const c2=await s.confirm(p.quote.id,{accept:c.quote.digest});
  assert.equal(c2.status,200);assert.equal(c2.confirmation.totalMinor,4080);
  await publish(R1,9,CONFIG());                                                 /* vuelve el precio de la guía */
});

await ok('franja llena al confirmar: 409 y la siguiente libre; sin aceptar no se reserva nada',async()=>{
  const s=svc(),p=await s.create({...MENU,revision:9,coupon:null});
  const slot=p.quote.slot;assert.equal(slot,new Date('2026-12-16T21:00:00+01:00').toISOString());
  const before=await booked(slot);
  await db.query(`insert into public.quote_slot_bookings values ($1,'local-a',$2,2) on conflict (restaurant_id,location_id,slot) do update set booked=2`,[R1,slot]);
  const c=await s.confirm(p.quote.id,{accept:p.quote.digest});
  assert.equal(c.status,409);assert.equal(c.diff.slot.to,new Date('2026-12-16T21:15:00+01:00').toISOString());
  assert.equal(await booked(slot),2);
  const c2=await s.confirm(p.quote.id,{accept:c.quote.digest});assert.equal(c2.status,200);
  assert.equal(await booked(c.diff.slot.to),1);
  assert.ok(before<=2);
});

await ok('caducado: 410 y no se canjea ni reserva',async()=>{
  const s=svc(),p=await s.create({...MENU,revision:9});const r0=await redeemed('PRUEBA5'),b0=await booked();
  clock+=11*60000;
  assert.equal((await s.confirm(p.quote.id,{accept:p.quote.digest})).status,410);
  assert.equal(await redeemed('PRUEBA5'),r0);assert.equal(await booked(),b0);
  clock-=11*60000;
});

await ok('cupón de un uso: dos presupuestos, solo el primero lo canjea; confirmar dos veces no duplica',async()=>{
  const s=svc(),a=await s.create({...MENU,revision:9,coupon:'UNAVEZ'}),b=await s.create({...MENU,revision:9,coupon:'UNAVEZ'});
  assert.equal(a.status,201);assert.equal(b.status,201);
  const b0=await booked();
  const ca=await s.confirm(a.quote.id,{accept:a.quote.digest});assert.equal(ca.status,200);
  assert.deepEqual(await s.confirm(a.quote.id,{accept:a.quote.digest}),ca);
  assert.equal(await redeemed('UNAVEZ'),1);
  const cb=await s.confirm(b.quote.id,{accept:b.quote.digest});
  assert.equal(cb.status,422);assert.equal(cb.reason,'coupon');
  assert.equal(await redeemed('UNAVEZ'),1);assert.equal(await booked(),b0+1);
});

await ok('cupón inexistente: 422 con el motivo; el presupuesto no se crea',async()=>{
  const r=await svc().create({...MENU,revision:9,coupon:'NOEXISTE'});assert.equal(r.status,422);assert.equal(r.reason,'coupon');assert.equal(r.detail.reason,'unknown');
});

/* ---- lo que añade el servidor ---- */
await ok('servidor: un presupuesto de otro restaurante no se puede confirmar (404)',async()=>{
  const p=await svc().create({...MENU,revision:9});
  assert.equal((await svc(R2).confirm(p.quote.id,{accept:p.quote.digest})).status,404);
});

await ok('servidor: FS10 → FS11 · el total confirmado es el que se cobra; el cuerpo no puede cambiarlo',async()=>{
  const s=svc(),p=await s.create({...MENU,revision:9});
  const c=await s.confirm(p.quote.id,{accept:p.quote.digest});assert.equal(c.status,200);assert.equal(c.confirmation.totalMinor,3880);
  const SECRET='secreto-de-prueba',ACCOUNT='acct_ficticia';
  const o=ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId:R1,now:()=>clock});
  const a=await o.create({quoteId:c.confirmation.quoteId},{idempotencyKey:'fs10-fs11',body:{lines:[{id:'menu-1',qty:2}],totalMinor:1}});
  assert.equal(a.status,201);assert.equal(a.order.amountMinor,3880);assert.equal(a.attempt.amountMinor,3880);
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:'ev_fs10',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  const r=await o.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`);
  assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'pending');
});

await ok('servidor: un presupuesto sin confirmar no se puede cobrar',async()=>{
  const p=await svc().create({...MENU,revision:9});
  const o=ordersService({rpc,secret:'x',account:'y',restaurantId:R1,now:()=>clock});
  assert.equal((await o.create({quoteId:p.quote.id},{idempotencyKey:'sin-confirmar',body:{}})).reason,'quote');
});

await ok('servidor: el navegador no ve presupuestos, franjas ni canjes; funciones solo service_role',async()=>{
  const g=(await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name in ('quotes','quote_slot_bookings','coupon_redemptions')`)).rows;
  assert.deepEqual(g,[]);
  for(const role of ['anon','authenticated']){
    const {rows}=await db.query(`select has_function_privilege($1,'public.quotes_confirm(uuid,text,text,timestamptz,integer,text,integer,integer,text,text)','execute') c,
      has_function_privilege($1,'public.quotes_context(uuid,timestamptz)','execute') x`,[role]);
    assert.deepEqual(rows[0],{c:false,x:false});
  }
});

await ok('rutas HTTP: apagadas por defecto; con permiso, presupuesto → confirmación → pedido por la API',async()=>{
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
  const call=async(fn,body,{envs={},headers={},raw=null}={})=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    const req=Object.assign(Readable.from([Buffer.from(raw??JSON.stringify(body))]),{method:'POST',headers});
    await H[fn](req,r);for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call('quotes',{})).reason,'compra desactivada');
  const ON={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'};
  assert.equal((await call('quotes',{},{envs:{...ON,VERCEL_ENV:'production'}})).reason,'compra no autorizada en producción');
  H.setRpcFactory(()=>rpc);
  assert.equal((await call('quotes',{restaurantId:'nada'},{envs:ON})).reason,'restaurant');
  assert.equal((await call('quotes',null,{envs:ON,raw:'x'.repeat(40000)})).status,413);
  /* la hora de la API es la real: se publica una carta y se pide sin franja (la primera libre) */
  const realNow=Date.now();
  const q=await call('quotes',{restaurantId:R1,action:'create',...MENU,revision:null,coupon:null},{envs:ON});
  if(q.status===409&&q.reason==='no-slot'){console.log('  (fuera de horario ahora mismo: se omite el tramo de confirmación HTTP)');return}
  assert.equal(q.status,201,JSON.stringify(q));assert.equal(q.quote.breakdown.totalMinor,4380);
  const c=await call('quotes',{restaurantId:R1,action:'confirm',quoteId:q.quote.id,accept:q.quote.digest},{envs:ON});
  assert.equal(c.status,200,JSON.stringify(c));
  assert.equal((await call('orders',{restaurantId:R1,quoteId:q.quote.id},{envs:ON,headers:{'idempotency-key':'http-1'}})).reason,'pago no configurado');
  const PAY={...ON,ORDERS_WEBHOOK_SECRET:'s',ORDERS_PAYMENT_ACCOUNT:'acct_ficticia'};
  const o=await call('orders',{restaurantId:R1,quoteId:q.quote.id,lines:[{id:'menu-1',qty:2}],totalMinor:1},{envs:PAY,headers:{'idempotency-key':'http-1'}});
  assert.equal(o.status,201);assert.equal(o.order.amountMinor,4380);
  assert.equal((await call('orders',{restaurantId:R1,quoteId:q.quote.id},{envs:PAY})).reason,'idempotency-key');
  assert.ok(realNow);
});

console.log(`PASS FS10 · presupuesto en el servidor (Postgres, carta publicada) · ${n}/${n}`);

/* FS11 en el servidor: el MISMO contrato que tests/fs11-orders.mjs, contra Postgres real (PGlite) con
   supabase/migrations aplicadas en orden, más lo que solo el servidor puede garantizar.
   node tests/fs11-orders-pg.mjs — datos ficticios; el «proveedor» es una firma HMAC de prueba. */
import assert from 'node:assert/strict';
import {sign} from '../commerce/orders.mjs';
import {ordersService,rpcSupabase} from '../server/orders.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const SECRET='secreto-de-prueba',ACCOUNT='acct_ficticia';
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
let clock=new Date('2026-12-16T21:00:00+01:00').getTime();
const {db,rpc}=await pgSandbox();

/* datos de prueba: un dueño, dos restaurantes y presupuestos confirmados por el servidor (FS10) */
const env='{"schemaVersion":5,"config":{}}';
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);   /* sobre de proyecto mínimo: aquí no se prueba el Studio */
for(const id of [R1,R2])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,env]);
let qn=0;
const quote=async(total=3880,restaurant=R1,currency='EUR')=>{const id=`q_${++qn}`;
  await db.query(`insert into public.order_quotes(id,restaurant_id,total_minor,currency) values ($1,$2,$3,$4)`,[id,restaurant,total,currency]);return {quoteId:id}};
const setStock=(item,units,restaurant=R1)=>db.query(`insert into public.order_item_stock values ($1,$2,$3) on conflict (restaurant_id,item_id) do update set units=excluded.units`,[restaurant,item,units]);
const units=async item=>(await db.query(`select units from public.order_item_stock where restaurant_id=$1 and item_id=$2`,[R1,item])).rows[0].units;

const BODY={contact:{name:'Cliente ficticio'},lines:[{id:'tarta',qty:1}]};
let evn=0;
const send=async(svc,ev,{secret=SECRET,t=clock,tamper=false}={})=>{
  const raw=JSON.stringify({account:ACCOUNT,currency:'EUR',id:ev.id||`ev_${++evn}`,...ev});
  const sig=await sign(secret,t,raw);
  return svc.event(tamper?raw.replace('3880','1'):raw,`t=${t},v1=${sig}`);
};
const mk=(restaurantId=R1)=>ordersService({rpc,secret:SECRET,account:ACCOUNT,restaurantId,now:()=>clock});
const tick=()=>{clock+=1000};

await ok('Idempotency-Key: misma clave y cuerpo → misma orden; otro cuerpo → 409; sin clave → 400',async()=>{
  const s=mk(),q=await quote();
  const a=await s.create(q,{idempotencyKey:'k1',body:BODY});assert.equal(a.status,201);
  const b=await s.create(q,{idempotencyKey:'k1',body:{...BODY}});assert.equal(b.status,200);assert.equal(b.repeat,true);assert.equal(b.order.ref,a.order.ref);
  assert.equal((await s.create(q,{idempotencyKey:'k1',body:{...BODY,lines:[{id:'tarta',qty:2}]}})).status,409);
  assert.equal((await s.create(q,{body:BODY})).status,400);
  assert.equal(a.attempt.hosted,true);assert.equal(JSON.stringify(a).match(/card|tarjeta|pan\b/i),null);
});

await ok('volver a la página de éxito no acredita el pago',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k2',body:BODY});
  assert.equal((await s.returned(a.order.ref)).payment,'pending');assert.equal((await s.outbox()).length,0);
});

await ok('aviso firmado válido: cobro → un solo evento de preparación; repetido no duplica',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k3',body:BODY});
  const r=await send(s,{id:'ev_cap',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(r.status,200);assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'pending');
  const d=await send(s,{id:'ev_cap',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(d.duplicate,true);assert.equal((await s.outbox()).length,1);
});

await ok('firma inválida, cuerpo alterado, aviso viejo y otra cuenta: rechazados sin efecto',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k4',body:BODY});
  const before=(await s.outbox()).length;
  const ev={type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880};
  assert.equal((await send(s,ev,{secret:'otra'})).reason,'signature');
  assert.equal((await send(s,ev,{tamper:true})).reason,'signature');
  assert.equal((await send(s,ev,{t:clock-6*60000})).reason,'stale');
  const raw=JSON.stringify({...ev,account:'acct_otra',currency:'EUR',id:'ev_x'});
  assert.equal((await s.event(raw,`t=${clock},v1=${await sign(SECRET,clock,raw)}`)).reason,'account');
  assert.equal((await s.returned(a.order.ref)).payment,'pending');assert.equal((await s.outbox()).length,before);
});

await ok('pago rechazado: no va a cocina',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k5',body:BODY});
  const r=await send(s,{type:'payment.failed',attemptId:a.attempt.id,reason:'declined'});
  assert.equal(r.order.payment,'failed');assert.equal(r.order.preparation,'none');
});

await ok('última unidad pedida a la vez por dos clientes: solo una va a cocina, la otra a conciliación',async()=>{
  await setStock('tarta',1);const s=mk();
  const a=await s.create(await quote(),{idempotencyKey:'ka',body:BODY}),b=await s.create(await quote(),{idempotencyKey:'kb',body:BODY});
  /* los dos avisos se lanzan a la vez: la función bloquea la fila de stock (FOR UPDATE) */
  const [ra,rb]=await Promise.all([send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880}),
                                   send(s,{type:'payment.captured',attemptId:b.attempt.id,amountMinor:3880})]);
  assert.deepEqual([ra.order.preparation,rb.order.preparation].sort(),['conciliation','pending']);
  assert.equal(await units('tarta'),0);
  const loser=ra.order.preparation==='conciliation'?a:b;
  assert.equal((await s.history(loser.order.ref)).at(-1).why,'stock');
  await setStock('tarta',100);
});

await ok('aviso tardío tras caducar o cancelar: cobro sin plaza → conciliación, nunca cocina',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k6',body:BODY});
  const out=(await s.outbox()).length;
  clock+=16*60000;
  const r=await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  assert.equal(r.order.payment,'captured');assert.equal(r.order.preparation,'conciliation');
  clock-=16*60000;
  const b=await s.create(await quote(),{idempotencyKey:'k7',body:BODY});await s.cancel(b.order.ref);
  const rb=await send(s,{type:'payment.captured',attemptId:b.attempt.id,amountMinor:3880});
  assert.equal(rb.order.preparation,'conciliation');assert.equal((await s.outbox()).length,out);
  assert.equal((await s.returned(b.order.ref)).payment,'captured');               /* cancelar no implica reembolso hecho */
});

await ok('importe distinto al del intento: a conciliación; moneda distinta: rechazado',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k8',body:BODY});
  const r=await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:100});
  assert.equal(r.order.preparation,'conciliation');assert.equal(r.order.payment,'pending');
  assert.equal((await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880,currency:'USD'})).reason,'currency');
});

await ok('devolución parcial y total; no se devuelve más de lo cobrado',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k9',body:BODY});
  await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  const p=await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:500});
  assert.equal(p.order.payment,'partially_refunded');assert.equal(p.order.refundedMinor,500);
  assert.equal((await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:4000})).reason,'refund-amount');
  const t=await send(s,{type:'refund.succeeded',attemptId:a.attempt.id,amountMinor:3380});
  assert.equal(t.order.payment,'refunded');
});

await ok('evidencia: cada transición queda registrada con hora',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'k10',body:BODY});
  tick();await send(s,{type:'payment.authorized',attemptId:a.attempt.id});
  tick();await send(s,{type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880});
  const h=await s.history(a.order.ref);
  assert.deepEqual(h.map(e=>e.what),['created','authorized','captured','to-kitchen']);
  assert.ok(h.every(e=>/^\d{4}-\d{2}-\d{2}T/.test(e.at)));
});

/* ---- lo que añade el servidor ---- */
await ok('servidor: el importe sale del presupuesto confirmado, nunca del cuerpo; presupuesto ajeno o inexistente → 422',async()=>{
  const s=mk(),q=await quote(2500);
  const a=await s.create(q,{idempotencyKey:'srv1',body:{...BODY,totalMinor:1,amountMinor:1}});
  assert.equal(a.order.amountMinor,2500);assert.equal(a.attempt.amountMinor,2500);
  assert.equal((await s.create({quoteId:'no-existe'},{idempotencyKey:'srv2',body:BODY})).reason,'quote');
  const ajeno=await quote(900,R2);
  assert.equal((await s.create(ajeno,{idempotencyKey:'srv3',body:BODY})).reason,'quote');
});

await ok('servidor: la misma Idempotency-Key en dos restaurantes son pedidos distintos',async()=>{
  const a=await mk(R1).create(await quote(),{idempotencyKey:'misma',body:BODY});
  const b=await mk(R2).create(await quote(3880,R2),{idempotencyKey:'misma',body:BODY});
  assert.equal(a.status,201);assert.equal(b.status,201);assert.notEqual(a.order.ref,b.order.ref);
});

await ok('servidor: el mismo aviso entregado dos veces A LA VEZ aplica el efecto una sola vez',async()=>{
  const s=mk(),a=await s.create(await quote(),{idempotencyKey:'srv-dup',body:BODY});
  const out=(await s.outbox()).length;
  const ev={id:'ev_doble',type:'payment.captured',attemptId:a.attempt.id,amountMinor:3880};
  const rs=await Promise.all([send(s,ev),send(s,ev)]);
  assert.equal(rs.filter(r=>r.duplicate).length,1);assert.equal((await s.outbox()).length,out+1);
});

await ok('servidor: el navegador no puede leer ni escribir pedidos (RLS sin políticas, funciones solo service_role)',async()=>{
  const grants=(await db.query(`select table_name,privilege_type from information_schema.role_table_grants
    where grantee in ('anon','authenticated') and table_name in ('orders','order_quotes','payment_attempts','payment_events','order_outbox','order_history','order_item_stock','order_idempotency')`)).rows;
  assert.deepEqual(grants,[]);
  const rls=(await db.query(`select relname from pg_class where relname in ('orders','order_quotes','payment_attempts','payment_events','order_outbox','order_history','order_item_stock','order_idempotency') and not relrowsecurity`)).rows;
  assert.deepEqual(rls,[]);
  for(const role of ['anon','authenticated']){
    const {rows}=await db.query(`select has_function_privilege($1,'public.orders_apply_event(text,jsonb,timestamptz)','execute') e,
      has_function_privilege($1,'public.orders_create(uuid,text,text,text,jsonb,timestamptz)','execute') c`,[role]);
    assert.deepEqual(rows[0],{e:false,c:false});
  }
  const {rows}=await db.query(`select has_function_privilege('service_role','public.orders_apply_event(text,jsonb,timestamptz)','execute') e`);
  assert.equal(rows[0].e,true);
});

await ok('servidor: rpc por Supabase usa la clave secreta solo en cabecera y omite la hora (la pone Postgres)',async()=>{
  const seen=[];const r=rpcSupabase({url:'https://abcdefgh.supabase.co',secretKey:'sb_secret_x',fetchImpl:async(u,o)=>{seen.push({u,o});return {ok:true,text:async()=>'{"status":201}'}}});
  const svc=ordersService({rpc:r,secret:SECRET,account:ACCOUNT,restaurantId:R1});
  await svc.create({quoteId:'q'},{idempotencyKey:'k',body:BODY});
  assert.equal(seen[0].u,'https://abcdefgh.supabase.co/rest/v1/rpc/orders_create');
  assert.equal(seen[0].o.headers.apikey,'sb_secret_x');assert.equal('Authorization' in seen[0].o.headers,false);
  assert.equal('p_now' in JSON.parse(seen[0].o.body),false);assert.equal(seen[0].u.includes('sb_secret'),false);
});

console.log(`PASS FS11 · pago y alta de la orden en el servidor (Postgres) · ${n}/${n}`);

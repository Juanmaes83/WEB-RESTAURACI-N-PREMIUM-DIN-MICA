/* M08 · Mesa que pide ayuda: candidatas M03 + M08 sobre las migraciones reales (PGlite), servicio y
   ruta POST /api/quotes (action 'call' y 'table'). Datos ficticios.
     node tests/m08-mesa-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {tableService} from '../server/table-calls.mjs';
import {qrService} from '../server/qr.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_qr_codes','restaurant_table_calls'])
  await db.exec(await readFile(new URL(`../supabase/candidates/${f}.sql`,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
await db.query(`insert into public.restaurant_qr_codes(code,project_id,label,destination) values
  ('a000000000000001',$1,'Mesa 1','mesa'),('a000000000000002',$1,'Terraza 2',null),('b000000000000001',$2,'Barra',null),('c000000000000001',$3,'Mesa',null)`,[R1,R2,R3]);
const T1='a000000000000001',T2='a000000000000002';
const as=async who=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);
const asAnon=async()=>db.exec(`reset role; set role anon; select set_config('request.jwt.claim.sub','',false)`);
const asService=async()=>db.exec(`reset role; set role service_role`);
const admin=async()=>db.exec(`reset role`);
const rows=async()=>{await admin();const r=(await db.query(`select * from public.restaurant_table_calls order by id`)).rows;await asService();return r};

await ok('M03 + M08 · destino «mesa»: la URL lleva el código de la mesa; otros destinos no',async()=>{
  await asService();
  const r=await qrService({rpc}).resolve(T1,R1);
  assert.equal(r.destination,'mesa');assert.equal(r.url,`/mesa.html?r=${R1}&c=${T1}`);
  assert.equal((await qrService({rpc}).resolve(T2,R1)).url,`/?restaurantSite=${R1}&carta=lectura`);
  await admin();
  await assert.rejects(db.query(`update public.restaurant_qr_codes set destination='https://x.es' where code=$1`,[T2]));
});
await ok('llamar · el primer aviso se crea; pulsar otra vez devuelve el mismo, sin otra fila',async()=>{
  await asService();
  const a=await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'});
  assert.equal(a.fresh,true);assert.equal(a.status,'enviado');assert.equal(a.label,'Mesa 1');
  const b=await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'});
  assert.equal(b.fresh,false);assert.equal(b.id,a.id);assert.equal(b.reminded,false);
  const c=await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'cuenta'});
  assert.equal(c.fresh,true);assert.notEqual(c.id,a.id);
  assert.equal((await rows()).length,2);
});
await ok('llamar · a los 3 minutos la segunda pulsación lo reitera UNA vez',async()=>{
  await admin();await db.query(`update public.restaurant_table_calls set created_at=now()-interval '4 minutes' where code=$1 and kind='camarero'`,[T1]);
  await asService();
  const r=await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'});
  assert.equal(r.reminded,true);assert.ok(r.waitingSeconds>=240);
  const first=(await rows()).find(x=>x.kind==='camarero').reminded_at;
  await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'});
  assert.equal(String((await rows()).find(x=>x.kind==='camarero').reminded_at),String(first),'no se reitera dos veces');
  assert.equal((await rows()).length,2);
});
await ok('llamar · código de otro local, local sin publicar, tipo raro o código mal formado → nada',async()=>{
  await asService();
  for(const [c,r,k] of [['b000000000000001',R1,'camarero'],[T1,R2,'camarero'],['c000000000000001',R3,'camarero'],[T1,R1,'propina'],['MAL',R1,'camarero']])
    assert.equal(await rpc('restaurant_table_call',{p_code:c,p_restaurant:r,p_kind:k}),null,`${c} ${k}`);
  assert.equal((await rows()).length,2);
});
await ok('estado para el móvil · avisos abiertos de esa mesa; de otra mesa o local, nada',async()=>{
  await asService();
  const s=await rpc('restaurant_table_status',{p_code:T1,p_restaurant:R1});
  assert.equal(s.label,'Mesa 1');assert.deepEqual(s.calls.map(c=>c.kind),['camarero','cuenta']);
  assert.deepEqual((await rpc('restaurant_table_status',{p_code:T2,p_restaurant:R1})).calls,[]);
  assert.equal(await rpc('restaurant_table_status',{p_code:T1,p_restaurant:R2}),null);
  assert.equal(await rpc('restaurant_table_status',{p_code:'MAL',p_restaurant:R1}),null);
});
await ok('personal · el dueño ve y avanza sus avisos (con hora de cada paso); hacia atrás no',async()=>{
  await as(OWNER);
  const mine=(await db.query(`select id,kind from public.restaurant_table_calls order by id`)).rows;
  assert.equal(mine.length,2);
  const id=mine.find(r=>r.kind==='camarero').id;
  await db.query(`update public.restaurant_table_calls set status='en_camino' where id=$1`,[id]);
  await db.query(`update public.restaurant_table_calls set status='atendido' where id=$1`,[id]);
  await assert.rejects(db.query(`update public.restaurant_table_calls set status='enviado' where id=$1`,[id]),/hacia atrás/);
  await assert.rejects(db.query(`update public.restaurant_table_calls set kind='cuenta' where id=$1`,[id]));
  await assert.rejects(db.query(`insert into public.restaurant_table_calls(code,project_id,kind) values ($1,$2,'camarero')`,[T1,R1]));
  const r=(await rows()).find(x=>x.id===id);
  assert.ok(r.on_way_at&&r.done_at&&r.done_at>=r.on_way_at);
  /* atender sin pasar por «en camino» rellena las dos horas */
  await as(OWNER);
  const other=mine.find(r=>r.kind==='cuenta').id;
  await db.query(`update public.restaurant_table_calls set status='atendido' where id=$1`,[other]);
  const o=(await rows()).find(x=>x.id===other);assert.ok(o.on_way_at&&o.done_at);
});
await ok('personal · otro dueño y anónimo no ven ni tocan nada; la función es solo de service_role',async()=>{
  await as(OTHER);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_table_calls`)).rows[0].c,0);
  const u=await db.query(`update public.restaurant_table_calls set status='atendido' returning id`);assert.equal(u.rows.length,0);
  await assert.rejects(db.query(`select public.restaurant_table_call($1,$2,'camarero')`,[T1,R1]));
  await asAnon();
  await assert.rejects(db.query(`select * from public.restaurant_table_calls`));
  await assert.rejects(db.query(`select public.restaurant_table_status($1,$2)`,[T1,R1]));
});
await ok('llamar · atendido el aviso, se puede volver a llamar',async()=>{
  await asService();
  const r=await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'});
  assert.equal(r.fresh,true);assert.equal((await rows()).length,3);
});
await ok('servicio y ruta · 201 al crear, 200 al repetir, 422 tipo raro, 404 mesa ajena; no-store',async()=>{
  await asService();
  const s=tableService({rpc});
  assert.equal((await s.call(T2,R1,'cuenta')).status,201);
  const again=await s.call(T2,R1,'cuenta');assert.equal(again.status,200);assert.equal(again.call.fresh,false);
  assert.equal((await s.call(T2,R1,'propina')).status,422);
  assert.equal((await s.table('b000000000000001',R1)).status,404);
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(body,envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESTAURANT_QR_TEST:'1'})=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  H.setRpcFactory(()=>rpc);
  /* dormido: sin RESTAURANT_QR_TEST, o en Producción aunque esté, ni llama ni lee la mesa, y no toca la base */
  const before=(await rpc('restaurant_table_status',{p_code:T2,p_restaurant:R1})).calls.length;
  for(const envs of [{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'},
    {COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:R1,VERCEL_ENV:'production',RESTAURANT_QR_TEST:'1'}]){
    for(const body of [{restaurantId:R1,action:'call',code:T2,kind:'camarero'},{restaurantId:R1,action:'table',code:T2}])
      assert.notEqual((await call(body,envs)).status,201),assert.notEqual((await call(body,envs)).ok,true);
  }
  assert.equal((await rpc('restaurant_table_status',{p_code:T2,p_restaurant:R1})).calls.length,before);
  const a=await call({restaurantId:R1,action:'call',code:T2,kind:'camarero'});
  assert.deepEqual([a.status,a.call.status,a.cache],[201,'enviado','no-store']);
  const t=await call({restaurantId:R1,action:'table',code:T2});
  assert.deepEqual(t.calls.map(c=>c.kind).sort(),['camarero','cuenta']);assert.equal(t.label,'Terraza 2');
  assert.equal((await call({restaurantId:R1,action:'call',code:T2,kind:'x'})).status,422);
});
await ok('una mesa retirada no llama ni enseña avisos; recuperada, vuelve a llamar',async()=>{
  await admin();await db.query(`update public.restaurant_qr_codes set retired_at=now() where code=$1`,[T1]);
  await asService();
  assert.equal(await rpc('restaurant_table_call',{p_code:T1,p_restaurant:R1,p_kind:'camarero'}),null);
  assert.equal(await rpc('restaurant_table_status',{p_code:T1,p_restaurant:R1}),null);
  await admin();await db.query(`update public.restaurant_qr_codes set retired_at=null where code=$1`,[T1]);
  await asService();
  assert.ok(await rpc('restaurant_table_status',{p_code:T1,p_restaurant:R1}));
});
await ok('borrar el local borra sus avisos (cascada)',async()=>{
  await admin();
  await db.query(`delete from public.restaurant_projects where id=$1`,[R1]);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_table_calls`)).rows[0].c,0);
});
console.log(`M08_MESA_PG_PASS ${n}`);

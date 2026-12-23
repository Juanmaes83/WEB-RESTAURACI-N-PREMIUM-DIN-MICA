/* C05 · lista de espera por QR: candidata restaurant_waitlist.sql sobre las migraciones reales (PGlite),
   servicio y ruta POST /api/quotes (wait, waitStatus, waitAnswer). Datos ficticios; sin contacto del cliente.
     node tests/c05-espera-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {waitlistService} from '../server/waitlist.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
await db.exec(await readFile(new URL('../supabase/candidates/restaurant_waitlist.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
const as=async(who,anon=false)=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":${anon}}',false)`);
const admin=async()=>db.exec(`reset role`);
const key=i=>('clave-navegador-'+i).padEnd(20,'x');
const s=waitlistService({rpc});

await ok('cerrada por defecto: sin abrirla nadie se apunta; un local sin publicar no existe',async()=>{
  await admin();
  assert.equal((await s.join(R1,{key:key(1),guest:'Ana',party:2})).reason,'closed');
  assert.equal((await s.join(R3,{key:key(1),guest:'Ana',party:2})).status,404);
});
await ok('el dueño la abre con sus reglas; otro dueño no puede abrir la suya ajena',async()=>{
  await as(OWNER);
  await db.query(`insert into public.restaurant_waitlist_settings(project_id,open,grace_minutes,max_party) values ($1,true,5,6)`,[R1]);
  await as(OTHER);
  await assert.rejects(db.query(`insert into public.restaurant_waitlist_settings(project_id,open) values ($1,true)`,[R1]),/row-level security/);
  assert.equal((await db.query(`update public.restaurant_waitlist_settings set open=false returning 1`)).rows.length,0);
  await admin();
});
let A,B,C;
await ok('apuntarse: posición aproximada en orden; reintentar no duplica; grupo mayor que el máximo, no',async()=>{
  await admin();
  A=await s.join(R1,{key:key(1),guest:'Ana',party:2});assert.equal(A.status,201);assert.equal(A.entry.ahead,0);
  const again=await s.join(R1,{key:key(1),guest:'Ana otra vez',party:3});
  assert.equal(again.status,200);assert.equal(again.entry.ticket,A.entry.ticket);assert.equal(again.entry.guest,'Ana');
  B=await s.join(R1,{key:key(2),guest:'Luis',party:4});assert.equal(B.entry.ahead,1);
  C=await s.join(R1,{key:key(3),guest:'Eva',party:2});assert.equal(C.entry.ahead,2);
  const big=await s.join(R1,{key:key(4),guest:'Grupo',party:7});assert.deepEqual([big.status,big.reason,big.maxParty],[422,'party',6]);
  assert.equal((await s.join(R1,{key:'corta',guest:'X',party:2})).reason,'key');
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_waitlist`)).rows[0].c,3);
});
await ok('ofrecer una mesa: a una sola persona a la vez, con minutos de gracia visibles',async()=>{
  await as(OWNER);
  await db.query(`update public.restaurant_waitlist set status='offered',offered_table='Mesa 4' where ticket=$1`,[A.entry.ticket]);
  await assert.rejects(db.query(`update public.restaurant_waitlist set status='offered',offered_table='Mesa 4' where ticket=$1`,[B.entry.ticket]),/duplicate key|unique/);
  await assert.rejects(db.query(`update public.restaurant_waitlist set status='offered' where ticket=$1`,[B.entry.ticket]),/ofrecer exige la mesa/);
  await admin();
  const a=await s.status(A.entry.ticket);
  assert.equal(a.entry.status,'offered');assert.equal(a.entry.table,'Mesa 4');
  assert.ok(a.entry.graceSeconds>280&&a.entry.graceSeconds<=300,String(a.entry.graceSeconds));
  assert.equal((await s.status(B.entry.ticket)).entry.ahead,0);          /* Ana ya no está «esperando» */
});
await ok('el cliente responde «voy»; si no llega, «no vino» en un toque libera la mesa para el siguiente',async()=>{
  await admin();
  assert.equal((await s.answer(A.entry.ticket,'confirm')).entry.status,'coming');
  assert.equal((await s.answer(A.entry.ticket,'confirm')).entry.status,'coming');   /* repetir no rompe */
  await as(OWNER);
  await db.query(`update public.restaurant_waitlist set status='absent' where ticket=$1`,[A.entry.ticket]);
  await db.query(`update public.restaurant_waitlist set status='offered',offered_table='Mesa 4' where ticket=$1`,[B.entry.ticket]);
  await db.query(`update public.restaurant_waitlist set status='seated' where ticket=$1`,[B.entry.ticket]);
  await admin();
  assert.equal((await s.status(C.entry.ticket)).entry.ahead,0);
  assert.equal((await s.answer(A.entry.ticket,'leave')).reason,'state');
});
await ok('estados por caminos válidos; la mesa no se cambia sin ofrecer',async()=>{
  await as(OWNER);
  await assert.rejects(db.query(`update public.restaurant_waitlist set status='waiting' where ticket=$1`,[B.entry.ticket]),/no permitido/);
  await assert.rejects(db.query(`update public.restaurant_waitlist set status='seated' where ticket=$1`,[C.entry.ticket]),/no permitido/);
  await assert.rejects(db.query(`update public.restaurant_waitlist set offered_table='Mesa 9' where ticket=$1`,[C.entry.ticket]),/se asigna al ofrecer/);
  await assert.rejects(db.query(`update public.restaurant_waitlist set guest='Otro' where ticket=$1`,[C.entry.ticket]),/permission denied/);
  await admin();
});
await ok('el cliente se va; tras irse puede volver a apuntarse con la misma clave',async()=>{
  await admin();
  assert.equal((await s.answer(C.entry.ticket,'leave')).entry.status,'left');
  const back=await s.join(R1,{key:key(3),guest:'Eva',party:2});assert.equal(back.status,201);assert.notEqual(back.entry.ticket,C.entry.ticket);
});
await ok('medición: mesas rellenadas desde la lista = apuntes sentados',async()=>{
  await as(OWNER);
  const r=(await db.query(`select count(*) filter (where status='seated')::int rellenadas, count(*)::int apuntes from public.restaurant_waitlist where project_id=$1`,[R1])).rows[0];
  assert.deepEqual(r,{rellenadas:1,apuntes:4});
});
await ok('aislamiento: otro dueño y sesiones anónimas no ven la lista; anon no ejecuta las funciones',async()=>{
  await as(OTHER);assert.equal((await db.query(`select count(*)::int c from public.restaurant_waitlist`)).rows[0].c,0);
  await as(OWNER,true);assert.equal((await db.query(`select count(*)::int c from public.restaurant_waitlist`)).rows[0].c,0);
  await db.exec(`reset role; set role anon`);
  await assert.rejects(db.query(`select public.restaurant_waitlist_status('00000000-0000-4000-8000-000000000000')`),/permission denied/);
  await assert.rejects(db.query(`select * from public.restaurant_waitlist`),/permission denied/);
  await admin();
});
await ok('cola llena: más de 60 esperando, no se admiten más',async()=>{
  await admin();
  for(let i=0;i<60;i++)await s.join(R1,{key:key('m'+i),guest:'P'+i,party:1});
  assert.equal((await s.join(R1,{key:key('extra'),guest:'Tarde',party:1})).reason,'full');
});
await ok('ruta POST /api/quotes: wait 201, reintento 200, waitStatus, waitAnswer y entradas malas',async()=>{
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(body,extra={WAITLIST_TEST:'1'})=>{const keep={...process.env};delete process.env.WAITLIST_TEST;
    Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',...extra});const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of ['COMMERCE_ENABLED','VERCEL_ENV','WAITLIST_TEST'])if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  H.setRpcFactory(()=>rpc);
  await admin();await db.query(`delete from public.restaurant_waitlist where status='waiting'`);
  const a=await call({restaurantId:R1,action:'wait',key:key('http'),guest:'Web',party:2});
  assert.deepEqual([a.status,a.entry.status,a.entry.ahead,a.cache],[201,'waiting',0,'no-store']);
  assert.equal((await call({restaurantId:R1,action:'wait',key:key('http'),guest:'Web',party:2})).status,200);
  assert.equal((await call({restaurantId:R1,action:'waitStatus',ticket:a.entry.ticket})).entry.guest,'Web');
  assert.equal((await call({restaurantId:R1,action:'waitStatus',ticket:'no-es'})).status,422);
  assert.equal((await call({restaurantId:R1,action:'waitStatus',ticket:'00000000-0000-4000-8000-000000000000'})).status,404);
  assert.equal((await call({restaurantId:R1,action:'waitAnswer',ticket:a.entry.ticket,answer:'x'})).status,422);
  assert.equal((await call({restaurantId:R1,action:'waitAnswer',ticket:a.entry.ticket,answer:'leave'})).entry.status,'left');
  assert.equal((await call({restaurantId:R2,action:'wait',key:key('http'),guest:'Web',party:2})).reason,'closed');
  /* dormida: sin WAITLIST_TEST, o en Producción aunque esté puesto, las tres rutas dan 404 sin tocar la base */
  const before=(await db.query(`select count(*)::int c from public.restaurant_waitlist`)).rows[0].c;
  for(const extra of [{},{WAITLIST_TEST:'1',VERCEL_ENV:'production'}]){
    /* en Producción, prepare() ya corta antes (local no habilitado → 503): también cerrado */
    const prod=extra.VERCEL_ENV==='production';
    const st=await call({restaurantId:R1,action:'espera-status'},extra);assert.equal(st.enabled===true,false);assert.equal(st.status,prod?503:200);
    for(const body of [{action:'wait',key:key('dormida'),guest:'X',party:2},{action:'waitStatus',ticket:a.entry.ticket},{action:'waitAnswer',ticket:a.entry.ticket,answer:'leave'}]){
      const r=await call({restaurantId:R1,...body},extra);assert.equal(r.ok,false);assert.equal(r.entry,undefined);
      assert.equal(r.status,prod?503:404,JSON.stringify([extra,body.action]));if(!prod)assert.equal(r.reason,'espera');
    }
  }
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_waitlist`)).rows[0].c,before);
  assert.equal((await call({restaurantId:R1,action:'espera-status'})).enabled,true);
});
await ok('borrar el local borra su lista y sus reglas',async()=>{
  await admin();await db.query(`delete from public.restaurant_projects where id=$1`,[R1]);
  assert.equal((await db.query(`select (select count(*) from public.restaurant_waitlist)+(select count(*) from public.restaurant_waitlist_settings) c`)).rows[0].c,0);
});
console.log(`c05-espera-pg: ${n}/${n} PASS`);

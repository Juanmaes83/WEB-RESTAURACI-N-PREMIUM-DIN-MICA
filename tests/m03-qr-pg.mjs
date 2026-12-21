/* M03 · QR dinámico por mesa: candidata restaurant_qr_codes.sql sobre las migraciones reales (PGlite),
   servicio de resolución y ruta POST /api/quotes action 'qr'. Datos ficticios.
     node tests/m03-qr-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {qrService,destinationUrl,printedUrl,CODE} from '../server/qr.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
await db.exec(await readFile(new URL('../supabase/candidates/restaurant_qr_codes.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
/* R3: sin publicar */
const as=async who=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);
const asAnon=async()=>db.exec(`reset role; set role anon; select set_config('request.jwt.claim.sub','',false)`);
const asService=async()=>db.exec(`reset role; set role service_role`);
const admin=async()=>db.exec(`reset role`);

let code1,code2,codeOther,code3;
await ok('el dueño crea QR de sus mesas; el código lo pone la base (10 caracteres)',async()=>{
  await as(OWNER);
  code1=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Mesa 1') returning code`,[R1])).rows[0].code;
  code2=(await db.query(`insert into public.restaurant_qr_codes(project_id,label,destination) values ($1,'Terraza','opinion') returning code`,[R1])).rows[0].code;
  code3=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Mesa 1') returning code`,[R3])).rows[0].code;
  assert.match(code1,CODE);assert.notEqual(code1,code2);
});
await ok('el dueño no elige el código ni crea QR de otro local; nombre repetido o vacío, rechazado',async()=>{
  await as(OWNER);
  await assert.rejects(db.query(`insert into public.restaurant_qr_codes(code,project_id,label) values ('aaaaaaaaaa',$1,'X')`,[R1]));
  await assert.rejects(db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Intruso')`,[R2]));
  await assert.rejects(db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Mesa 1')`,[R1]));
  await assert.rejects(db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'   ')`,[R1]));
  await as(OTHER);
  codeOther=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Barra') returning code`,[R2])).rows[0].code;
});
await ok('cada dueño ve solo sus QR; anónimo no ve nada',async()=>{
  await as(OWNER);
  const mine=(await db.query(`select code from public.restaurant_qr_codes`)).rows.map(r=>r.code).sort();
  assert.deepEqual(mine,[code1,code2,code3].sort());
  await as(OTHER);
  assert.deepEqual((await db.query(`select code from public.restaurant_qr_codes`)).rows.map(r=>r.code),[codeOther]);
  await assert.rejects(db.query(`update public.restaurant_qr_codes set destination='cuenta' where code=$1 returning code`,[code1]).then(r=>{if(!r.rows.length)throw new Error('no afecta')}));
  await asAnon();
  await assert.rejects(db.query(`select * from public.restaurant_qr_codes`));
  await assert.rejects(db.query(`select * from public.restaurant_qr_scans`));
});
await ok('destino: el de la mesa, si no el del local, si no la carta; valores fuera de lista rechazados',async()=>{
  await asService();
  assert.equal((await rpc('restaurant_qr_resolve',{p_code:code1,p_restaurant:R1})).destination,'carta');
  assert.equal((await rpc('restaurant_qr_resolve',{p_code:code2,p_restaurant:R1})).destination,'opinion');
  await as(OWNER);
  await db.query(`insert into public.restaurant_qr_settings(project_id,destination) values ($1,'cuenta')`,[R1]);
  await assert.rejects(db.query(`update public.restaurant_qr_settings set destination='https://otro.es' where project_id=$1`,[R1]));
  await assert.rejects(db.query(`insert into public.restaurant_qr_settings(project_id,destination) values ($1,'carta')`,[R2]));
  /* el upsert que manda PostgREST desde el panel */
  await db.query(`insert into public.restaurant_qr_settings(project_id,destination) values ($1,'opinion') on conflict (project_id) do update set project_id=excluded.project_id, destination=excluded.destination`,[R1]);
  await db.query(`insert into public.restaurant_qr_settings(project_id,destination) values ($1,'cuenta') on conflict (project_id) do update set project_id=excluded.project_id, destination=excluded.destination`,[R1]);
  await assert.rejects(db.query(`update public.restaurant_qr_settings set project_id=$2 where project_id=$1`,[R1,R2]));
  await asService();
  assert.equal((await rpc('restaurant_qr_resolve',{p_code:code1,p_restaurant:R1})).destination,'cuenta');
  assert.equal((await rpc('restaurant_qr_resolve',{p_code:code2,p_restaurant:R1})).destination,'opinion');
});
await ok('cada resolución deja un escaneo; el dueño ve los suyos y no puede escribirlos',async()=>{
  await as(OWNER);
  const scans=(await db.query(`select code,destination from public.restaurant_qr_scans order by id`)).rows;
  assert.deepEqual(scans.map(s=>s.code),[code1,code2,code1,code2]);
  assert.deepEqual(scans.map(s=>s.destination),['carta','opinion','cuenta','opinion']);
  await assert.rejects(db.query(`insert into public.restaurant_qr_scans(code,project_id,destination) values ($1,$2,'carta')`,[code1,R1]));
  await assert.rejects(db.query(`delete from public.restaurant_qr_scans`).then(r=>{if(!r.affectedRows)throw new Error('sin permiso')}));
  await as(OTHER);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_qr_scans`)).rows[0].c,0);
});
await ok('la resolución es solo de service_role; código mal formado, desconocido o de otro local → nada y sin escaneo',async()=>{
  await as(OWNER);
  await assert.rejects(db.query(`select public.restaurant_qr_resolve($1,$2)`,[code1,R1]));
  await asAnon();
  await assert.rejects(db.query(`select public.restaurant_qr_resolve($1,$2)`,[code1,R1]));
  const count=async()=>{await admin();const c=(await db.query(`select count(*)::int c from public.restaurant_qr_scans`)).rows[0].c;await asService();return c};
  await asService();
  const before=await count();
  for(const bad of ['zzzzzzzzzz','CORTO','DROP TABLE',''])assert.equal(await rpc('restaurant_qr_resolve',{p_code:bad,p_restaurant:R1}),null);
  /* código bueno con otro local (el de otro dueño): nada, y tampoco escaneo */
  assert.equal(await rpc('restaurant_qr_resolve',{p_code:code1,p_restaurant:R2}),null);
  assert.equal(await rpc('restaurant_qr_resolve',{p_code:codeOther,p_restaurant:R1}),null);
  assert.equal(await count(),before);
});
await ok('servicio: URL del destino, código de otro local rechazado, local sin publicar → 404',async()=>{
  await asService();
  const s=qrService({rpc});
  const r=await s.resolve(code2,R1);
  assert.deepEqual([r.status,r.destination,r.url],[200,'opinion',`/opinion.html?r=${R1}`]);
  assert.equal((await s.resolve(code1,R1)).url,`/cuenta.html?r=${R1}`);
  assert.deepEqual(await s.resolve(codeOther,R1),{status:404,ok:false,reason:'unknown'});
  assert.deepEqual(await s.resolve(code3,R3),{status:404,ok:false,reason:'unpublished'});
  assert.equal((await s.resolve('nope',R1)).status,422);
  assert.equal(destinationUrl('carta',R1),`/?restaurantSite=${R1}&carta=lectura`);
  assert.equal(destinationUrl('rara',R1),`/?restaurantSite=${R1}&carta=lectura`);
  assert.equal(printedUrl('https://x.es',code1,R1),`https://x.es/q.html?c=${code1}&r=${R1}`);
});
await ok('ruta POST /api/quotes action qr: apagada sin COMMERCE_ENABLED; encendida resuelve con no-store',async()=>{
  await asService();
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(body,envs={})=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  assert.equal((await call({restaurantId:R1,action:'qr',code:code2})).reason,'compra desactivada');
  H.setRpcFactory(()=>rpc);
  const on={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'};
  const r=await call({restaurantId:R1,action:'qr',code:code2},on);
  assert.deepEqual([r.status,r.ok,r.url,r.cache],[200,true,`/opinion.html?r=${R1}`,'no-store']);
  assert.equal((await call({restaurantId:R2,action:'qr',code:code2},on)).status,404);
  assert.equal((await call({restaurantId:'x',action:'qr',code:code2},on)).status,422);
});
await ok('borrar el local borra sus QR y escaneos (cascada)',async()=>{
  await admin();
  await db.query(`delete from public.restaurant_projects where id=$1`,[R1]);
  for(const t of ['restaurant_qr_codes','restaurant_qr_scans','restaurant_qr_settings'])
    assert.equal((await db.query(`select count(*)::int c from public.${t} where project_id=$1`,[R1])).rows[0].c,0,t);
});
console.log(`M03_QR_PG_PASS ${n}`);

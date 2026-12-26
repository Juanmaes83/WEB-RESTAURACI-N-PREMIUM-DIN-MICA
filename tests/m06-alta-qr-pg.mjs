/* M06 · alta al club desde el QR de la mesa (tramo 2): candidata club_qr_join.sql sobre las migraciones reales
   y la candidata de M03 (PGlite), servicio y ruta POST /api/quotes action 'club-join'. Datos ficticios.
     node tests/m06-alta-qr-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {randomUUID} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {clubJoinService,clubJoinEnabled,CLUB_CONSENT_VERSION} from '../server/customers.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
const sql=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8');
await db.exec(await sql('restaurant_qr_codes.sql'));
await db.exec(await sql('club_qr_join.sql'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
const code=async(r,label,retired=false)=>(await db.query(`insert into public.restaurant_qr_codes(project_id,label,retired_at) values ($1,$2,$3) returning code`,[r,label,retired?new Date():null])).rows[0].code;
const C1=await code(R1,'Mesa 1'),C1b=await code(R1,'Retirada',true),C2=await code(R2,'Barra'),C3=await code(R3,'Sin publicar');
const ON={CLUB_ALTA_QR_TEST:'1',VERCEL_ENV:'preview'};
const svc=(r=R1,env=ON,f=rpc)=>clubJoinService({rpc:f,restaurantId:r,env});
const count=async(r=R1)=>(await db.query(`select count(*)::int c from public.club_qr_members where restaurant_id=$1`,[r])).rows[0].c;
const logs=async()=>(await db.query(`select * from public.club_qr_consent_log order by seq`)).rows;
const join=(o={},r=R1)=>svc(r).join({code:C1,requestId:randomUUID(),name:'Ana',...o});

await ok('alta en un paso solo con un nombre: código de socio de 12 caracteres, sin contacto y sin consentimiento',async()=>{
  const r=await join({name:'  Ana  '});
  assert.equal(r.status,201);assert.deepEqual([r.ok,r.joined,r.repeat,r.name],[true,true,false,'Ana']);
  assert.match(r.code,/^[0-9A-F]{12}$/);
  const row=(await db.query(`select * from public.club_qr_members where member_code=$1`,[r.code])).rows[0];
  assert.deepEqual([row.contact,row.contact_kind,row.comms_consent,row.qr_code],['','',false,C1]);
  assert.equal((await logs()).length,0);
});
await ok('reintento de la misma petición: misma respuesta y un solo miembro, aunque cambie lo escrito',async()=>{
  const requestId=randomUUID(),before=await count();
  const a=await join({requestId,name:'Bea',contact:'bea@example.invalid'});
  const b=await join({requestId,name:'Bea',contact:'bea@example.invalid'});
  const c=await join({requestId,name:'Otra',contact:'otra@example.invalid',consent:true});
  assert.equal(a.status,201);assert.deepEqual([b.status,b.repeat,b.code],[200,true,a.code]);assert.equal(c.code,a.code);
  assert.equal(await count(),before+1);
  assert.equal((await db.query(`select count(*)::int c from public.club_qr_members where contact='otra@example.invalid'`)).rows[0].c,0);
});
await ok('el mismo contacto (mayúsculas, espacios, prefijo) no crea otro miembro, no cambia el que había y no se devuelve',async()=>{
  const before=await count();
  const r=await join({name:'Intruso',contact:'  BEA@Example.INVALID ',consent:true});
  assert.deepEqual(r,{status:200,ok:true,joined:false,reason:'contact-exists'});
  assert.equal(JSON.stringify(r).includes('bea@'),false);
  const p1=await join({name:'Carla',contact:'612 34 56 78'});assert.equal(p1.status,201);
  for(const t of ['+34612345678','0034 612-345-678','(612) 345 678'])
    assert.equal((await join({name:'Carla',contact:t})).reason,'contact-exists');
  assert.equal(await count(),before+1);
  const bea=(await db.query(`select name,comms_consent from public.club_qr_members where contact='bea@example.invalid'`)).rows[0];
  assert.deepEqual([bea.name,bea.comms_consent],['Bea',false]);
  assert.equal((await logs()).length,0);
});
await ok('consentimiento aparte: solo un «sí» explícito, con contacto, y queda registrado con la versión del texto',async()=>{
  for(const consent of ['true',1,'sí',{}])
    assert.equal((await db.query(`select comms_consent from public.club_qr_members where member_code=$1`,[(await join({contact:`d${String(consent).length}${typeof consent}@example.invalid`,consent})).code])).rows[0].comms_consent,false);
  assert.equal((await logs()).length,0);
  const noContact=await join({consent:true});assert.deepEqual([noContact.status,noContact.reason],[422,'consent-contact']);
  const r=await join({name:'Eva',contact:'eva@example.invalid',consent:true});assert.equal(r.status,201);
  const l=await logs();assert.equal(l.length,1);
  assert.deepEqual([l[0].purpose,l[0].value,l[0].text_version,l[0].source],['club-comms',true,CLUB_CONSENT_VERSION,'qr']);
  /* el reintento no duplica el registro del consentimiento */
  const requestId=randomUUID();await join({requestId,contact:'fe@example.invalid',consent:true});await join({requestId,contact:'fe@example.invalid',consent:true});
  assert.equal((await logs()).length,2);
});
await ok('solo desde un QR del mismo local, publicado (una mesa retirada sigue sirviendo); si no, 404 y nada creado',async()=>{
  assert.equal((await join({code:C1b})).status,201);
  const before=await count();
  for(const [c,r] of [[C2,R1],['0000000000000000',R1]])assert.deepEqual([(await join({code:c},r)).status,(await join({code:c},r)).reason],[404,'unknown']);
  assert.equal((await join({code:C3},R3)).status,404);assert.equal((await join({code:C1},R2)).status,404);
  assert.equal(await count(),before);assert.equal(await count(R2),0);assert.equal(await count(R3),0);
});
await ok('datos mal formados: 422 sin tocar la base',async()=>{
  let calls=0;const spy=(f,a)=>{calls++;return rpc(f,a)};
  const s=svc(R1,ON,spy);
  for(const [b,reason] of [[{code:'MAL'},'code'],[{requestId:'x'},'request'],[{name:''},'name'],[{name:'   '},'name'],[{name:'x'.repeat(41)},'name'],
    [{name:42},'name'],[{contact:'x'.repeat(121)},'contact']]){
    const r=await s.join({code:C1,requestId:randomUUID(),name:'Ana',...b});assert.deepEqual([r.status,r.reason],[422,reason]);
  }
  assert.equal(calls,0);
  for(const t of ['no-es-correo@','12','abc'])assert.equal((await join({contact:t})).reason,'contact');
  assert.equal((await svc('x').join({code:C1,requestId:randomUUID(),name:'Ana'})).reason,'restaurant');
});
await ok('tope: 300 altas por local y día; pasado el tope, 429 y el QR sigue sirviendo',async()=>{
  await db.query(`insert into public.club_qr_members(restaurant_id,name,request_id) select $1,'Relleno',gen_random_uuid() from generate_series(1,300-$2::int)`,[R1,await count()]);
  const r=await join();assert.deepEqual([r.status,r.reason],[429,'busy']);
  await db.query(`update public.club_qr_members set created_at=now()-interval '2 days' where name='Relleno'`);
  assert.equal((await join()).status,201);
});
await ok('salir del club con el código: se borran el miembro y su consentimiento',async()=>{
  const r=await join({name:'Gil',contact:'gil@example.invalid',consent:true});const before=(await logs()).length;
  assert.equal(await rpc('club_qr_forget',{p_restaurant:R2,p_member_code:r.code}),false);
  assert.equal(await rpc('club_qr_forget',{p_restaurant:R1,p_member_code:r.code.toLowerCase()}),true);
  assert.equal((await db.query(`select count(*)::int c from public.club_qr_members where member_code=$1`,[r.code])).rows[0].c,0);
  assert.equal((await logs()).length,before-1);
});
await ok('solo service_role: authenticated y anon no leen la tabla ni llaman a las funciones',async()=>{
  for(const role of ['authenticated','anon']){
    await assert.rejects(db.exec(`reset role; set role ${role}; select count(*) from public.club_qr_members`),/permission denied/);
    await assert.rejects(db.exec(`reset role; set role ${role}; select public.club_qr_join('${R1}','${C1}','${randomUUID()}','x','',false,'v')`),/permission denied/);
    await assert.rejects(db.exec(`reset role; set role ${role}; select public.club_qr_forget('${R1}','AAAAAAAAAAAA')`),/permission denied/);
  }
  await db.exec('reset role; set role service_role');
  assert.equal((await db.query(`select public.club_qr_join($1,$2,$3,'Srv','',false,'v') r`,[R1,C1,randomUUID()])).rows[0].r.joined,true);
  await db.exec('reset role');
});
await ok('dormida: sin CLUB_ALTA_QR_TEST, con otro valor o en Producción, 404 y ni se llama a la base',async()=>{
  assert.equal(clubJoinEnabled({}),false);assert.equal(clubJoinEnabled({CLUB_ALTA_QR_TEST:'true',VERCEL_ENV:'preview'}),false);
  assert.equal(clubJoinEnabled({CLUB_ALTA_QR_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(clubJoinEnabled(ON),true);
  for(const env of [{},{CLUB_ALTA_QR_TEST:'1',VERCEL_ENV:'production'}]){
    let calls=0;const r=await svc(R1,env,(f,a)=>{calls++;return rpc(f,a)}).join({code:C1,requestId:randomUUID(),name:'Ana'});
    assert.deepEqual([r.status,r.reason,calls],[404,'club-alta',0]);
  }
});
await ok('sin la candidata aplicada: 503 «unavailable», sin romper nada',async()=>{
  const r=await svc(R1,ON,async()=>{throw new Error('function public.club_qr_join does not exist')}).join({code:C1,requestId:randomUUID(),name:'Ana'});
  assert.deepEqual([r.status,r.reason],[503,'unavailable']);
});
await ok('ruta POST /api/quotes: apagada, el salto responde igual que hoy y club-join da 404; encendida, ofrece y da de alta con no-store',async()=>{
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(body,envs={})=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  H.setRpcFactory(()=>rpc);
  const qrOn={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',RESTAURANT_QR_TEST:'1'};
  const before=await count();
  /* apagado: la respuesta del salto es exactamente la de hoy (sin «club») y club-join no existe */
  const off=await call({restaurantId:R1,action:'qr',code:C1},qrOn);
  assert.deepEqual(Object.keys(off).sort(),['cache','destination','label','ok','projectId','status','url']);
  assert.equal((await call({restaurantId:R1,action:'club-join',code:C1,requestId:randomUUID(),name:'Ana'},qrOn)).status,404);
  /* sin el QR encendido tampoco: 404 qr */
  assert.equal((await call({restaurantId:R1,action:'club-join',code:C1,requestId:randomUUID(),name:'Ana'},{...ON,COMMERCE_ENABLED:'1'})).reason,'qr');
  /* en Producción, ni con todo puesto */
  const prod={COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:R1,VERCEL_ENV:'production',RESTAURANT_QR_TEST:'1',CLUB_ALTA_QR_TEST:'1'};
  assert.equal((await call({restaurantId:R1,action:'qr',code:C1},prod)).club,undefined);
  assert.notEqual((await call({restaurantId:R1,action:'club-join',code:C1,requestId:randomUUID(),name:'Ana'},prod)).ok,true);
  assert.equal(await count(),before);
  const on={...qrOn,CLUB_ALTA_QR_TEST:'1'};
  assert.deepEqual((await call({restaurantId:R1,action:'qr',code:C1},on)).club,{join:true});
  assert.deepEqual((await call({restaurantId:R1,action:'qr',code:C1b},on)).club,{join:true});   /* mesa retirada: el papel sigue sirviendo */
  const requestId=randomUUID();
  const a=await call({restaurantId:R1,action:'club-join',code:C1,requestId,name:'Hugo',contact:'hugo@example.invalid',consent:false},on);
  const b=await call({restaurantId:R1,action:'club-join',code:C1,requestId,name:'Hugo',contact:'hugo@example.invalid',consent:false},on);
  assert.deepEqual([a.status,a.joined,a.cache],[201,true,'no-store']);assert.deepEqual([b.status,b.repeat,b.code],[200,true,a.code]);
  assert.equal(await count(),before+1);
  assert.equal(JSON.stringify(a).includes('hugo@'),false);
});
console.log(`m06-alta-qr-pg: ${n}/${n} PASS`);

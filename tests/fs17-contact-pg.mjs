/* FS17 en el servidor: formulario de contacto → buzón del restaurante (Postgres, PGlite). node tests/fs17-contact-pg.mjs */
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {contactService,senderHash} from '../server/contact.mjs';
import * as H from '../server/commerce-http.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const R1='11111111-2222-4333-8444-555555555555',R3='33333333-4444-4555-8666-777777777777';
const U={owner:'aaaaaaaa-0000-4000-8000-000000000001',att:'aaaaaaaa-0000-4000-8000-000000000002',k:'aaaaaaaa-0000-4000-8000-000000000003'};
const {db,rpc}=await pgSandbox();
for(const [k,id] of Object.entries(U))await db.query(`insert into auth.users(id,email) values ($1,$2)`,[id,k+'@example.invalid']);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const id of [R1,R3])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,U.owner]);
await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[R1]);
await db.query(`insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,'*','attention'),($1,$3,'centro','kitchen')`,[R1,U.att,U.k]);
const S=contactService({rpc,restaurantId:R1});
const MSG={subject:'alergenos',message:'¿El arroz lleva marisco? Soy alérgico.',name:'Cliente ficticio',reply:'ficticio@example.invalid',consent:true};

await ok('mensaje válido llega al buzón; sin consentimiento o corto → 422 con detalle',async()=>{
  const r=await S.submit(MSG,{sender:'a'});assert.equal(r.status,201);assert.ok(r.id);
  const bad=await S.submit({...MSG,consent:false,message:'corto'},{sender:'a'});
  assert.equal(bad.status,422);assert.deepEqual(Object.keys(bad.errors).sort(),['consent','message']);
  const l=await S.list();assert.equal(l.length,1);assert.equal(l[0].message,MSG.message);assert.equal(l[0].read,false);
});

await ok('límite: 3 por remitente cada 10 min; otro remitente no se ve afectado',async()=>{
  await S.submit(MSG,{sender:'a'});await S.submit(MSG,{sender:'a'});
  assert.equal((await S.submit(MSG,{sender:'a'})).status,429);
  assert.equal((await S.submit(MSG,{sender:'b'})).status,201);
  await db.query(`update public.contact_messages set created_at=created_at-interval '11 minutes' where sender_hash='a'`);
  assert.equal((await S.submit(MSG,{sender:'a'})).status,201);
});

await ok('robots (campo trampa) no se guardan; restaurante sin publicar → 404',async()=>{
  const before=(await S.list()).length;
  assert.equal((await S.submit({...MSG,website:'http://spam.invalid'},{sender:'c'})).id,null);
  assert.equal((await S.list()).length,before);
  assert.equal((await contactService({rpc,restaurantId:R3}).submit(MSG,{sender:'a'})).reason,'not-published');
});

await ok('leer, no leer y borrar; id ajeno o mal formado → 404',async()=>{
  const [m]=await S.list();
  assert.equal((await S.mark(m.id,true)).ok,true);assert.equal((await S.list()).find(x=>x.id===m.id).read,true);
  assert.equal((await S.mark(m.id,false)).ok,true);assert.equal((await S.list()).find(x=>x.id===m.id).read,false);
  assert.equal((await S.remove(m.id)).ok,true);assert.equal((await S.remove(m.id)).status,404);
  assert.equal((await contactService({rpc,restaurantId:R3}).mark((await S.list())[0].id,true)).status,404);
  assert.equal((await S.mark('x',true)).status,404);
});

await ok('la IP no se guarda: solo una huella; borrado automático a los 180 días',async()=>{
  const h1=senderHash('203.0.113.7','s'),h2=senderHash('203.0.113.7','otro');
  assert.notEqual(h1,h2);assert.equal(h1.includes('203'),false);
  const cols=(await db.query(`select column_name from information_schema.columns where table_name='contact_messages'`)).rows.map(r=>r.column_name);
  assert.equal(cols.some(c=>/ip|addr/.test(c)),false);
  await db.query(`update public.contact_messages set created_at=now()-interval '181 days' where sender_hash='b'`);
  assert.equal((await rpc('contact_purge',{})),1);
});

await ok('ruta /api/contact: envío público; buzón solo dueño/encargado/atención; cocina no; tablas cerradas',async()=>{
  H.setRpcFactory(()=>rpc);H.setUserResolver(async a=>({'Bearer owner':{id:U.owner},'Bearer att':{id:U.att},'Bearer k':{id:U.k}})[a]||null);
  const call=async(body,headers={},envs={COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'})=>{const keep={...process.env};Object.assign(process.env,envs);
    const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};
    await H.contact(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({restaurantId:R1,action:'send',...MSG},{},{})).status,503);
  assert.equal((await call({restaurantId:R1,action:'send',...MSG},{'x-forwarded-for':'198.51.100.9'})).status,201);
  assert.equal((await call({restaurantId:R1,action:'inbox'})).status,401);
  assert.equal((await call({restaurantId:R1,action:'inbox'},{authorization:'Bearer k'})).status,403);
  assert.ok((await call({restaurantId:R1,action:'inbox'},{authorization:'Bearer att'})).messages.length>=1);
  assert.equal((await call({restaurantId:R1,action:'inbox'},{authorization:'Bearer owner'})).status,200);
  assert.deepEqual((await db.query(`select table_name from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_name='contact_messages'`)).rows,[]);
  assert.equal((await db.query(`select has_function_privilege('anon','public.contact_submit(uuid,text,jsonb,integer,integer)','execute') e`)).rows[0].e,false);
});

console.log(`PASS FS17 · contacto al buzón del restaurante (Postgres) · ${n}/${n}`);

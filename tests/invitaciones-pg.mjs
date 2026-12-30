/* C33 · La invitación en un enlace, contra Postgres real (PGlite, todas las migraciones + la candidata), con su servicio. Datos ficticios. Sin avisos.
     node tests/invitaciones-pg.mjs */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {celebraciones,ACTIONS} from '../server/celebraciones.mjs';
import {contentFrom,replyFrom,summary,isDay} from '../commerce/invitacion.mjs';
import {inviteUrl} from '../studio-invitaciones.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const {db,rpc}=await pgSandbox();await db.exec(await readFile(new URL('../supabase/candidates/restaurant_invitations.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);await db.exec('alter table public.restaurant_projects disable trigger user');
for(const [id,who] of [[R1,OWNER],[R2,OTHER]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
const admin=()=>db.exec('reset role'),as=(who,anon=false)=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":${anon}}',false)`);
const own=async(who,name,args,anon)=>{await as(who,anon);try{return await rpc('restaurant_invitation_'+name,args)}finally{await admin()}},server=async(name,args)=>{await db.exec('reset role; set role service_role');try{return await rpc(name,args)}finally{await admin()}};
const call=(r,action,body={})=>celebraciones({rpc:server},r,{action,...body}),K=c=>c.repeat(32),day=async k=>(await db.query(`select (public.restaurant_invitation_today()+$1::int)::text d`,[k])).rows[0].d;
const D30=await day(30),D20=await day(20),C=contentFrom({title:'Bodas de plata',hosts:'Nuria y Tomás',time:'14:00',place:'El jardín',look:'jardin'}),yes=(key,x={})=>call(R1,'invitacionResponder',{invitation:id,key,name:'Marta',coming:true,extra:1,...x});let id;
const row=async()=>(await own(OWNER,'list',{p_project:R1})).find(x=>x.id===id);

await ok('reglas: sin casilla no hay alergias; quien no viene no lleva a nadie; lo raro se rechaza',()=>{
  assert.equal(replyFrom({name:'A',coming:true,diet:'gluten'}).field,'consent');assert.equal(replyFrom({name:'A',coming:true,extra:13}).field,'extra');assert.equal(replyFrom({name:'A',coming:true,extra:1.5}).field,'extra');assert.equal(replyFrom({name:' ',coming:true}).field,'name');assert.equal(replyFrom({name:'A',coming:'sí'}).field,'coming');
  assert.deepEqual(replyFrom({name:'A',coming:false,extra:5,diet:'gluten'}).reply,{name:'A',coming:false,extra:0,diet:'',consent:false});
  const c=contentFrom({title:'x',time:'25:00',look:'playa',brand:'red',secreto:'no',capacity:9});assert.deepEqual([c.time,c.look,c.brand,'secreto' in c,'capacity' in c],['','comedor',null,false,false]);
  assert.equal(isDay('2026-02-30'),false);assert.equal(isDay('2028-02-29'),true);assert.deepEqual((({people,yes,no})=>[people,yes,no])(summary([{coming:true,extra:2},{coming:false,extra:0},{coming:true,extra:0}])),[4,2,1]);assert.equal(inviteUrl('https://x',R1,'i'),`https://x/invitacion.html?r=${R1}&i=i`)});
await ok('el dueño la guarda; otro dueño, un anónimo y la tabla a pelo, no',async()=>{
  const a={p_project:R1,p_content:C,p_event:D30,p_closes:D20,p_capacity:5};id=(await own(OWNER,'save',a)).id;assert.ok(id);assert.equal(await own(OTHER,'save',a),null);assert.equal(await own(OWNER,'save',a,true),null);assert.equal(await own(OTHER,'list',{p_project:R1}),null);assert.equal(await own(OTHER,'manage',{p_project:R2,p_id:id,p_what:'delete'}),null);
  for(const t of ['restaurant_invitations','restaurant_invitation_replies']){await as(OWNER);await assert.rejects(()=>db.query('select * from public.'+t),/permission denied/);await admin()}
  await as(OWNER);await assert.rejects(()=>rpc('restaurant_invitation_get',{p_restaurant:R1,p_id:id}),/permission denied/);await admin()});
await ok('fechas y aforo imposibles no se guardan',async()=>{const s=x=>own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20,...x});assert.equal((await s({p_closes:await day(31)})).error,'date');assert.equal((await s({p_event:await day(-1),p_closes:await day(-2)})).error,'date');assert.equal((await s({p_capacity:0})).error,'capacity');assert.equal((await s({p_content:{title:' '}})).error,'content')});
await ok('con el enlace se ve la invitación, no quién viene ni cuánto cabe; otro local no la ve',async()=>{
  const r=await call(R1,'invitacionVer',{invitation:id});assert.deepEqual(Object.keys(r).sort(),['closes','event','invitation','mine','ok','open','status']);assert.equal(r.invitation.title,'Bodas de plata');assert.equal(r.event,D30);assert.equal(r.open,true);assert.equal(r.mine,null);
  assert.equal((await call(R2,'invitacionVer',{invitation:id})).status,404);assert.equal((await call(R1,'invitacionVer',{invitation:"x' or 1=1"})).status,404)});
await ok('contestar, volver y ver lo suyo; de la llave solo queda la huella; las alergias, con permiso',async()=>{
  assert.equal((await yes(K('a'),{diet:'frutos secos'})).field,'consent');assert.equal((await yes(K('a'),{diet:'frutos secos',consent:true})).status,200);const r=await call(R1,'invitacionVer',{invitation:id,key:K('a')});assert.deepEqual(r.mine,{name:'Marta',coming:true,extra:1,diet:'frutos secos'});
  assert.equal((await call(R1,'invitacionVer',{invitation:id,key:K('z')})).mine,null);const q=(await db.query('select * from public.restaurant_invitation_replies')).rows[0];assert.equal(q.key_hash,createHash('sha256').update(K('a')).digest('hex'));assert.ok(q.diet_consent_at);assert.ok(!JSON.stringify(q).includes(K('a')));assert.equal((await yes('corta')).field,'key')});
await ok('la base también exige el permiso, aunque el servidor fallase',async()=>{const r=await server('restaurant_invitation_reply',{p_restaurant:R1,p_id:id,p_key_hash:'f'.repeat(64),p_name:'X',p_coming:true,p_extra:0,p_diet:'gluten',p_consent:false});assert.equal(r.error,'consent')});
await ok('el aforo cuenta acompañantes, y cambiar lo propio no se cuenta dos veces',async()=>{
  assert.equal((await yes(K('b'),{name:'Luis',extra:3})).reason,'full');assert.equal((await yes(K('b'),{name:'Luis',extra:2})).status,200);assert.equal((await yes(K('a'),{extra:1})).status,200);assert.equal((await yes(K('a'),{extra:2})).status,409);
  assert.equal((await yes(K('c'),{name:'Ana',coming:false,extra:0})).status,200);const r=await row();assert.deepEqual([summary(r.replies).people,summary(r.replies).no,r.capacity],[5,1,5])});
await ok('quitar las alergias al cambiar la respuesta las borra de verdad',async()=>{const q=(await db.query(`select diet,diet_consent_at from public.restaurant_invitation_replies where name='Marta'`)).rows[0];assert.deepEqual([q.diet,q.diet_consent_at],['',null])});
await ok('cerrada o fuera de plazo no admite respuestas, pero sí borrar la propia',async()=>{
  await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'close'});assert.equal((await yes(K('a'))).status,410);assert.equal((await call(R1,'invitacionVer',{invitation:id})).open,false);await call(R1,'invitacionBorrar',{invitation:id,key:K('a')});assert.equal((await row()).replies.length,2);
  await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'reopen'});await db.query('update public.restaurant_invitations set closes_on=$2 where id=$1',[id,await day(-1)]);assert.equal((await yes(K('a'))).status,410);await db.query('update public.restaurant_invitations set closes_on=$2 where id=$1',[id,await day(0)]);assert.equal((await yes(K('a'))).status,200)});
await ok('el dueño quita una respuesta; la de otra invitación, no',async()=>{const r=(await row()).replies[0],i2=(await own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20})).id;await own(OWNER,'manage',{p_project:R1,p_id:i2,p_what:'reply',p_reply:r.id});assert.equal((await row()).replies.length,3);await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'reply',p_reply:r.id});assert.equal((await row()).replies.length,2)});
await ok('a los 30 días las respuestas se borran y el enlace deja de abrir',async()=>{const count=async()=>(await db.query('select count(*)::int c from public.restaurant_invitation_replies')).rows[0].c;
  await db.query('update public.restaurant_invitations set event_on=$2,closes_on=$2 where id=$1',[id,await day(-30)]);assert.equal((await call(R1,'invitacionVer',{invitation:id})).status,200);assert.equal(await count(),2);
  await db.query('update public.restaurant_invitations set event_on=$2,closes_on=$2 where id=$1',[id,await day(-31)]);assert.equal((await call(R1,'invitacionVer',{invitation:id})).status,404);assert.equal(await count(),0)});
await ok('borrar la invitación borra sus respuestas',async()=>{const i=(await own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20})).id;await call(R1,'invitacionResponder',{invitation:i,key:K('a'),name:'M',coming:true,extra:0});await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'delete'});assert.equal((await db.query('select count(*)::int c from public.restaurant_invitation_replies')).rows[0].c,0)});
await ok('las tres acciones están en la lista del servidor',()=>{for(const a of ['invitacionVer','invitacionResponder','invitacionBorrar'])assert.ok(ACTIONS.includes(a))});
console.log(`invitaciones-pg: ${n} comprobaciones`);process.exit(0);

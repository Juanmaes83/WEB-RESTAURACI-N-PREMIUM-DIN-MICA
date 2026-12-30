/* C38 · los socios del QR suman visitas: servidor y candidata club_qr_visits.sql contra Postgres en memoria (PGlite). Datos INVENTADOS.
   node tests/socios-qr.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {sellosService,sellosStatus,sociosForget,sociosEnabled,makeCode,readCode} from '../server/sellos.mjs';
import {clubJoinService} from '../server/customers.mjs';
import {visitDays} from '../commerce/sellos.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)};
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',SECRET='secreto-de-prueba',ON={SELLOS_TEST:'1',CLUB_ALTA_QR_TEST:'1'};
const OWNER='aaaaaaaa-0000-4000-8000-000000000001',CU=i=>`bbbbbbbb-0000-4000-8000-0000000000${String(i).padStart(2,'0')}`,DAY=864e5;
let clock=Date.parse('2026-06-01T12:00:00Z');const now=()=>clock;
const {db,rpc}=await pgSandbox(),sql=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8');
for(const f of ['restaurant_qr_codes.sql','club_qr_join.sql','club_qr_visits.sql'])await db.exec(await sql(f));
await db.query(`insert into auth.users(id,email) values ($1,'owner@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const config={brand:{name:'Casa Ficticia',accent:'#8a2433'},dishes:[{id:'p1',name:'Arroz',price:'12 €'}],modules:{sellos:{enabled:true,goal:5,prize:'un postre de la casa',prizeEn:'a homemade dessert',since:'2020-01-01'},storefront:{locations:[{id:'centro',timezone:'Europe/Madrid'}]}}};
const QR={};for(const r of [R1,R2]){const s=JSON.stringify(projectModel.normalize({config}));
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[r,OWNER,s]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[r,s]);
  QR[r]=(await db.query(`insert into public.restaurant_qr_codes(project_id,label) values ($1,'Mesa 1') returning code`,[r])).rows[0].code}
const client=async i=>{await db.query(`insert into auth.users(id,email) values ($1,$2)`,[CU(i),`c${i}@example.invalid`]);await db.query(`insert into public.customers(restaurant_id,user_id,name,email) values ($1,$2,'Ana Ficticia',$3)`,[R1,CU(i),`c${i}@example.invalid`]);return {id:CU(i)}};
const join=async(name='Hugo Ficticio',r=R1,contact='')=>(await clubJoinService({rpc,restaurantId:r,env:ON}).join({code:QR[r],requestId:randomUUID(),name,contact})).code;
const S=(r=R1,env=ON,f=rpc)=>sellosService({rpc:f,restaurantId:r,secret:SECRET,env,now}),boss=(roles={'*':'owner'},org=R1)=>({kind:'staff',userId:OWNER,orgId:org,roles,mfaAt:null});
const shown=async m=>(await S().socio(m)).code,visits=async(m,k)=>{for(let j=0;j<k;j++){clock+=DAY;assert.equal((await S().stamp(boss(),await shown(m))).added,true)}};
const count=async q=>(await db.query(q)).rows[0].c;

await ok('dormida: hacen falta las dos llaves; en Producción no hay nada y no se toca la base',async()=>{
  const calls=[],spy=async f=>{calls.push(f);return null};
  for(const env of [{},{SELLOS_TEST:'1',VERCEL_ENV:'production',CLUB_ALTA_QR_TEST:'1'}]){const s=S(R1,env,spy);assert.deepEqual([(await s.socio('A'.repeat(12))).status,(await s.link({id:CU(1)},'A'.repeat(12))).status,(await sociosForget({rpc:spy,restaurantId:R1,code:'A'.repeat(12),env})).status],[404,404,404])}
  assert.deepEqual(calls,[]);assert.equal(sociosEnabled({SELLOS_TEST:'1'},R1),false);assert.equal((await S(R1,{SELLOS_TEST:'1'}).socio('A'.repeat(12))).reason,'socios');
  assert.equal('socios' in await sellosStatus({rpc,restaurantId:R1,env:{SELLOS_TEST:'1'}}),false);assert.equal((await sellosStatus({rpc,restaurantId:R1,env:ON})).socios,true)});
await ok('el código del socio lleva otra firma: no se confunde con el de una cuenta y los juegos no lo aceptan',()=>{
  const o={secret:SECRET,restaurantId:R1,userId:CU(1),now:clock},m=makeCode({...o,kind:'M'}),r=x=>readCode({secret:SECRET,restaurantId:R1,now:clock,...x});
  assert.match(m,/^M[A-Z2-7]{58}$/);assert.equal(r({code:m,socios:true}).kind,'M');assert.equal(r({code:m}).ok,false);assert.equal(r({code:'S'+m.slice(1),socios:true}).ok,false);assert.equal(r({code:'M'+makeCode(o).slice(1),socios:true}).ok,false)});
await ok('un socio sin cuenta ve subir sus visitas: una por día, con su fecha',async()=>{
  const m=await join(),a=await S().socio(m);assert.deepEqual([a.ok,a.name,a.card.stamps,a.card.goal,a.visits],[true,'Hugo Ficticio',0,5,[]]);
  const c=await shown(m),two=await Promise.all([S().stamp(boss(),c),S().stamp(boss(),c)]);assert.equal(two.filter(x=>x.added).length,1);assert.equal(two[0].name,'Hugo','el local solo ve el nombre de pila');
  clock+=DAY;await S().stamp(boss(),await shown(m));const b=await S().socio(m.toLowerCase());assert.deepEqual([b.card.stamps,b.visits],[2,['2026-06-01','2026-06-02']])});
await ok('premio: uno por código, sin saldo negativo, y las visitas gastadas dejan la tabla',async()=>{
  const m=await join();await visits(m,4);assert.equal((await S().redeem(boss(),await shown(m))).status,409);await visits(m,3);
  const c=await shown(m),r=await Promise.all([S().redeem(boss(),c),S().redeem(boss(),c)]);assert.equal(r.filter(x=>x.redeemed).length,1);const v=await S().socio(m);assert.deepEqual([v.card.stamps,v.visits.length],[2,2])});
await ok('caducan a los 12 meses, como los demás',async()=>{const m=await join();await visits(m,2);clock+=366*DAY;assert.deepEqual([(await S().socio(m)).card.stamps,(await S().socio(m)).visits],[0,[]])});
await ok('código de otro local, inventado o de alguien que se fue: no enseña nada',async()=>{
  const m=await join('Eva',R2);assert.equal((await S().socio(m)).reason,'no-member');for(const x of ['',null,{},'F'.repeat(12),"' or 1=1 --"])assert.equal((await S().socio(x)).ok,false);
  const mine=await join(),c=await shown(mine);assert.equal((await S(R2).stamp(boss({'*':'owner'},R2),c)).reason,'code');assert.equal((await S().stamp(boss({'*':'kitchen'}),c)).status,403);
  assert.deepEqual([(await sociosForget({rpc,restaurantId:R1,code:mine,env:ON})).gone,(await sociosForget({rpc,restaurantId:R1,code:mine,env:ON})).gone],[true,false]);assert.equal((await S().stamp(boss(),c)).reason,'no-member')});
await ok('pasar a la cuenta: las visitas se suman, el mismo día no cuenta dos veces y se avisa del total',async()=>{
  const u=await client(1),m=await join();await visits(m,2);const acc=async()=>(await S().mine(u));
  await S().stamp(boss(),(await acc()).code);assert.equal((await acc()).card.stamps,1,'hoy, sellado también en la cuenta');
  const r=await S().link(u,m);assert.deepEqual([r.ok,r.visits,r.repeat],[true,2,false]);const a=await acc();assert.deepEqual([a.card.stamps,a.visits.length],[2,2]);
  assert.deepEqual([(await S().link(u,m)).repeat,(await acc()).card.stamps],[true,2]);assert.equal(await count(`select count(*)::int c from public.club_qr_moves v join public.club_qr_members m on m.id=v.member_id where m.user_id is not null`),0)});
await ok('un socio ya unido no se puede unir a otra cuenta, y su código no enseña nada de la primera',async()=>{
  const u=await client(2),v=await client(3),m=await join();await visits(m,1);const old=await shown(m);await S().link(u,m);
  assert.equal((await S().link(v,m)).status,409);assert.deepEqual(await S().socio(m),{status:200,ok:true,linked:true});assert.equal((await S().link(null,m)).status,401);assert.equal((await S().link({id:CU(9)},m)).reason,'no-profile');
  clock+=1000;assert.equal((await S().read(boss(),old)).card.stamps,1,'un código abierto antes de unir lleva a la cuenta');assert.equal(await rpc('club_qr_put',{p_restaurant:R1,p_member:(await db.query(`select id from public.club_qr_members where member_code=$1`,[m])).rows[0].id,p_move:{kind:'earn',event:'dia:2030-01-01',points:1}}),false)});
await ok('con un premio ya gastado, unir no lo devuelve',async()=>{const u=await client(4),m=await join();await visits(m,6);await S().redeem(boss(),await shown(m));await S().link(u,m);const a=await S().mine(u);assert.deepEqual([a.card.stamps,a.card.rewards],[1,0])});
await ok('al borrar la cuenta se borran sus fichas de socio, con su nombre y su contacto',async()=>{
  const u=await client(5),m=await join('Leo',R1,'leo@example.invalid');await S().link(u,m);await db.query(`delete from public.customers where user_id=$1`,[u.id]);assert.equal(await count(`select count(*)::int c from public.club_qr_members where name='Leo'`),0)});
await ok('nadie más que el servidor puede llamar a estas funciones ni leer la tabla',async()=>{
  for(const role of ['anon','authenticated']){for(const f of ['club_qr_member(uuid,text,uuid)','club_qr_moves(uuid,uuid)','club_qr_put(uuid,uuid,jsonb)','club_qr_redeem(uuid,uuid,text,integer)','club_qr_link(uuid,text,uuid)'])assert.equal((await db.query(`select has_function_privilege($1,$2,'execute') c`,[role,'public.'+f])).rows[0].c,false,f);
    assert.equal((await db.query(`select has_table_privilege($1,'public.club_qr_moves','select') c`,[role])).rows[0].c,false)}});
await ok('las fechas salen del libro: lo gastado no se enseña',()=>assert.deepEqual(visitDays([{kind:'earn',event:'dia:2026-01-02',points:1,at:'2026-01-02'},{kind:'earn',event:'dia:2026-01-01',points:1,at:'2026-01-01'},{kind:'redeem',event:'canje:x',points:-1,at:'2026-01-03'}]),['2026-01-02']));
console.log(`socios-qr: ${n} en verde`);

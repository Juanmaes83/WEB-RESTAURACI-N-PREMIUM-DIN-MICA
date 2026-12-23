/* Servicios en desarrollo · demanda medida solo con clic o contacto consentido (23/12/2026).
   Candidata food_studio_service_demand.sql sobre las migraciones reales (PGlite) y ruta POST /api/quotes
   (servicios-status, servicio-interes). Dormida salvo SERVICIOS_TEST y nunca en Producción. Datos ficticios, sin red.
     node tests/servicios-demanda-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import * as H from '../server/commerce-http.mjs';
import {SERVICES} from '../commerce/servicios-catalogo.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',NIL='00000000-0000-4000-8000-000000000000';
const {db,rpc}=await pgSandbox();
await db.exec(await readFile(new URL('../supabase/candidates/food_studio_service_demand.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);
await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[R1,OWNER]);
const rows=async()=>(await db.query(`select service,kind,user_id,project_id,note,consent_at is not null as consent from public.food_studio_service_demand order by created_at,id`)).rows;
const as=async(role)=>db.exec(`reset role; set role ${role}`);
const admin=async()=>db.exec(`reset role`);

await ok('base: clic sin datos de nadie; contacto con usuario y consentimiento; uno por usuario y servicio',async()=>{
  await admin();
  assert.equal((await rpc('service_demand_add',{p_service:'reserva-online',p_kind:'clic'})).status,201);
  assert.equal((await rpc('service_demand_add',{p_service:'reserva-online',p_kind:'contacto',p_user:OWNER,p_project:R1,p_note:'  Para grupos  '})).status,201);
  assert.equal((await rpc('service_demand_add',{p_service:'reserva-online',p_kind:'contacto',p_user:OWNER})).status,201,'repetir actualiza');
  assert.equal((await rpc('service_demand_add',{p_service:'reserva-online',p_kind:'contacto'})).status,422,'contacto sin usuario');
  const r=await rows();
  assert.deepEqual(r.map(x=>[x.kind,x.user_id,x.project_id,x.note,x.consent]),
    [['clic',null,null,null,false],['contacto',OWNER,R1,'Para grupos',true]]);
  await assert.rejects(db.query(`insert into public.food_studio_service_demand(service,kind,user_id) values ('reserva-online','clic',$1)`,[OWNER]),/shape/);
  await assert.rejects(db.query(`insert into public.food_studio_service_demand(service,kind) values ('Reserva Online!','clic')`),/check/);
  await assert.rejects(db.query(`insert into public.food_studio_service_demand(service,kind,user_id,consent_at,note) values ('video-platos','contacto',$1,now(),repeat('x',501))`,[OTHER]),/check/);
});

await ok('base: los contactos de más de 180 días se borran solos; los clics se quedan',async()=>{
  await admin();
  await db.query(`insert into public.food_studio_service_demand(service,kind,user_id,consent_at,created_at) values ('video-platos','contacto',$1,now(),now()-interval '181 days')`,[OTHER]);
  await db.query(`insert into public.food_studio_service_demand(service,kind,created_at) values ('video-platos','clic',now()-interval '400 days')`);
  await rpc('service_demand_add',{p_service:'video-platos',p_kind:'clic'});
  const r=(await rows()).filter(x=>x.service==='video-platos');
  assert.deepEqual(r.map(x=>x.kind),['clic','clic']);
});

await ok('base: ni anon ni authenticated leen, escriben ni llaman a las funciones; el resumen cuenta por servicio',async()=>{
  for(const role of ['anon','authenticated']){
    await as(role);
    await assert.rejects(db.query(`select * from public.food_studio_service_demand`),/permission denied/);
    await assert.rejects(db.query(`insert into public.food_studio_service_demand(service,kind) values ('video-platos','clic')`),/permission denied/);
    await assert.rejects(db.query(`select public.service_demand_add('video-platos','clic')`),/permission denied/);
    await assert.rejects(db.query(`select * from public.service_demand_summary()`),/permission denied/);
  }
  await as('service_role');
  const s=(await db.query(`select service,clics::int,contactos::int from public.service_demand_summary()`)).rows;
  assert.deepEqual(s,[{service:'video-platos',clics:2,contactos:0},{service:'reserva-online',clics:1,contactos:1}]);
  await admin();
});

const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
const KEYS=['COMMERCE_ENABLED','VERCEL_ENV','SERVICIOS_TEST'];
async function call(body,{extra={SERVICIOS_TEST:'1'},auth}={}){
  const keep={...process.env};for(const k of KEYS)delete process.env[k];
  Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',...extra});const r=res();
  await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:auth?{authorization:auth}:{}}),r);
  for(const k of KEYS)if(k in keep)process.env[k]=keep[k];else delete process.env[k];
  return {status:r.statusCode,...JSON.parse(r.body)};
}
H.setRpcFactory(()=>rpc);
H.setUserResolver(async a=>a==='Bearer dueno'?{id:OWNER}:a==='Bearer otro'?{id:OTHER}:null);

await ok('ruta: servicios-status sigue a SERVICIOS_TEST; en Producción, cerrada aunque esté puesto',async()=>{
  assert.deepEqual(await call({restaurantId:NIL,action:'servicios-status'}),{status:200,ok:true,enabled:true});
  assert.equal((await call({restaurantId:NIL,action:'servicios-status'},{extra:{}})).enabled,false);
  const prod=await call({restaurantId:NIL,action:'servicios-status'},{extra:{SERVICIOS_TEST:'1',VERCEL_ENV:'production'}});
  assert.notEqual(prod.enabled,true);
});

await ok('ruta: clic anónimo 201; contacto exige sesión (401) y consentimiento (422); el local solo si es del dueño',async()=>{
  await admin();await db.query(`delete from public.food_studio_service_demand`);
  for(const s of SERVICES)assert.equal((await call({restaurantId:NIL,action:'servicio-interes',service:s.id,kind:'clic'})).status,201);
  assert.equal((await call({restaurantId:NIL,action:'servicio-interes',service:'otra-cosa',kind:'clic'})).status,422);
  assert.equal((await call({restaurantId:NIL,action:'servicio-interes',service:'reserva-online'})).status,422,'sin tipo');
  assert.equal((await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:true})).status,401);
  assert.equal((await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:true},{auth:'Bearer nadie'})).status,401);
  const noConsent=await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:'sí'},{auth:'Bearer dueno'});
  assert.deepEqual([noConsent.status,noConsent.errors],[422,['consent']]);
  assert.equal((await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:true,note:'x'.repeat(501)},{auth:'Bearer dueno'})).status,422);
  assert.equal((await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:true,note:'Terraza con 12 mesas'},{auth:'Bearer dueno'})).status,201);
  assert.equal((await call({restaurantId:R1,action:'servicio-interes',service:'pedido-mesa',kind:'contacto',consent:true},{auth:'Bearer otro'})).status,201);
  const c=(await rows()).filter(x=>x.kind==='contacto').map(x=>[x.user_id,x.project_id,x.note]);
  assert.deepEqual(c,[[OWNER,R1,'Terraza con 12 mesas'],[OTHER,null,null]],'el local de otro no se guarda');
  assert.equal((await rows()).filter(x=>x.kind==='clic').length,SERVICES.length);
});

await ok('ruta dormida: sin SERVICIOS_TEST o en Producción no se guarda nada',async()=>{
  const before=(await rows()).length;
  for(const extra of [{},{SERVICIOS_TEST:'1',VERCEL_ENV:'production'}]){
    const r=await call({restaurantId:NIL,action:'servicio-interes',service:'video-platos',kind:'clic'},{extra});
    assert.equal(r.ok,false);assert.ok([404,503].includes(r.status));
  }
  assert.equal((await rows()).length,before);
});

console.log(`servicios-demanda-pg: ${n}/${n}`);

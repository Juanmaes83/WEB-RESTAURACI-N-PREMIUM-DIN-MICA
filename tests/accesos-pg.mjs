/* Todo conectado (29/12/2026) · el servidor: qué servicios tiene listos un local. Postgres en memoria, funciones de verdad, datos FICTICIOS.
     node tests/accesos-pg.mjs */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {accesos,accesosEnabled,SERVICES} from '../server/accesos.mjs';
import * as H from '../server/commerce-http.mjs';
const model=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',A='11111111-2222-4333-8444-555555555555',B='22222222-3333-4444-8555-666666666666',C='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_waitlist.sql','restaurant_reservations.sql','restaurant_reservations_public.sql'])await db.exec(await readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const LLENO=model.normalize({config:{brand:{name:'Local ficticio'},dishes:[{id:'d1',name:'Arroz ficticio',price:'18 €'}],modules:{cellar:{enabled:true,wines:[{id:'v1',name:'Viña',type:'tinto',bottle:'24 €',glass:'4 €'}]}}}}),VACIO=model.normalize({config:{brand:{name:'Local vacío'},dishes:[]}});
for(const [id,s] of [[A,LLENO],[B,VACIO],[C,LLENO]])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3)`,[id,OWNER,s]);
for(const [id,s] of [[A,LLENO],[B,VACIO]])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2)`,[id,s]);
const TODO=Object.fromEntries(['ACCESOS','RESERVAS_PUBLICAS','TIENDA','CONFIGURADOR','WAITLIST','SUMILLER','CELEBRACIONES','CARNE'].map(k=>[k+'_TEST','1'])),ve=async(id,env=TODO)=>{const r=await accesos({rpc,restaurantId:id,env});return {...r,por:Object.fromEntries((r.services||[]).map(s=>[s.id,s.ready?true:s.why]))}};
const abre=async(id,open)=>{await db.query(`insert into public.restaurant_waitlist_settings(project_id,open,grace_minutes,max_party) values ($1,$2,5,6) on conflict (project_id) do update set open=excluded.open`,[id,open]);await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot,max_party,days_ahead) values ($1,$2,array['13:30','21:00'],2,6,30) on conflict (project_id) do update set open=excluded.open`,[id,open])};

await ok('dormido: apagado no dice nada, y en Producción solo cuenta la lista del local',async()=>{
  assert.deepEqual(await accesos({rpc,restaurantId:A,env:{}}),{status:200,ok:true,enabled:false});
  assert.equal(accesosEnabled({ACCESOS_TEST:'1',VERCEL_ENV:'production'},A),false);
  const lista={VERCEL_ENV:'production',MODULES_BY_RESTAURANT:A+':accesos'};assert.equal(accesosEnabled(lista,A),true);assert.equal(accesosEnabled(lista,B),false);
});
await ok('sin local o sin publicar, dice el motivo en todos',async()=>{
  assert.deepEqual([...new Set(Object.values((await ve('00000000-0000-4000-8000-000000000000')).por))],['local']);assert.deepEqual([...new Set(Object.values((await ve(C)).por))],['publicar']);assert.equal((await ve(C)).services.length,SERVICES.length);
});
await ok('cerrado: con el módulo encendido pero la puerta cerrada, no se ofrece',async()=>{const p=(await ve(A)).por;assert.equal(p.reservar,'cerrado');assert.equal(p.espera,'cerrado');assert.equal(p.pedir,true);assert.equal(p.sumiller,true);assert.equal(p.club,true)});
await ok('abierto: reservar y la espera salen listos; mirar no apunta ni reserva a nadie',async()=>{
  await abre(A,true);for(let i=0;i<3;i++){const p=(await ve(A)).por;assert.equal(p.reservar,true);assert.equal(p.espera,true)}
  for(const t of ['restaurant_waitlist','restaurant_reservations'])assert.equal((await db.query(`select count(*)::int c from public.${t}`)).rows[0].c,0,t);
});
await ok('sin preparar: sin carta, sin bodega, sin fiesta y sin plantilla dice cuál falta',async()=>{const p=(await ve(B)).por;assert.deepEqual([p.pedir,p.plato,p.sumiller,p.fiesta],['carta','plantilla','bodega','fiesta'])});
await ok('un módulo apagado no se ofrece aunque el local lo tenga preparado',async()=>{const p=(await ve(A,{ACCESOS_TEST:'1'})).por;assert.deepEqual(['reservar','pedir','plato','espera','jugar','sumiller','fiesta','club'].map(k=>p[k]),Array(8).fill('modulo'))});
await ok('sin las tablas dice «base»; si no se puede leer la publicación, un 503 y no una lista inventada',async()=>{
  const roto=async(f,a)=>{if(f!=='site_publication')throw new Error('no existe');return rpc(f,a)},r=await accesos({rpc:roto,restaurantId:A,env:TODO});assert.deepEqual(r.services.filter(s=>['reservar','espera'].includes(s.id)).map(s=>s.why),['base','base']);
  const caido=await accesos({rpc:async()=>{throw new Error('caída')},restaurantId:A,env:TODO});assert.deepEqual([caido.status,caido.ok],[503,false]);
});
await ok('la ruta de verdad contesta lo mismo, y no da datos del local ni de clientes',async()=>{
  Object.assign(process.env,TODO,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});H.setRpcFactory(()=>rpc);
  const res={setHeader(){},end(b){this.body=b}};await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:A,action:'accesos-status'}))]),{method:'POST',headers:{}}),res);
  const d=JSON.parse(res.body);assert.equal(d.enabled,true);assert.equal(d.services.length,SERVICES.length);for(const s of d.services)assert.deepEqual(Object.keys(s).filter(k=>!['id','ready','why'].includes(k)),[]);
});
console.log(`accesos-pg: ${n} pruebas`);await db.close?.();process.exit(0);

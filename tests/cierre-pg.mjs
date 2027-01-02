/* F24 · cerrar el turno: las reglas (puras), la base candidata (Postgres en memoria), el servidor y la puerta.  node tests/cierre-pg.mjs — datos ficticios */
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';import {opciones,falta,decisiones} from '../commerce/cierre.mjs';import {cierreService,cierreEnabled} from '../server/cierre.mjs';
import * as http from '../server/commerce-http.mjs';
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
await ok('qué se puede decidir de cada cosa, y qué falta',()=>{
  assert.deepEqual(opciones('pedido'),['hecho','luego']);assert.deepEqual(opciones('reserva',{status:'seated'}),['vino','luego']);assert.deepEqual(opciones('espera',{status:'waiting'}),['no','luego']);assert.deepEqual(opciones('otra'),[]);
  assert.equal(falta('pedido',{},null),'decidir');assert.equal(falta('pedido',{},{to:'vino'}),'decidir');assert.equal(falta('pedido',{},{to:'luego',why:'  '}),'nota');assert.equal(falta('pedido',{},{to:'luego',why:'Llamar'}),'');assert.equal(falta('tarea',{evidence:true},{to:'hecho'}),'nota');assert.equal(falta('tarea',{evidence:false},{to:'hecho'}),'');
  for(const x of [null,[{kind:'x',id:'1',to:'hecho'}],[{kind:'pedido',id:'1',to:'borrar'}],[{kind:'pedido',id:1,to:'hecho'}]])assert.equal(decisiones(x),null);
});
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',U=i=>'aaaaaaaa-0000-4000-8000-00000000000'+i,O=U(1),E=U(2),K=U(3),C1=U(4),X=U(6),{db,rpc}=await pgSandbox(),q=async(s,a)=>(await db.query(s,a)).rows,leer=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8');
for(const id of [O,E,K,C1,X])await q('insert into auth.users(id,email) values ($1,$2)',[id,id.slice(-1)+'@example.invalid']);
await db.exec('alter table public.restaurant_projects disable trigger user;alter table public.orders drop constraint orders_quote_id_fkey');for(const [r,o] of [[R1,O],[R2,X]])await q(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[r,o]);
for(const [u,l,p] of [[E,'*','manager'],[K,'*','kitchen'],[C1,'centro','manager']])await q('insert into public.staff_roles(restaurant_id,user_id,location_id,role) values ($1,$2,$3,$4)',[R1,u,l,p]);
/* viernes 15 de enero de 2027, 00:40 en Madrid: el turno es el del jueves 14 */
let T='2027-01-14T23:40:00Z',entran=0;const sv=(r=R1)=>cierreService({rpc,restaurantId:r,now:()=>Date.parse(T),sites:[{id:'centro',timezone:'Europe/Madrid'}],ingest:async()=>{entran++}}),S=sv(),dueno={id:O};
await ok('sin su tabla, «no está disponible»; nunca «cerrado»',async()=>{assert.equal((await S.lee(dueno)).status,503);assert.equal((await S.cierra(dueno,[])).status,503)});
for(const f of ['restaurant_qr_codes','restaurant_table_calls','restaurant_reservations','restaurant_waitlist','restaurant_shift_close'])await db.exec(await leer(f+'.sql'));
const pedido=async(ref,at,o={})=>{const id=crypto.randomUUID();await q(`insert into public.orders(id,restaurant_id,ref,quote_id,amount_minor,currency,expires_at) values ($1,$2,$3,$4,1000,'EUR',now()+interval '1 day')`,[id,o.r||R1,ref,crypto.randomUUID()]);
  await q(`insert into public.kitchen_orders(order_id,restaurant_id,location_id,ref,mode,status,promised_at,business_date,lines,contact,total_minor,currency,address) values ($1,$2,$3,$4,$5,$6,$7,'2027-01-14',$8,'{"name":"Cliente Secreto","phone":"600"}',1000,'EUR',$9)`,[id,o.r||R1,o.loc||'centro',ref,o.mode||'pickup',o.status||'ready',at,JSON.stringify(o.lines||[{name:'Paella',qty:2}]),o.mesa?JSON.stringify({mesa:o.mesa}):null]);return id};
const reserva=async(guest,day,time,status='confirmed',r=R1)=>{const [x]=await q(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest,status) values ($1,'phone',$2,$3,4,$4,$5) returning id`,[r,day,time,guest,status==='pending'?'pending':'confirmed']);if(status==='seated')await q(`update public.restaurant_reservations set status='seated' where id=$1`,[x.id]);return String(x.id)};
const estado=async id=>(await q('select status from public.restaurant_reservations where id=$1',[id]))[0].status;
await q(`insert into public.restaurant_qr_codes(code,project_id,label,destination) values ('0123456789abcdef',$1,'Mesa 7','mesa')`,[R1]);
await q(`update public.restaurant_projects set snapshot=$2 where id=$1`,[R1,JSON.stringify({modules:{operations:{tasks:[{id:'gas',shift:'cierre',label:'Gas cerrado',owner:'Cocina',evidence:true},{id:'luz',shift:'cierre',label:'Luces',owner:'Sala'},{id:'puerta',shift:'cierre',label:'Puerta',owner:'Sala'},{id:'abre',shift:'apertura',label:'Abrir',owner:'Sala'}],runs:{'2027-01-14:cierre':{puerta:{at:'x',note:''}}}}}})]);
const P={tarde:await pedido('A-1','2027-01-14T21:00:00Z',{mesa:'Mesa 2',lines:[{name:'Paella',qty:2},{name:'Pan',qty:1},{name:'Agua',qty:1},{name:'Café',qty:3}]}),reparto:await pedido('A-2','2027-01-14T22:30:00Z',{mode:'delivery',status:'preparing'}),ayer:await pedido('A-0','2027-01-13T20:00:00Z'),manana:await pedido('A-9','2027-01-15T12:00:00Z',{status:'pending'}),hecho:await pedido('A-8','2027-01-14T20:00:00Z',{status:'picked_up'}),ajeno:await pedido('B-1','2027-01-14T20:00:00Z',{r:R2})};
const V={vino:await reserva('Ana','2027-01-14','21:30'),no:await reserva('Luis','2027-01-14','22:00'),duda:await reserva('Eva','2027-01-14','21:00','pending'),mesa:await reserva('Sol','2027-01-14','22:30','seated'),comida:await reserva('Día 15','2027-01-15','14:00'),ajena:await reserva('Otra','2027-01-14','21:00','confirmed',R2)};
await q(`insert into public.restaurant_table_calls(code,project_id,kind) values ('0123456789abcdef',$1,'cuenta')`,[R1]);
await q(`insert into public.restaurant_waitlist(project_id,client_key,guest,party) values ($1,'0123456789abcdef0','Iris',2)`,[R1]);
let v;
await ok('se ve lo que sigue abierto: lo de esta noche y lo de días pasados. Ni lo de mañana, ni lo hecho, ni lo de otro local',async()=>{
  v=await S.lee(dueno);assert.equal(v.status,200,JSON.stringify(v));assert.equal(v.day,'2027-01-14','a las 00:40 sigue siendo el turno de ayer');assert.ok(entran>0,'los recién cobrados también entran');
  assert.deepEqual(v.abierto.pedido.map(x=>x.ref),['A-0','A-1','A-2']);assert.deepEqual(v.abierto.reserva.map(x=>x.guest),['Eva','Ana','Luis','Sol']);assert.deepEqual(v.abierto.aviso.map(x=>[x.kind,x.table]),[['cuenta','Mesa 7']]);assert.deepEqual(v.abierto.espera.map(x=>x.guest),['Iris']);
  assert.deepEqual(v.abierto.tarea.map(x=>[x.id,x.evidence]),[['gas',true],['luz',false]],'la puerta ya se marcó en «Turnos»');assert.equal(v.ultimo,null);
  const a=v.abierto.pedido[1];assert.equal(a.mesa,'Mesa 2');assert.deepEqual([a.lines.length,a.mas],[3,1]);/* los identificadores son al azar y pueden llevar un «600» dentro */assert.doesNotMatch(JSON.stringify(v).replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g,''),/Secreto|600|1000/,'sin contacto ni importes');
});
await ok('lo que toca más tarde hoy no estorba, pero se cuenta',async()=>{T='2027-01-14T16:00:00Z';const t=await S.lee(dueno);assert.deepEqual(t.abierto.pedido.map(x=>x.ref),['A-0']);assert.deepEqual(t.abierto.reserva.map(x=>x.guest),['Sol']);assert.deepEqual(t.luego,{pedido:2,reserva:3});T='2027-01-14T23:40:00Z'});
const d=(kind,id,to,why)=>({kind,id,to,why}),todo=()=>[d('pedido',P.tarde,'hecho'),d('pedido',P.reparto,'hecho'),d('pedido',P.ayer,'luego','Llamar al cliente'),d('reserva',V.vino,'vino'),d('reserva',V.no,'no'),d('reserva',V.duda,'no'),d('reserva',V.mesa,'vino'),d('aviso',v.abierto.aviso[0].id,'hecho'),d('espera',v.abierto.espera[0].id,'no'),d('tarea','gas','hecho','Llave cerrada'),d('tarea','luz','luego','Cambiar la bombilla')];
await ok('si falta una sola decisión no se cierra, no cambia nada y dice cuál',async()=>{
  for(let i=0;i<11;i++){const l=todo(),[x]=l.splice(i,1),r=await S.cierra(dueno,l);assert.equal(r.status,409);assert.equal(r.reason,'open');assert.deepEqual(r.falta.map(f=>f.kind+f.id),[x.kind+x.id])}
  for(const [i,m] of [[2,d('pedido',P.ayer,'luego','  ')],[6,d('reserva',V.mesa,'no')],[8,d('espera',v.abierto.espera[0].id,'vino')],[9,d('tarea','gas','hecho')]]){const l=todo();l[i]=m;assert.equal((await S.cierra(dueno,l)).status,409,JSON.stringify(m))}
  assert.equal((await q('select count(*)::int n from public.restaurant_shift_closes'))[0].n,0);assert.equal(await estado(V.vino),'confirmed');assert.equal((await q(`select status from public.kitchen_orders where order_id=$1`,[P.tarde]))[0].status,'ready');
});
await ok('todo decidido: cada cosa queda en su sitio, con su historial, y el cierre guarda lo que se deja',async()=>{
  const r=await S.cierra({id:E},todo());assert.equal(r.status,200,JSON.stringify(r));assert.deepEqual(r.decided,{aviso:1,espera:1,pedido:2,reserva:4});
  const s=Object.fromEntries((await q('select ref,status from public.kitchen_orders')).map(x=>[x.ref,x.status]));assert.deepEqual(s,{'A-1':'picked_up','A-2':'delivered','A-0':'ready','A-9':'pending','A-8':'picked_up','B-1':'ready'});
  assert.deepEqual(await Promise.all([V.vino,V.no,V.duda,V.mesa,V.comida,V.ajena].map(estado)),['completed','no-show','cancelled','completed','confirmed','confirmed']);
  assert.deepEqual((await q('select status from public.restaurant_reservation_events where reservation_id=$1 order by id',[V.vino])).map(x=>x.status),['confirmed','seated','completed']);
  assert.equal((await q(`select count(*)::int n from public.kitchen_events where status in ('picked_up','delivered') and actor=$1`,[E]))[0].n,2);assert.equal((await q('select status from public.restaurant_waitlist'))[0].status,'left');
  assert.equal(r.ultimo.day,'2027-01-14');assert.deepEqual(r.ultimo.carried,[{kind:'pedido',id:P.ayer,why:'Llamar al cliente'},{kind:'tarea',id:'luz',why:'Cambiar la bombilla',label:'Luces'}]);assert.deepEqual(r.hechas,{'2027-01-14':{gas:'Llave cerrada'}});
  assert.deepEqual(r.abierto.pedido.map(x=>x.ref),['A-0']);assert.deepEqual(r.abierto.tarea.map(x=>x.id),['luz']);assert.doesNotMatch(JSON.stringify(await q('select * from public.restaurant_shift_closes')),/Ana|Luis|Secreto/,'sin nombres de clientes');
});
await ok('si entra algo mientras se cierra, la base lo ve y no cierra a medias',async()=>{
  const l=[d('pedido',P.ayer,'hecho'),d('tarea','luz','hecho')],real=rpc,nuevo=await reserva('Tarde','2027-01-15','00:15');
  const r=await S.cierra(dueno,l);assert.equal(r.status,409);assert.deepEqual(r.falta,[{kind:'reserva',id:nuevo}]);assert.ok(r.abierto.reserva.some(x=>x.id===nuevo));assert.equal((await q(`select status from public.kitchen_orders where ref='A-0'`))[0].status,'ready');
  assert.equal((await S.cierra(dueno,[...l,d('reserva',nuevo,'vino')])).status,200);assert.equal((await q('select count(*)::int n from public.restaurant_shift_closes'))[0].n,2);
  /* la misma decisión otra vez, o de algo que ya resolvió otra persona: no pasa nada */
  const z=await S.cierra(dueno,[d('pedido',P.ayer,'hecho'),d('reserva',V.ajena,'no')]);assert.equal(z.status,200);assert.equal(await estado(V.ajena),'confirmed','lo de otro local no se toca');
});
await ok('dueño y encargado; cocina no, otro local tampoco; el encargado de una sede ve los pedidos de la suya',async()=>{
  for(const u of [{id:K},{id:X}]){assert.equal((await S.lee(u)).status,403);assert.equal((await S.cierra(u,[])).status,403)}assert.equal((await S.lee(null)).status,401);
  await pedido('A-5','2027-01-14T22:00:00Z');await pedido('A-6','2027-01-14T22:00:00Z',{loc:'playa'});assert.deepEqual((await S.lee({id:C1})).abierto.pedido.map(x=>x.ref),['A-5']);assert.deepEqual((await S.lee(dueno)).abierto.pedido.map(x=>x.ref),['A-5','A-6']);
});
await ok('el navegador no llega a la tabla ni a las funciones',async()=>{for(const r of ['anon','authenticated']){await db.exec('set role '+r);await assert.rejects(q('select * from public.restaurant_shift_closes'));await assert.rejects(q(`select public.shift_open($1,'*','UTC',now())`,[R1]));await assert.rejects(q(`select public.shift_close($1,'*','UTC',null,'[]','{}','[]',now())`,[R1]));await db.exec('reset role')}});
await ok('dormido: sin su llave no hay ruta ni aviso, y en Producción solo el local de la lista',()=>{
  assert.equal(cierreEnabled({},R1),false);assert.equal(cierreEnabled({CIERRE_TURNO_TEST:'1'},R1),true);assert.equal(cierreEnabled({CIERRE_TURNO_TEST:'1',VERCEL_ENV:'production'},R1),false);
  assert.equal(cierreEnabled({VERCEL_ENV:'production',MODULES_BY_RESTAURANT:R1+':cierre-turno'},R1),true);assert.equal(typeof http.kitchen,'function');
});
console.log(`cierre: ${n} en verde`);process.exit(0);

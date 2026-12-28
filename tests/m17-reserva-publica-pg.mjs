/* M17 · reserva pública desde la web: candidatas restaurant_reservations.sql + restaurant_reservations_public.sql sobre
   las migraciones reales (PGlite), servicio y ruta POST /api/quotes (reservaSlots, reservaBook, reservaLookup).
   Datos ficticios. Sin avisos, sin cobros, sin texto legal.
     node tests/m17-reserva-publica-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {reservasPublicasService,reservasPublicasEnabled,parseContact} from '../server/reservas-publicas.mjs';
import * as H from '../server/commerce-http.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666',R3='33333333-4444-4555-8666-777777777777';
const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_reservations.sql','restaurant_reservations_public.sql','restaurant_ticket.sql'])
  await db.exec(await readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER],[R3,OWNER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id]);
const as=async(who,anon=false)=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":${anon}}',false)`);
const admin=async()=>db.exec(`reset role`);
/* fechas relativas a hoy en Madrid, como la base */
const madrid=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());
const day=k=>{const d=new Date(madrid()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)};
const key=i=>('clave-reserva-web-'+i).padEnd(24,'x');
/* el servidor llama a las funciones con su propia clave (aquí, sin rol de sesión) */
const s=reservasPublicasService({rpc:async(name,args)=>{await admin();return rpc(name,args)}});
const book=(o={})=>s.book(o.r||R1,{key:key(o.k??'a'),day:o.day||day(3),time:o.time||'20:30',party:o.party??2,guest:o.guest??'Ana',
  contact:o.contact??'+34 600 000 001',consent:o.consent??true});
const settings=async(o)=>{await as(OWNER);
  await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot,max_party,days_ahead) values ($1,$2,$3,$4,$5,$6)
    on conflict (project_id) do update set open=excluded.open,slots=excluded.slots,per_slot=excluded.per_slot,max_party=excluded.max_party,days_ahead=excluded.days_ahead`,
    [R1,o.open??true,o.slots||['13:30','14:00','20:30','21:00','21:30','22:00','23:30','00:00','00:30','01:00'],o.per_slot??2,o.max_party??6,o.days_ahead??30]);
  await admin()};
const count=async(sql='')=>{await admin();return (await db.query(`select count(*)::int c from public.restaurant_reservations where project_id=$1 ${sql}`,[R1])).rows[0].c};
const avail=async(d)=>Object.fromEntries((await s.slots(R1,{day:d})).slots.map(x=>[x.time,x.available]));

await ok('PGlite entiende la hora de Madrid (la base decide qué día es hoy)',async()=>{
  await admin();
  assert.equal((await db.query(`select (now() at time zone 'Europe/Madrid')::date::text d`)).rows[0].d,madrid());
});
await ok('cerrada por defecto: sin ajustes nadie pide mesa; un local sin publicar no existe',async()=>{
  await admin();
  assert.equal((await book()).reason,'closed');
  assert.equal((await s.slots(R1,{day:day(3)})).reason,'closed');
  assert.equal((await s.book(R3,{key:key('a'),day:day(3),time:'20:30',party:2,guest:'Ana',contact:'600000001',consent:true})).status,404);
  assert.equal((await s.slots(R3,{day:day(3)})).status,404);
});
await ok('el dueño abre las franjas con cupo; por defecto, cupo prudente de 2, grupo de 6 y 30 días; otro dueño no toca las ajenas',async()=>{
  await as(OWNER);
  const d=(await db.query(`insert into public.restaurant_reservation_settings(project_id) values ($1) returning open,slots,per_slot,max_party,days_ahead`,[R1])).rows[0];
  assert.deepEqual(d,{open:false,slots:['13:30','14:00','14:30','20:30','21:00','21:30'],per_slot:2,max_party:6,days_ahead:30});
  await assert.rejects(db.query(`update public.restaurant_reservation_settings set slots=array['25:00'] where project_id=$1`,[R1]),/check/);
  await assert.rejects(db.query(`update public.restaurant_reservation_settings set per_slot=0 where project_id=$1`,[R1]),/check/);
  await as(OTHER);
  assert.equal((await db.query(`update public.restaurant_reservation_settings set open=true returning 1`)).rows.length,0);
  await assert.rejects(db.query(`insert into public.restaurant_reservation_settings(project_id,open) values ($1,true) on conflict (project_id) do update set open=true`,[R1]),/row-level security/);
  await settings({});
});
let A;
await ok('pedir mesa: nace PENDIENTE en el libro, canal web, sin mesa y sin contacto en el libro; historial de la base',async()=>{
  A=await book();
  assert.equal(A.status,201);assert.match(A.reservation.ref,/^R-[0-9A-F]{8}$/);
  assert.deepEqual({...A.reservation,ref:0},{ref:0,day:day(3),time:'20:30',party:2,guest:'Ana',status:'pending'});
  assert.equal(/600\D*000|contact/i.test(JSON.stringify(A)),false);     /* la respuesta nunca devuelve el contacto; la referencia, al azar, puede llevar un 600 */
  await admin();
  const r=(await db.query(`select channel,table_label,notes,status from public.restaurant_reservations where ref=$1`,[A.reservation.ref])).rows[0];
  assert.deepEqual(r,{channel:'web',table_label:'',notes:'',status:'pending'});
  const q=(await db.query(`select contact_kind,contact,consent_scope,consent_at is not null c from public.restaurant_reservation_requests`)).rows[0];
  assert.deepEqual(q,{contact_kind:'phone',contact:'+34600000001',consent_scope:'aviso-de-esta-reserva',c:true});
  assert.deepEqual((await db.query(`select e.status from public.restaurant_reservation_events e join public.restaurant_reservations r on r.id=e.reservation_id where r.ref=$1`,[A.reservation.ref])).rows.map(x=>x.status),['pending']);
});
await ok('idempotente: reintentar o doble clic con la misma clave devuelve la misma reserva, aunque cambien los datos',async()=>{
  const again=await book({guest:'Ana otra vez',party:4,time:'21:00'});
  assert.equal(again.status,200);assert.equal(again.reservation.ref,A.reservation.ref);assert.equal(again.reservation.guest,'Ana');
  const both=await Promise.all([book({k:'doble'}),book({k:'doble'})]);
  assert.deepEqual(both.map(x=>x.status).sort(),[200,201]);assert.equal(both[0].reservation.ref,both[1].reservation.ref);
  assert.equal(await count(),2);
  assert.equal((await s.lookup(R1,{key:key('a')})).reservation.ref,A.reservation.ref);
  assert.equal((await s.lookup(R1,{key:key('nadie')})).status,404);
  assert.equal((await s.lookup(R2,{key:key('a')})).status,404);           /* la clave es de su local */
});
await ok('cupo lleno: con 2 reservas activas que coinciden, la franja se cierra; otras franjas siguen libres; el teléfono también cuenta',async()=>{
  /* hay 2 a las 20:30 del día 3 (Ana y «doble»): cupo 2 lleno */
  const full=await book({k:'tercera',guest:'Luis'});assert.deepEqual([full.status,full.reason],[409,'full']);
  const a=await avail(day(3));
  assert.equal(a['20:30'],false);assert.equal(a['21:00'],false);assert.equal(a['21:30'],false);   /* coinciden dentro de los 90 min */
  assert.equal(a['22:00'],true);assert.equal(a['13:30'],true);
  assert.equal((await book({k:'tercera',guest:'Luis',time:'22:00'})).status,201);
  await as(OWNER);                                                        /* una reserva por teléfono ocupa cupo igual */
  await db.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest) values ($1,'phone',$2,'13:30',2,'Tel')`,[R1,day(3)]);
  await db.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest) values ($1,'phone',$2,'14:00',2,'Tel 2')`,[R1,day(3)]);
  assert.equal((await avail(day(3)))['13:30'],false);
  assert.equal((await book({k:'cuarta',time:'14:00'})).reason,'full');
});
await ok('solape de 90 minutos con cupo 1: 20:30 cierra 19:30–21:30 y deja libres las 22:00 y las 19:00; cancelar libera',async()=>{
  await settings({per_slot:1,slots:['19:00','19:30','20:30','21:00','21:30','22:00']});
  const d=day(5);
  const first=await book({k:'s1',day:d,time:'20:30'});assert.equal(first.status,201);
  assert.deepEqual(await avail(d),{'19:00':true,'19:30':false,'20:30':false,'21:00':false,'21:30':false,'22:00':true});
  assert.equal((await book({k:'s2',day:d,time:'21:00'})).reason,'full');
  assert.equal((await book({k:'s3',day:d,time:'19:00'})).status,201);     /* acaba justo a las 20:30 */
  await as(OWNER);await db.query(`update public.restaurant_reservations set status='cancelled' where ref=$1`,[first.reservation.ref]);
  assert.equal((await avail(d))['21:00'],true);
  assert.equal((await book({k:'s2',day:d,time:'21:00'})).status,201);
});
await ok('medianoche: la de las 23:30 cuenta para la 00:30 del día siguiente; la 01:00 queda libre',async()=>{
  await settings({per_slot:1,slots:['23:30','00:00','00:30','01:00']});
  assert.equal((await book({k:'m1',day:day(7),time:'23:30'})).status,201);
  const next=await avail(day(8));
  assert.deepEqual(next,{'00:00':false,'00:30':false,'01:00':true,'23:30':true});
  assert.equal((await book({k:'m2',day:day(8),time:'00:30'})).reason,'full');
  assert.equal((await book({k:'m3',day:day(8),time:'01:00'})).status,201);
  /* y al revés: una a las 00:30 cierra las 23:30 de la víspera */
  assert.equal((await book({k:'m4',day:day(10),time:'00:30'})).status,201);
  assert.equal((await avail(day(9)))['23:30'],false);
});
await ok('dos clientes a la vez por la última plaza: solo entra uno',async()=>{
  await settings({per_slot:1,slots:['20:30']});
  const r=await Promise.all([book({k:'c1',day:day(12),guest:'Uno'}),book({k:'c2',day:day(12),guest:'Dos'})]);
  assert.deepEqual(r.map(x=>x.status).sort(),[201,409]);
  assert.equal(await count(`and day='${day(12)}'`),1);
});
await ok('entradas que no valen: sin consentimiento, contacto raro, grupo grande, franja no abierta, día fuera de plazo, hora pasada',async()=>{
  await settings({per_slot:2,max_party:6,days_ahead:30,slots:['00:00','20:30']});
  const bad=async(o,reason)=>{const r=await book({k:'malo-'+reason,...o});assert.equal(r.reason,reason,JSON.stringify([o,r]));assert.ok(r.status>=400)};
  await bad({consent:false},'consent');await bad({consent:'true'},'consent');
  await bad({contact:''},'contact');await bad({contact:'12345'},'contact');await bad({contact:'ana@'},'contact');
  await bad({party:7},'party');await bad({party:0},'party');await bad({guest:'  '},'guest');
  await bad({time:'21:15'},'slot');await bad({time:'25:00'},'slot');
  await bad({day:day(-1)},'day');await bad({day:day(31)},'day');await bad({day:'mañana'},'day');
  if(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}).format(new Date())!=='00')
    await bad({day:day(0),time:'00:00'},'past');
  assert.equal((await s.book(R1,{key:'corta',day:day(3),time:'20:30',party:2,guest:'X',contact:'600000001',consent:true})).reason,'key');
  assert.deepEqual(parseContact(' Ana@Example.org '),{kind:'email',value:'ana@example.org'});
  assert.deepEqual(parseContact('(+34) 600-00.00 01'),{kind:'phone',value:'+34600000001'});
  assert.equal(parseContact('llámame'),null);
  assert.equal(await count(`and guest like 'malo%'`),0);
});
await ok('el contacto: lo ve solo el dueño; se borra cuando la reserva termina (queda la fecha del consentimiento)',async()=>{
  await as(OWNER);
  assert.ok((await db.query(`select count(*)::int c from public.restaurant_reservation_requests where contact is not null`)).rows[0].c>0);
  await db.query(`update public.restaurant_reservations set status='confirmed' where ref=$1`,[A.reservation.ref]);
  assert.equal((await s.lookup(R1,{key:key('a')})).reservation.status,'confirmed');   /* el cliente lo ve al volver */
  await as(OWNER);
  const q=()=>db.query(`select q.contact,q.contact_kind,q.erased_at is not null erased,q.consent_at is not null consent from public.restaurant_reservation_requests q
    join public.restaurant_reservations r on r.id=q.reservation_id where r.ref=$1`,[A.reservation.ref]).then(x=>x.rows[0]);
  assert.deepEqual(await q(),{contact:'+34600000001',contact_kind:'phone',erased:false,consent:true});
  await db.query(`update public.restaurant_reservations set status='seated' where ref=$1`,[A.reservation.ref]);
  await db.query(`update public.restaurant_reservations set status='completed' where ref=$1`,[A.reservation.ref]);
  assert.deepEqual(await q(),{contact:null,contact_kind:null,erased:true,consent:true});
  await as(OTHER);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservation_requests`)).rows[0].c,0);
  await as(OWNER,true);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservation_requests`)).rows[0].c,0);
  await as(OWNER);
  await assert.rejects(db.query(`update public.restaurant_reservation_requests set contact='otro@example.org'`),/permission denied/);
  await assert.rejects(db.query(`insert into public.restaurant_reservation_requests(reservation_id,project_id,client_key,consent_at) values (1,$1,$2,now())`,[R1,key('x')]),/permission denied/);
  await admin();
});
await ok('las funciones de la web solo las llama el servidor: ni anónimo ni sesión de dueño',async()=>{
  for(const role of ['anon','authenticated']){
    await db.exec(`reset role; set role ${role}`);
    await assert.rejects(db.query(`select public.restaurant_reservation_slots($1,$2)`,[R1,day(3)]),/permission denied/);
    await assert.rejects(db.query(`select public.restaurant_reservation_book($1,$2,$3,'20:30',2,'X','phone','600000001',true)`,[R1,key('z'),day(3)]),/permission denied/);
    await assert.rejects(db.query(`select public.restaurant_reservation_lookup($1,$2)`,[R1,key('a')]),/permission denied/);
  }
  await admin();
});
await ok('ruta POST /api/quotes: dormida sin RESERVAS_PUBLICAS_TEST y en Producción; encendida, 201, reintento 200 y no-store',async()=>{
  await settings({per_slot:2,slots:['20:30']});
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader(k,v){r.headers[k.toLowerCase()]=v},end(b){r.body=b}};return r};
  const call=async(body,extra={RESERVAS_PUBLICAS_TEST:'1'})=>{const keep={...process.env};delete process.env.RESERVAS_PUBLICAS_TEST;
    Object.assign(process.env,{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview',...extra});const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of ['COMMERCE_ENABLED','VERCEL_ENV','RESERVAS_PUBLICAS_TEST','ENTRADA_CUERDA_TEST'])if(k in keep)process.env[k]=keep[k];else delete process.env[k];
    return {status:r.statusCode,cache:r.headers['cache-control'],...JSON.parse(r.body)}};
  H.setRpcFactory(()=>rpc);
  const B={restaurantId:R1,action:'reservaBook',key:key('http'),day:day(14),time:'20:30',party:2,guest:'Web',contact:'web@example.org',consent:true};
  assert.deepEqual([(await call({restaurantId:R1,action:'reserva-status'},{})).enabled],[false]);
  assert.equal((await call({restaurantId:R1,action:'reserva-status'})).enabled,true);
  assert.equal((await call({restaurantId:R1,action:'reserva-status'},{RESERVAS_PUBLICAS_TEST:'1',VERCEL_ENV:'production',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:'*'})).enabled,false);
  delete process.env.COMMERCE_ALLOW_PRODUCTION;delete process.env.COMMERCE_PRODUCTION_RESTAURANTS;
  for(const extra of [{},{RESERVAS_PUBLICAS_TEST:'true'}]){
    assert.deepEqual([(await call(B,extra)).status,(await call(B,extra)).reason],[404,'reservas']);
    assert.equal((await call({...B,action:'reservaSlots'},extra)).status,404);
  }
  assert.equal(await count(`and guest='Web'`),0);
  const a=await call(B);assert.deepEqual([a.status,a.reservation.status,a.cache],[201,'pending','no-store']);
  const b=await call(B);assert.deepEqual([b.status,b.reservation.ref],[200,a.reservation.ref]);
  assert.equal(await count(`and guest='Web'`),1);
  assert.equal((await call({restaurantId:R1,action:'reservaLookup',key:key('http')})).reservation.ref,a.reservation.ref);
  assert.equal((await call({restaurantId:R1,action:'reservaSlots',day:day(14)})).slots[0].time,'20:30');
  assert.equal((await call({...B,key:key('http2'),consent:false})).status,422);
  const flags={RESERVAS_PUBLICAS_TEST:'1',ENTRADA_CUERDA_TEST:'1'};
  const cut={action:'reservaTicket',restaurantId:R1,key:B.key};
  assert.equal((await call(cut,{RESERVAS_PUBLICAS_TEST:'1',ENTRADA_CUERDA_TEST:'0'})).ok,false);
  assert.equal((await call({...cut,restaurantId:R2},flags)).ok,false);
  assert.equal((await call({...cut,expected:'booking'},flags)).status,409);
  const attend=await call({...cut,expected:'attendance'},flags);
  assert.equal(attend.ticket.status,'pending');
  assert.equal(attend.ticket.ack,'attendance');
  assert.deepEqual(await call({...cut,expected:'attendance'},flags),attend);
  await admin();
  await db.query("update restaurant_reservation_settings set ticket_mode='booking' where project_id=$1",[R1]);
  /* el aspecto sale de lo último publicado; lo que no se conoce, los objetos y lo larguísimo no pasan */
  assert.deepEqual(attend.ticket.look,{style:{}});
  const paint=async e=>{await admin();await db.query("update restaurant_preview_publications set snapshot=snapshot||$2::jsonb where project_id=$1",[R1,JSON.stringify({brand:{accent:e.accent},modules:{entrada:e.style}})])};
  await paint({accent:'#C2410C',style:{paper:'kraft',title:'x'.repeat(90),message:{a:1},hide:['nombre',7],secreto:'no',logo:false}});
  assert.deepEqual((await call(cut,flags)).ticket.look,{style:{paper:'kraft',title:'x'.repeat(48),logo:false,hide:['nombre']},accent:'#C2410C'});
  await paint({accent:'url(x)',style:'<b>'});
  assert.deepEqual((await call(cut,flags)).ticket.look,{style:{}});
  await admin();
  const second={...cut,key:key('http-new'),expected:'booking'};
  assert.equal((await call({...B,key:second.key,day:day(15)},flags)).ok,true);
  const confirmed=await call(second,flags);
  assert.equal(confirmed.ticket.status,'confirmed');
  assert.deepEqual(await call(second,flags),confirmed);
  await admin();
  await db.query("update restaurant_reservations set status='cancelled' where project_id=$1 and ref=$2",[R1,confirmed.ticket.ref]);
  assert.equal((await call(second,flags)).status,409);
  assert.equal(reservasPublicasEnabled({RESERVAS_PUBLICAS_TEST:'1',VERCEL_ENV:'production'}),false);
  assert.equal(reservasPublicasEnabled({RESERVAS_PUBLICAS_TEST:'1'}),true);
});
await ok('al borrar el local se borran sus ajustes, solicitudes y reservas',async()=>{
  await admin();await db.query(`delete from public.restaurant_projects where id=$1`,[R1]);
  for(const t of ['restaurant_reservation_settings','restaurant_reservation_requests','restaurant_reservations'])
    assert.equal((await db.query(`select count(*)::int c from public.${t}`)).rows[0].c,0,t);
});
console.log(`m17-reserva-publica-pg: ${n}/${n} PASS`);

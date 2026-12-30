/* C7 · El recordatorio de reserva: reglas, base (PGlite con las candidatas sobre las migraciones reales) y servidor. Datos ficticios. No se envía nada.
     node tests/recordatorio.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {dueLocal,reminderText,HOURS} from '../commerce/recordatorio.mjs';
import {recordatorioService,recordatorioEnabled} from '../server/recordatorio.mjs';
import {reservasPublicasService} from '../server/reservas-publicas.mjs';
import {moduleOn} from '../server/encendido.mjs';
import * as H from '../server/commerce-http.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';

await ok('la hora: el día antes a la misma hora, y nunca entre las 22:00 y las 10:00',()=>{
  assert.deepEqual(dueLocal('2027-01-08','21:00',24),{day:'2027-01-07',time:'21:00'});
  assert.deepEqual(dueLocal('2027-01-08','22:00',24),{day:'2027-01-07',time:'20:00'});
  assert.deepEqual(dueLocal('2027-01-08','00:30',24),{day:'2027-01-06',time:'20:00'});
  assert.deepEqual(dueLocal('2027-01-08','12:30',3),{day:'2027-01-07',time:'20:00'});
  assert.deepEqual(dueLocal('2027-01-08','13:00',3),{day:'2027-01-08',time:'10:00'});
  assert.deepEqual(dueLocal('2027-03-01','14:00',48),{day:'2027-02-27',time:'14:00'});
});
await ok('el mensaje: quién, dónde, cuándo y cómo cancelar, en los dos idiomas; sin contacto ni promesas',()=>{
  const m=reminderText({name:'Casa Ficticia',guest:'Ana',day:'2027-01-08',time:'21:00',party:4});
  assert.equal(m.es,'Hola Ana: te esperamos en Casa Ficticia el viernes, 8 de enero a las 21:00, 4 personas. ¿No puedes venir? Cancela la reserva en la página donde la pediste y la mesa queda libre para otros.');
  assert.match(m.en,/^Hello Ana: we look forward to seeing you at Casa Ficticia on Friday,? 8 January at 21:00, 4 guests\./);
  const x=reminderText({day:'2027-01-08',time:'21:00',party:1});assert.match(x.es,/^Hola: te esperamos en el restaurante .*, 1 persona\./);assert.match(x.en,/^Hello: .* at the restaurant .*, 1 guest\./);
});

const {db,rpc}=await pgSandbox();
for(const f of ['restaurant_reservations.sql','restaurant_reservations_public.sql','restaurant_ticket.sql','reservation_reminders.sql'])await db.exec(read('supabase/candidates/'+f));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER]]){await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,'{}'::jsonb)`,[id])}
const as=who=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`),admin=()=>db.exec('reset role');
const sql=async(q,v)=>{await admin();return (await db.query(q,v)).rows},server=async(name,args)=>{await admin();return name==='quotes_context'?null:rpc(name,args)};
const madrid=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date()),day=k=>{const d=new Date(madrid()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)},key=i=>('clave-recordatorio-'+i).padEnd(28,'x');
const ON={VERCEL_ENV:'preview',RECORDATORIO_TEST:'1',RESERVAS_PUBLICAS_TEST:'1'},S=recordatorioService({rpc:server,restaurantId:R1,env:ON}),W=reservasPublicasService({rpc:server});
await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot) values ($1,true,array['13:30','20:30','21:00','23:30'],20)`,[R1]);
let i=0;const book=async(o={})=>{const k=key(o.k??++i),r=await W.book(R1,{key:k,day:day(o.day??5),time:o.time||'21:00',party:2,guest:o.guest||'Ana',contact:o.contact||'ana@example.invalid',consent:true});assert.equal(r.ok,true,JSON.stringify(r));return {...r.reservation,key:k}};
/* el dueño, con su sesión y las reglas de la base, como hace el libro del Studio */
const move=async(ref,status)=>{await as(OWNER);await db.query(`update public.restaurant_reservations set status=$2 where ref=$1`,[ref,status]);await admin()};
const rem=async ref=>(await sql(`select m.state,m.kind,to_char(m.due_at at time zone 'Europe/Madrid','YYYY-MM-DD HH24:MI') due from public.restaurant_reservation_reminders m join public.restaurant_reservations r on r.id=m.reservation_id where r.ref=$1`,[ref]))[0]||null;
const owner={id:OWNER};

await ok('la hora de la base y la del ejemplo son la misma, también al cambiar la hora de marzo y de octubre',async()=>{
  for(const d of ['2027-01-08','2027-03-28','2027-03-29','2027-10-31','2027-11-01'])for(const t of ['00:30','09:00','12:30','13:00','13:30','21:00','22:00','23:30'])for(const x of HOURS){
    const r=(await sql(`select to_char(public.restaurant_reminder_due($1::date,$2::time,$3) at time zone 'Europe/Madrid','YYYY-MM-DD HH24:MI') v`,[d,t,x]))[0].v,l=dueLocal(d,t,x);assert.equal(r,`${l.day} ${l.time}`,`${d} ${t} ${x}`)}
});
await ok('apagado de fábrica: confirmar una reserva no prepara nada',async()=>{const p=await S.panel(owner);assert.equal(p.on,false);assert.equal(p.hours,24);assert.equal(p.simulated,true);const a=await book();await move(a.ref,'confirmed');assert.equal(await rem(a.ref),null);await S.cancel({key:a.key})});
let A;
await ok('encendido: una pendiente no tiene recordatorio; al confirmarla, sí, y solo uno',async()=>{
  assert.equal((await S.save(owner,{on:true,hours:24})).on,true);A=await book();assert.equal(await rem(A.ref),null);await move(A.ref,'confirmed');
  assert.deepEqual(await rem(A.ref),{state:'waiting',kind:'email',due:day(4)+' 21:00'});
  const p=await S.panel(owner);assert.equal(p.waiting,1);assert.equal(p.next[0].ref,A.ref);assert.equal((await sql(`select count(*)::int c from public.restaurant_reservation_reminders`))[0].c,1);
});
await ok('CANCELAR QUITA EL RECORDATORIO: si cancela el local',async()=>{await move(A.ref,'cancelled');assert.equal((await rem(A.ref)).state,'removed');const p=await S.panel(owner);assert.equal(p.waiting,0);assert.deepEqual([p.last[0].ref,p.last[0].state,p.last[0].status],[A.ref,'removed','cancelled'])});
await ok('CANCELAR QUITA EL RECORDATORIO: si cancela el cliente, con su clave; repetirlo contesta lo mismo',async()=>{
  const b=await book();await move(b.ref,'confirmed');assert.equal((await rem(b.ref)).state,'waiting');
  const r=await S.cancel({key:b.key});assert.equal(r.status,200);assert.equal(r.reservation.status,'cancelled');assert.equal((await rem(b.ref)).state,'removed');
  assert.deepEqual(await S.cancel({key:b.key}),r);assert.equal((await sql(`select contact from public.restaurant_reservation_requests q join public.restaurant_reservations r on r.id=q.reservation_id where r.ref=$1`,[b.ref]))[0].contact,null);
  assert.equal((await sql(`select count(*)::int c from public.restaurant_reservation_events e join public.restaurant_reservations r on r.id=e.reservation_id where r.ref=$1 and e.status='cancelled'`,[b.ref]))[0].c,1);
});
await ok('el cliente cancela también una pendiente; nunca la de otro, ni la de otro local, ni una ya sentada o pasada',async()=>{
  const p=await book();assert.equal((await S.cancel({key:p.key})).reservation.status,'cancelled');
  const c=await book();assert.equal((await S.cancel({key:'x'.repeat(24)})).status,404);assert.equal((await S.cancel({key:'corta'})).status,422);assert.equal((await S.cancel({key:[c.key]})).status,422);
  assert.equal((await recordatorioService({rpc:server,restaurantId:R2,env:ON}).cancel({key:c.key})).status,404);assert.equal((await W.lookup(R1,{key:c.key})).reservation.status,'pending');
  await move(c.ref,'confirmed');await move(c.ref,'seated');assert.deepEqual(await S.cancel({key:c.key}),{status:409,ok:false,reason:'inactive'});
  const old=await book();await sql(`update public.restaurant_reservations set day=$2 where ref=$1`,[old.ref,day(-1)]);assert.equal((await S.cancel({key:old.key})).reason,'inactive');
});
await ok('sentarse, terminar o no venir también lo quita',async()=>{for(const s of ['seated','no-show']){const b=await book();await move(b.ref,'confirmed');await move(b.ref,s);assert.equal((await rem(b.ref)).state,'removed',s)}});
await ok('las apuntadas a mano no dejan contacto: no hay recordatorio',async()=>{const r=(await sql(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest) values ($1,'phone',$2,'20:30',2,'Luis') returning ref`,[R1,day(6)]))[0];assert.equal(await rem(r.ref),null)});
await ok('si ya no da tiempo, no se prepara: ni tarde ni a deshora',async()=>{const b=await book({day:1,time:'13:30'});await S.save(owner,{on:true,hours:48});await move(b.ref,'confirmed');assert.equal(await rem(b.ref),null)});
await ok('cambiar el «cuándo» mueve los que esperan; apagarlo los quita; encenderlo los recupera',async()=>{
  await S.save(owner,{on:true,hours:24});const b=await book({time:'23:30',contact:'600 000 001'});await move(b.ref,'confirmed');assert.deepEqual(await rem(b.ref),{state:'waiting',kind:'phone',due:day(4)+' 20:00'});
  await S.save(owner,{on:true,hours:3});assert.equal((await rem(b.ref)).due,day(5)+' 20:30');
  const off=await S.save(owner,{on:false,hours:3});assert.equal(off.waiting,0);assert.equal((await rem(b.ref)).state,'removed');
  await S.save(owner,{on:true,hours:24});assert.deepEqual(await rem(b.ref),{state:'waiting',kind:'phone',due:day(4)+' 20:00'});
});
await ok('cuando llega la hora se apunta como simulado, una vez, y cancelar después no lo borra de la historia',async()=>{
  const b=await book();await move(b.ref,'confirmed');const past=()=>sql(`update public.restaurant_reservation_reminders set due_at=now()-interval '1 minute' where reservation_id=(select id from public.restaurant_reservations where ref=$1)`,[b.ref]);
  await past();let p=await S.panel(owner);assert.equal(p.last.find(x=>x.ref===b.ref).state,'simulated');await S.save(owner,{on:true,hours:48});await S.save(owner,{on:true,hours:24});assert.equal((await rem(b.ref)).state,'simulated');
  await S.cancel({key:b.key});assert.equal((await rem(b.ref)).state,'simulated');
  /* cancelada cuando su hora ya había pasado y nadie había abierto el Studio: habría salido, y así se cuenta */
  const c=await book();await move(c.ref,'confirmed');await sql(`update public.restaurant_reservation_reminders set due_at=now()-interval '1 minute' where state='waiting' and reservation_id=(select id from public.restaurant_reservations where ref=$1)`,[c.ref]);await move(c.ref,'cancelled');assert.equal((await rem(c.ref)).state,'simulated');
});
await ok('solo el dueño lo ve y lo cambia; ni otro dueño, ni la base desde el navegador',async()=>{
  assert.equal((await S.panel({id:OTHER})).status,403);assert.equal((await S.save({id:OTHER},{on:false,hours:24})).status,403);assert.equal((await S.panel(owner)).on,true);
  await as(OWNER);await assert.rejects(db.query('select * from public.restaurant_reservation_reminders'),/permission denied/);
  for(const q of [`select public.restaurant_reminder_panel('${R1}','${OWNER}')`,`select public.restaurant_reminder_save('${R1}','${OWNER}',true,24)`,`select public.restaurant_reminder_plan(1)`,`select public.restaurant_reservation_cancel('${R1}','${key(1)}')`])await assert.rejects(db.query(q),/permission denied/,q);await admin();
  assert.equal((await S.save(owner,{on:'si',hours:24})).status,422);assert.equal((await S.save(owner,{on:true,hours:5})).status,422);assert.equal((await S.save(owner,{on:true,hours:'24'})).status,422);
});
await ok('NO SE ENVÍA NADA: ni el servidor llama a nadie, ni la base entrega el teléfono o el correo',async()=>{
  for(const f of ['server/recordatorio.mjs','commerce/recordatorio.mjs'])assert.equal(/fetch|resend|whatsapp|https?:|sendMail|nodemailer/i.test(read(f)),false,f);
  const b=await book({contact:'secreto@example.invalid'});await move(b.ref,'confirmed');const p=await S.panel(owner);assert.ok(p.next.some(x=>x.ref===b.ref));assert.equal(/secreto|600000001|contact/.test(JSON.stringify(p)),false);assert.equal(p.simulated,true);
});
await ok('guardar el recordatorio no toca las franjas del local, ni las franjas tocan el recordatorio',async()=>{
  const get=async()=>(await sql(`select open,slots,per_slot,max_party,days_ahead,ticket_mode,remind,remind_hours from public.restaurant_reservation_settings where project_id=$1`,[R1]))[0],a=await get();
  await S.save(owner,{on:true,hours:3});assert.deepEqual(await get(),{...a,remind_hours:3});
  await as(OWNER);await db.query(`insert into public.restaurant_reservation_settings(project_id,open,slots,per_slot,max_party,days_ahead) values ($1,true,array['21:00'],2,6,30) on conflict (project_id) do update set slots=excluded.slots`,[R1]);await admin();assert.deepEqual([(await get()).remind,(await get()).remind_hours],[true,3]);
  /* un local que aún no ha abierto las reservas puede dejarlo listo, y siguen cerradas */
  const r=await recordatorioService({rpc:server,restaurantId:R2,env:ON}).save({id:OTHER},{on:true,hours:24});assert.equal(r.on,true);assert.equal((await sql(`select open from public.restaurant_reservation_settings where project_id=$1`,[R2]))[0].open,false);
});

/* las rutas de verdad */
H.setRpcFactory(()=>server);H.setUserResolver(async a=>a==='Bearer dueno'?owner:null);
const run=async(fn,body,env,auth)=>{const keep=process.env;process.env={COMMERCE_ENABLED:'1',...env};try{const r={setHeader(){},end(b){this.body=b}};await H[fn](Object.assign(Readable.from([Buffer.from(JSON.stringify({restaurantId:R1,...body}))]),{method:'POST',headers:auth?{authorization:auth}:{},socket:{}}),r);return {code:r.statusCode,...JSON.parse(r.body)}}finally{process.env=keep}};
await ok('dormido: sin su interruptor, o sin las reservas de la web, no contesta nada',async()=>{
  for(const env of [{VERCEL_ENV:'preview'},{VERCEL_ENV:'preview',RESERVAS_PUBLICAS_TEST:'1'},{VERCEL_ENV:'preview',RECORDATORIO_TEST:'1'}]){
    assert.equal((await run('quotes',{action:'recordatorio-status'},env)).enabled,false);assert.equal((await run('quotes',{action:'reservaCancel',key:key(1)},env)).code,404);
    assert.equal((await run('kitchen',{action:'recordatorio'},env,'Bearer dueno')).code,404);assert.equal((await run('kitchen',{action:'recordatorio-guardar',on:false,hours:24},env,'Bearer dueno')).code,404)}
  assert.equal((await run('quotes',{action:'recordatorio-status'},ON)).enabled,true);assert.equal((await run('kitchen',{action:'recordatorio'},ON,'Bearer dueno')).on,true);assert.equal((await run('kitchen',{action:'recordatorio'},ON)).code,401);
});
await ok('Producción: apagado aunque los dos X_TEST estén puestos; se enciende local a local y con los dos módulos',()=>{
  const P={VERCEL_ENV:'production',RECORDATORIO_TEST:'1',RESERVAS_PUBLICAS_TEST:'1'};assert.equal(recordatorioEnabled(P,R1),false);assert.equal(recordatorioEnabled({...P,MODULES_BY_RESTAURANT:`${R1}:recordatorio`},R1),false);
  const e={...P,MODULES_BY_RESTAURANT:`${R1}:recordatorio,reservas-publicas`};assert.equal(recordatorioEnabled(e,R1),true);assert.equal(recordatorioEnabled(e,R2),false);assert.equal(moduleOn('RECORDATORIO_TEST',R2,e),false);
});
console.log(`recordatorio: ${n}/${n} PASS`);process.exit(0);

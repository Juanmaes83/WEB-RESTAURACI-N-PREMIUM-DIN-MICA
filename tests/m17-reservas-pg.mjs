/* M17 · libro de reservas en la base: candidata restaurant_reservations.sql sobre las migraciones reales (PGlite).
   Datos ficticios. Sin cobros.
     node tests/m17-reservas-pg.mjs */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';
const R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const {db}=await pgSandbox();
await db.exec(await readFile(new URL('../supabase/candidates/restaurant_reservations.sql',import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user`);
for(const [id,who] of [[R1,OWNER],[R2,OTHER]])
  await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,who]);
const as=async(who,anon=false)=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":${anon}}',false)`);
const asAnon=async()=>db.exec(`reset role; set role anon; select set_config('request.jwt.claim.sub','',false)`);
const admin=async()=>db.exec(`reset role`);
const add=(o={})=>db.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,table_label,guest,notes${o.status?',status':''})
  values ($1,$2,$3,$4,$5,$6,$7,$8${o.status?',$9':''}) returning id,ref,status`,
  [o.project||R1,o.channel||'phone',o.day||'2026-12-30',o.time||'20:30',o.party??2,o.table??'Mesa 4',o.guest??'Ana',o.notes??'',...(o.status?[o.status]:[])]).then(r=>r.rows[0]);
const set=(id,status)=>db.query(`update public.restaurant_reservations set status=$2 where id=$1 returning status`,[id,status]).then(r=>r.rows[0]?.status);
const history=async id=>{await admin();return (await db.query(`select status from public.restaurant_reservation_events where reservation_id=$1 order by id`,[id])).rows.map(r=>r.status)};

let A;
await ok('el dueño apunta una reserva por teléfono: referencia y estado los pone la base, con historial',async()=>{
  await as(OWNER);A=await add();
  assert.match(A.ref,/^R-[0-9A-F]{8}$/);assert.equal(A.status,'confirmed');
  assert.deepEqual(await history(A.id),['confirmed']);
});
await ok('sin huecos dobles: la misma mesa, día y hora activa se rechaza; otra hora, otra mesa o sin mesa, sí',async()=>{
  await as(OWNER);
  await assert.rejects(add({channel:'web',guest:'Luis'}),/mesa ocupada|duplicate key|unique/);
  assert.ok(await add({time:'22:30'}));assert.ok(await add({table:'Mesa 5'}));
  assert.ok(await add({table:''}));assert.ok(await add({table:''}));     /* sin mesa asignada no choca */
});
await ok('mesa de 90 minutos: se rechaza el solape, se acepta justo al acabar, y cruza la medianoche',async()=>{
  await as(OWNER);
  await add({day:'2027-01-10',time:'20:30',table:'Mesa 9'});
  await assert.rejects(add({day:'2027-01-10',time:'21:00',table:'Mesa 9'}),/mesa ocupada.*90 minutos/);
  await assert.rejects(add({day:'2027-01-10',time:'19:30',table:'Mesa 9'}),/mesa ocupada/);
  assert.ok(await add({day:'2027-01-10',time:'22:00',table:'Mesa 9'}));     /* 20:30 + 90 min */
  assert.ok(await add({day:'2027-01-10',time:'19:00',table:'Mesa 9'}));     /* acaba a las 20:30 */
  assert.ok(await add({day:'2027-01-10',time:'21:00',table:'Mesa 10'}));    /* otra mesa */
  await add({day:'2027-01-11',time:'23:30',table:'Mesa 9'});
  await assert.rejects(add({day:'2027-01-12',time:'00:30',table:'Mesa 9'}),/mesa ocupada/);
  assert.ok(await add({day:'2027-01-12',time:'01:00',table:'Mesa 9'}));
});
await ok('dos altas a la vez en la misma mesa: solo entra una',async()=>{
  await admin();
  const res=await Promise.allSettled([0,1].map(i=>db.transaction(async tx=>{
    await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub','${OWNER}',true); select set_config('request.jwt.claims','{"is_anonymous":false}',true)`);
    await tx.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,table_label,guest) values ($1,'web','2027-01-20',$2,2,'Mesa 11',$3)`,[R1,i?'20:45':'20:30','Carrera '+i]);
  })));
  assert.equal(res.filter(r=>r.status==='fulfilled').length,1);
});
await ok('cancelar o marcar no-show libera la mesa para otra reserva',async()=>{
  await as(OWNER);
  const B=await add({day:'2026-12-31',status:'pending'});
  await assert.rejects(add({day:'2026-12-31'}),/mesa ocupada|duplicate key|unique/);
  assert.equal(await set(B.id,'cancelled'),'cancelled');
  assert.ok(await add({day:'2026-12-31'}));
});
await ok('estados solo por caminos válidos; los finales no se mueven; todo queda en el historial',async()=>{
  await as(OWNER);
  await assert.rejects(set(A.id,'completed'),/no permitido/);        /* confirmada → completada salta «sentados» */
  await assert.rejects(set(A.id,'pending'),/no permitido/);
  assert.equal(await set(A.id,'seated'),'seated');assert.equal(await set(A.id,'completed'),'completed');
  await assert.rejects(set(A.id,'cancelled'),/no permitido/);
  await as(OWNER);await assert.rejects(add({day:'2027-01-02',status:'seated'}),/nace pendiente o confirmada/);
  assert.deepEqual(await history(A.id),['confirmed','seated','completed']);
});
await ok('el dueño solo puede cambiar estado y notas; no la referencia, el día ni el cliente',async()=>{
  await as(OWNER);const C=await add({day:'2027-01-03'});
  await db.query(`update public.restaurant_reservations set notes='Trona' where id=$1`,[C.id]);
  for(const col of [`ref='X'`,`day='2027-01-04'`,`guest='Otro'`,`party=9`,`project_id='${R2}'`])
    await assert.rejects(db.query(`update public.restaurant_reservations set ${col} where id=$1`,[C.id]),/permission denied/);
  await assert.rejects(db.query(`insert into public.restaurant_reservations(project_id,channel,day,at_time,party,guest,ref) values ($1,'web','2027-01-05','20:00',2,'X','R-ELEGIDA')`,[R1]),/permission denied/);
});
await ok('otro dueño no ve ni toca este libro, ni escribe en él; anónimo y sesión anónima, nada',async()=>{
  await as(OTHER);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservations`)).rows[0].c,0);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservation_events`)).rows[0].c,0);
  assert.equal((await db.query(`update public.restaurant_reservations set notes='x' returning id`)).rows.length,0);
  await assert.rejects(add({project:R1,day:'2027-02-01'}),/row-level security/);
  await as(OWNER,true);assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservations`)).rows[0].c,0);
  await asAnon();await assert.rejects(db.query(`select * from public.restaurant_reservations`),/permission denied/);
  await admin();
});
await ok('el historial no se escribe a mano',async()=>{
  await as(OWNER);
  await assert.rejects(db.query(`insert into public.restaurant_reservation_events(reservation_id,project_id,status) values ($1,$2,'completed')`,[A.id,R1]),/permission denied/);
  await admin();
});
await ok('datos mínimos: comensales 1–40, nombre obligatorio, canal conocido, notas ≤ 300',async()=>{
  await as(OWNER);
  for(const bad of [{party:0},{party:41},{guest:'   '},{channel:'whatsapp'},{notes:'x'.repeat(301)}])
    await assert.rejects(add({day:'2027-03-01',...bad}));
  await admin();
});
await ok('al borrar el local se borran sus reservas y su historial',async()=>{
  await admin();await db.query(`delete from public.restaurant_projects where id=$1`,[R1]);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservations`)).rows[0].c,0);
  assert.equal((await db.query(`select count(*)::int c from public.restaurant_reservation_events`)).rows[0].c,0);
});
console.log(`m17-reservas-pg: ${n}/${n} PASS`);

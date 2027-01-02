/* B81 · Las canciones que piden los invitados, contra Postgres real (PGlite). Datos ficticios.
     node tests/canciones.mjs */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {voz} from '../server/voz-fiesta.mjs';
import {cancionDe,momentos} from '../commerce/canciones.mjs';
import {contentFrom} from '../commerce/invitacion.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
await ok('reglas: la misma canción escrita de dos formas es una; lo raro no rompe nada',()=>{
  assert.equal(cancionDe('  Bailar   PEGADOS ','Sergio Dalma').norm,cancionDe('bailar pegados!','sergio dálma').norm);assert.notEqual(cancionDe('Volver','Estrella Morente').norm,cancionDe('Volver','Gardel').norm);
  assert.deepEqual(cancionDe('<b>Hola\u202e</b>\n','x'.repeat(99)),{title:'b Hola /b',artist:'x'.repeat(60),norm:'b hola b|'+'x'.repeat(60)});for(const x of ['','  ','<>',null,7,{}])assert.equal(cancionDe(x,'A'),null);
  assert.equal(cancionDe('???').norm,'???|');assert.notEqual(cancionDe('夜に駆ける').norm,cancionDe('群青').norm);assert.equal(cancionDe('a'.repeat(200)).title.length,80);
  assert.deepEqual(momentos({actos:[{titulo:'Comida'},{titulo:'El baile'},{titulo:'Comida'},{},null]}),['Comida','El baile']);assert.deepEqual(momentos(null),[])});

const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const {db,rpc}=await pgSandbox(),q=async(s,a=[])=>(await db.query(s,a)).rows,K=c=>c.repeat(32),H=k=>createHash('sha256').update(k).digest('hex'),U=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,day=async k=>(await q('select (public.restaurant_invitation_today()+$1::int)::text d',[k]))[0].d;
const sql=f=>readFile(new URL(`../supabase/candidates/${f}.sql`,import.meta.url),'utf8');for(const f of ['restaurant_invitations','restaurant_invitation_day','restaurant_party_camera'])await db.exec(await sql(f));
const own=async(name,args)=>{await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${OWNER}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);try{return await rpc(name,args)}finally{await db.exec('reset role')}},server=async(name,args)=>{await db.exec('set role service_role');try{return await rpc(name,args)}finally{await db.exec('reset role')}};
const estado=()=>voz({rpc:server},R1,{action:'vozCancion-status'});
await ok('sin su base puesta contesta que no está, y no rompe',async()=>{assert.deepEqual(await estado(),{status:200,ok:true,enabled:false});await db.exec(await sql('restaurant_party_songs'));assert.equal((await estado()).enabled,true)});
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);await db.exec('alter table public.restaurant_projects disable trigger user');for(const id of [R1,R2])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,OWNER]);
const fiesta=async(k='c',m='m')=>{const id=(await own('restaurant_invitation_save',{p_project:R1,p_content:contentFrom({title:'Bodas de plata',hosts:'Nuria',time:'14:00',place:'El jardín',look:'jardin',actos:[{id:'a',dia:0,inicio:'14:00',fin:'',titulo:'Comida'},{id:'b',dia:0,inicio:'18:00',fin:'',titulo:'El primer baile'}]}),p_event:await day(5),p_closes:await day(2),p_capacity:null})).id;await own('restaurant_party_camera_set',{p_project:R1,p_id:id,p_config:{shots:3,look:'natural',status:'open',reveal:(await day(6))+'T12:00:00Z'},p_key_hash:H(K(k)),p_desk_hash:H(K(m))});return id};
const id=await fiesta(),mueve=async(k,i=id)=>q('update public.restaurant_invitations set event_on=$2,closes_on=$2 where id=$1',[i,await day(k)]);
const call=(action,b={},r=R1)=>voz({rpc:server},r,{action:'vozCancion'+action,invitation:id,key:K(/Mesa|Hace|Llave/.test(action)?'m':'c'),roll:K('a'),...b}),pide=(i,title,b={})=>call('Pide',{song:U(i),title,...b}),hace=(what,b={})=>call('Hace',{what,...b});
const lista=async st=>(await call('Mesa')).songs.filter(s=>!st||s.status===st).map(s=>s.title);
await ok('se pide; repetir el envío no la apunta dos veces; la misma canción de otro móvil se suma; tres por móvil',async()=>{
  assert.deepEqual(await pide(1,'Uno',{artist:'A'}),{status:200,ok:true,estado:'wait',joined:false,again:false});assert.equal((await pide(1,'Uno',{artist:'A'})).ok,true);assert.equal((await call('Ver')).used,1);
  assert.equal((await pide(2,'UNO!',{artist:'a'})).again,true,'ya la había pedido');assert.deepEqual([(await pide(3,'uno',{artist:'A',roll:K('b')})).joined,(await call('Mesa')).songs[0].wants],[true,2]);
  await pide(4,'Dos');await pide(5,'Tres');assert.deepEqual(await pide(6,'Cuatro'),{status:409,ok:false,reason:'full'});assert.equal((await pide(7,'Cuatro',{roll:K('b')})).ok,true);assert.deepEqual(await lista(),['Uno','Dos','Tres','Cuatro']);
  for(const x of [{title:''},{song:'x'},{title:'  '}])assert.equal((await pide(8,'Ocho',{roll:K('z'),...x})).reason,'form');assert.equal((await pide(1,'Uno',{roll:K('z')})).reason,'form','el número de otro no sirve')});
await ok('nadie ve lo de otro hasta que se aprueba; las llaves no se mezclan; otro local no entra',async()=>{
  const v=await call('Ver',{roll:K('z')});assert.deepEqual([v.now,v.next,v.mine,v.content.title],[null,[],[],'Bodas de plata']);assert.ok(!/Uno|Cuatro/.test(JSON.stringify(v)));assert.ok(!('momentos' in v));
  for(const [a,x] of [['Ver',{key:K('m')}],['Mesa',{key:K('c')}],['Mesa',{key:K('x')}],['Mesa',{invitation:U(9)}],['Hace',{what:'yes',song:U(1),key:K('c')}],['Llave',{key:K('c')}]])assert.deepEqual(await call(a,x),{status:403,ok:false,reason:'key'});for(const a of ['Ver','Mesa'])assert.equal((await call(a,{},R2)).status,403);assert.equal((await call('Pide',{song:U(8),title:'X'},R2)).status,403)});
let dj;
await ok('la llave de quien pincha: solo la da quien celebra, no abre nada más, y otra nueva anula la de antes',async()=>{
  const a=(await call('Llave')).dj;assert.match(a,/^[A-Za-z0-9_-]{32}$/);dj=(await call('Llave')).dj;assert.notEqual(a,dj);assert.equal((await call('Mesa',{key:a})).status,403);
  const m=await call('Mesa',{key:dj});assert.equal(m.role,'dj');assert.ok(!('dj' in m));assert.deepEqual(m.momentos,['Comida','El primer baile']);assert.equal((await call('Llave',{key:dj})).status,403);assert.equal((await call('Mesa')).dj,true);
  assert.equal(await server('restaurant_party_desk',{p_restaurant:R1,p_id:id,p_desk_hash:H(dj)}).catch(()=>null),null,'no abre la cámara')});
await ok('se aprueba y se pasa de canción por turno; si dos tocan «Siguiente» a la vez, no se salta ninguna',async()=>{
  for(const i of [5,1,4])assert.equal((await hace('yes',{song:U(i),key:dj})).ok,true);assert.deepEqual(await lista('yes'),['Uno','Dos','Tres'],'el turno es el de llegada, no el de aprobación');
  let v=await call('Ver');assert.deepEqual(v.next.map(x=>x.title),['Uno','Dos','Tres']);assert.deepEqual(v.mine.map(x=>x.ahead),[0,1,2]);
  const r=[await hace('next',{now:null}),await hace('next',{now:null,key:dj})];assert.deepEqual([r[0].ok,r[1].reason],[true,'changed']);v=await call('Ver');assert.deepEqual([v.now.title,v.next.map(x=>x.title),v.mine[0].now],['Uno',['Dos','Tres'],true])});
await ok('un momento protegido corta la que sonaba sin quitarle el turno, y mientras dura no se pasa a otra',async()=>{
  assert.equal((await hace('moment',{label:'  '})).reason,'form');await hace('moment',{label:'El primer baile'});let v=await call('Ver');assert.deepEqual([v.moment,v.now,v.next[0].title,v.can],['El primer baile',null,'Uno',true]);
  for(const w of ['next','play'])assert.equal((await hace(w,{song:U(4)})).reason,'moment');await hace('end');await hace('next');assert.equal((await call('Ver')).now.title,'Uno')});
await ok('la pausa no deja pedir, y la lista y su orden siguen iguales; quien pincha puede seguir',async()=>{
  const antes=await lista();await hace('pause');const v=await call('Ver',{roll:K('z')});assert.deepEqual([v.can,v.why],[false,'paused']);assert.equal((await pide(20,'Nueve',{roll:K('z')})).reason,'paused');assert.equal((await pide(1,'Uno',{artist:'A'})).ok,true,'lo ya enviado se reconoce');assert.deepEqual(await lista(),antes);
  await hace('next',{now:U(1)});assert.equal((await call('Mesa')).now.title,'Dos');assert.deepEqual(await lista('played'),['Uno']);await hace('open');assert.equal((await call('Ver')).can,true)});
await ok('el veto no mueve a las demás; si se arrepiente, vuelve a su sitio; pedirla otra vez no lo salta',async()=>{
  await pide(21,'Cinco');assert.deepEqual(await lista(),['Uno','Tres','Cuatro','Cinco']);await hace('yes',{song:U(7)});await hace('no',{song:U(5)});assert.deepEqual(await lista('yes'),['Cuatro']);assert.equal((await call('Ver')).mine.find(x=>x.title==='Tres').status,'no');
  const r=await pide(22,'tres',{roll:K('y')});assert.deepEqual([r.estado,r.again],['no',true]);assert.ok(!(await lista('wait')).includes('Tres'));await hace('yes',{song:U(5)});assert.deepEqual(await lista('yes'),['Tres','Cuatro'],'en su sitio');
  await hace('no',{song:U(4)});assert.equal((await call('Mesa')).now,null,'vetar la que suena la corta');assert.deepEqual(await hace('play',{song:U(7)}),{status:200,ok:true});assert.equal((await call('Mesa')).now.title,'Cuatro');await hace('next',{now:U(7)});assert.equal((await call('Mesa')).now.title,'Tres');await hace('next',{now:U(5)});assert.equal((await call('Mesa')).now,null,'sin lista, se queda en silencio');
  for(const x of [{song:U(99)},{song:'x'}])assert.equal((await hace('yes',x)).ok,false);assert.equal((await hace('borrar')).reason,'form')});
await ok('retirar: si otro también la quiere, sigue; si no, se va y se puede volver a pedir',async()=>{
  await pide(30,'Seis');await pide(31,'seis',{roll:K('b')});await call('Quita',{song:U(30)});assert.ok((await lista()).includes('Seis'));assert.ok(!(await call('Ver')).mine.some(x=>x.title==='Seis'));assert.equal((await call('Quita',{song:U(30)})).reason,'song');
  await call('Quita',{song:U(30),roll:K('b')});assert.ok(!(await lista()).includes('Seis'));assert.equal((await pide(32,'Seis')).ok,true)});
await ok('fechas: se pide hasta el día de después; la llave de quien pincha acaba a los dos días; a los noventa, nada',async()=>{
  await mueve(-1);assert.equal((await call('Ver')).can,true);await mueve(-2);let v=await call('Ver');assert.deepEqual([v.can,v.why],[false,'after']);assert.equal((await pide(40,'Tarde',{roll:K('z')})).status,410);assert.equal((await call('Mesa',{key:dj})).role,'dj');await mueve(-3);assert.equal((await call('Mesa',{key:dj})).status,403);assert.equal((await call('Mesa')).role,'host');
  await mueve(-91);assert.equal((await call('Ver')).reason,'expired');assert.equal((await call('Mesa')).reason,'expired');
  const otra=await fiesta();assert.equal((await pide(50,'Otra',{invitation:otra})).ok,true);assert.equal((await q('select count(*)::int c from public.restaurant_party_songs where invitation_id=$1',[id]))[0].c,0,'lo caducado se borra solo')});
await ok('tope por fiesta; borrar la invitación se lo lleva todo; nadie entra por la puerta de atrás',async()=>{
  const i=await fiesta('d','e');await pide(60,'Primera',{invitation:i,key:K('d')});await q(`insert into public.restaurant_party_songs(id,invitation_id,project_id,place,title,norm,status) select gen_random_uuid(),$1,$2,g+1,'x'||g,'x'||g,'gone' from generate_series(1,399) g`,[i,R1]);assert.equal((await pide(61,'Más',{invitation:i,key:K('d')})).status,429);
  for(const rol of ['anon','authenticated'])for(const s of ['select * from public.restaurant_party_songs','select public.restaurant_party_song_ready()',`select public.restaurant_party_song_desk('${R1}','${i}','x')`]){await db.exec('set role '+rol);await assert.rejects(db.query(s));await db.exec('reset role')}await db.exec('set role service_role');await assert.rejects(db.query('select * from public.restaurant_party_songlists'));await db.exec('reset role');
  await q('delete from public.restaurant_invitations where id=$1',[i]);for(const t of ['songs','songlists'])assert.equal((await q(`select count(*)::int c from public.restaurant_party_${t} where invitation_id=$1`,[i]))[0].c,0)});
await ok('la marcha atrás lo quita todo, se puede repetir y volver a poner',async()=>{const r=await sql('restaurant_party_songs_rollback');await db.exec(r);await db.exec(r);assert.equal((await estado()).enabled,false);assert.equal((await q(`select count(*)::int c from pg_proc where proname like 'restaurant_party_song%'`))[0].c,0);assert.equal((await q('select count(*)::int c from public.restaurant_party_cameras'))[0].c,2);await db.exec(await sql('restaurant_party_songs'));assert.equal((await estado()).enabled,true)});
console.log(`canciones: ${n} en verde`);

/* B54 y B55 · Los mensajes de voz de la fiesta contra Postgres real (PGlite) y un almacén de mentira en memoria. Datos ficticios.
     node tests/voz-fiesta.mjs */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {voz} from '../server/voz-fiesta.mjs';
import {almacenSupabase} from '../server/acciones-medios.mjs';
import {BYTES,HZ,cabecera,limpiarWav,rayas,reloj,wav} from '../commerce/voz-fiesta.mjs';
import {contentFrom} from '../commerce/invitacion.mjs';
import {FLAGS} from '../server/encendido.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const tono=(s,v=.5)=>wav(Float32Array.from({length:HZ*s},(_,i)=>Math.sin(i/9)*v)),pega=(...l)=>Uint8Array.from(l.flatMap(x=>[...x]));
await ok('el archivo: solo pasa una voz como las nuestras y se quita lo que venga escondido',()=>{
  const a=tono(2),x=limpiarWav(a);assert.equal(x.segundos,2);assert.equal(x.rayas.length,60);assert.deepEqual([...x.bytes],[...a]);assert.ok(tono(60).length<=BYTES);assert.ok(BYTES<3145728);
  const oculto=Buffer.from('LIST\x0c\0\0\0secreto GPS!','latin1'),b=pega(a.subarray(0,12),oculto,a.subarray(12)),y=limpiarWav(b);assert.deepEqual([...y.bytes],[...a]);assert.ok(!Buffer.from(y.bytes).includes('secreto'));
  const cambia=(i,...v)=>{const c=a.slice();c.set(v,i);return c};for(const malo of [new Uint8Array(0),new Uint8Array(100),a.subarray(0,3000),cambia(22,2),cambia(24,0x44,0xac),cambia(34,8),cambia(20,3),wav(new Float32Array(HZ/2)),pega(cabecera(BYTES+2000),new Uint8Array(BYTES+2000)),Buffer.from('<script>alert(1)</script>'.repeat(9))])assert.equal(limpiarWav(malo),null);
  assert.equal(Math.max(...rayas(Int16Array.from([0,10,-20,5]),4)),99);assert.deepEqual(rayas(new Int16Array(120)),Array(60).fill(0));assert.equal(reloj(65.9),'1:05');
  const flojo=wav(Float32Array.from({length:HZ},(_,i)=>Math.sin(i/9)*.05)),pico=Math.max(...new Int16Array(flojo.buffer.slice(44)));assert.ok(pico>6000&&pico<7000,'lo bajito se sube cuatro veces, no más: '+pico);assert.ok(FLAGS.includes('VOZ_FIESTA_TEST'))});
await ok('el almacén de verdad recibe audio y no lee archivos más grandes de la cuenta',async()=>{const v=[];const a=almacenSupabase({url:'https://x.invalid',secretKey:'k',cubo:'fiesta-voces',tipo:'audio/wav',tope:10,fetchImpl:async(u,o)=>{v.push([u,o.headers['Content-Type']]);return {ok:true,status:200,headers:new Headers({'content-length':'11'}),arrayBuffer:async()=>new ArrayBuffer(11)}}});await a.guardar('a.wav',new Uint8Array(1));assert.deepEqual(v[0],['https://x.invalid/storage/v1/object/fiesta-voces/a.wav','audio/wav']);await assert.rejects(a.leer('a.wav'))});

const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const {db,rpc}=await pgSandbox(),q=async(s,a=[])=>(await db.query(s,a)).rows,K=c=>c.repeat(32),H=k=>createHash('sha256').update(k).digest('hex'),U=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`,day=async k=>(await q('select (public.restaurant_invitation_today()+$1::int)::text d',[k]))[0].d;
for(const f of ['restaurant_invitations','restaurant_invitation_day','restaurant_party_camera','restaurant_party_voices'])await db.exec(await readFile(new URL(`../supabase/candidates/${f}.sql`,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);await db.exec('alter table public.restaurant_projects disable trigger user');for(const id of [R1,R2])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio','{}'::jsonb)`,[id,OWNER]);
const own=async(name,args)=>{await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${OWNER}',false); select set_config('request.jwt.claims','{"is_anonymous":false}',false)`);try{return await rpc(name,args)}finally{await db.exec('reset role')}},server=async(name,args)=>{await db.exec('set role service_role');try{return await rpc(name,args)}finally{await db.exec('reset role')}};
const caja=new Map();let cae=false;const almacen={subir:async r=>cae?null:'https://almacen.example.invalid/'+r,firmar:async l=>Object.fromEntries(l.filter(x=>caja.has(x)).map(x=>[x,'https://almacen.example.invalid/firmada/'+x])),leer:async r=>caja.get(r)||null,guardar:async(r,b)=>{caja.set(r,b)},borrar:async l=>{if(cae)throw Error('almacen');for(const x of l)caja.delete(x)}};
const fiesta=async(k='c',m='m')=>{const id=(await own('restaurant_invitation_save',{p_project:R1,p_content:contentFrom({title:'Bodas de plata',hosts:'Nuria',time:'14:00',place:'El jardín',look:'jardin'}),p_event:await day(5),p_closes:await day(2),p_capacity:null})).id;await own('restaurant_party_camera_set',{p_project:R1,p_id:id,p_config:{shots:3,look:'natural',status:'open',reveal:(await day(6))+'T12:00:00Z'},p_key_hash:H(K(k)),p_desk_hash:H(K(m))});return id};
const id=await fiesta(),mueve=async(k,i=id)=>q('update public.restaurant_invitations set event_on=$2,closes_on=$2 where id=$1',[i,await day(k)]);
const call=(action,b={},r=R1)=>voz({rpc:server,almacen},r,{action,invitation:id,key:K(/Mesa|Borrar/.test(action)?'m':'c'),roll:K('a'),...b});
const deja=async(i,b={},s=2)=>{const x=await call('vozMete',{voice:U(i),...b});if(x.url)caja.set(x.url.split('invalid/')[1],tono(s));return x.url?call('vozLista',{voice:U(i),...b}):x};
await ok('se deja antes de la fiesta, cabe en tres y repetirlo no gasta dos',async()=>{
  let v=await call('vozVer');assert.deepEqual([v.can,v.used,v.max,v.mine],[true,0,3,[]]);assert.equal(v.content.title,'Bodas de plata');
  assert.equal((await deja(1,{author:' Marta <b> '})).ok,true);assert.equal((await call('vozLista',{voice:U(1)})).ok,true);assert.equal((await call('vozMete',{voice:U(1)})).done,true);v=await call('vozVer');assert.deepEqual([v.used,v.mine.length,Number(v.mine[0].seconds),v.mine[0].peaks.length],[1,1,2,60]);
  await deja(2);await deja(3);assert.deepEqual(await deja(4),{status:409,ok:false,reason:'full'});assert.equal((await deja(5,{roll:K('b'),author:'Leo'},4)).ok,true)});
await ok('solo los oye quien tiene la otra llave; ni el resto de invitados, ni otro local, ni la ruta se enseña',async()=>{
  const m=await call('vozMesa');assert.deepEqual([m.total,Number(m.seconds),m.voices.map(x=>x.author)],[4,10,['Marta b','','','Leo']]);assert.ok(m.voices.every(x=>x.url.includes('firmada')));
  for(const x of [{key:K('c')},{key:K('x')},{invitation:U(9)},{invitation:'nada'}])assert.deepEqual(await call('vozMesa',x),{status:403,ok:false,reason:'key'});assert.equal((await call('vozMesa',{},R2)).status,403);
  const v=JSON.stringify(await call('vozVer',{roll:K('z')}));assert.ok(!/Leo|firmada|almacen/.test(v));assert.equal((await call('vozVer',{key:K('m')})).status,403);
  assert.equal((await call('vozQuitar',{voice:U(5)})).reason,'voice','no se quita el de otro');assert.equal((await call('vozMete',{voice:U(5)})).reason,'form','ni se pisa');assert.equal((await call('vozMesa')).total,4)});
await ok('un archivo que no es una voz no entra, y no gasta',async()=>{const x=await call('vozMete',{voice:U(10),roll:K('d')});const r=x.url.split('invalid/')[1];caja.set(r,new Uint8Array(999));assert.equal((await call('vozLista',{voice:U(10),roll:K('d')})).reason,'voice');assert.ok(!caja.has(r));assert.equal((await call('vozMesa')).total,4);
  await q(`update public.restaurant_party_voices set created_at=now()-interval '11 minutes' where id=$1`,[U(10)]);assert.equal((await call('vozVer',{roll:K('d')})).used,0)});
await ok('retirar el propio lo borra del todo y deja sitio; quien los oye también puede borrar',async()=>{
  assert.equal((await call('vozQuitar',{voice:U(1)})).ok,true);assert.ok(![...caja.keys()].some(k=>k.includes(U(1))));const [f]=await q('select author,peaks,seconds,file,status from public.restaurant_party_voices where id=$1',[U(1)]);assert.deepEqual(f,{author:'',peaks:null,seconds:null,file:false,status:'gone'});assert.equal((await deja(6)).ok,true);
  cae=true;assert.equal((await call('vozBorrar',{voice:U(5)})).ok,true);cae=false;assert.ok([...caja.keys()].some(k=>k.includes(U(5))));assert.equal((await call('vozMesa')).total,3);assert.ok(![...caja.keys()].some(k=>k.includes(U(5))),'la barrida acaba lo que quedó');assert.equal((await call('vozBorrar',{voice:U(5)})).reason,'voice')});
await ok('la pausa y los plazos: hasta tres días después; a los noventa se borra todo',async()=>{
  await q(`update public.restaurant_party_cameras set status='paused'`);assert.deepEqual([(await call('vozVer')).why,(await deja(20,{roll:K('e')})).reason],['paused','paused']);await q(`update public.restaurant_party_cameras set status='open'`);
  await mueve(-3);assert.equal((await deja(21,{roll:K('e')})).ok,true);await mueve(-4);assert.deepEqual([(await call('vozVer')).can,(await deja(22,{roll:K('e')})).reason,(await call('vozMesa')).total],[false,'after',4]);
  await mueve(-91);assert.equal((await call('vozMesa')).reason,'expired');const otra=await fiesta('p','q');await call('vozMesa',{invitation:otra,key:K('q')});assert.equal((await q('select count(*)::int n from public.restaurant_party_voices'))[0].n,0);assert.equal(caja.size,0)});
await ok('ni el visitante ni la cuenta del navegador tocan la tabla o sus funciones',async()=>{for(const r of ['anon','authenticated'])for(const s of ['select * from public.restaurant_party_voices',`select public.restaurant_party_voice_desk('${R1}','${id}','${H('x')}')`,`select public.restaurant_party_voice_sweep('${R1}')`]){await db.exec('set role '+r);await assert.rejects(db.query(s),/permission denied/);await db.exec('reset role')}});
console.log(`PASS voz de la fiesta · ${n}/${n}`);process.exit(0);

/* C33 · La invitación en un enlace, contra Postgres real (PGlite, todas las migraciones + la candidata), con su servicio. Datos ficticios. Sin avisos.
     node tests/invitaciones-pg.mjs */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {celebraciones,ACTIONS} from '../server/celebraciones.mjs';
import {chooseFrom,chooseFromMenu,contentFrom,extras,isDay,picksFrom,repetidos,replyFrom,summary,tally} from '../commerce/invitacion.mjs';
import {normalizeTemplate} from '../commerce/configurator.mjs';
import {PARTY_MENU} from '../celebraciones-datos.mjs';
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
  assert.deepEqual(replyFrom({name:'A',coming:false,extra:5,diet:'gluten'}).reply,{name:'A',coming:false,extra:0,diet:'',consent:false,picks:[]});
  const c=contentFrom({title:'x',time:'25:00',look:'playa',brand:'red',secreto:'no',capacity:9});assert.deepEqual([c.time,c.look,c.brand,'secreto' in c,'capacity' in c],['','comedor',null,false,false]);
  assert.equal(isDay('2026-02-30'),false);assert.equal(isDay('2028-02-29'),true);assert.deepEqual((({people,yes,no})=>[people,yes,no])(summary([{coming:true,extra:2},{coming:false,extra:0},{coming:true,extra:0}])),[4,2,1]);assert.equal(inviteUrl('https://x',R1,'i'),`https://x/invitacion.html?r=${R1}&i=i`)});
await ok('el dueño la guarda; otro dueño, un anónimo y la tabla a pelo, no',async()=>{
  const a={p_project:R1,p_content:C,p_event:D30,p_closes:D20,p_capacity:5};id=(await own(OWNER,'save',a)).id;assert.ok(id);assert.equal(await own(OTHER,'save',a),null);assert.equal(await own(OWNER,'save',a,true),null);assert.equal(await own(OTHER,'list',{p_project:R1}),null);assert.equal(await own(OTHER,'manage',{p_project:R2,p_id:id,p_what:'delete'}),null);
  for(const t of ['restaurant_invitations','restaurant_invitation_replies']){await as(OWNER);await assert.rejects(()=>db.query('select * from public.'+t),/permission denied/);await admin()}
  await as(OWNER);await assert.rejects(()=>rpc('restaurant_invitation_get',{p_restaurant:R1,p_id:id}),/permission denied/);await admin()});
await ok('programa por RPC · orden, límites, identidad y hora local',async()=>{
  const a={id:'a',dia:0,inicio:'14:00',fin:'15:00',titulo:'Comida'};
  const b={...a,id:'b',inicio:'15:00',fin:''};
  const save=(actos,zona='Europe/Madrid',p_event=D30)=>own(OWNER,'save',{p_project:R1,p_id:id,p_event,p_closes:D20,p_capacity:5,p_content:actos?{...C,zona,actos}:C});
  for(const actos of [{},[a,a],[b,a],[a,{...b,inicio:'14:45'}],[{...a,inicio:'24:00'}],[{...a,fin:'13:00'}]])
    assert.equal((await save(actos)).error,'programa');
  assert.equal((await save([a],'Inexistente')).error,'programa');
  for(const month of [2,9]){
    const d=new Date(Date.UTC(Number(D30.slice(0,4))+1,month,31));
    d.setUTCDate(31-d.getUTCDay());
    assert.equal((await save([{...a,inicio:'02:30'}],'Europe/Madrid',d.toISOString().slice(0,10))).error,'programa');
  }
  assert.equal((await save([a,{...b,privado:'interno'}])).id,id);
  const ver=async()=> (await call(R1,'invitacionVer',{invitation:id})).invitation.actos;
  assert.equal((await ver())[1].privado,undefined);
  assert.equal((await save([a,{...b,inicio:'15:15',cambio:true}])).id,id);
  assert.equal((await ver())[1].inicio,'15:15');
  assert.equal((await ver())[1].cambio,true);
  assert.equal((await save()).id,id);
});
await ok('fechas y aforo imposibles no se guardan',async()=>{const s=x=>own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20,...x});assert.equal((await s({p_closes:await day(31)})).error,'date');assert.equal((await s({p_event:await day(-1),p_closes:await day(-2)})).error,'date');assert.equal((await s({p_capacity:0})).error,'capacity');assert.equal((await s({p_content:{title:' '}})).error,'content')});
await ok('con el enlace se ve la invitación, no quién viene ni cuánto cabe; otro local no la ve',async()=>{
  const r=await call(R1,'invitacionVer',{invitation:id});assert.deepEqual(Object.keys(r).sort(),['closes','event','invitation','mine','ok','open','status']);assert.equal(r.invitation.title,'Bodas de plata');assert.equal(r.event,D30);assert.equal(r.open,true);assert.equal(r.mine,null);
  assert.equal((await call(R2,'invitacionVer',{invitation:id})).status,404);assert.equal((await call(R1,'invitacionVer',{invitation:"x' or 1=1"})).status,404)});
await ok('RSVP familiar · cada una lo suyo: edición, privacidad, revocación y baja',async()=>{
  const a='x'.repeat(43),b='y'.repeat(43);
  const issue=(key,user=OWNER)=>own(user,'unit',{p_project:R1,p_id:id,p_label:key[0]==='x'?'Alex':'Alex de Vigo',p_hash:'p'+createHash('sha256').update(key).digest('hex')});
  const read=key=>call(R1,'invitacionVer',{invitation:id,key});
  assert.equal(await issue(a,OTHER),null);
  for(const k of [a,b])assert.ok((await issue(k)).ok);
  assert.equal((await read(a)).unit,'Alex');
  assert.equal((await read('z'.repeat(43))).status,404);
  const guests=[{name:'Sol',diet:'Nueces'}];
  assert.equal((await yes(a,{guests})).field,'consent');
  assert.equal((await yes(a,{guests,consent:true})).status,200);
  assert.deepEqual((await read(a)).mine.guests,guests);
  assert.equal((await read(b)).mine,null);
  const u=(await row()).units.find(x=>x.answer===true);
  assert.ok(u&&!u.key_hash);
  assert.ok((await own(OWNER,'unit',{p_project:R1,p_id:id,p_revoke:u.id})).ok);
  assert.equal((await read(a)).status,404);
  assert.equal((await yes(a)).status,404);
  await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'reply',p_reply:(await row()).replies[0].id});
  await yes(b,{guests,consent:true});
  await yes(b,{coming:false});
  assert.deepEqual((await read(b)).mine.guests,[]);
  await call(R1,'invitacionBorrar',{invitation:id,key:b});
  assert.equal((await row()).personal,true);await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'everyone'});
});
await ok('contestar, volver y ver lo suyo; de la llave solo queda la huella; las alergias, con permiso',async()=>{
  assert.equal((await yes(K('a'),{diet:'frutos secos'})).field,'consent');assert.equal((await yes(K('a'),{diet:'frutos secos',consent:true})).status,200);const r=await call(R1,'invitacionVer',{invitation:id,key:K('a')});assert.deepEqual(r.mine,{name:'Marta',coming:true,extra:1,diet:'frutos secos',guests:[],picks:[],needs:'',ride:'',song:''});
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
await ok('E1 · platos: se limpia lo que llega, no se repiten y «sin alérgenos» nunca se da por hecho',()=>{
  const c=chooseFrom([{label:'Principal',options:[{label:'Arroz',allergens:['crustaceos','inventado']},{label:'arroz'},{label:'Merluza'},{label:''}]},{label:'Solo uno',options:[{label:'x'}]},{label:'',options:[{label:'a'},{label:'b'}]}]);
  assert.deepEqual(c,[{id:'principal',label:'Principal',options:[{id:'arroz',label:'Arroz',allergens:['crustaceos']},{id:'merluza',label:'Merluza',allergens:null}]}]);assert.deepEqual(chooseFrom(c),c);
  const m=chooseFromMenu(normalizeTemplate(PARTY_MENU[0]));assert.deepEqual(m.map(s=>s.label),['Plato principal','Postre','Para beber']);assert.equal(m[0].options.find(o=>o.label==='Chuleta a la brasa').deltaMinor,900);
  assert.deepEqual(picksFrom([{principal:'arroz','<b>':'x',postre:'NO VALE'}],3),[{principal:'arroz'},{},{}]);assert.deepEqual(picksFrom(null,2),[]);assert.equal(picksFrom(Array(40).fill({principal:'arroz'}),2).length,2)});
await ok('E1 · cada persona elige; se cuenta para cocina y lo que ya no está pasa a «sin elegir»',async()=>{
  const choose=[{label:'Principal',options:[{label:'Arroz'},{label:'Merluza'}]}],i=(await own(OWNER,'save',{p_project:R1,p_content:contentFrom({...C,choose}),p_event:D30,p_closes:D20})).id,put=(k,x)=>call(R1,'invitacionResponder',{invitation:i,key:K(k),name:'M',coming:true,extra:0,...x});
  const r=await put('a',{extra:2,picks:[{principal:'arroz'},{principal:'merluza'}]});assert.deepEqual(r.mine.picks,[{principal:'arroz'},{principal:'merluza'},{}]);assert.equal((await put('b',{picks:[{principal:'arroz'}]})).status,200);assert.equal((await put('c',{coming:false,picks:[{principal:'arroz'}]})).status,200);
  assert.deepEqual((await call(R1,'invitacionVer',{invitation:i,key:K('a')})).mine.picks,r.mine.picks);assert.deepEqual((await call(R1,'invitacionVer',{invitation:i})).invitation.choose[0].options.map(o=>o.id),['arroz','merluza']);
  const l=(await own(OWNER,'list',{p_project:R1})).find(x=>x.id===i),cuenta=t=>[...t[0].options.map(o=>o.n),t[0].none];assert.deepEqual(cuenta(tally(l.replies,l.content.choose)),[2,1,1]);assert.deepEqual(cuenta(tally(l.replies,chooseFrom([{label:'Principal',options:[{label:'Arroz'},{label:'Pollo'}]}]))),[2,0,2]);
  /* a pelo contra la base: más platos que personas, o algo que no es una lista, no entra */
  const raw=p=>rpc('restaurant_invitation_reply',{p_restaurant:R1,p_id:i,p_key_hash:'a'.repeat(64),p_name:'X',p_coming:true,p_extra:0,p_diet:'',p_consent:false,p_picks:p});assert.equal((await raw([{},{}])).error,'form');assert.equal((await raw({a:1})).error,'form');await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'delete'})});
/* Bodas · lote 1 */
const huella=k=>'p'+createHash('sha256').update(k).digest('hex'),T=c=>c.repeat(43);
await ok('familias · con el primer enlace, el general se mira pero no se contesta; quien ya contestó sigue con lo suyo',async()=>{
  const i=(await own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20,p_capacity:20})).id,fila=async()=>(await own(OWNER,'list',{p_project:R1})).find(x=>x.id===i),unit=(x,who=OWNER)=>own(who,'unit',{p_project:R1,p_id:i,...x}),di=(key,x={})=>call(R1,'invitacionResponder',{invitation:i,key,name:'Marta',coming:true,extra:0,...x}),ve=(key,x=i)=>call(R1,'invitacionVer',{invitation:x,key});
  assert.equal((await di(K('a'))).status,200);assert.equal((await fila()).personal,false);
  const u=await unit({p_label:' Familia Prado ',p_hash:huella(T('p')),p_seats:3});assert.ok(u.ok);assert.equal((await fila()).personal,true);
  assert.equal((await ve(K('b'))).personal,true);assert.equal((await ve(undefined)).personal,true);assert.equal((await di(K('b'))).reason,'personal');
  assert.equal((await ve(K('a'))).personal,undefined);assert.equal((await di(K('a'),{extra:1})).status,200);
  let r=await ve(T('p'));assert.deepEqual([r.unit,r.seats,r.personal],['Familia Prado',3,undefined]);
  /* plazas: ni por la página ni a pelo */
  r=await di(T('p'),{name:'Familia Prado',extra:3});assert.deepEqual([r.status,r.reason,r.seats],[409,'seats',3]);assert.equal((await di(T('p'),{name:'Familia Prado',extra:2,guests:[{name:'Leo Prado',diet:'',age:'menor'},{name:'Noa',diet:'',age:'bebe'}]})).status,200);
  assert.deepEqual((await fila()).units.map(x=>[x.label,x.seats,x.answer,x.people]),[['Familia Prado',3,true,3]]);assert.equal((await fila()).replies[1].unit,'Familia Prado');assert.equal((await fila()).replies[0].unit,null);
  assert.equal((await unit({p_unit:u.id,p_label:'Familia Prado',p_seats:2})).error,'seats');assert.ok((await unit({p_unit:u.id,p_label:'Los Prado',p_seats:4})).ok);
  for(const x of [{p_label:'los prado',p_hash:huella(T('q'))}])assert.equal((await unit(x)).error,'same');for(const x of [{p_label:'',p_hash:huella(T('q'))},{p_label:'X',p_hash:huella(T('q')),p_seats:14},{p_label:'X'}])assert.equal((await unit(x)).error,'form');assert.equal((await unit({p_label:'X',p_hash:'a'.repeat(64)})).error,'key');
  /* otro enlace para la misma familia: el viejo muere, la respuesta sigue y no se cuenta dos veces */
  assert.ok((await unit({p_unit:u.id,p_hash:huella(T('n'))})).ok);assert.equal((await ve(T('p'))).status,404);assert.equal((await di(T('p'))).status,404);r=await ve(T('n'));assert.equal(r.mine.extra,2);assert.deepEqual(r.mine.guests.map(g=>g.age),['menor','bebe']);assert.equal((await fila()).replies.length,2);assert.equal(summary((await fila()).replies).people,5);
  await di(T('n'),{name:'Los Prado',extra:1});assert.equal((await fila()).replies.length,2);
  /* dos móviles con el mismo enlace: se retira y los dos se quedan fuera, también a media respuesta; la respuesta se conserva y volver a darlo la recupera */
  assert.equal((await ve(T('n'))).status,200);await unit({p_revoke:u.id});const dos=await Promise.all([di(T('n'),{extra:0}),ve(T('n')),call(R1,'invitacionBorrar',{invitation:i,key:T('n')})]);assert.deepEqual(dos.slice(0,2).map(x=>x.status),[404,404]);assert.equal((await fila()).replies.length,2);
  await unit({p_unit:u.id,p_hash:huella(T('m'))});assert.equal((await ve(T('m'))).mine.name,'Los Prado');
  /* ni en otro evento, ni en otro local, ni otro dueño */
  const j=(await own(OWNER,'save',{p_project:R1,p_content:C,p_event:D30,p_closes:D20})).id;assert.equal((await ve(T('m'),j)).status,404);assert.equal((await call(R2,'invitacionVer',{invitation:i,key:T('m')})).status,404);assert.equal(await unit({p_revoke:u.id},OTHER),null);assert.equal(await own(OWNER,'unit',{p_project:R1,p_id:j,p_unit:u.id,p_hash:huella(T('o'))}),null);
  await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'everyone'});assert.equal((await di(K('b'),{name:'Bea'})).status,200);await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'personal'});assert.equal((await di(K('c'))).reason,'personal');
  for(const x of [i,j])await own(OWNER,'manage',{p_project:R1,p_id:x,p_what:'delete'})});
await ok('preguntas · menores, autobús, canción y lo que alguien necesita: esto último, con permiso; quien no viene no deja nada',async()=>{
  const i=(await own(OWNER,'save',{p_project:R1,p_content:contentFrom({...C,ask:['cancion','menores','raro','cuidados']}),p_event:D30,p_closes:D20})).id,di=(x={})=>call(R1,'invitacionResponder',{invitation:i,key:K('a'),name:'Marta Rivas',coming:true,extra:2,...x}),fila=async()=>(await own(OWNER,'list',{p_project:R1})).find(x=>x.id===i);
  assert.deepEqual((await call(R1,'invitacionVer',{invitation:i})).invitation.ask,['menores','cuidados','cancion']);
  assert.equal((await di({needs:'Silla de ruedas'})).field,'consent');const r=await di({needs:'Silla de ruedas',ride:'todo',song:'Chan Chan',consent:true,guests:[{name:'Leo Rivas',diet:'',age:'menor'},{name:'',diet:'',age:'abuelo'}]});assert.equal(r.status,200);
  assert.deepEqual(r.mine.guests,[{name:'Leo Rivas',diet:'',age:'menor'},{name:'',diet:''}]);assert.deepEqual((await call(R1,'invitacionVer',{invitation:i,key:K('a')})).mine,r.mine);
  await call(R1,'invitacionResponder',{invitation:i,key:K('b'),name:'Ana Soto',coming:true,extra:1,ride:'vuelta',guests:[{name:'LEO RIVAS',diet:''}]});const l=(await fila()).replies,e=extras(l);
  assert.deepEqual([e.menores,e.bebes,e.ida,e.vuelta],[1,0,3,5]);assert.deepEqual(e.canciones,[{name:'Marta Rivas',song:'Chan Chan'}]);assert.deepEqual(e.cuidados,[{name:'Marta Rivas',needs:'Silla de ruedas'}]);assert.deepEqual(repetidos(l),[{name:'Leo Rivas',en:['Marta Rivas','Ana Soto']}]);assert.deepEqual(repetidos([{name:'Ana',coming:true},{name:'ana',coming:true}]),[]);
  await di({coming:false,needs:'x',ride:'ida',song:'y',consent:true});const q=(await db.query("select needs,ride,song,diet_consent_at from public.restaurant_invitation_replies where invitation_id=$1 and name='Marta Rivas'",[i])).rows[0];assert.deepEqual(q,{needs:'',ride:'',song:'',diet_consent_at:null});
  const raw=(more,consent=true,guests=[])=>server('restaurant_invitation_reply',{p_restaurant:R1,p_id:i,p_key_hash:'a'.repeat(64),p_name:'X',p_coming:true,p_extra:1,p_diet:'',p_consent:consent,p_picks:[],p_guests:guests,p_more:more});assert.equal((await raw({ride:'nave'})).error,'form');assert.equal((await raw({needs:'x'.repeat(201)})).error,'form');assert.equal((await raw({needs:'x'},false)).error,'consent');assert.equal((await raw({},true,[{name:'',diet:'',age:7}])).error,'form');
  /* un bebé sin plato no le falta a nadie */
  assert.equal(tally([{coming:true,extra:2,guests:[{age:'bebe'},{age:'menor'}],picks:[{p:'a'}]}],[{id:'p',label:'P',options:[{id:'a',label:'A'}]}])[0].none,1);await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'delete'})});
await ok('B04, B08, B36 y B37 · «Reserva la fecha» no dice el sitio ni la hora y no se contesta; al completarla, mismo enlace; ropa, guía e inglés viajan limpios y sin tocar los platos',async()=>{
  const {huella,enIngles}=await import('../commerce/invitacion-guia.mjs'),choose=[{id:'p',label:'Principal',options:[{id:'a',label:'Arroz'},{id:'b',label:'Pescado'}]}],base={title:'La boda',time:'14:00',place:'Calle Secreta 5',house:'Casa',ciudad:'Sevilla',choose,ropa:{nivel:'coctel',paleta:['#7c8f5a','rojo','#zzzzzz'],suelo:['cesped','lava'],nota:'<b>x</b>'},guia:{llegar:'La puerta verde',tel:'600 000 000',secreto:'no'},en:{title:[huella('La boda'),'The wedding'],place:[huella('otra frase'),'Old text'],'raro.x':['1','y']}};
  const guarda=async(x,id=null)=>(await own(OWNER,'save',{p_project:R1,...(id?{p_id:id}:{}),p_content:contentFrom({...base,...x}),p_event:D30,p_closes:D20,p_capacity:null})).id,i=await guarda({avance:true}),ver=async()=>await call(R1,'invitacionVer',{invitation:i}),responde=()=>call(R1,'invitacionResponder',{invitation:i,key:K('9'),name:'Ana',coming:true,picks:[{p:'arroz'}]});
  let r=await ver();assert.equal(r.invitation.avance,true);assert.equal(r.invitation.ciudad,'Sevilla');assert.doesNotMatch(JSON.stringify(r),/Secreta|14:00|puerta verde|600 000|Arroz/);
  r=await responde();assert.deepEqual([r.status,Object.values(r).includes('soon')],[409,true]);assert.equal((await db.query('select count(*)::int c from public.restaurant_invitation_replies where invitation_id=$1',[i])).rows[0].c,0);
  assert.equal(await guarda({},i),i);r=await ver();const c=r.invitation;assert.equal(c.place,'Calle Secreta 5');assert.deepEqual([c.ropa.paleta,c.ropa.suelo],[['#7c8f5a'],['cesped']]);assert.equal('secreto' in c.guia,false);
  const e=enIngles(c);assert.equal(e.title,'The wedding');assert.equal(e.place,'Calle Secreta 5','una traducción vieja no se enseña');assert.deepEqual(e.choose[0].options.map(o=>o.id),['arroz','pescado']);
  assert.equal((await responde()).ok,true);await own(OWNER,'manage',{p_project:R1,p_id:i,p_what:'delete'})});
await ok('las tres acciones están en la lista del servidor',()=>{for(const a of ['invitacionVer','invitacionResponder','invitacionBorrar'])assert.ok(ACTIONS.includes(a))});
console.log(`invitaciones-pg: ${n} comprobaciones`);process.exit(0);

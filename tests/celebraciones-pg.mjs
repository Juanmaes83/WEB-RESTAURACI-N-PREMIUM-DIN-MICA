/* Lote D · Celebraciones contra Postgres real (PGlite, todas las migraciones + las dos candidatas), servicio y ruta POST /api/quotes.
     node tests/celebraciones-pg.mjs — datos ficticios. Sin avisos y sin cobros. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {celebraciones,celebracionesEnabled,libroService,fiestaService,ACTIONS} from '../server/celebraciones.mjs';
import {PARTY_MENU} from '../celebraciones-datos.mjs';
import {normalizeParty,partyFrom,partyQuote,standing,tablePlan} from '../commerce/fiesta.mjs';
import {quote,normalizeTemplate} from '../commerce/configurator.mjs';
import {pagesFrom,contentFrom,newCode} from '../studio-celebraciones.mjs';
const projectModel=createRequire(import.meta.url)('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',OTHER='bbbbbbbb-cccc-4ddd-8eee-ffffffffffff',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';

/* ---------- cuentas de la fiesta, sin base ---------- */
const party=partyFrom({modules:{fiesta:{enabled:true,rooms:[{name:'Sala',max:40,look:'comedor'},{name:'Jardín',max:200,look:'jardin'}],days:15,min:10,contact:'x@y.es'},configurator:{templates:PARTY_MENU}}});
const PICKS=[['entrantes','jamon'],['entrantes','croquetas'],['entrantes','gambas'],['principal','merluza'],['postre','tarta'],['bebida','casa']].map(([stepId,optionId])=>({stepId,optionId}));
const ASK={people:24,room:0,style:'round',menu:'menu-celebracion',picks:PICKS};
await ok('importe: para 10, 24, 40, 57 y 200 personas coincide con M13, y las líneas suman el total',()=>{
  const m=normalizeTemplate(PARTY_MENU[0]);
  for(const people of [10,24,40,57,200]){const r=partyQuote(party,{...ASK,people,room:people>40?1:0}),q=quote(m,PICKS,people,false);assert.ok(r.ok);assert.equal(r.quote.totalMinor,q.totalMinor);assert.equal(r.quote.eachMinor,4200+350+250+300);assert.equal(r.quote.totalMinor,5100*people);assert.equal(r.quote.lines.reduce((s,l)=>s+l.total,0),r.quote.totalMinor)}
});
await ok('el precio que mande el navegador se ignora',()=>{const r=partyQuote(party,{...ASK,totalMinor:1,eachMinor:1,lines:[],picks:PICKS.map(p=>({...p,deltaMinor:-9999}))});assert.equal(r.quote.totalMinor,5100*24)});
await ok('personas, sala o menú imposibles no dan presupuesto',()=>{
  assert.equal(partyQuote(party,{...ASK,people:9}).reason,'people');assert.equal(partyQuote(party,{...ASK,people:201}).reason,'people');assert.equal(partyQuote(party,{...ASK,people:20.5}).reason,'people');
  assert.equal(partyQuote(party,{...ASK,people:41}).reason,'room-small');assert.equal(partyQuote(party,{...ASK,room:7}).reason,'room');assert.equal(partyQuote(party,{...ASK,room:'0'}).reason,'room');assert.equal(partyQuote(party,{...ASK,menu:'x'}).reason,'menu');assert.equal(partyQuote(party,{...ASK,picks:PICKS.slice(1)}).reason,'picks')});
await ok('sin encender, sin salas o sin menús no hay página',()=>{assert.equal(partyFrom({}),null);assert.equal(partyFrom({modules:{fiesta:{enabled:true,rooms:[]},configurator:{templates:PARTY_MENU}}}),null);assert.equal(partyFrom({modules:{fiesta:{enabled:true,rooms:[{name:'A',max:9}]}}}),null);assert.equal(normalizeParty({contact:'javascript:alert(1)'}).contact,'')});
await ok('plano: cada persona tiene su silla, nadie se sienta solo y las mesas no se pisan',()=>{
  for(const style of ['round','long'])for(let p=2;p<=200;p++){const r=tablePlan(p,style,1.3);assert.equal(r.seats.length,p);assert.equal(r.tables.reduce((s,t)=>s+t.n,0),p);if(p>2)assert.ok(r.tables.every(t=>t.n>1),`${style} ${p}`);
    for(let i=0;i<r.tables.length;i++)for(let j=0;j<i;j++){const a=r.tables[i],b=r.tables[j],w=(a.w||a.r*2)/2+(b.w||b.r*2)/2,h=(a.h||a.r*2)/2+(b.h||b.r*2)/2;assert.ok(Math.abs(a.x-b.x)>=w+1||Math.abs(a.y-b.y)>=h+1,`${style} ${p}`)}}
});
await ok('presupuesto: vigente, caducado, carta cambiada y menú retirado',()=>{
  const q=partyQuote(party,ASK).quote,s={quote:q,expiresAt:new Date(1000).toISOString()};assert.equal(standing(s,party,999).state,'current');assert.deepEqual(standing(s,party,1000),{state:'expired',today:q.totalMinor});
  const up={...party,menus:party.menus.map(m=>({...m,baseMinor:m.baseMinor+100}))};assert.deepEqual(standing(s,up,1),{state:'changed',today:q.totalMinor+2400});assert.deepEqual(standing(s,{...party,menus:[party.menus[1]]},1),{state:'gone',today:null});assert.equal(standing(s,null,1).state,'gone')});
await ok('libro: páginas a partir de las fotos y códigos sin letras que se confundan',()=>{
  assert.deepEqual(pagesFrom([{slot:'a',caption:'x'},{slot:'b'},{slot:'c'},{slot:'d'},{slot:'e',caption:'y'}]),[{photos:['a'],caption:'x'},{photos:['b','c'],caption:''},{photos:['d'],caption:''},{photos:['e'],caption:'y'}]);
  const c=contentFrom({title:'T',photos:[{slot:'a',caption:'x'}],dedications:[{text:'  ',author:''},{text:' hola ',author:' Ana '}]});assert.deepEqual(c.dedications,[{text:'hola',author:'Ana'}]);
  const seen=new Set();for(let i=0;i<300;i++){const k=newCode();assert.match(k,/^[A-HJ-NP-Z2-9]{8}$/);seen.add(k)}assert.ok(seen.size>295)});

/* ---------- base real ---------- */
const {db,rpc}=await pgSandbox();for(const f of ['restaurant_celebrations.sql','restaurant_celebration_notes.sql','restaurant_party_quotes.sql'])await db.exec(await readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8'));
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid'),($2,'otro@example.invalid')`,[OWNER,OTHER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const config=(k=0)=>JSON.stringify(projectModel.normalize({config:{brand:{name:'Casa Prueba',accent:'#5b2230'},modules:{fiesta:{enabled:true,rooms:[{name:'Sala',max:40}],days:10,min:10},configurator:{templates:PARTY_MENU.map(m=>({...m,baseMinor:m.baseMinor+k}))}}}}));
for(const [id,who] of [[R1,OWNER],[R2,OTHER]]){await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,who,config()]);await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[id,config()])}
const as=(who,anon=false)=>db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${who}',false); select set_config('request.jwt.claims','{"is_anonymous":${anon}}',false)`),admin=()=>db.exec(`reset role`);
const own=async(who,name,args,anon)=>{await as(who,anon);try{return await rpc('restaurant_celebration_'+name,args)}finally{await admin()}};
/* el servidor entra con su propio papel, no como administrador */
const server=async(name,args)=>{await db.exec('reset role; set role service_role');try{return await rpc(name,args)}finally{await admin()}};
const call=(r,action,body={})=>celebraciones({rpc:server},r,{action,...body});
const WEBP=Buffer.concat([Buffer.from('RIFF'),Buffer.alloc(4),Buffer.from('WEBP'),Buffer.alloc(300,7)]).toString('base64'),CODE='BODA-2026X',BOOK={title:'Bodas de oro',photos:{f1:{alt:'x'}},pages:[{photos:['f1'],caption:''}],dedications:[]};
let id,pass;
await ok('el dueño prepara el libro; el código no queda escrito en ningún sitio',async()=>{
  const r=await own(OWNER,'save',{p_project:R1,p_content:BOOK,p_code:CODE,p_days:30});id=r.id;assert.equal(r.status,'open');assert.ok((await own(OWNER,'photo_put',{p_project:R1,p_id:id,p_slot:'f1',p_mime:'image/webp',p_data:WEBP,p_permission:true})).slot);
  const row=(await db.query('select * from public.restaurant_celebrations')).rows[0];assert.ok(!JSON.stringify(row).toUpperCase().includes('BODA2026X')&&!JSON.stringify(row).includes(CODE));assert.match(row.code_hash,/^[0-9a-f]{64}$/)});
await ok('una foto exige permiso declarado, y ser una foto de verdad',async()=>{
  const put=x=>own(OWNER,'photo_put',{p_project:R1,p_id:id,p_slot:'f2',p_mime:'image/webp',p_data:WEBP,p_permission:true,...x});
  assert.equal((await put({p_permission:false})).error,'permission');assert.equal((await put({p_data:Buffer.from('<script>'.repeat(40)).toString('base64')})).error,'photo');assert.equal((await put({p_mime:'image/svg+xml'})).error,'photo');assert.equal((await put({p_mime:'image/jpeg'})).error,'photo');assert.equal((await put({p_data:'###'})).error,'photo');assert.equal((await put({p_slot:'../x'})).error,'photo')});
await ok('otro local, un anónimo o la clave pública no ven, tocan ni leen las tablas',async()=>{
  for(const [who,anon] of [[OTHER,false],[OWNER,true]]){assert.equal(await own(who,'list',{p_project:R1},anon),null);assert.equal(await own(who,'manage',{p_project:R1,p_id:id,p_what:'close'},anon),null);assert.equal(await own(who,'photo_own',{p_project:R1,p_id:id,p_slot:'f1'},anon),null);assert.equal(await own(who,'photo_put',{p_project:R1,p_id:id,p_slot:'f1',p_mime:'image/webp',p_data:WEBP,p_permission:true},anon),null)}
  /* con su propio local por delante tampoco llega al libro ajeno */
  assert.equal(await own(OTHER,'manage',{p_project:R2,p_id:id,p_what:'delete'}),null);assert.equal(await own(OTHER,'photo_own',{p_project:R2,p_id:id,p_slot:'f1'}),null);
  for(const role of ['anon','authenticated'])for(const q of ['select * from public.restaurant_celebrations','select * from public.restaurant_celebration_photos','select * from public.restaurant_celebration_passes','select * from public.restaurant_party_quotes',`select public.restaurant_celebration_open('${R1}','${id}','x','y')`,`select public.restaurant_celebration_photo('${R1}','${id}','y','f1')`,`select public.restaurant_party_quote_get('${R1}','x')`]){await db.exec(`reset role; set role ${role}`);await assert.rejects(db.query(q),/permission denied/,`${role}: ${q}`)}await admin()});
await ok('el enlace solo no abre nada: sin código, con uno malo o desde otro local, la misma respuesta',async()=>{
  const same={status:403,ok:false,reason:'code'};for(const [r,b,c] of [[R1,id,''],[R1,id,'MALO1234'],[R2,id,CODE],[R1,'33333333-4444-4555-8666-777777777777',CODE],[R1,'x',CODE]])assert.deepEqual(await call(r,'libroAbrir',{book:b,code:c}),same)});
await ok('con el código (con o sin guion, en minúsculas) se abre y el pase enseña las fotos',async()=>{
  const r=await call(R1,'libroAbrir',{book:id,code:' boda 2026x '});assert.equal(r.status,200);assert.equal(r.book.title,'Bodas de oro');assert.deepEqual(r.photos,['f1']);pass=r.pass;assert.match(pass,/^[A-Za-z0-9_-]{32}$/);
  const f=await call(R1,'libroFoto',{book:id,pass,photo:'f1'});assert.equal(f.mime,'image/webp');assert.equal(f.data,WEBP);const saved=(await db.query('select pass_hash from public.restaurant_celebration_passes')).rows.map(x=>x.pass_hash);assert.ok(saved.includes(createHash('sha256').update(pass).digest('hex'))&&!saved.includes(pass))});
await ok('las fotos tampoco se abren sin pase, con uno inventado, desde otro local ni desde otro libro',async()=>{
  const b2=(await own(OTHER,'save',{p_project:R2,p_content:BOOK,p_code:'OTRO2026',p_days:30})).id;await own(OTHER,'photo_put',{p_project:R2,p_id:b2,p_slot:'f1',p_mime:'image/webp',p_data:WEBP,p_permission:true});
  for(const [r,b,k] of [[R1,id,''],[R1,id,'x'.repeat(32)],[R2,id,pass],[R1,b2,pass],[R2,b2,pass]])assert.equal((await call(r,'libroFoto',{book:b,pass:k,photo:'f1'})).status,403);assert.equal((await call(R1,'libroFoto',{book:id,pass,photo:'f9'})).status,404)});
await ok('cinco códigos malos cierran la puerta 15 minutos, también al bueno',async()=>{
  for(let i=0;i<5;i++)assert.equal((await call(R1,'libroAbrir',{book:id,code:'MALO'+i})).status,403);const r=await call(R1,'libroAbrir',{book:id,code:CODE});assert.equal(r.status,429);assert.ok(r.seconds>890&&r.seconds<=900);
  await db.exec(`update public.restaurant_celebrations set locked_until=now()-interval '1 second'`);assert.equal((await call(R1,'libroAbrir',{book:id,code:CODE})).status,200)});
await ok('cerrar el libro corta también al que lo está leyendo; al reabrir, hace falta el código otra vez',async()=>{
  assert.equal((await call(R1,'libroFoto',{book:id,pass})).ok,true);await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'close'});assert.equal((await call(R1,'libroFoto',{book:id,pass,photo:'f1'})).status,403);assert.equal((await call(R1,'libroFoto',{book:id,pass})).status,403);
  assert.deepEqual(await call(R1,'libroAbrir',{book:id,code:CODE}),{status:410,ok:false,reason:'closed'});assert.equal((await call(R1,'libroAbrir',{book:id,code:'MALO'})).reason,'code');
  await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'reopen'});assert.equal((await call(R1,'libroFoto',{book:id,pass})).status,403);pass=(await call(R1,'libroAbrir',{book:id,code:CODE})).pass;assert.ok(pass)});
await ok('caducado: ni el código ni un pase que seguía vivo; en el Studio sale como caducado',async()=>{
  await db.query(`update public.restaurant_celebrations set expires_at=now()-interval '1 minute' where id=$1`,[id]);assert.equal((await call(R1,'libroFoto',{book:id,pass,photo:'f1'})).status,403);assert.equal((await call(R1,'libroAbrir',{book:id,code:CODE})).reason,'expired');assert.equal((await own(OWNER,'list',{p_project:R1}))[0].status,'expired')});
await ok('editar sin código mantiene el de antes; con código nuevo el viejo y los pases dejan de valer',async()=>{
  await own(OWNER,'save',{p_project:R1,p_id:id,p_content:{...BOOK,title:'Otro título'},p_code:'',p_days:5});const r=await call(R1,'libroAbrir',{book:id,code:CODE});assert.equal(r.book.title,'Otro título');
  await own(OWNER,'save',{p_project:R1,p_id:id,p_content:BOOK,p_code:'NUEVO777',p_days:5});assert.equal((await call(R1,'libroFoto',{book:id,pass:r.pass})).status,403);assert.equal((await call(R1,'libroAbrir',{book:id,code:CODE})).status,403);assert.equal((await call(R1,'libroAbrir',{book:id,code:'nuevo777'})).status,200);assert.equal((await own(OWNER,'save',{p_project:R1,p_content:BOOK,p_code:'corto',p_days:5})).error,'code')});
/* EX11 · dedicatorias de los invitados */
const NOTE={text:'  Que sean\n\n\n\notros cincuenta.  ',author:' La  tía Pili ',firma:'10,20 30,40|50,60',consent:true},leave=(k,x={},r=R1)=>call(r,'libroDedicar',{book:id,pass:k,...NOTE,...x}),wait=()=>own(OWNER,'notes',{p_project:R1}),decide=(n,what,who=OWNER,pr=R1)=>own(who,'note_decide',{p_project:pr,p_note:n,p_what:what});
const enter=async(code='nuevo777')=>(await call(R1,'libroAbrir',{book:id,code})).pass;let k1;
await ok('un invitado solo deja su dedicatoria si el dueño lo permite, con el libro abierto y marcando la casilla',async()=>{
  k1=await enter();assert.equal((await leave(k1)).reason,'off');await own(OWNER,'save',{p_project:R1,p_id:id,p_content:{...BOOK,guests:true},p_code:'',p_days:5});
  for(const x of [{consent:false},{consent:'true'}])assert.equal((await leave(k1,x)).reason,'consent');for(const x of [{text:'  '},{author:''},{text:7},{text:'a'.repeat(601)},{author:'a'.repeat(61)},{firma:'<svg>'},{firma:'1,2 3'}])assert.equal((await leave(k1,x)).status,422,JSON.stringify(x));
  for(const [k,r] of [['',R1],['x'.repeat(32),R1],[k1,R2]])assert.equal((await leave(k,{},r)).status,403);assert.deepEqual(await wait(),[])});
await ok('espera el visto bueno: nadie la ve en el libro; mandarla dos veces no la duplica',async()=>{
  assert.deepEqual(await leave(k1),{status:201,ok:true});assert.equal((await leave(k1)).ok,true);const l=await wait();assert.equal(l.length,1);assert.deepEqual([l[0].book,l[0].text,l[0].author,l[0].firma],[id,'Que sean\n\notros cincuenta.','La tía Pili','10,20 30,40|50,60']);assert.deepEqual((await call(R1,'libroAbrir',{book:id,code:'nuevo777'})).book.dedications,[])});
await ok('otro local, un anónimo o la clave pública ni las ven ni deciden',async()=>{
  const n=(await wait())[0].id;assert.equal(await own(OTHER,'notes',{p_project:R1}),null);assert.deepEqual(await own(OTHER,'notes',{p_project:R2}),[]);assert.equal(await own(OWNER,'notes',{p_project:R1},true),null);assert.equal(await decide(n,'add',OTHER),null);assert.equal((await decide(n,'add',OTHER,R2)).error,'gone');
  for(const role of ['anon','authenticated'])for(const q of ['select * from public.restaurant_celebration_notes',`select public.restaurant_celebration_note_leave('${R1}','${id}','x','y','z','',true)`]){await db.exec(`reset role; set role ${role}`);await assert.rejects(db.query(q),/permission denied/)}await admin();assert.equal((await wait()).length,1)});
await ok('aceptar la pasa al libro con su firma; quitar la borra; y no queda copia en la bandeja',async()=>{
  const n=(await wait())[0].id;assert.equal((await decide(n,'otra')).error,'what');assert.deepEqual(await decide(n,'add'),{done:'add'});assert.equal((await decide(n,'add')).error,'gone');assert.deepEqual((await call(R1,'libroAbrir',{book:id,code:'nuevo777'})).book.dedications,[{text:'Que sean\n\notros cincuenta.',author:'La tía Pili',firma:'10,20 30,40|50,60'}]);
  await leave(k1,{text:'Otra',firma:''});assert.deepEqual(await decide((await wait())[0].id,'drop'),{done:'drop'});assert.equal((await db.query('select count(*)::int c from public.restaurant_celebration_notes')).rows[0].c,0);assert.equal((await call(R1,'libroAbrir',{book:id,code:'nuevo777'})).book.dedications.length,1)});
await ok('hay tope por visita y por libro; con el libro lleno o cerrado no entra ninguna más',async()=>{
  for(let i=0;i<5;i++)assert.equal((await leave(k1,{text:'Nota '+i})).status,201);assert.equal((await leave(k1,{text:'Nota 6'})).status,429);assert.equal((await leave(await enter(),{text:'De otro invitado'})).status,201);
  await db.query(`update public.restaurant_celebrations set content=jsonb_set(content,'{dedications}',(select jsonb_agg(jsonb_build_object('text','x','author','y')) from generate_series(1,60))) where id=$1`,[id]);const n=(await wait())[0].id;assert.equal((await decide(n,'add')).error,'full');assert.equal((await wait()).length,6,'no se pierde');
  await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'close'});assert.equal((await leave(k1,{text:'Tarde'})).status,403);await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'reopen'})});
await ok('borrar el libro borra sus fotos y sus pases',async()=>{await own(OWNER,'manage',{p_project:R1,p_id:id,p_what:'delete'});for(const t of ['photos','passes','notes'])assert.equal((await db.query(`select count(*)::int c from public.restaurant_celebration_${t} where celebration_id=$1`,[id])).rows[0].c,0)});

const spy=async()=>Object.fromEntries((await db.query(`select relname from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname='public' and c.relkind='r'`)).rows.map(r=>[r.relname,0]).sort()),count=async()=>{const o=await spy();for(const k of Object.keys(o))o[k]=(await db.query(`select count(*)::int c from public."${k}"`)).rows[0].c;return o};
let qid;
await ok('presupuesto guardado: lo calcula el servidor y no toca reservas, pedidos ni cobros',async()=>{
  const before=await count(),c=await call(R1,'fiestaCarta');assert.equal(c.brand.name,'Casa Prueba');assert.equal(c.brand.color,'#5b2230');assert.equal((await call(R1,'fiestaCalcular',ASK)).quote.totalMinor,122400);const r=await call(R1,'fiestaGuardar',{...ASK,totalMinor:1});assert.equal(r.status,201);assert.equal(r.quote.totalMinor,122400);qid=r.id;
  const after=await count(),moved=Object.keys(after).filter(k=>after[k]!==before[k]);assert.deepEqual(moved,['restaurant_party_quotes']);const row=(await db.query('select * from public.restaurant_party_quotes')).rows[0];assert.deepEqual(Object.keys(row).sort(),['created_at','expires_at','id','project_id','quote'])});
await ok('volver a verlo: vigente, con carta cambiada, caducado; y otro local no lo ve',async()=>{
  assert.equal((await call(R1,'fiestaVer',{id:qid})).state,'current');assert.equal((await call(R2,'fiestaVer',{id:qid})).status,404);assert.equal((await call(R1,'fiestaVer',{id:"x' or 1=1"})).status,404);
  await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,2,$2::jsonb)`,[R1,config(100)]);const ch=await call(R1,'fiestaVer',{id:qid});assert.equal(ch.state,'changed');assert.equal(ch.today,124800);assert.equal(ch.quote.totalMinor,122400);
  const late=fiestaService({rpc:server,now:()=>Date.now()+11*864e5});assert.equal((await late.get(R1,{id:qid})).state,'expired')});
await ok('dormido por defecto y nunca en Producción',()=>{assert.equal(celebracionesEnabled({}),false);assert.equal(celebracionesEnabled({CELEBRACIONES_TEST:'1'}),true);assert.equal(celebracionesEnabled({CELEBRACIONES_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(ACTIONS.length,15);assert.ok(libroService({rpc})) });
await ok('la fiesta de ejemplo solo se ofrece con la web, la cámara y las voces encendidas en ese local',async()=>{const ver=async m=>celebraciones({rpc:server,env:{VERCEL_ENV:'production',MODULES_BY_RESTAURANT:`${R1}:${m}`}},R1,{action:'fiestaCarta'});assert.equal((await ver('celebraciones,web-evento,camara-fiesta,voz-fiesta')).ejemplo,true);for(const m of ['celebraciones','celebraciones,web-evento','celebraciones,web-evento,camara-fiesta','celebraciones,camara-fiesta,voz-fiesta']){const x=await ver(m);assert.equal(x.ok,true);assert.equal('ejemplo' in x,false,m)}});
console.log(`celebraciones-pg: ${n} comprobaciones`);process.exit(0);

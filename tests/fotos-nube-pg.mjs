/* «Mis fotos» en la cuenta: la candidata restaurant_photos.sql sobre las migraciones de verdad (PGlite), con y sin permisos por persona. Datos ficticios.
     node tests/fotos-nube-pg.mjs */
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {pgSandbox} from './support/pg-sandbox.mjs';
let n=0;const ok=async(m,f)=>{await f();n++;console.log('PASS',m)},sql=f=>readFile(new URL('../supabase/candidates/'+f,import.meta.url),'utf8');
const U=i=>`00000000-0000-4000-8000-00000000000${i}`,[OWNER,OTHER,EDITOR,PUB]=[1,2,3,4].map(U),F=i=>`aaaaaaaa-0000-4000-8000-00000000000${i}`;
for(const roles of [false,true]){
  const {db}=await pgSandbox(),tag=roles?'con permisos por persona':'solo con dueño';
  await db.exec(`alter table storage.objects enable row level security;grant usage on schema auth,storage to authenticated;grant select,insert on storage.objects to authenticated`);
  if(roles)await db.exec(await sql('restaurant_project_roles_reviewed.up.sql'));
  await db.exec(await sql('restaurant_photos.sql'));
  for(const u of [OWNER,OTHER,EDITOR,PUB])await db.query('insert into auth.users(id) values ($1)',[u]);
  const as=async(u,f,anon=false)=>{await db.exec('begin');try{await db.exec('set local role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",[u,JSON.stringify({is_anonymous:anon})]);const r=await f();await db.exec('commit');return r}catch(e){await db.exec('rollback');throw e}};
  const no=(u,f,anon)=>assert.rejects(as(u,f,anon),/policy|permission|denied|cannot move|violates/i);
  const snap=JSON.stringify({schemaVersion:5,brand:{},content:{},media:{},menu:{dishes:[]},motion:{},productDetail:{},modules:{},experiences:{},seoGeo:{},publish:{},extensions:{}});
  const nuevo=u=>as(u,()=>db.query("insert into public.restaurant_projects(name,snapshot) values ('Local ficticio',$1) returning id",[snap])).then(r=>r.rows[0].id),P1=await nuevo(OWNER),P2=await nuevo(OTHER);
  if(roles)for(const [u,r] of [[EDITOR,'editor'],[PUB,'publisher']])await as(OWNER,()=>db.query('select public.restaurant_set_project_member($1,$2,$3)',[P1,u,r]));
  const archivo=(p,f)=>db.query("insert into storage.objects(bucket_id,name) values ('restaurant-drafts',$1)",[p+'/'+f]),apunta=(p,f,x={})=>db.query('insert into public.restaurant_photos(project_id,id,category,alt,name,w,h) values ($1,$2,$3,$4,$5,$6,$7) returning id',[p,f,x.cat||'platos',x.alt??'Arroz','arroz.webp',x.w||1600,900]),ve=u=>as(u,()=>db.query('select id,alt,deleted_at from public.restaurant_photos order by id')).then(r=>r.rows);
  await ok(`${tag} · el dueño sube, apunta y ve sus fotos; sin archivo no se puede apuntar`,async()=>{await no(OWNER,()=>apunta(P1,F(1)));await as(OWNER,()=>archivo(P1,F(1)));await as(OWNER,()=>apunta(P1,F(1)));assert.deepEqual((await ve(OWNER)).map(r=>r.id),[F(1)])});
  await ok(`${tag} · otro local no ve, no apunta y no cambia nada; una sesión anónima, tampoco`,async()=>{assert.equal((await ve(OTHER)).length,0);await no(OTHER,()=>apunta(P1,F(1)));assert.equal((await as(OTHER,()=>db.query("update public.restaurant_photos set alt='x' returning id"))).rows.length,0);await db.query("insert into storage.objects(bucket_id,name) values ('restaurant-drafts',$1)",[P1+'/'+F(7)]);await no(OWNER,()=>apunta(P1,F(7)),true)});
  await ok(`${tag} · se cambia el texto y se quita; la hora la pone el servidor, y una foto no se cambia de local ni se borra de verdad`,async()=>{
    const a=(await db.query('select updated_at t,created_at c from public.restaurant_photos')).rows[0];await as(OWNER,()=>db.query("update public.restaurant_photos set alt='Arroz a banda',deleted_at=now() where id=$1",[F(1)]));const b=(await db.query('select updated_at t,created_at c,alt,deleted_at d from public.restaurant_photos')).rows[0];
    assert.ok(+b.t>+a.t&&+b.c===+a.c&&b.alt==='Arroz a banda'&&b.d);await no(OWNER,()=>db.query('update public.restaurant_photos set project_id=$1',[P2]));await assert.rejects(db.query('update public.restaurant_photos set project_id=$1',[P2]),/cannot move/);await no(OWNER,()=>db.query('delete from public.restaurant_photos'));await no(OWNER,()=>db.query("update public.restaurant_photos set updated_at='2000-01-01'"))});
  await ok(`${tag} · medidas, categoría y texto fuera de lo permitido se rechazan`,async()=>{await as(OWNER,()=>archivo(P1,F(2)));for(const x of [{cat:'otra'},{alt:'x'.repeat(141)},{w:1601}])await no(OWNER,()=>apunta(P1,F(2),x))});
  if(roles)await ok(`${tag} · quien edita apunta y cambia; quien solo publica mira`,async()=>{await as(EDITOR,()=>archivo(P1,F(3)));await as(EDITOR,()=>apunta(P1,F(3)));assert.equal((await as(EDITOR,()=>db.query("update public.restaurant_photos set alt='Sala' where id=$1 returning id",[F(3)]))).rows.length,1);assert.equal((await ve(PUB)).length,2);await no(PUB,()=>apunta(P1,F(7)));assert.equal((await as(PUB,()=>db.query("update public.restaurant_photos set alt='no' returning id"))).rows.length,0)});
  await ok(`${tag} · al borrar el proyecto se va su índice`,async()=>{await db.query('delete from public.restaurant_projects where id=$1',[P1]);assert.equal((await db.query('select 1 from public.restaurant_photos')).rows.length,0)});
}
console.log(`fotos-nube-pg: ${n} pruebas`);process.exit(0);

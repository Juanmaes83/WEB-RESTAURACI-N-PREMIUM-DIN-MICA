import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

// Migración revisada de permisos e historial: subida, comportamiento y reversión exacta. Solo PGlite.
const sql=name=>readFile(new URL('../supabase/'+name,import.meta.url),'utf8');
const db=new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth; create schema storage;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
grant usage on schema auth,storage to authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant select,insert on storage.objects to authenticated;
create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;`);
await db.exec(await sql('migrations/20261209185643_restaurant_projects_draft_ownership.sql'));
await db.exec(await sql('migrations/20261209190000_restaurant_preview_publications.sql'));
await db.exec(await sql('migrations/20261217130000_site_hosts.sql'));

const fingerprint=async()=>(await db.query(`
  select 'policy '||schemaname||'.'||tablename||'.'||policyname||' '||cmd||' '||coalesce(qual,'')||'|'||coalesce(with_check,'') x from pg_policies
  union all select 'func '||p.proname||' '||md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
  union all select 'col '||table_name||'.'||column_name||' '||data_type from information_schema.columns where table_schema='public'
  union all select 'trigger '||tgname||' '||tgrelid::regclass from pg_trigger where not tgisinternal
  union all select 'table '||table_name from information_schema.tables where table_schema='public'
  order by 1`)).rows.map(r=>r.x);
const before=await fingerprint();

const ids=['owner','editor','publisher','both','third'].reduce((o,k,i)=>({...o,[k]:`00000000-0000-4000-8000-00000000000${i+1}`}),{});
for(const id of Object.values(ids))await db.query('insert into auth.users values ($1)',[id]);
await db.exec(await sql('candidates/restaurant_project_roles_reviewed.up.sql'));

async function as(user,fn,anonymous=false){
  await db.exec('begin');
  try{
    await db.exec('set local role authenticated');
    if(user)await db.query("select set_config('request.jwt.claim.sub',$1,true)",[user]);
    await db.query("select set_config('request.jwt.claims',$1,true)",[JSON.stringify({is_anonymous:anonymous})]);
    return await fn();
  }finally{await db.exec('rollback')}
}
const denied=async(label,fn,code)=>{
  try{await fn()}catch(e){if(code)assert.equal(e.code||e.message.match(/\d{5}/)?.[0],code,label+' '+e.message);return}
  assert.fail(label+': debía denegarse');
};
// el estado persiste entre «sesiones»: se escribe con el propietario y se confirma con commit
async function commit(user,fn){
  await db.exec('begin');
  try{
    await db.exec('set local role authenticated');
    await db.query("select set_config('request.jwt.claim.sub',$1,true)",[user]);
    await db.query("select set_config('request.jwt.claims','{\"is_anonymous\":false}',true)");
    const r=await fn();await db.exec('commit');return r;
  }catch(e){await db.exec('rollback');throw e}
}
const payload=JSON.stringify({schemaVersion:5,brand:{},content:{},media:{},menu:{dishes:[{id:'a',name:'Sopa',price:'10'}]},motion:{},productDetail:{},modules:{},experiences:{},seoGeo:{},publish:{},extensions:{}});
const project=(await commit(ids.owner,()=>db.query("insert into public.restaurant_projects(name,snapshot) values ('QA',$1) returning id",[payload]))).rows[0].id;
const edit=(user,v)=>db.query("update public.restaurant_projects set version=$2::int,snapshot=jsonb_set(snapshot,'{menu,dishes,0,price}',to_jsonb($2::int::text)) where id=$1 returning version",[project,v]);

// asignar y retirar: solo el propietario
await commit(ids.owner,async()=>{
  await db.query("select public.restaurant_set_project_member($1,$2,'editor')",[project,ids.editor]);
  await db.query("select public.restaurant_set_project_member($1,$2,'publisher')",[project,ids.publisher]);
  await db.query("select public.restaurant_set_project_member($1,$2,'editor_publisher')",[project,ids.both]);
});
await as(ids.editor,()=>denied('el editor no asigna',()=>db.query("select public.restaurant_set_project_member($1,$2,'publisher')",[project,ids.third]),'42501'));
await as(ids.third,()=>denied('un tercero no asigna',()=>db.query("select public.restaurant_set_project_member($1,$2,'editor')",[project,ids.third]),'42501'));
await as(ids.owner,()=>denied('el propietario no se reasigna',()=>db.query("select public.restaurant_set_project_member($1,$2,'editor')",[project,ids.owner]),'22023'));
await as(ids.owner,()=>denied('rol inválido',()=>db.query("select public.restaurant_set_project_member($1,$2,'admin')",[project,ids.third]),'22023'));

// nombres de las fotos: dos identificadores de verdad; 36 guiones o cualquier otra cosa se rechazan (#196)
const foto=n=>db.query("insert into storage.objects(bucket_id,name) values ('restaurant-drafts',$1)",[n]);
await as(ids.editor,()=>foto(project+'/00000000-0000-4000-8000-000000000005'));
for(const n of ['-'.repeat(36),'0'.repeat(36),'00000000-0000-4000-8000-00000000000','../secreto'])await as(ids.editor,()=>denied('nombre de foto '+n,()=>foto(project+'/'+n),'42501'));

// lectura
for(const [who,u] of [['editor',ids.editor],['publisher',ids.publisher],['both',ids.both]])
  assert.equal(await as(u,async()=>(await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n),1,who+' lee');
assert.equal(await as(ids.third,async()=>(await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n),0,'tercero no lee');
assert.equal(await as(ids.owner,async()=>(await db.query('select count(*)::int n from public.restaurant_project_members')).rows[0].n),3);
assert.equal(await as(ids.third,async()=>(await db.query('select count(*)::int n from public.restaurant_project_members')).rows[0].n),0,'tercero no ve miembros');
assert.equal(await as(ids.owner,async()=>(await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n),1,'anónimo');
assert.equal(await as(ids.owner,async()=>(await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n,true),0,'sesión anónima del propietario no lee') ;

// edición
await commit(ids.editor,()=>edit(ids.editor,2));
await commit(ids.both,()=>edit(ids.both,3));
await as(ids.publisher,async()=>{const r=await db.query("update public.restaurant_projects set version=4 where id=$1 returning version",[project]);assert.equal(r.rows.length,0,'el publicador no edita')});
await as(ids.third,async()=>{const r=await db.query("update public.restaurant_projects set version=4 where id=$1 returning version",[project]);assert.equal(r.rows.length,0,'el tercero no edita')});

// publicación
await as(ids.editor,()=>denied('el editor no publica',()=>db.query('select public.restaurant_publish_preview($1,3)',[project]),'42501'));
await as(ids.third,()=>denied('el tercero no publica',()=>db.query('select public.restaurant_publish_preview($1,3)',[project]),'42501'));
await as(ids.owner,()=>denied('anónimo no publica',()=>db.query('select public.restaurant_publish_preview($1,3)',[project]),'42501'),true);
const pub=await commit(ids.publisher,async()=>(await db.query('select public.restaurant_publish_preview($1,3) id',[project])).rows[0].id);
const row=(await db.query('select published_by,draft_version from public.restaurant_preview_publications where id=$1',[pub])).rows[0];
assert.equal(row.published_by,ids.publisher);assert.equal(row.draft_version,3);
assert.equal(await commit(ids.both,async()=>(await db.query('select public.restaurant_publish_preview($1,3) id',[project])).rows[0].id),pub,'idempotente');
assert.equal((await db.query('select (public.site_publication($1)->>\'version\')::int v',[project])).rows[0].v,3);

// fotos: solo editan quienes editan
const obj=`${project}/00000000-0000-4000-8000-0000000000aa`;
await as(ids.editor,()=>db.query("insert into storage.objects values ('restaurant-drafts',$1)",[obj]));
await as(ids.both,()=>db.query("insert into storage.objects values ('restaurant-drafts',$1)",[obj]));
await as(ids.publisher,()=>denied('el publicador no sube',()=>db.query("insert into storage.objects values ('restaurant-drafts',$1)",[obj])));
await as(ids.third,()=>denied('el tercero no sube',()=>db.query("insert into storage.objects values ('restaurant-drafts',$1)",[obj])));

// historial: actor de la sesión, sin copiar la carta; el tercero no lo ve
const log=(await db.query('select version,actor_id,menu_changed,modules_changed from public.restaurant_revision_log where project_id=$1 order by version',[project])).rows;
assert.deepEqual(log.map(r=>[r.version,r.actor_id]),[[1,ids.owner],[2,ids.editor],[3,ids.both]]);
assert.equal(log[1].menu_changed,true);assert.equal(log[1].modules_changed,false);
assert.equal(await as(ids.third,async()=>(await db.query('select count(*)::int n from public.restaurant_revision_log')).rows[0].n),0,'tercero no ve el historial');
await as(ids.owner,()=>denied('el historial no se escribe a mano',()=>db.query("insert into public.restaurant_revision_log(project_id,version,menu_changed,modules_changed) values ($1,9,false,false)",[project])));
await as(ids.owner,()=>denied('el historial es inmutable',()=>db.query('delete from public.restaurant_revision_log where project_id=$1',[project])));

// revocar: pierde el acceso de inmediato
await commit(ids.owner,()=>db.query('select public.restaurant_set_project_member($1,$2,null)',[project,ids.editor]));
assert.equal(await as(ids.editor,async()=>(await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n),0,'revocado no lee');
await as(ids.editor,()=>denied('revocado no sube',()=>db.query("insert into storage.objects values ('restaurant-drafts',$1)",[obj])));
await as(ids.editor,()=>denied('revocado no publica',()=>db.query('select public.restaurant_publish_preview($1,3)',[project]),'42501'));

// reversión exacta
const created={before:new Set(before)};
await db.exec('delete from public.restaurant_preview_publications');
await db.exec(await sql('candidates/restaurant_project_roles_reviewed.down.sql'));
const after=await fingerprint();
assert.deepEqual(after,before,'la reversión no deja el esquema como estaba');
// y el propietario sigue trabajando como antes
await commit(ids.owner,()=>db.query('select public.restaurant_publish_preview($1,3)',[project]));
await as(ids.publisher,async()=>assert.equal((await db.query('select count(*)::int n from public.restaurant_projects')).rows[0].n,0));
console.log('PASS permisos e historial: subida, 4 perfiles, revocación, fotos, publicación idempotente y reversión exacta');

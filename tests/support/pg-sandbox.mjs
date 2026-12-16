/* Postgres real en memoria (PGlite, WebAssembly) con lo mínimo de Supabase para aplicar
   supabase/migrations en orden: roles anon/authenticated/service_role, auth.users, auth.uid(),
   y storage.buckets/objects si alguna migración los usa. Solo pruebas; sin red. */
import {readdir,readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const STUB=`
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end $$;
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key, email text, is_anonymous boolean default false);
create or replace function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $f$;
create or replace function auth.jwt() returns jsonb language sql stable as $f$ select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}') $f$;
create schema if not exists storage;
create table if not exists storage.buckets (id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, metadata jsonb, created_at timestamptz default now());
create or replace function storage.foldername(name text) returns text[] language sql immutable as $f$ select string_to_array(name, '/') $f$;
`;

export async function pgSandbox({migrationsDir=new URL('../../supabase/migrations/',import.meta.url)}={}){
  const db=new PGlite();
  await db.exec(STUB);
  const files=(await readdir(migrationsDir)).filter(f=>f.endsWith('.sql')).sort();
  for(const f of files){
    try{await db.exec(await readFile(new URL(f,migrationsDir),'utf8'))}
    catch(e){throw new Error(`migración ${f}: ${e.message}`)}
  }
  /* rpc(nombre,args) como PostgREST: argumentos con nombre, resultado jsonb */
  const rpc=async(name,args)=>{
    const keys=Object.keys(args).filter(k=>args[k]!==null&&args[k]!==undefined);
    const sql=`select public.${name}(${keys.map((k,i)=>`${k} => $${i+1}`).join(', ')}) as r`;
    const vals=keys.map(k=>typeof args[k]==='object'?JSON.stringify(args[k]):args[k]);
    const {rows}=await db.query(sql,vals);
    return rows[0]?.r??null;
  };
  return {db,rpc,files};
}

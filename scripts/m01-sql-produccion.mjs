#!/usr/bin/env node
/* M01 · guion de migraciones para la base de datos de PRODUCCIÓN (docs/M01-GUION-ENCENDIDO.md, paso B).
   Junta supabase/migrations/*.sql, en orden, en UN solo archivo para pegar en el editor SQL de Supabase:
   · todo dentro de una transacción: si algo falla, no queda nada a medias;
   · se niega a correr si la base ya tiene tablas de Food Studio (no se aplica dos veces);
   · deja apuntada cada migración en supabase_migrations.schema_migrations, como haría la CLI;
   · termina con la comprobación de supabase/checks/m01-produccion.sql.
   Uso:  node scripts/m01-sql-produccion.mjs --salida=../m01-migraciones-produccion.sql
   El archivo generado NO se sube al repo (contiene solo SQL del repo, pero es un artefacto). */
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const ROOT=new URL('../',import.meta.url);
const DIR=new URL('supabase/migrations/',ROOT);

export async function migrationFiles(){
  return (await readdir(DIR)).filter(f=>/^\d{14}_[a-z0-9_]+\.sql$/.test(f)).sort();
}

export async function buildProductionSql(){
  const files=await migrationFiles();
  const parts=[];
  const hash=createHash('sha256');
  parts.push(`-- Food Studio · migraciones de PRODUCCIÓN (${files.length}) · generado por scripts/m01-sql-produccion.mjs`,
    `-- Pegar entero en Supabase → SQL Editor → Run. Una sola transacción: si algo falla, no se aplica nada.`,
    `begin;`,
    `do $guard$ begin`,
    `  if to_regclass('public.restaurant_projects') is not null then`,
    `    raise exception 'Esta base ya tiene las tablas de Food Studio: no se vuelve a aplicar. No se ha cambiado nada.';`,
    `  end if;`,
    `end $guard$;`,
    `create schema if not exists supabase_migrations;`,
    `create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);`);
  for(const f of files){
    const sql=await readFile(new URL(f,DIR),'utf8');
    hash.update(f).update(sql);
    const [version,...rest]=f.replace(/\.sql$/,'').split('_');
    parts.push('',`-- ===== ${f} =====`,sql.trimEnd(),
      `insert into supabase_migrations.schema_migrations(version,name) values ('${version}','${rest.join('_')}');`);
  }
  parts.push('',`commit;`,'',`-- Comprobación (también se puede ejecutar sola: supabase/checks/m01-produccion.sql)`,
    (await readFile(new URL('supabase/checks/m01-produccion.sql',ROOT),'utf8')).trimEnd(),'');
  return {sql:parts.join('\n'),files,digest:hash.digest('hex').slice(0,12)};
}

if(import.meta.url===new URL(process.argv[1],'file:').href||process.argv[1]?.endsWith('m01-sql-produccion.mjs')){
  const out=process.argv.find(a=>a.startsWith('--salida='))?.slice(9);
  const {sql,files,digest}=await buildProductionSql();
  if(out){await writeFile(out,sql);console.error(`Escrito ${out}: ${files.length} migraciones, huella ${digest}.`)}
  else process.stdout.write(sql);
}

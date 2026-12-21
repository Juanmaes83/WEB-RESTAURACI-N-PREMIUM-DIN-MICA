/* M01 · guion de encendido: el SQL de migraciones de Producción y el local de prueba, contra Postgres real
   (PGlite) vacío, como estará la base nueva. node tests/m01-guion-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {mkdtemp,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {buildProductionSql,migrationFiles} from '../scripts/m01-sql-produccion.mjs';
import {buildLocalSql,LOCAL_NAME,LOCATION_ID} from '../scripts/m01-local-prueba.mjs';
import {siteService} from '../server/site.mjs';
import {quotesService} from '../server/quotes.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const empty=pathToFileURL(await mkdtemp(join(tmpdir(),'m01-vacia-'))+'/');
const {db,rpc}=await pgSandbox({migrationsDir:empty});   /* solo lo mínimo de Supabase, sin migraciones */
const q=async(sql,args)=>(await db.query(sql,args)).rows;
const files=await migrationFiles();
const {sql}=await buildProductionSql();
const OWNER='aaaaaaaa-0000-4000-8000-000000000001';
const EMAIL='dueno-prueba@example.invalid';
const NOW=Date.parse('2026-12-21T12:00:00+01:00');

await ok('el SQL de Producción junta todas las migraciones en orden, en una transacción y con registro',async()=>{
  assert.ok(files.length>=17,'migraciones: '+files.length);
  let at=-1;for(const f of files){const i=sql.indexOf(`-- ===== ${f} =====`);assert.ok(i>at,f);at=i}
  assert.match(sql,/^begin;$/m);assert.match(sql,/^commit;$/m);
  assert.equal((sql.match(/insert into supabase_migrations\.schema_migrations/g)||[]).length,files.length);
  assert.ok(sql.indexOf('ya tiene las tablas')<sql.indexOf(`-- ===== ${files[0]} =====`),'la guarda va antes de la primera migración');
});

await ok('aplicado sobre una base vacía: todas las migraciones y la comprobación en verde',async()=>{
  await db.exec(sql);
  const rows=await q(`select version,name from supabase_migrations.schema_migrations order by version`);
  assert.deepEqual(rows.map(r=>`${r.version}_${r.name}.sql`),files);
  const checks=await q(await readFile(new URL('../supabase/checks/m01-produccion.sql',import.meta.url),'utf8'));
  assert.equal(checks.length,9);
  for(const c of checks)assert.equal(c.ok,true,`${c.comprobacion}: ${c.detalle}`);
  assert.match(checks[0].detalle,new RegExp(`^${files.length} · última ${files.at(-1).slice(0,14)}$`));
});

await ok('repetirlo no cambia nada: se niega antes de tocar la base',async()=>{
  const before=await q(`select count(*)::int n from supabase_migrations.schema_migrations`);
  await assert.rejects(db.exec(sql),/ya tiene las tablas de Food Studio/);
  await db.exec('rollback');
  assert.deepEqual(await q(`select count(*)::int n from supabase_migrations.schema_migrations`),before);
});

await ok('local de prueba: sin el usuario de prueba se niega y no crea nada',async()=>{
  await assert.rejects(db.exec(buildLocalSql(EMAIL)),/No existe ese usuario/);
  await db.exec('rollback');
  assert.deepEqual(await q(`select count(*)::int n from public.restaurant_projects`),[{n:0}]);
});

let LOCAL;
await ok('local de prueba: se crea y se PUBLICA con la función de Studio, con los disparadores activos',async()=>{
  await q(`insert into auth.users(id,email) values ($1,$2)`,[OWNER,EMAIL]);
  await db.exec(buildLocalSql(EMAIL.toUpperCase()));   /* el correo no distingue mayúsculas */
  const p=await q(`select id,owner_id,name,version,snapshot->>'status' status from public.restaurant_projects`);
  assert.equal(p.length,1);assert.equal(p[0].owner_id,OWNER);assert.equal(p[0].name,LOCAL_NAME);assert.equal(p[0].status,'draft');
  LOCAL=p[0].id;
  const pub=await q(`select draft_version from public.restaurant_preview_publications where project_id=$1`,[LOCAL]);
  assert.deepEqual(pub,[{draft_version:1}]);
  assert.equal(await q(`select current_setting('request.jwt.claim.sub',true) s`).then(r=>r[0].s||''),'','no deja una sesión simulada abierta');
});

await ok('local de prueba: repetirlo no duplica',async()=>{
  await assert.rejects(db.exec(buildLocalSql(EMAIL)),/ya tiene el local de prueba/);
  await db.exec('rollback');
  assert.deepEqual(await q(`select count(*)::int n from public.restaurant_projects`),[{n:1}]);
});

await ok('la web publicada del local de prueba: carta ficticia, pedido online y un local de recogida',async()=>{
  const r=await siteService({rpc}).site(LOCAL);
  assert.equal(r.status,200);assert.equal(r.version,1);
  const s=JSON.stringify(r.snapshot);
  assert.match(s,/Casa Prueba M01/);assert.match(s,/Arroz de prueba/);assert.match(s,/ficticio/);
  assert.doesNotMatch(s,/allergen/i,'no se inventan alérgenos');
});

await ok('presupuesto del servidor con la carta publicada: 12,00 € con IVA incluido en recogida',async()=>{
  const svc=quotesService({rpc,restaurantId:LOCAL,now:()=>NOW});
  const p=await svc.create({locationId:LOCATION_ID,mode:'pickup',lines:[{id:'arroz-prueba',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000'}});
  assert.equal(p.status,201,JSON.stringify(p));assert.equal(p.quote.breakdown.totalMinor,1200);assert.equal(p.quote.currency,'EUR');
  /* R5 (tests/quotes-un-local-r5.mjs): la web publicada no indica local; con uno solo, el servidor usa ese */
  const sin=await svc.create({mode:'pickup',lines:[{id:'arroz-prueba',qty:1}],contact:{name:'Cliente ficticio',phone:'600000000'}});
  assert.equal(sin.status,201,JSON.stringify(sin));assert.equal(sin.quote.locationId,LOCATION_ID);assert.equal(sin.quote.breakdown.totalMinor,1200);
});

await ok('el dueño de prueba entra como dueño en cocina y equipo',async()=>{
  assert.deepEqual(await rpc('staff_actor',{p_restaurant:LOCAL,p_user:OWNER}),{'*':'owner'});
});

await ok('el generador no acepta correos que puedan romper el SQL',async()=>{
  for(const bad of ["x'@y.es","a@b","","x@y.es'; drop table x; --"])assert.throws(()=>buildLocalSql(bad),/dueno/);
});

console.log(`PASS M01 · guion de migraciones y local de prueba (Postgres) · ${n}/${n}`);

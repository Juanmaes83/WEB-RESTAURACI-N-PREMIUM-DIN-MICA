/* M01 · R1: en Producción el servidor nunca usa el sandbox de Supabase.
   Preview y local siguen igual. Cubre la regla común, el comercio, la facturación y el enrutado por dominio. */
import assert from 'node:assert/strict';
import {serverSupabaseUrl,serverPublishableKey} from '../server/supabase-env.mjs';
import * as commerce from '../server/commerce-http.mjs';
import * as billing from '../server/billing-http.mjs';
import {siteRewrite} from '../server/site-host.mjs';

let n=0;const ok=name=>{n++;console.log('PASS',name)};
const SANDBOX='https://sandboxref.supabase.co', PROD='https://prodref.supabase.co';
const SANDBOX_KEY='sb_publishable_sandbox', PROD_KEY='sb_publishable_prod';
const TOKEN='Bearer '+'a'.repeat(40);

/* 1 · la regla */
{
  const both={SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY,RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY};
  assert.equal(serverSupabaseUrl({VERCEL_ENV:'production',...both}),PROD);
  assert.equal(serverPublishableKey({VERCEL_ENV:'production',...both}),PROD_KEY,'en Producción la clave pública es la de producción, no la del sandbox');
  assert.equal(serverSupabaseUrl({VERCEL_ENV:'production',RESTAURANT_SANDBOX_URL:SANDBOX}),'','sin SUPABASE_URL no se cae al sandbox');
  assert.equal(serverPublishableKey({VERCEL_ENV:'production',RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY}),'');
  assert.equal(serverSupabaseUrl({VERCEL_ENV:'production',SUPABASE_URL:SANDBOX,RESTAURANT_SANDBOX_URL:SANDBOX}),'','SUPABASE_URL apuntando al sandbox se rechaza');
  assert.equal(serverPublishableKey({VERCEL_ENV:'production',SUPABASE_PUBLISHABLE_KEY:SANDBOX_KEY,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY}),'');
  ok('Producción: solo SUPABASE_*; sin ellas o apuntando al sandbox → vacío');
  /* Preview y local: comportamiento anterior, sin cambios */
  for(const VERCEL_ENV of ['preview',undefined]){
    assert.equal(serverSupabaseUrl({VERCEL_ENV,RESTAURANT_SANDBOX_URL:SANDBOX}),SANDBOX);
    assert.equal(serverSupabaseUrl({VERCEL_ENV,...both}),PROD);
    assert.equal(serverPublishableKey({VERCEL_ENV,...both}),SANDBOX_KEY);
    assert.equal(serverPublishableKey({VERCEL_ENV,SUPABASE_PUBLISHABLE_KEY:PROD_KEY}),PROD_KEY);
  }
  ok('Preview y local: igual que antes');
}

/* 2 · las rutas reales, con process.env y fetch simulados: nada sale hacia el sandbox en Producción */
const calls=[];
const realFetch=globalThis.fetch;
globalThis.fetch=async u=>{calls.push(String(u));return new Response(JSON.stringify({id:'u1',email:'a@b.c'}),{status:200,headers:{'Content-Type':'application/json'}})};
const withEnv=async(env,fn)=>{const saved=process.env;process.env={...env};try{return await fn()}finally{process.env=saved}};
try{
  const prodSandboxOnly={VERCEL_ENV:'production',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY,SUPABASE_SECRET_KEY:'sb_secret_x'};
  await withEnv(prodSandboxOnly,async()=>{
    assert.equal(commerce.rpcFactory(),null,'sin base de producción no hay almacenamiento');
    assert.equal(await commerce.userResolver(TOKEN),null);
    assert.throws(()=>commerce.ownerLookup('00000000-0000-0000-0000-000000000000'),/URL de Supabase no válida/);
    assert.equal(billing.storeFactory(),null);
    assert.equal(await billing.userResolver(TOKEN),null);
  });
  assert.deepEqual(calls,[],'ninguna llamada al sandbox desde Producción');
  ok('comercio y facturación en Producción solo con el sandbox configurado: no configurado, sin llamadas');

  await withEnv({VERCEL_ENV:'production',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY,RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY,SUPABASE_SECRET_KEY:'sb_secret_x'},async()=>{
    assert.ok(commerce.rpcFactory(),'con base de producción hay almacenamiento');
    assert.equal((await commerce.userResolver(TOKEN))?.id,'u1');
    assert.equal((await billing.userResolver(TOKEN))?.id,'u1');
  });
  assert.ok(calls.length>=2&&calls.every(u=>u.startsWith(PROD+'/')),'todo va a producción: '+calls.join(' '));
  ok('Producción con su base: sesiones contra producción con su propia clave');

  calls.length=0;
  await withEnv({VERCEL_ENV:'preview',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY,SUPABASE_SECRET_KEY:'sb_secret_x'},async()=>{
    assert.ok(commerce.rpcFactory());
    assert.equal((await commerce.userResolver(TOKEN))?.id,'u1');
  });
  assert.ok(calls.length>=1&&calls.every(u=>u.startsWith(SANDBOX+'/')));
  ok('Preview: sigue usando el sandbox');
}finally{globalThis.fetch=realFetch}

/* 3 · enrutado por dominio (middleware.js repite esta misma regla) */
{
  const seen=[];
  const fetchImpl=async u=>{seen.push(String(u));return new Response(JSON.stringify('11111111-1111-4111-8111-111111111111'),{status:200})};
  const req=new Request('https://mi-restaurante.es/');
  const base={SITE_HOSTS_ENABLED:'1',SUPABASE_SECRET_KEY:'sb_secret_x',RESTAURANT_SANDBOX_URL:SANDBOX};
  const r1=await siteRewrite(req,{env:{...base,VERCEL_ENV:'production'},fetchImpl});
  assert.equal(r1.headers.get('x-middleware-rewrite'),null);
  const r2=await siteRewrite(req,{env:{...base,VERCEL_ENV:'production',SUPABASE_URL:SANDBOX},fetchImpl});
  assert.equal(r2.headers.get('x-middleware-rewrite'),null);
  assert.deepEqual(seen,[],'Producción no consulta el sandbox para dominios');
  const r3=await siteRewrite(req,{env:{...base,VERCEL_ENV:'production',SUPABASE_URL:PROD},fetchImpl});
  assert.match(r3.headers.get('x-middleware-rewrite')||'',/restaurantSite=11111111/);
  assert.ok(seen.every(u=>u.startsWith(PROD+'/')));
  seen.length=0;
  const r4=await siteRewrite(req,{env:{...base,VERCEL_ENV:'preview'},fetchImpl});
  assert.match(r4.headers.get('x-middleware-rewrite')||'',/restaurantSite=/);
  assert.ok(seen.every(u=>u.startsWith(SANDBOX+'/')));
  ok('dominios: Producción solo con su base; Preview con el sandbox');
}

console.log(`PASS M01 · R1 · el servidor nunca usa el sandbox en Producción · ${n}/${n}`);

/* M01 · R0: configuración pública de Supabase para Studio con sesión y «Mi cuenta», por entorno.
   Preview no cambia; Producción solo con STUDIO_ALLOW_PRODUCTION=1 y nunca contra el sandbox. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const handler=require('../api/restaurant-preview-config.js');
const {publicConfig}=handler;

let n=0;const ok=name=>{n++;console.log('PASS',name)};
const SANDBOX='https://sandboxref.supabase.co', PROD='https://prodref.supabase.co';
const SANDBOX_KEY='sb_publishable_sandbox', PROD_KEY='sb_publishable_prod';
const SECRET='sb_secret_no_debe_salir';

function call(env){
  const saved=process.env;process.env={...env};
  const res={code:200,headers:{},body:null,setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},json(b){this.body=b;return this}};
  try{handler({},res)}finally{process.env=saved}
  return res;
}

/* 1 · Preview: idéntico a antes */
{
  const r=call({VERCEL_ENV:'preview',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY,SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY});
  assert.equal(r.code,200);assert.deepEqual(r.body,{url:SANDBOX,key:SANDBOX_KEY});
  assert.equal(r.headers['Cache-Control'],'no-store');
  const bad=call({VERCEL_ENV:'preview',RESTAURANT_SANDBOX_URL:'http://x.supabase.co',RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY});
  assert.equal(bad.code,404);assert.equal(bad.body.error,'Sandbox de Preview no configurado');
  ok('Preview: usa el sandbox aunque haya variables de producción; URL inválida → 404');
}

/* 2 · Producción sin permiso: apagado, como hasta ahora */
{
  const r=call({VERCEL_ENV:'production',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY});
  assert.equal(r.code,404);assert.match(r.body.error,/no está habilitado/);
  assert.equal(call({VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'true',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY}).code,404);
  ok('Producción sin STUDIO_ALLOW_PRODUCTION=1 → 404 (solo vale el valor exacto 1)');
}

/* 3 · Producción con permiso: la base de producción, nunca la clave secreta */
{
  const r=call({VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'1',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY,SUPABASE_SECRET_KEY:SECRET,RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY});
  assert.equal(r.code,200);assert.deepEqual(r.body,{url:PROD,key:PROD_KEY});
  assert.ok(!JSON.stringify(r.body).includes(SECRET));
  ok('Producción con permiso: SUPABASE_URL y clave publicable; el sandbox y la clave secreta no salen');
}

/* 4 · Producción con permiso pero mal configurada: nunca cae al sandbox */
{
  const noUrl=call({VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'1',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY});
  assert.equal(noUrl.code,404);assert.match(noUrl.body.error,/producción no configurada/);
  const same=call({VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'1',SUPABASE_URL:SANDBOX,SUPABASE_PUBLISHABLE_KEY:PROD_KEY,RESTAURANT_SANDBOX_URL:SANDBOX});
  assert.equal(same.code,404);assert.match(same.body.error,/sandbox/);
  const secretAsKey=call({VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'1',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:SECRET});
  assert.equal(secretAsKey.code,404);assert.ok(!JSON.stringify(secretAsKey.body).includes(SECRET));
  ok('Producción mal configurada → 404: sin caer al sandbox, sin apuntar a él y sin publicar una clave secreta');
}

/* 5 · Otros entornos (desarrollo local, sin VERCEL_ENV): igual que antes */
{
  assert.equal(call({}).code,404);
  assert.equal(call({VERCEL_ENV:'development',STUDIO_ALLOW_PRODUCTION:'1',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY}).code,404);
  assert.deepEqual(publicConfig({VERCEL_ENV:'preview',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY}),{url:SANDBOX,key:SANDBOX_KEY});
  ok('sin VERCEL_ENV o en development → 404');
  /* C45: solo dice que hay equipo si algún local lo tiene encendido; en Producción su X_TEST no cuenta */
  const pre={VERCEL_ENV:'preview',RESTAURANT_SANDBOX_URL:SANDBOX,RESTAURANT_SANDBOX_PUBLISHABLE_KEY:SANDBOX_KEY},pro={VERCEL_ENV:'production',STUDIO_ALLOW_PRODUCTION:'1',SUPABASE_URL:PROD,SUPABASE_PUBLISHABLE_KEY:PROD_KEY},L='00000000-0000-4000-8000-000000000001';
  assert.equal(publicConfig({...pre,EQUIPO_STUDIO_TEST:'1'}).equipo,true);assert.equal(publicConfig({...pro,EQUIPO_STUDIO_TEST:'1'}).equipo,undefined);
  assert.equal(publicConfig({...pro,MODULES_BY_RESTAURANT:`${L}:caja, equipo-studio;`}).equipo,true);assert.equal(publicConfig({...pro,MODULES_BY_RESTAURANT:`${L}:equipo`}).equipo,undefined);
  ok('C45 · el equipo del Studio, solo si algún local lo usa');
}

console.log(`PASS M01 · R0 · configuración de Studio por entorno · ${n}/${n}`);

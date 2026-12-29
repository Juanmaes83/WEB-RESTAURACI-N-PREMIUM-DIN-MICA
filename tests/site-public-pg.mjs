/* Dominio y hosting · fase 0: web publicada en público y enrutado por dominio (modo de prueba).
   Postgres real (PGlite) con supabase/migrations. node tests/site-public-pg.mjs — datos ficticios. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {siteService,mediaRefs,storageSigner} from '../server/site.mjs';
import {siteRewrite,cleanHost,isPlatformHost} from '../server/site-host.mjs';
import * as H from '../server/commerce-http.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',R1='11111111-2222-4333-8444-555555555555',R2='22222222-3333-4444-8555-666666666666';
const IMG='99999999-8888-4777-8666-555555555555',OTHER='88888888-7777-4666-8555-444444444444';
const {db,rpc}=await pgSandbox();
const cfg=(title,extra={})=>projectModel.normalize({config:{brand:{name:title},dishes:[{id:'d1',name:'Arroz',price:'18 €',cloudPath:`${R1}/${IMG}`},{id:'d2',name:'Ajeno',cloudPath:`${R2}/${OTHER}`}],...extra}});
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
for(const id of [R1,R2])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,JSON.stringify(cfg('BORRADOR SECRETO'))]);
const publish=(r,v,t)=>db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,$2,$3::jsonb)`,[r,v,JSON.stringify(cfg(t))]);
await publish(R1,1,'MAREA v1');await publish(R1,2,'MAREA v2');
/* R2: sin publicar */
await db.query(`insert into public.restaurant_site_hosts(host,project_id) values ('marea-prueba.es',$1),('sinpublicar.es',$2)`,[R1,R2]);

await ok('dominio → restaurante: mayúsculas, puerto y www iguales; sin publicar o desconocido → nada',async()=>{
  for(const h of ['marea-prueba.es','MAREA-PRUEBA.ES','www.marea-prueba.es','marea-prueba.es:443'])assert.equal(await rpc('site_for_host',{p_host:h}),R1,h);
  assert.equal(await rpc('site_for_host',{p_host:'sinpublicar.es'}),null);
  assert.equal(await rpc('site_for_host',{p_host:'otro.es'}),null);
});

await ok('la tabla solo admite dominios limpios (minúsculas, sin www, sin rutas)',async()=>{
  for(const bad of ['Mayus.es','www.algo.es','algo.es/ruta','http://algo.es','sinpunto'])
    await assert.rejects(db.query(`insert into public.restaurant_site_hosts(host,project_id) values ($1,$2)`,[bad,R1]),bad);
});

await ok('bodega · existencias, avisos y lotes son de la casa: no salen con la web publicada',async()=>{
  const wines=[{id:'v1',name:'Viña Clara',type:'tinto',bottle:'24 €',stock:6,low:2,lots:[{code:'LOTE-INTERNO'}]}],full=projectModel.normalize({config:{brand:{name:'Con bodega'},dishes:[],modules:{cellar:{enabled:true,wines}}}});
  const r=await siteService({rpc:async()=>({projectId:R1,version:1,snapshot:full}),reviews:false}).site(R1),s=JSON.stringify(r);
  assert.match(JSON.stringify(full),/LOTE-INTERNO/);assert.doesNotMatch(s,/LOTE-INTERNO|"stock"|"lots"/);assert.match(s,/Viña Clara/);assert.match(s,/24 €/);
});

await ok('solo la última versión PUBLICADA, nunca el borrador',async()=>{
  const r=await siteService({rpc}).site(R1);
  assert.equal(r.status,200);assert.equal(r.version,2);
  const s=JSON.stringify(r.snapshot);assert.match(s,/MAREA v2/);assert.doesNotMatch(s,/BORRADOR SECRETO|MAREA v1/);
  assert.deepEqual(await siteService({rpc}).site(R2),{status:404,ok:false,reason:'unpublished'});
  assert.equal((await siteService({rpc}).site('nope')).status,422);
});

await ok('fotos: solo se firman las del propio restaurante',async()=>{
  const config=projectModel.toRuntime(cfg('x')).config;
  assert.deepEqual(mediaRefs(config,R1),[`${R1}/${IMG}`]);
  let asked;const sign=async p=>{asked=p;return Object.fromEntries(p.map(x=>[x,'https://x.supabase.co/storage/v1/object/sign/'+x+'?token=t']))};
  const r=await siteService({rpc,sign}).site(R1);
  assert.deepEqual(asked,[`${R1}/${IMG}`]);assert.deepEqual(Object.keys(r.media),[`${R1}/${IMG}`]);
  const failing=await siteService({rpc,sign:async()=>{throw new Error('storage')}}).site(R1);
  assert.equal(failing.status,200);assert.deepEqual(failing.media,{});
});

await ok('firma en bloque contra Storage (1 hora) y URLs completas',async()=>{
  let call;const f=async(u,i)=>{call=[u,JSON.parse(i.body),i.headers];return new Response(JSON.stringify([{path:'a/b',signedURL:'/object/sign/restaurant-drafts/a/b?token=t'},{path:'c/d',error:'x'}]))};
  const out=await storageSigner({url:'https://abc.supabase.co',secretKey:'sb_secret_x',fetchImpl:f})(['a/b','c/d']);
  assert.equal(call[0],'https://abc.supabase.co/storage/v1/object/sign/restaurant-drafts');
  assert.deepEqual(call[1],{expiresIn:3600,paths:['a/b','c/d']});assert.equal(call[2].Authorization,undefined);
  assert.deepEqual(out,{'a/b':'https://abc.supabase.co/storage/v1/object/sign/restaurant-drafts/a/b?token=t'});
  assert.deepEqual(await storageSigner({url:'https://abc.supabase.co',secretKey:'k',fetchImpl:f})([]),{});
});

await ok('nadie desde el navegador: las funciones y la tabla son solo del servidor',async()=>{
  for(const role of ['anon','authenticated']){
    await db.exec(`set role ${role}`);
    try{
      await assert.rejects(db.query(`select public.site_for_host('marea-prueba.es')`),role);
      await assert.rejects(db.query(`select public.site_publication('${R1}')`),role);
      await assert.rejects(db.query(`select * from public.restaurant_site_hosts`),role);
    }finally{await db.exec('reset role')}
  }
});

await ok('ruta HTTP /api/quotes action site (sin sesión), apagada como el resto del comercio',async()=>{
  const res=()=>{const r={headers:{},statusCode:0,body:'',setHeader:(k,v)=>{r.headers[k]=v},end:b=>{r.body=b||''}};return r};
  const call=async(body,envs={})=>{const keep={...process.env};Object.assign(process.env,envs);const r=res();
    await H.quotes(Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{method:'POST',headers:{}}),r);
    for(const k of Object.keys(envs))if(k in keep)process.env[k]=keep[k];else delete process.env[k];return {status:r.statusCode,...JSON.parse(r.body)}};
  assert.equal((await call({restaurantId:R1,action:'site'})).reason,'compra desactivada');
  H.setRpcFactory(()=>rpc);H.setSignerFactory(()=>async()=>({}));
  const r=await call({restaurantId:R1,action:'site'},{COMMERCE_ENABLED:'1',VERCEL_ENV:'preview'});
  assert.equal(r.status,200);assert.equal(r.version,2);
});

await ok('enrutado: la plataforma nunca se toca; un dominio conocido se reescribe a su web',async()=>{
  const ENV={SITE_HOSTS_ENABLED:'1',SUPABASE_URL:'https://abc.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_x',PLATFORM_HOSTS:'restaurantstudio.es'};
  let calls=0;const f=async(u,i)=>{calls++;return new Response(JSON.stringify(await rpc('site_for_host',JSON.parse(i.body))))};
  const req=(host,path='/')=>new Request('https://'+host+path,{headers:{host}});
  const go=async(host,path,env=ENV)=>(await siteRewrite(req(host,path),{env,fetchImpl:f})).headers;
  for(const h of ['localhost','preview-x.vercel.app','restaurantstudio.es','www.restaurantstudio.es'])assert.equal((await go(h,'/')).get('x-middleware-next'),'1',h);
  assert.equal(calls,0,'la plataforma no consulta nada');
  const w=await go('www.marea-prueba.es','/?utm=1');
  assert.equal(w.get('x-middleware-rewrite'),`https://www.marea-prueba.es/?utm=1&restaurantSite=${R1}`);
  /* la reescritura es interna: la página se entera por la cookie */
  assert.equal(w.get('set-cookie'),`fs_local=${R1}; Path=/; Max-Age=86400; SameSite=Lax; Secure`);
  /* en el dominio de un local manda su local: ni su identificador ni el de otro se quedan en la dirección */
  for(const id of [R1,'99999999-9999-4999-8999-999999999999','x']){const r=await siteRewrite(req('marea-prueba.es',`/index.html?restaurantSite=${id}&carta=lectura`),{env:ENV,fetchImpl:f});
    assert.equal(r.status,307);assert.equal(r.headers.get('location'),'https://marea-prueba.es/?carta=lectura');assert.match(r.headers.get('set-cookie'),new RegExp('^fs_local='+R1))}
  assert.equal((await go('preview-x.vercel.app',`/?restaurantSite=${R1}`)).get('x-middleware-next'),'1','la plataforma sigue abriendo por identificador');
  assert.equal((await go('desconocido.es',`/?restaurantSite=${R1}`)).get('x-middleware-next'),'1');
  /* un dominio que deja de ser de alguien borra la cookie; un fallo de la base, no */
  const old=(fetchImpl,host='desconocido.es')=>siteRewrite(new Request('https://'+host+'/',{headers:{host,cookie:`a=1; fs_local=${R1}`}}),{env:ENV,fetchImpl});
  assert.match((await old(f)).headers.get('set-cookie'),/^fs_local=; .*Max-Age=0/);assert.equal((await old(f)).headers.get('x-middleware-next'),'1');
  for(const bad of [async()=>new Response('{}',{status:500}),async()=>new Response('<html>'),async()=>{throw new Error('red')}])assert.equal((await old(bad,'marea-prueba.es')).headers.get('set-cookie'),null);
  assert.equal((await go('desconocido.es','/')).get('x-middleware-next'),'1');
  assert.equal((await go('sinpublicar.es','/')).get('x-middleware-next'),'1');
  assert.equal((await go('marea-prueba.es','/',{...ENV,SITE_HOSTS_ENABLED:'0'})).get('x-middleware-next'),'1','apagado');
  const boom=await siteRewrite(req('marea-prueba.es'),{env:ENV,fetchImpl:async()=>{throw new Error('red')}});
  assert.equal(boom.headers.get('x-middleware-next'),'1','un fallo nunca rompe la web');
  assert.equal(cleanHost('WWW.Marea-Prueba.ES:443.'),'marea-prueba.es');assert.equal(isPlatformHost('x.vercel.app'),true);
});
console.log(`site-public-pg: ${n} OK`);

/* middleware.js debe ser autocontenido (sin import: Vercel lo compila a CommonJS) y con la misma lógica */
{
  const fs=await import('node:fs');
  const mw=fs.readFileSync(new URL('../middleware.js',import.meta.url),'utf8');
  assert.doesNotMatch(mw,/^\s*import\s/m,'middleware.js no puede importar módulos');
  const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/export\s+/g,'').replace(/\s+/g,'');
  const lib=strip(fs.readFileSync(new URL('../server/site-host.mjs',import.meta.url),'utf8'));
  assert.ok(strip(mw).includes(lib.slice(lib.indexOf('constUUID='))),'middleware.js y server/site-host.mjs deben coincidir');
  console.log('PASS middleware.js autocontenido e idéntico a server/site-host.mjs');
}

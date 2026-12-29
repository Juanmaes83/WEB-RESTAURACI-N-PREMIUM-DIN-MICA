/* V15 · la página de un local sale del servidor con SU nombre y SU foto, no con la muestra LÚMINA.
   node tests/cabecera-local-e2e.mjs — datos FICTICIOS, Postgres en memoria, ruta y middleware de verdad, Chrome y (MOTOR=webkit) Safari.
   La plantilla es la que se PUBLICA: Vercel ejecuta scripts/seo-geo-materialize-public.cjs, que escribe la muestra en index.html.
   La prueba anterior (site-sin-demo-ui) mira el archivo del repositorio, que ya era neutro, y por eso no lo veía. */
import assert from 'node:assert/strict';
import http from 'node:http';
import {createRequire} from 'node:module';
import * as PW from 'playwright';
import {startServer} from './static-server.mjs';
import {pgSandbox} from './support/pg-sandbox.mjs';
import {siteRewrite} from '../server/site-host.mjs';
import {template,sitePage,sitePageId,neutralPage} from '../server/site-page.mjs';
import * as H from '../server/commerce-http.mjs';
const require=createRequire(import.meta.url),model=require('../project-model.js'),M=require('../scripts/seo-geo-materialize-public.cjs');
const OWNER='aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',A='11111111-2222-4333-8444-555555555555',B='22222222-3333-4444-8555-666666666666',C='33333333-4444-4555-8666-777777777777',IMG='99999999-8888-4777-8666-555555555555';
const DEMO=[/LÚMINA/i,/lumina\.demo/i,/19:30/,/Alicante/i,/Santa Pola/i,/Muelle 08/i,/Educational prototype/i,/hf_2026/,/Red Prawn/i,/undefined/],leaks=t=>DEMO.filter(r=>r.test(t)).map(String);
const head=t=>t.slice(0,t.indexOf('</head>')),meta=(t,k)=>head(t).match(new RegExp(`<meta (?:name|property)="${k}" content="([^"]*)"`))?.[1];
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const built=M.materializePremiumHome(await template(),M.normalizeState(M.loadDefaultProjectState()),'preview').html;
const {db,rpc}=await pgSandbox();
await db.query(`insert into auth.users(id,email) values ($1,'dueno@example.invalid')`,[OWNER]);
await db.exec(`alter table public.restaurant_projects disable trigger user; alter table public.restaurant_preview_publications disable trigger user`);
const SNAP={[A]:model.normalize({config:{brand:{name:'Marea "Ficticia" & <b>'},hero:{body:'Arroces con $& y $1'},visit:{address:'Calle Ficticia 1'},media:{hero:{cloudPath:`${A}/${IMG}`,type:'image'}},dishes:[{id:'d1',name:'Arroz ficticio',price:'18 €',cloudPath:`${A}/${IMG}`}],
    modules:{cellar:{enabled:true,wines:[{id:'v1',name:'Viña',type:'tinto',bottle:'24 €',stock:6,lots:[{code:'LOTE-INTERNO'}]}]}}}}),
  [B]:model.normalize({config:{brand:{name:'Brasa Ficticia'}}})};
for(const id of [A,B,C])await db.query(`insert into public.restaurant_projects(id,owner_id,name,snapshot) values ($1,$2,'Ficticio',$3::jsonb)`,[id,OWNER,JSON.stringify(SNAP[id]||model.normalize({config:{brand:{name:'BORRADOR SECRETO'}}}))]);
for(const id of [A,B])await db.query(`insert into public.restaurant_preview_publications(project_id,draft_version,snapshot) values ($1,1,$2::jsonb)`,[id,JSON.stringify(SNAP[id])]);
await db.query(`insert into public.restaurant_site_hosts(host,project_id) values ('marea.localhost',$1),('marea-prueba.es',$1)`,[A]);
const PHOTO='https://abc.supabase.co/storage/v1/object/sign/f.webp?token=t&x=1',sign=async p=>Object.fromEntries(p.map(x=>[x,PHOTO]));
const env={VERCEL_ENV:'preview',PUBLIC_BASE_URL:'https://plataforma.example'},get=(id,more={})=>sitePage({rpc,sign,id,env,loadTemplate:async()=>built,...more});

await ok('punto de partida: lo que hoy se publica SÍ lleva la muestra en la cabecera',()=>{assert.match(head(built),/LÚMINA/);assert.ok(leaks(built).length>5)});
await ok('sin JavaScript se lee el local: título, descripción, vista previa y datos, y nada de la muestra',async()=>{
  const {html,found}=await get(A);assert.equal(found,true);assert.deepEqual(leaks(html),[]);
  assert.match(head(html),/<title[^>]*>Marea &quot;Ficticia&quot; &amp; &lt;b&gt;/);
  for(const k of ['og:title','twitter:title'])assert.match(meta(html,k),/^Marea &quot;Ficticia&quot;/,k);
  assert.equal(meta(html,'og:image'),PHOTO.replace('&','&amp;'));assert.equal(meta(html,'og:url'),`https://plataforma.example/?restaurantSite=${A}`);
  for(const s of ['Arroz ficticio','Calle Ficticia 1','Arroces con $&amp; y $1'])assert.ok(html.includes(s),s);
  assert.equal(html.includes('<b>'),false,'un nombre con etiquetas no se cuela');assert.doesNotMatch(html,/LOTE-INTERNO/);
  assert.equal((head(html).match(/<title/g)||[]).length,1);JSON.parse(head(html).match(/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])});
await ok('local recién creado, solo con nombre: huecos vacíos, sin platos ni fotos de la muestra',async()=>{const {html}=await get(B);assert.deepEqual(leaks(html),[]);assert.match(html,/<div id="orbit-stage"[^>]*><\/div>/);assert.equal(meta(html,'og:image'),undefined)});
await ok('la página sigue siendo la misma: mismos programas y mismas piezas',async()=>{const {html}=await get(B),s=t=>[...t.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]),ids=t=>[...t.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(s(html).filter(x=>x!=='site-limpia.js'),s(built));assert.ok(s(html).indexOf('site-limpia.js')<s(html).indexOf('app-v4.js'),'antes que los motores');assert.deepEqual(ids(html),ids(built))});
await ok('sin publicar, desconocido o con la base caída: página neutra, sin borradores y sin guardarla',async()=>{
  for(const r of [await get(C),await get(OWNER),await get(A,{rpc:async()=>{throw new Error('base')}}),await get(A,{rpc:null})]){assert.equal(r.found,false);assert.deepEqual(leaks(r.html),[]);assert.doesNotMatch(r.html,/BORRADOR SECRETO/);assert.match(head(r.html),/noindex/)}});
await ok('da igual qué plantilla lleve la función, la del repositorio o la publicada: el resultado es el mismo',async()=>{const raw=await template();for(const id of [A,B]){const one=(await get(id,{loadTemplate:async()=>raw})).html;assert.deepEqual(leaks(one),[]);assert.equal(one.replace(/\s+/g,' '),(await get(id)).html.replace(/\s+/g,' '))}});
await ok('las fotos no se pueden firmar: el local sale igual, sin foto',async()=>{const {html,found}=await get(A,{sign:async()=>{throw new Error('x')}});assert.equal(found,true);assert.equal(meta(html,'og:image'),undefined);assert.deepEqual(leaks(html),[])});
await ok('buscadores: solo en su dominio, en Producción y si el local no dice que no; el dominio se comprueba en la base',async()=>{
  const prod={...env,VERCEL_ENV:'production'},robots=async(host,e=prod,id=A)=>{const {html}=await get(id,{host,env:e});return [meta(html,'robots'),meta(html,'og:url'),head(html).match(/rel="canonical" href="([^"]*)/)?.[1]]};
  assert.equal((await robots('plataforma.example'))[0],'noindex,nofollow');
  assert.equal((await robots('falso.es'))[1],`https://plataforma.example/?restaurantSite=${A}`,'un dominio inventado no cuela');
  assert.equal((await robots('marea-prueba.es',prod,B))[1],`https://plataforma.example/?restaurantSite=${B}`,'ni el de otro local');
  assert.equal((await robots('www.marea-prueba.es'))[1],'https://marea-prueba.es/');
  assert.deepEqual(await robots('marea-prueba.es'),['index,follow','https://marea-prueba.es/','https://marea-prueba.es/']);
  const c=model.toRuntime(structuredClone(SNAP[A])).config;c.seo=M.normalizeState(c).seo;c.seo.pages.home.indexable=false;
  await db.query(`update public.restaurant_preview_publications set snapshot=$2::jsonb where project_id=$1`,[A,JSON.stringify(model.normalize({config:c}))]);
  assert.equal((await robots('marea-prueba.es'))[0],'noindex,nofollow','si el local dice que no, no');
  await db.query(`update public.restaurant_preview_publications set snapshot=$2::jsonb where project_id=$1`,[A,JSON.stringify(SNAP[A])]);
  assert.equal((await robots('marea-prueba.es',env))[0],'noindex,nofollow','en ensayo, nunca');});

/* ruta y middleware, apagados y encendidos */
H.setRpcFactory(()=>rpc);H.setSignerFactory(()=>sign);
const keep={...process.env},on=e=>{for(const k of ['SITE_HEAD_ENABLED','COMMERCE_ENABLED','VERCEL_ENV','COMMERCE_ALLOW_PRODUCTION','COMMERCE_PRODUCTION_RESTAURANTS','PUBLIC_BASE_URL'])delete process.env[k];Object.assign(process.env,e)};
const call=async(url,{method='GET',host='x.vercel.app'}={})=>{const r={headers:{},setHeader(k,v){this.headers[k]=v},end(b){this.body=b}};await H.quotes({method,url,headers:{host}},r);return r};
await ok('ruta: apagada no existe; encendida responde por pagina o por la dirección de fuera',async()=>{
  on({COMMERCE_ENABLED:'1'});assert.equal((await call('/api/quotes?pagina='+A)).statusCode,405);
  on({COMMERCE_ENABLED:'1',SITE_HEAD_ENABLED:'1'});
  for(const u of ['/api/quotes?pagina='+A,'/?restaurantSite='+A]){const r=await call(u);assert.equal(r.statusCode,200);assert.match(r.headers['Content-Type'],/text\/html/);assert.match(r.headers['Cache-Control'],/s-maxage=60/);assert.match(r.body,/Marea &quot;Ficticia/)}
  assert.equal((await call('/api/quotes?pagina='+A,{method:'HEAD'})).body,undefined);assert.equal((await call('/api/quotes?pagina=x')).statusCode,405);assert.equal(sitePageId({url:'/',query:{pagina:A}}),A)});
await ok('Producción: un local no admitido, o el comercio apagado, sale neutro y no se guarda',async()=>{
  for(const e of [{COMMERCE_ENABLED:'1',COMMERCE_ALLOW_PRODUCTION:'1',COMMERCE_PRODUCTION_RESTAURANTS:B},{}]){on({SITE_HEAD_ENABLED:'1',VERCEL_ENV:'production',...e});const r=await call('/api/quotes?pagina='+A);assert.equal(r.statusCode,200);assert.equal(r.headers['Cache-Control'],'no-store');assert.doesNotMatch(r.body,/Marea|Arroz/)}});
await ok('middleware: apagado no cambia nada; encendido, solo la página de un local',async()=>{
  const f=async(u,i)=>new Response(JSON.stringify(await rpc('site_for_host',JSON.parse(i.body)))),go=async(u,e)=>(await siteRewrite(new Request(u,{headers:{host:new URL(u).host}}),{env:{SUPABASE_URL:'https://abc.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_x',...e},fetchImpl:f})).headers;
  const P='https://x.vercel.app/',page=u=>`${u}api/quotes?pagina=${A}`,HEAD={SITE_HEAD_ENABLED:'1'},BOTH={...HEAD,SITE_HOSTS_ENABLED:'1'};
  assert.equal((await go(P+'?restaurantSite='+A,{})).get('x-middleware-next'),'1');
  for(const e of [HEAD,BOTH])assert.equal((await go(P+`?restaurantSite=${A}&carta=lectura`,e)).get('x-middleware-rewrite'),page(P));
  for(const q of ['','?restaurantSite=x','?cloud=1',`?studioPreview=1&restaurantSite=${A}`])assert.equal((await go(P+q,BOTH)).get('x-middleware-next'),'1',q);
  const d=await go('https://marea-prueba.es/?carta=lectura',BOTH);assert.equal(d.get('x-middleware-rewrite'),page('https://marea-prueba.es/'));assert.match(d.get('set-cookie'),new RegExp('^fs_local='+A));
  assert.equal((await go('https://marea-prueba.es/',{SITE_HOSTS_ENABLED:'1'})).get('x-middleware-rewrite'),`https://marea-prueba.es/?restaurantSite=${A}`,'solo el dominio, como antes')});

/* la página de verdad, con JavaScript */
on({COMMERCE_ENABLED:'1',SITE_HEAD_ENABLED:'1'});
const {server,url}=await startServer(0);
const front=http.createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://'+req.headers.host);
  if(u.pathname==='/api/quotes')return await H.quotes(req,res);
  if(u.pathname==='/'){const h=(await siteRewrite(new Request(u,{headers:{host:'x.vercel.app'}}),{env:{SITE_HEAD_ENABLED:'1'}})).headers,to=h.get('x-middleware-rewrite');if(to){const t=new URL(to);req.url=t.pathname+t.search;return await H.quotes(req,res)}}
  const r=await fetch(url+req.url);res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')||'application/octet-stream'});res.end(Buffer.from(await r.arrayBuffer()));
}catch(e){res.writeHead(500);res.end(String(e))}});
await new Promise(r=>front.listen(0,'127.0.0.1',r));const at=`http://127.0.0.1:${front.address().port}/`;
const browser=await PW[process.env.MOTOR||'chromium'].launch();
try{
  await ok('en el navegador: carga igual, sin errores, y la cabecera sigue siendo la del local',async()=>{
    const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://abc.supabase.co/**',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'}));
    await p.goto(at+'?restaurantSite='+A,{waitUntil:'domcontentloaded'});assert.match(await p.title(),/Marea "Ficticia"/,'desde el primer momento');
    await p.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site'&&document.body.innerText.includes('Arroz ficticio'),null,{timeout:20000});await p.waitForTimeout(1200);
    const h=await p.evaluate(()=>document.head.innerHTML);console.log('    tras cargar:',JSON.stringify(leaks(h)),await p.title());
    assert.deepEqual(errors,[]);assert.deepEqual(leaks(await p.evaluate(()=>document.body.innerText)),[]);assert.deepEqual(leaks(h),[]);await c.close()});
  await ok('sin JavaScript, en pantalla: el local y nada de la muestra',async()=>{const c=await browser.newContext({javaScriptEnabled:false}),p=await c.newPage();await p.goto(at+'?restaurantSite='+B);assert.match(await p.title(),/^Brasa Ficticia/);await c.close()});
  /* la web de cada local tal como la ve su cliente: V15, lo que quedaba de la muestra dentro de la página */
  const T={philosophy:{title:'Cocina de leña, sin prisa.'},origin:{title:'La huerta de al lado',body:'Compramos cerca.'}};
  const site=async(config,{w=390,h=844,lang='es'}={})=>{
    await db.query(`update public.restaurant_preview_publications set snapshot=$2::jsonb where project_id=$1`,[B,JSON.stringify(model.normalize({config:{brand:{name:'Brasa Ficticia'},...config}}))]);
    const c=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'}),p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));
    await p.goto(at+'?restaurantSite='+B+(lang==='en'?'&lang=en':''));await p.waitForFunction(()=>document.documentElement.dataset.restaurantCloud==='site'&&window.RestaurantSiteClean,null,{timeout:20000});await p.waitForTimeout(1800);
    if(lang==='en'){await p.evaluate(()=>document.querySelector('[data-lang="en"]').click());await p.waitForTimeout(500)}
    p.shown=()=>p.evaluate(()=>({sections:[...document.querySelectorAll('main>section')].filter(e=>e.offsetHeight).map(e=>e.id||e.classList[0]),reserve:[...document.querySelectorAll('.reserve-open')].filter(e=>e.offsetParent).length,photos:[...document.querySelectorAll('main [data-media-host] img')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility==='visible').map(e=>e.src),loose:[...document.querySelectorAll('.mobile-actions,#scroll-hint')].filter(e=>getComputedStyle(e).display!=='none'&&e.offsetHeight).length,name:document.querySelector('.sl-nombre')?.textContent||'',wide:document.documentElement.scrollWidth-innerWidth}));
    p.done=()=>c.close();return p};
  const foto=async(p,n)=>{if(process.env.FOTOS){const {mkdirSync}=await import('node:fs');mkdirSync(process.env.FOTOS,{recursive:true});await p.screenshot({path:`${process.env.FOTOS}/${n}.png`})}};
  await ok('solo con el nombre: portada con su nombre; ni secciones vacías, ni la sala y el chef de la muestra, ni «Reservar» a ninguna parte',async()=>{
    for(const [w,h] of [[320,640],[390,844],[1280,800]]){const p=await site({},{w,h}),s=await p.shown();await foto(p,'solo-nombre-'+w);assert.deepEqual([s.sections,s.reserve,s.photos,s.loose,s.name,s.wide,p.errors],[['hero'],0,[],0,'Brasa Ficticia',0,[]],w+' px');await p.done()}});
  await ok('con teléfono y correo: «Reservar» los enseña y nunca abre el formulario que no envía nada',async()=>{
    for(const [lang,call,write] of [['es','Llamar al 600 000 000','Escribir a hola@brasa.example'],['en','Call 600 000 000','Write to hola@brasa.example']]){
      const p=await site({visit:{address:'Calle Ficticia 1',contact:'600 000 000 · hola@brasa.example'}},{w:320,h:640,lang}),s=await p.shown();assert.ok(s.reserve>=2);assert.deepEqual(s.sections,['hero','visit']);
      await p.locator('.reserve-open:visible').first().focus();await p.keyboard.press('Enter');await p.waitForSelector('#reserve-dialog[open]');await foto(p,'reservar-'+lang);
      const d=await p.evaluate(()=>({text:document.querySelector('#reserve-dialog').innerText,links:[...document.querySelectorAll('#reserve-dialog a')].map(a=>[a.textContent,a.href,a.getBoundingClientRect().height>=44]),form:!!document.querySelector('#reserve-form').offsetParent}));
      assert.deepEqual(d.links,[[call,'tel:600000000',true],[write,'mailto:hola@brasa.example',true]]);assert.equal(d.form,false);assert.doesNotMatch(d.text,/Demo académica|Academic demo|después del sol|after dark/);
      await p.keyboard.press('Escape');assert.equal(await p.locator('#reserve-dialog[open]').count(),0);assert.deepEqual(p.errors,[]);await p.done()}});
  await ok('con enlace de reservas propio, «Reservar» sigue yendo allí',async()=>{const p=await site({visit:{bookingUrl:at+'robots.txt'}}),pop=p.waitForEvent('popup');await p.locator('.reserve-open:visible').first().click();assert.equal((await pop).url(),at+'robots.txt');assert.equal(await p.locator('#reserve-dialog[open]').count(),0);await p.done()});
  await ok('lo que el local ha escrito sí se ve, en su sección, y sin la foto de otro',async()=>{const p=await site({...T,i18n:{es:T,en:T},dishes:[{id:'d1',name:'Arroz ficticio',price:'18 €'}]},{w:1280,h:800}),s=await p.shown();
    assert.deepEqual(s.sections,['hero','story','signature','experience']);assert.deepEqual(s.photos,[]);assert.equal(await p.locator('#orbital-title').textContent(),'La carta');assert.match(await p.locator('#experience').innerText(),/La huerta de al lado/i);
    await p.locator('#experience').scrollIntoViewIfNeeded();await p.waitForTimeout(400);await foto(p,'con-textos');assert.deepEqual(p.errors,[]);await p.done()});
  await ok('la portada de la plataforma no cambia',async()=>{assert.equal((await (await fetch(at)).text()).includes('site-limpia'),false);assert.equal(await (await fetch(at)).text(),await (await fetch(url+'/')).text())});
  console.log(`PASS cabecera de cada local · ${n}/${n}`);
}finally{await browser.close();front.close();server.close();for(const k in process.env)if(!(k in keep))delete process.env[k]}
process.exit(0);

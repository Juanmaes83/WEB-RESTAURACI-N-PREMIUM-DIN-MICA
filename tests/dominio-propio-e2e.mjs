/* Dominio propio de un local · el dominio abre su web sin nada en la dirección (Chrome, página real y servidor de verdad delante).
   node tests/dominio-propio-e2e.mjs — datos FICTICIOS.
   Delante de la web va un servidor que hace lo que Vercel con middleware.js: la misma función (server/site-host.mjs; site-public-pg.mjs
   comprueba que son idénticas). *.localhost cuenta como sitio seguro, así que la cookie va con Secure, como en un dominio real. */
import assert from 'node:assert/strict';
import http from 'node:http';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {siteRewrite} from '../server/site-host.mjs';
const model=createRequire(import.meta.url)('../project-model.js');
const A='11111111-2222-4333-8444-555555555555',B='22222222-3333-4444-8555-666666666666';
const SITES={[A]:'MAREA FICTICIA',[B]:'BRASA FICTICIA'},HOSTS={'marea.localhost':A,'brasa.localhost':B};
const snap=name=>model.normalize({config:{brand:{name,logoText:name},hero:{title:'Cocina de '+name},dishes:[{id:'p1',name:'Arroz de '+name,price:'12 €'}]}});
const env={SITE_HOSTS_ENABLED:'1',SUPABASE_URL:'https://abc.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_x'};let base='ok';
const lookup=async(u,i)=>{if(base==='caida')throw new Error('sin base');return new Response(JSON.stringify(HOSTS[JSON.parse(i.body).p_host]||null))};
const {server,url}=await startServer(0),asked=[];
const front=http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://'+req.headers.host);let path=req.url,extra={};
    if(u.pathname==='/api/quotes'){let b='';for await(const c of req)b+=c;const q=JSON.parse(b||'{}');asked.push(q);
      const name=SITES[q.restaurantId];res.writeHead(q.action==='site'&&name?200:404,{'Content-Type':'application/json'});return res.end(JSON.stringify(q.action==='site'&&name?{ok:true,projectId:q.restaurantId,version:3,snapshot:snap(name),media:{}}:{ok:false,reason:'x'}))}
    if(u.pathname==='/'||u.pathname==='/index.html'){
      const m=await siteRewrite(new Request(u,{headers:{host:req.headers.host,cookie:req.headers.cookie||''}}),{env,fetchImpl:lookup}),h=m.headers;
      if(h.get('set-cookie'))extra['Set-Cookie']=h.get('set-cookie');
      if(m.status===307){res.writeHead(307,{...extra,Location:h.get('location')});return res.end()}
      const to=h.get('x-middleware-rewrite');if(to){const t=new URL(to);path=t.pathname+t.search}
    }
    const r=await fetch(url+path);res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')||'application/octet-stream','Cache-Control':'no-store',...extra});res.end(Buffer.from(await r.arrayBuffer()));
  }catch(e){res.writeHead(500);res.end(String(e))}
});
await new Promise(r=>front.listen(0,'127.0.0.1',r));const port=front.address().port,at=(h,p='/')=>`http://${h}:${port}${p}`;
let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)},browser=await chromium.launch();
const seen=(p,name)=>p.waitForFunction(x=>document.documentElement.dataset.restaurantCloud==='site'&&document.body.innerText.includes(x),name,{timeout:20000});
try{
  const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await ok('el dominio abre su local, sin nada en la dirección y sin pedir sesión',async()=>{
    await page.goto(at('marea.localhost'));await seen(page,'MAREA FICTICIA');assert.equal(page.url(),at('marea.localhost'));
    assert.deepEqual(asked.filter(q=>q.action==='site').map(q=>q.restaurantId),[A]);assert.equal(await page.evaluate(()=>document.documentElement.dataset.restaurantId),A);
    assert.equal(await page.evaluate(()=>document.querySelector('#restaurant-cloud-dialog').open),false);assert.equal(await page.evaluate(()=>window.RestaurantCloudPreview.publication),A,'solo lectura, sin Studio')});
  await ok('la carta en lectura (la del código de la mesa) también, y al recargar sigue ahí',async()=>{
    await page.goto(at('marea.localhost','/?carta=lectura'));await page.waitForFunction(()=>document.body.innerText.includes('Arroz de MAREA FICTICIA'),null,{timeout:20000});await page.reload();await seen(page,'Arroz de MAREA FICTICIA');assert.equal(page.url(),at('marea.localhost','/?carta=lectura'))});
  await ok('un enlace antiguo con identificador, suyo o de otro local, acaba en la dirección limpia y en SU web',async()=>{
    for(const id of [A,B]){await page.goto(at('marea.localhost',`/?restaurantSite=${id}&utm=x`));await seen(page,'MAREA FICTICIA');assert.equal(page.url(),at('marea.localhost','/?utm=x'));assert.equal((await page.evaluate(()=>document.body.innerText)).includes('BRASA'),false)}});
  await ok('dos dominios en el mismo navegador no se mezclan',async()=>{const p=await ctx.newPage();await p.goto(at('brasa.localhost'));await seen(p,'BRASA FICTICIA');await page.goto(at('marea.localhost'));await seen(page,'MAREA FICTICIA');await p.close()});
  await ok('si la base falla, quien ya había entrado sigue viendo su local',async()=>{base='caida';await page.goto(at('marea.localhost'));await seen(page,'MAREA FICTICIA');base='ok'});
  await ok('la plataforma no cambia: sin cookie, por identificador como siempre, y su portada no pide nada',async()=>{
    const c=await browser.newContext(),p=await c.newPage();asked.length=0;await p.goto(at('localhost'));await p.waitForLoadState('load');assert.equal(await p.evaluate(()=>document.documentElement.dataset.restaurantCloud),undefined);assert.equal(asked.filter(q=>q.action==='site').length,0);
    await p.goto(at('localhost',`/?restaurantSite=${B}`));await seen(p,'BRASA FICTICIA');assert.equal((await c.cookies()).length,0);await c.close()});
  await ok('Studio y versiones guardadas no hacen caso de la cookie',async()=>{
    const src=await (await fetch(url+'/restaurant-cloud-preview.js')).text(),line=src.match(/const site = .*/)[0];
    const site=q=>new Function('params','publication','ownPlace',line+' return site')(new URLSearchParams(q),new URLSearchParams(q).get('restaurantPublication'),()=>A);
    assert.equal(site(''),A);assert.equal(site('cloud=1'),'');assert.equal(site('restaurantPublication=x'),'');assert.equal(site('restaurantSite='+B),B)});
  assert.deepEqual(errors,[]);
  console.log(`PASS dominio propio · ${n}/${n}`);
}finally{await browser.close();front.close();server.close()}

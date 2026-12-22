/* C10 + C11 · hoja de visita como herramienta comercial de Studio: contenido (Node), puerta de servidor (Node)
   y uso dentro de Studio (Chromium).
     node tests/c10-c11-hoja-visita.mjs */
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {OBJECTIONS,COMPARISON,COEXISTENCE,shownToLocal,shownComparison} from '../private/hoja-visita.mjs';
import {salesTools,TOOLS} from '../server/sales-tools.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const all=JSON.stringify({OBJECTIONS,COMPARISON,COEXISTENCE});

await ok('C10 · las 8 objeciones de la piedra, cada una con su prueba y su ficha',async()=>{
  assert.deepEqual(OBJECTIONS.map(o=>o.id),['tpv','comisiones','permanencia','datos','descargar','carta-pdf','no-show','reimprimir']);
  for(const o of OBJECTIONS){assert.ok(o.proof.length>20,o.id);assert.match(o.ficha,/M\d\d/);assert.ok(['por-ganar','verificada'].includes(o.status))}
});
await ok('C10 · hoy ninguna está verificada en producción: al local no se le enseña ninguna',async()=>{
  assert.deepEqual(shownToLocal(OBJECTIONS),[]);
  assert.equal(shownToLocal([{status:'verificada',verifiedAt:null}]).length,0);          /* «verificada» sin fecha no vale */
  assert.equal(shownToLocal([{status:'verificada',verifiedAt:'2027-01-15'}]).length,1);
});
await ok('sin cifras ni precios inventados: ni €, ni %, ni número de restaurantes',async()=>{
  assert.doesNotMatch(all,/€|\d+\s*%|\d+\s*(restaurantes|locales|clientes)|19\/39\/69|29\/49\/79/);
});
await ok('C11 · sin integraciones inventadas ni nombres de TPV no probados',async()=>{
  assert.doesNotMatch(all,/integraci[oó]n autom|sincroniza|Square|Last\b|Qamarero|Revo|Ágora|Agora|Glop|ICG|Lightspeed|SumUp/i);
  assert.doesNotMatch(all,/el TPV no hace/i);
  assert.ok(COMPARISON.filter(r=>r.today==='Tu TPV').every(r=>/^Nada/.test(r.fs)));      /* lo que hace su TPV se le deja */
  assert.deepEqual(shownComparison(COMPARISON).map(r=>r.validated),[true,true,true]);
});
/* ── puerta de servidor ── */
const ME='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const users={'Bearer pro':{id:ME},'Bearer otro':{id:OTHER},'Bearer anon':{id:ME,is_anonymous:true}};
const call=async({auth,body,method='POST',env={COMERCIAL_USERS:` ${ME} , `}}={})=>{
  const req=Object.assign(Readable.from([JSON.stringify(body??{})]),{method,url:'/api/kitchen?herramientas=1',headers:auth?{authorization:auth}:{}});
  const res={headers:{},setHeader(k,v){this.headers[k.toLowerCase()]=v},end(s){this.body=JSON.parse(s)}};
  await salesTools(req,res,{env,resolveUser:async h=>users[h]||null});
  return res;
};
await ok('puerta · sin sesión 401; GET 405; nada se guarda en caché ni se indexa',async()=>{
  const r=await call({body:{action:'list'}});assert.equal(r.statusCode,401);assert.equal(r.body.reason,'session');
  assert.equal(r.headers['cache-control'],'no-store, private');assert.equal(r.headers['x-robots-tag'],'noindex');
  assert.equal((await call({auth:'Bearer falso',body:{action:'tool',tool:'hoja'}})).statusCode,401);
  assert.equal((await call({auth:'Bearer pro',method:'GET'})).statusCode,405);
});
await ok('puerta · anónimo, otro usuario o lista vacía: no ven herramientas ni reciben su código',async()=>{
  for(const [auth,env] of [['Bearer anon',undefined],['Bearer otro',undefined],['Bearer pro',{}],['Bearer pro',{COMERCIAL_USERS:''}]]){
    const l=await call({auth,body:{action:'list'},...(env?{env}:{})});
    assert.equal(l.statusCode,200);assert.deepEqual(l.body.tools,[]);
    const t=await call({auth,body:{action:'tool',tool:'hoja'},...(env?{env}:{})});
    assert.equal(t.statusCode,404);assert.equal(t.body.source,undefined);
  }
});
await ok('puerta · el profesional autorizado ve «Hoja de visita» y recibe el módulo; nada fuera de la lista',async()=>{
  const l=await call({auth:'Bearer pro',body:{action:'list'}});
  assert.deepEqual(l.body.tools.find(t=>t.id==='hoja'),{id:'hoja',label:'Hoja de visita'});
  const t=await call({auth:'Bearer pro',body:{action:'tool',tool:'hoja'}});
  assert.equal(t.statusCode,200);assert.equal(t.body.source,readFileSync(new URL('../private/hoja-visita.mjs',import.meta.url),'utf8'));
  for(const tool of ['../server/sales-tools.mjs','constructor','__proto__','toString',''])
    assert.equal((await call({auth:'Bearer pro',body:{action:'tool',tool}})).statusCode,404,tool);
  assert.equal(Object.isFrozen(TOOLS),true);
});
await ok('api/kitchen · ?herramientas=1 va a la puerta de herramientas (misma función, no hay función nueva)',async()=>{
  const require=createRequire(import.meta.url);const handler=require('../api/kitchen.js');
  const req=Object.assign(Readable.from(['{"action":"list"}']),{method:'POST',url:'/api/kitchen?herramientas=1',headers:{}});
  const res={headers:{},setHeader(k,v){this.headers[k.toLowerCase()]=v},end(s){this.body=JSON.parse(s)}};
  await handler(req,res);assert.equal(res.statusCode,401);assert.equal(res.body.reason,'session');assert.equal(res.headers['x-robots-tag'],'noindex');
});
await ok('no se sirve como archivo: private/ redirige, entra solo en la función y no hay página pública',async()=>{
  const v=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  assert.deepEqual(v.redirects.find(r=>r.source==='/private/:path*'),{source:'/private/:path*',destination:'/',permanent:false});
  assert.equal(v.functions['api/kitchen.js'].includeFiles,'private/**');
  assert.doesNotMatch(readFileSync(new URL('../.vercelignore',import.meta.url),'utf8'),/^private/m);
  for(const f of ['hoja-visita.html','hoja-visita.mjs'])assert.equal(existsSync(new URL('../'+f,import.meta.url)),false,f);
  for(const f of ['index.html','restaurant-cloud-preview.js','studio-herramientas.mjs'])
    assert.doesNotMatch(readFileSync(new URL('../'+f,import.meta.url),'utf8'),/private\/|hoja-visita|objeci/i,f);
});

/* ── dentro de Studio ── */
const SOURCE=readFileSync(new URL('../private/hoja-visita.mjs',import.meta.url),'utf8');
const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
const studio=async(viewport,{allowed=true,status=200,search='?herramientas=1'}={})=>{
  const p=await b.newPage({viewport});const errs=[],seen=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/api/kitchen?herramientas=1',r=>{
    const req=r.request();assert.equal(req.headers().authorization,'Bearer prueba');
    const body=req.postDataJSON();seen.push(body.action);
    if(status!==200)return r.fulfill({status,json:{ok:false,reason:'session'}});
    if(body.action==='list')return r.fulfill({json:{ok:true,tools:allowed?[{id:'hoja',label:'Hoja de visita'}]:[]}});
    return allowed&&body.tool==='hoja'?r.fulfill({json:{ok:true,source:SOURCE}}):r.fulfill({status:404,json:{ok:false}});
  });
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await p.evaluate(async search=>{
    const m=await import('/studio-herramientas.mjs');
    const panel=document.createElement('div');panel.id='panel';document.body.prepend(panel);
    await Promise.all([m.mount(panel,{token:async()=>'prueba',search}),m.mount(panel,{token:async()=>'prueba',search})]);
  },search);
  return {p,errs,seen};
};
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · en Studio: «Herramientas comerciales» → Hoja de visita → interna, para el local, imprimir y cerrar`,async()=>{
    const {p,errs,seen}=await studio(viewport);
    await p.waitForFunction(()=>document.querySelector('#studio .studio-nav button[data-panel=sales-tools]')?.classList.contains('active'),null,{timeout:30000});
    assert.equal(await p.locator('[data-sales-tools]').count(),1);                     /* una sola sección aunque se monte dos veces */
    /* enlace directo (?herramientas=1): Studio abierto en su propia pestaña, con la sección a la vista */
    assert.equal(await p.locator('#studio .studio-nav button[data-panel=sales-tools]').count(),1);
    assert.equal(await p.evaluate(()=>document.body.classList.contains('studio-open')),true);
    assert.match(await p.locator('#studio .studio-nav button[data-panel=sales-tools]').getAttribute('class'),/active/);
    assert.equal(await p.locator('#studio .studio-panel[data-panel=sales-tools]').isVisible(),true);
    assert.equal(await p.locator('#studio .studio-panel[data-panel=project]').isVisible(),false);
    assert.equal(await p.locator('#panel [data-sales-tools]').count(),0);
    assert.equal(await p.locator('#fs-tools-title').innerText(),'Herramientas comerciales');
    await p.getByRole('button',{name:'Hoja de visita'}).click();
    const d=p.locator('dialog[data-sales-tool=hoja]');await d.waitFor();
    assert.equal(await d.evaluate(e=>e.open),true);
    assert.equal(await d.locator('[data-proof]').count(),8);
    assert.equal(await d.locator('[data-proof]').filter({hasText:'Por ganar'}).count(),8);
    assert.match(await d.locator('[data-internal-note]').innerText(),/verdad en producción/);
    assert.equal(await d.locator('[data-comparison] tbody tr').count(),8);
    await d.getByRole('button',{name:'Para el local'}).click();
    assert.equal(await d.locator('h1').innerText(),'Preguntas frecuentes');
    assert.equal(await d.locator('[data-proof]').count(),0);assert.equal(await d.locator('[data-internal-note]').count(),0);
    assert.match(await d.locator('[data-empty]').innerText(),/Todavía no hay respuestas verificadas/);
    assert.equal(await d.locator('[data-comparison] tbody tr').count(),3);
    assert.equal(await d.locator('[data-coexistence] tbody tr').count(),6);
    assert.equal(await d.evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
    await p.emulateMedia({media:'print'});
    assert.equal(await d.locator('nav.tabs').isVisible(),false);assert.equal(await d.locator('.fs-tool-bar').isVisible(),false);
    await p.emulateMedia({media:'screen'});
    await d.getByRole('button',{name:'Cerrar'}).click();
    await d.waitFor({state:'detached'});                                             /* el evento close llega en la siguiente tarea */
    assert.deepEqual(seen.filter(a=>a==='tool'),['tool']);assert.deepEqual(errs,[]);await p.close();
  });
}
await ok('en Studio · sin ?herramientas=1 la pestaña existe pero no se abre sola; «Secciones» la encuentra y la abre',async()=>{
  const {p,errs}=await studio({width:390,height:844},{search:''});
  await p.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  assert.equal(await p.evaluate(()=>document.body.classList.contains('studio-open')),false);
  await p.evaluate(()=>document.querySelector('.studio-open').click());
  await p.waitForFunction(()=>document.documentElement.dataset.studioNavGroups==='ready',null,{timeout:30000});
  await p.locator('#studio .snav-all').click();
  await p.locator('#studio .snav-search').fill('herramientas');
  const go=p.locator('#studio .snav-go[data-snav-go=sales-tools]');
  assert.equal(await go.innerText(),'Herramientas comerciales');
  assert.equal(await p.locator('#studio [data-snav-group=sales] h4').textContent(),'Comercial');
  await go.click();
  assert.equal(await p.locator('#studio .studio-panel[data-panel=sales-tools]').isVisible(),true);
  await p.getByRole('button',{name:'Hoja de visita'}).click();await p.locator('dialog[data-sales-tool=hoja]').waitFor();
  assert.deepEqual(errs,[]);await p.close();
});
await ok('en Studio · sin permiso, lista vacía o sin sesión: no aparece la sección ni se pide ningún módulo',async()=>{
  for(const opt of [{allowed:false},{status:401},{status:503}]){
    const {p,errs,seen}=await studio({width:390,height:844},opt);
    assert.equal(await p.locator('[data-sales-tools]').count(),0,JSON.stringify(opt));
    assert.equal(await p.locator('#studio [data-panel=sales-tools]').count(),0);
    assert.equal(await p.evaluate(()=>document.body.classList.contains('studio-open')),false);   /* ni se abre Studio */
    assert.equal(await p.getByText('Herramientas comerciales').count(),0);
    assert.equal(seen.includes('tool'),false);assert.deepEqual(errs,[]);await p.close();
  }
});
await b.close();server.close();
console.log(`c10-c11-hoja-visita: ${n}/${n} PASS`);

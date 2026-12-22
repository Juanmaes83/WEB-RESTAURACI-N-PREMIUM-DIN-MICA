/* C12 · calculadora honesta como herramienta comercial de Studio: cuenta (Node), puerta (Node) y uso en Studio (Chromium).
   node tests/c12-calculadora.mjs */
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {Readable} from 'node:stream';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {calculate,ASSUMPTIONS} from '../private/calculadora-valor.mjs';
import {salesTools} from '../server/sales-tools.mjs';
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};

await ok('sin sus números no hay cuenta: ningún valor por defecto nuestro',async()=>{
  const r=calculate({});assert.equal(r.ok,true);assert.deepEqual(r.lines,[]);assert.equal(r.tables,undefined);assert.equal(r.money,undefined);
});
await ok('rango prudente con la fórmula a la vista (redondeo hacia abajo)',async()=>{
  const r=calculate({noShows:'20',party:'2.5',ticket:'30'});
  assert.deepEqual(r.tables,{low:5,high:10});assert.deepEqual(r.money,{low:375,high:750});
  assert.equal(r.estimate,true);assert.deepEqual(r.assumptions,ASSUMPTIONS);
  assert.match(r.lines[0],/20 que no aparecen × 25–50 % = 5–10 mesas/);assert.match(r.lines[1],/estimación/);
  assert.deepEqual(calculate({noShows:'7'}).tables,{low:1,high:3});
});
await ok('supuestos editables; bajo mayor que alto, rechazado; valores absurdos, rechazados',async()=>{
  assert.deepEqual(calculate({noShows:'10',recoverLow:'10',recoverHigh:'20'}).tables,{low:1,high:2});
  assert.equal(calculate({noShows:'10',recoverLow:'60',recoverHigh:'40'}).ok,false);
  for(const bad of [{noShows:'-1'},{noShows:'2.5'},{ticket:'0'},{party:'99'},{recoverHigh:'150'},{calls:'x'}])assert.equal(calculate(bad).ok,false,JSON.stringify(bad));
});
await ok('las llamadas se cuentan, pero no se convierten en dinero',async()=>{
  const r=calculate({calls:'4',ticket:'30',party:'2'});assert.equal(r.calls,120);assert.equal(r.money,undefined);assert.match(r.lines[0],/No se convierten en dinero/);
});
await ok('sin precio de Food Studio, sin cifras de otros ni porcentajes prometidos; sin página pública',async()=>{
  const src=readFileSync(new URL('../private/calculadora-valor.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(src,/saasFee|cuota|19\/39\/69|29\/49\/79|marketplaceCovers|commissionPerCover/);
  for(const f of ['calculadora-valor.html','calculadora-valor.mjs'])assert.equal(existsSync(new URL('../'+f,import.meta.url)),false,f);
  for(const f of ['index.html','restaurant-cloud-preview.js','studio-herramientas.mjs'])
    assert.doesNotMatch(readFileSync(new URL('../'+f,import.meta.url),'utf8'),/calculadora/i,f);
});
const ME='11111111-1111-4111-8111-111111111111';
const call=async(auth,body)=>{
  const req=Object.assign(Readable.from([JSON.stringify(body)]),{method:'POST',url:'/api/kitchen?herramientas=1',headers:auth?{authorization:auth}:{}});
  const res={headers:{},setHeader(k,v){this.headers[k.toLowerCase()]=v},end(s){this.body=JSON.parse(s)}};
  await salesTools(req,res,{env:{COMERCIAL_USERS:ME},resolveUser:async h=>({'Bearer pro':{id:ME},'Bearer otro':{id:'x'}})[h]||null});
  return res;
};
await ok('puerta · solo el profesional autorizado recibe la calculadora; sin sesión 401, otro usuario 404',async()=>{
  assert.deepEqual((await call('Bearer pro',{action:'list'})).body.tools.find(t=>t.id==='calculadora'),{id:'calculadora',label:'Calculadora'});
  const t=await call('Bearer pro',{action:'tool',tool:'calculadora'});
  assert.equal(t.body.source,readFileSync(new URL('../private/calculadora-valor.mjs',import.meta.url),'utf8'));
  assert.equal((await call(null,{action:'tool',tool:'calculadora'})).statusCode,401);
  const o=await call('Bearer otro',{action:'tool',tool:'calculadora'});assert.equal(o.statusCode,404);assert.equal(o.body.source,undefined);
  assert.deepEqual((await call('Bearer otro',{action:'list'})).body.tools,[]);
});
const SOURCE=readFileSync(new URL('../private/calculadora-valor.mjs',import.meta.url),'utf8');
const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · en Studio: Herramientas comerciales → Calculadora; vacía pide sus números; rango y cuenta entera; error claro`,async()=>{
    const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.route('**/api/kitchen?herramientas=1',r=>{const a=r.request().postDataJSON();
      return r.fulfill({json:a.action==='list'?{ok:true,tools:[{id:'hoja',label:'Hoja de visita'},{id:'calculadora',label:'Calculadora'}]}:{ok:true,source:SOURCE}})});
    await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
    await p.evaluate(async()=>{const m=await import('/studio-herramientas.mjs');const d=document.createElement('div');document.body.prepend(d);await m.mount(d,{token:async()=>'prueba',search:'?herramientas=1'})});
    /* enlace directo: Studio se abre en «Herramientas comerciales» */
    await p.waitForFunction(()=>document.querySelector('#studio .studio-nav button[data-panel=sales-tools]')?.classList.contains('active'),null,{timeout:30000});
    await p.getByRole('button',{name:'Calculadora'}).click();
    const d=p.locator('dialog[data-sales-tool=calculadora]');await d.waitFor();
    assert.match(await d.locator('[data-result]').innerText(),/sin ellos no hay cuenta/);
    await d.getByLabel('Mesas que no aparecen al mes').fill('20');await d.getByLabel('Personas por mesa, de media').fill('2.5');
    await d.getByLabel('Ticket medio por persona (€)').fill('30');
    assert.equal(await d.locator('[data-tables]').innerText(),'Entre 5 y 10 mesas al mes');
    assert.match((await d.locator('[data-money]').innerText()).replace(/\s/g,' '),/375 €–750 € al mes en ingresos asociados \(estimación\)/);
    assert.equal(await d.locator('[data-lines] li').count(),2);
    await d.getByLabel('Recuperas como mínimo (%)').fill('80');
    assert.match(await d.locator('[data-result]').innerText(),/no puede ser mayor/);
    assert.equal(await d.evaluate(e=>e.scrollWidth>e.clientWidth+1),false);
    await d.getByRole('button',{name:'Cerrar'}).click();await d.waitFor({state:'detached'});
    assert.deepEqual(errs,[]);await p.close();
  });
}
await b.close();server.close();
console.log(`c12-calculadora: ${n}/${n} PASS`);

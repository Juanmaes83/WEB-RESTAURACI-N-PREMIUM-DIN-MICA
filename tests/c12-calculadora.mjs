/* C12 · calculadora honesta: cuenta (Node) y página (Chromium).  node tests/c12-calculadora.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {calculate,ASSUMPTIONS} from '../calculadora-valor.mjs';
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
await ok('sin precio de Food Studio, sin cifras de otros ni porcentajes prometidos; interna',async()=>{
  const src=readFileSync(new URL('../calculadora-valor.mjs',import.meta.url),'utf8'),html=readFileSync(new URL('../calculadora-valor.html',import.meta.url),'utf8');
  assert.doesNotMatch(src,/saasFee|cuota|19\/39\/69|29\/49\/79|marketplaceCovers|commissionPerCover/);
  assert.match(html,/noindex,nofollow/);assert.doesNotMatch(html,/<a\s/i);
  assert.doesNotMatch(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/calculadora/);
});
const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · vacía pide sus números; con ellos, rango y cuenta entera; error claro`,async()=>{
    const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(BASE+'/calculadora-valor.html?interna=ensayo');
    assert.match(await p.locator('[data-result]').innerText(),/sin ellos no hay cuenta/);
    await p.getByLabel('Mesas que no aparecen al mes').fill('20');await p.getByLabel('Personas por mesa, de media').fill('2.5');
    await p.getByLabel('Ticket medio por persona (€)').fill('30');
    assert.equal(await p.locator('[data-tables]').innerText(),'Entre 5 y 10 mesas al mes');
    assert.match((await p.locator('[data-money]').innerText()).replace(/\s/g,' '),/375 €–750 € al mes en ingresos asociados \(estimación\)/);
    assert.equal(await p.locator('[data-lines] li').count(),2);
    await p.getByLabel('Recuperas como mínimo (%)').fill('80');
    assert.match(await p.locator('[data-result]').innerText(),/no puede ser mayor/);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errs,[]);await p.close();
  });
}
await ok('dormida · sin ?interna=ensayo no enseña la calculadora',async()=>{
  for(const q of ['','?interna=1']){
    const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(BASE+'/calculadora-valor.html'+q);
    await p.getByText('Página interna. No disponible.').waitFor();
    assert.equal(await p.locator('form,input,[data-result]').count(),0);
    assert.deepEqual(errs,[]);await p.close();
  }
});
await b.close();server.close();
console.log(`c12-calculadora: ${n}/${n} PASS`);

/* C10 + C11 · hoja de visita de M10: reglas de contenido (Node) y página (Chromium).
     node tests/c10-c11-hoja-visita.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import {OBJECTIONS,COMPARISON,COEXISTENCE,shownToLocal,shownComparison} from '../hoja-visita.mjs';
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
await ok('la página es interna: noindex,nofollow y sin enlaces a otras páginas',async()=>{
  const html=readFileSync(new URL('../hoja-visita.html',import.meta.url),'utf8');
  assert.match(html,/<meta name="robots" content="noindex,nofollow"/);
  assert.doesNotMatch(html,/<a\s/i);assert.match(html,/@media print/);
  for(const f of ['index.html']){assert.doesNotMatch(readFileSync(new URL('../'+f,import.meta.url),'utf8'),/hoja-visita/)}
});

const {server,url:BASE}=await startServer(0);const b=await chromium.launch();
for(const [tag,viewport] of [['móvil',{width:390,height:844}],['escritorio',{width:1280,height:900}]]){
  await ok(`${tag} · vista interna con pruebas; vista «para el local» sin respuestas por ganar; mapa en blanco`,async()=>{
    const p=await b.newPage({viewport});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(BASE+'/hoja-visita.html?interna=ensayo');
    assert.equal(await p.locator('[data-proof]').count(),8);
    assert.equal(await p.locator('[data-proof]').filter({hasText:'Por ganar'}).count(),8);
    assert.match(await p.locator('[data-internal-note]').innerText(),/verdad en producción/);
    assert.equal(await p.locator('[data-comparison] tbody tr').count(),8);
    await p.getByRole('button',{name:'Para el local'}).click();
    assert.equal(await p.locator('h1').innerText(),'Preguntas frecuentes');
    assert.equal(await p.locator('[data-proof]').count(),0);assert.equal(await p.locator('[data-internal-note]').count(),0);
    assert.match(await p.locator('[data-empty]').innerText(),/Todavía no hay respuestas verificadas/);
    assert.equal(await p.locator('[data-comparison] tbody tr').count(),3);
    assert.equal(await p.locator('[data-coexistence] tbody tr').count(),6);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await p.emulateMedia({media:'print'});assert.equal(await p.locator('nav.tabs').isVisible(),false);
    assert.deepEqual(errs,[]);await p.close();
  });
}
await ok('dormida · sin ?interna=ensayo no enseña nada de la hoja',async()=>{
  for(const q of ['','?interna=1','?interna=Ensayo']){
    const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(BASE+'/hoja-visita.html'+q);
    await p.getByText('Página interna. No disponible.').waitFor();
    assert.equal(await p.locator('h1,dl,table,[data-proof]').count(),0);
    assert.deepEqual(errs,[]);await p.close();
  }
});
await b.close();server.close();
console.log(`c10-c11-hoja-visita: ${n}/${n} PASS`);

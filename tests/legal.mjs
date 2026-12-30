/* Textos legales (V4): interruptor, dos idiomas, nueve datos y que lo que la web guarda esté declarado.   node tests/legal.mjs */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {legalEnabled} from '../server/commerce-http.mjs';
const {CAMPOS,DOCS,PROVEEDORES,GUARDA,deQuien}=createRequire(import.meta.url)('../legal-textos.js');
const g={};new Function('globalThis','window',readFileSync('legal-datos.js','utf8'))(g,g);const L=g.LegalDatos;
let n=0;const ok=(t,f)=>{f();n++;console.log('PASS',t)};
ok('interruptor · solo con LEGAL_TEST y nunca en Producción',()=>{assert.equal(legalEnabled({LEGAL_TEST:'1',VERCEL_ENV:'preview'}),true);assert.equal(legalEnabled({LEGAL_TEST:'1',VERCEL_ENV:'production'}),false);assert.equal(legalEnabled({}),false)});
ok('los nueve datos: mismos nombres en los dos archivos, y ninguno puesto sin que Juan lo dé',()=>{assert.equal(CAMPOS.length,9);assert.deepEqual(CAMPOS.map(c=>c[0]).sort(),Object.keys(L.datos).sort());if(!L.revisado)assert.ok(Object.values(L.datos).every(v=>v===''))});
ok('cada frase en español y en inglés, con los mismos datos, y los nueve se usan',()=>{const usa=new Set();let k=0;
  const mira=(p,d)=>{assert.equal(p.length,2,d);assert.ok(p.every(q=>q.trim()),d);if(p[0].length>24)assert.notEqual(p[0],p[1],d);const [a,b]=p.map(q=>(q.match(/\{\w+\}/g)||[]).sort());assert.deepEqual(a,b,d);a.forEach(q=>usa.add(q.slice(1,-1)));k++};
  for(const d of DOCS){mira(d.nombre,d.id);mira(d.frase,d.id);assert.equal(new Set(d.secciones.map(s=>s.id)).size,d.secciones.length);for(const s of d.secciones){for(const p of [s.t,s.corto,...s.p])mira(p,d.id+'/'+s.id);s.ficha?.forEach(q=>usa.add(q))}}
  for(const q of [...PROVEEDORES.flatMap(p=>p.slice(1)),...GUARDA.flatMap(q=>[q.t,q.d]),...CAMPOS.flatMap(c=>[c[1],c[2]])])mira(q,q[0]);assert.deepEqual([...usa].sort(),Object.keys(L.datos).sort());assert.ok(k>100)});
ok('todo lo que la web guarda en el teléfono está declarado en la página de cookies',()=>{
  const F=execSync("git ls-files '*.js' '*.mjs' '*.html' | grep -vE '^(tests|labs|vendor|server|api|private|NEWREFERENCES|scripts|experiences)/|^legal'",{encoding:'utf8'}).trim().split('\n'),falta=new Set();let v=0;
  for(const f of F){const s=readFileSync(f,'utf8');if(!/localStorage|sessionStorage|indexedDB|caches\.|document\.cookie/.test(s))continue;
    /* una llave: lo que se pasa tal cual a setItem/getItem, o un nombre nuestro con su separador («fs-mesa:», «food-studio.espera.») */
    const L=[...s.matchAll(/Item\(['"`]([\w.:-]+)/g),...s.matchAll(/['"`]((?:rs-|fs-|food-studio|restaurant[.-]|rubik\.reservations|momentos-conserva|studio-orden|studio-movil|studio-orden-ultima|accion|configurador|club-qr)[\w-]*[.:][\w.:-]*)(?=['"`$])/g)].map(m=>m[1]);
    for(const k of L){if(/\.(js|mjs|css|html|webp|json|png|mp3)$/.test(k))continue;v++;if(!deQuien(k))falta.add(f+' · '+k)}}
  assert.ok(v>30,'solo '+v);assert.deepEqual([...falta],[])});
ok('verdad · sin medición ni publicidad en la web, que es lo que dice la página',()=>{const r=execSync("git grep -lE 'googletagmanager|google-analytics|gtag\\(|fbq\\(|connect\\.facebook\\.net|plausible\\.io|hotjar|_vercel/insights' -- '*.js' '*.mjs' '*.html' ':!tests' ':!labs' ':!vendor' ':!NEWREFERENCES' || true",{encoding:'utf8'});assert.equal(r.trim(),'')});
console.log(`legal: ${n} en verde`);

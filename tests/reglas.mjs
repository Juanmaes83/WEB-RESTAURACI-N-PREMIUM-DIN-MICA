/* Las reglas de la casa, solas y en segundos (C18, 29/12/2026). Sin navegador, sin red y sin instalar nada.
     node tests/reglas.mjs            mira todo el repositorio
     node tests/reglas.mjs apuntar    tras arreglar algo viejo o añadir una página, una sección o un módulo: lo apunta. Solo sabe bajar la deuda, nunca subirla
   Lo que ya estaba mal antes de esta prueba está contado en tests/fixtures/reglas-deuda.json. No se perdona: se congela. Ningún caso nuevo pasa, y ninguno viejo crece.
   Las reglas y cómo cumplirlas: .claude/skills/pieza-food-studio/SKILL.md */
import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {existsSync,readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
import {CERO,REGLAS,inventario,revisa} from './support/reglas.mjs';import * as E from '../server/encendido.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),DEUDA=new URL('./fixtures/reglas-deuda.json',import.meta.url),TEXTO=/\.(m?js|cjs|css|html|md|json|ya?ml|sql|py|txt|sh|ts|toml|example)$/;
/* lo que está en git, y lo que está a punto de estarlo */
const A=new Map(execFileSync('git',['ls-files','-z','-co','--exclude-standard'],{cwd:root,encoding:'utf8',maxBuffer:1e8}).split('\0').filter(f=>f&&f!=='node_modules'&&existsSync(root+f)).map(f=>[f,TEXTO.test(f)?readFileSync(root+f,'utf8'):'']));
let n=0;const ok=(t,f)=>{const r=f();n++;console.log('PASS',t,r||'')};
const hoy=revisa(A,E),hay=inventario(A,E),orden=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a<b?-1:1));

if(process.argv[2]==='apuntar'){
  const antes=existsSync(DEUDA)?JSON.parse(readFileSync(DEUDA,'utf8')):null,deuda={};
  for(const r of Object.keys(REGLAS))if(!CERO.includes(r)){const o={};for(const [f,c] of Object.entries(hoy[r]||{})){const v=antes?Math.min(c,antes.deuda[r]?.[f]||0):c;if(v)o[f]=v}if(Object.keys(o).length)deuda[r]=orden(o)}
  const suma=antes?Object.fromEntries(Object.entries(hay).map(([k,v])=>[k,[...new Set([...antes.hay[k],...v])].sort()])):hay;
  writeFileSync(DEUDA,JSON.stringify({hay:suma,deuda},null,1)+'\n');console.log('Apuntado. Lo nuevo que esté mal no se apunta: se arregla.');process.exit(0)}

const {deuda,hay:habia}=JSON.parse(readFileSync(DEUDA,'utf8'));
const nuevos=(T,D)=>Object.entries(T).flatMap(([r,o])=>Object.entries(o).filter(([f,c])=>c>(D[r]?.[f]||0)).map(([f,c])=>({r,f,c,antes:D[r]?.[f]||0})));
const cuenta=L=>L.map(x=>`${x.r} · ${x.f}${x.antes?` (antes ${x.antes}, ahora ${x.c})`:''}\n      ${REGLAS[x.r]}`).join('\n   ');

ok('las reglas · ninguna pieza nueva las rompe y ninguna vieja empeora',()=>{const L=nuevos(hoy,deuda);assert.equal(L.length,0,`${L.length} por arreglar:\n   ${cuenta(L.slice(0,40))}\n`);return `· ${A.size} archivos, ${Object.keys(REGLAS).length} reglas`});
ok('nada se pierde · cada página, sección y módulo que había sigue estando, y lo nuevo está apuntado',()=>{for(const k of Object.keys(habia)){assert.deepEqual(habia[k].filter(x=>!hay[k].includes(x)),[],`ha desaparecido de «${k}». Si Juan ha dicho que sí, quítalo a mano de tests/fixtures/reglas-deuda.json`);assert.deepEqual(hay[k].filter(x=>!habia[k].includes(x)),[],`nuevo en «${k}»: ejecuta node tests/reglas.mjs apuntar`)}return `· ${hay.paginas.length} páginas, ${hay.secciones.length} secciones, ${hay.modulos.length} módulos`});
ok('las que no admiten ni un caso no tienen deuda, y la deuda no nombra reglas que no existen',()=>{assert.deepEqual(Object.keys(deuda).filter(r=>CERO.includes(r)||!REGLAS[r]),[])});
ok('la habilidad explica todas las reglas, y ninguna de más',()=>{const s=A.get('.claude/skills/pieza-food-studio/SKILL.md')||'',dice=[...s.matchAll(/^\| `([\w-]+)` \|/gm)].map(m=>m[1]);assert.deepEqual([...dice].sort(),Object.keys(REGLAS).sort());assert.match(s,/^---\nname: pieza-food-studio\ndescription: .{60,}\n---\n/);
  for(const m of s.matchAll(/`((?:docs|tests|server|assets|\.github)\/[\w./-]+\.\w+)`/g))assert.ok(A.has(m[1]),'la habilidad nombra un archivo que no existe: '+m[1])});

/* una pieza mala, hecha a propósito. Si una regla deja de verla, la prueba está ciega */
ok('una pieza mala no pasa · cada regla ve la suya',()=>{
  const B=new Map(A),datos=A.get('studio-orden-datos.js'),clave='sk_'+'live_'+'Inventada0123456789';
  B.set('pieza-mala.js',`const b=document.createElement('button');b.dataset.panel='mala';document.querySelector('.studio-nav').append(b);b.style.cssText='font:700 9px/1 sans-serif';import('https://cdn.jsdelivr.net/npm/x');requestAnimationFrame(()=>{});`);
  B.set('pieza-mala.css','@import "https://fonts.googleapis.com/css2?family=X";.a{font-size:.7rem}');B.set('pagina-mala.html','<html><title></title><p>Hola</p></html>');
  B.set('assets/fuentes/mala-400.woff2','');B.set('assets/biblioteca/tapas/sin-origen-ninguno.webp','');B.set('tests/pieza-mala-e2e.mjs','//');B.set('tests/screenshots/mala/1.png','');B.set('docs/PIEZA-MALA.md',clave);
  B.set('server/pieza-mala.mjs',"export const x=process.env.PIEZA_MALA_TEST==='1',y=createRequire(import.meta.url)('../x.js')");B.set('.github/workflows/mala.yml','run: npx playwright install --with-deps chromium\nrun: node tests/otra-mala-e2e.mjs');
  const uno="'Nombre, logo y colores'";assert.ok(datos.includes(uno),'no encuentro el nombre que estropear');B.set('studio-orden-datos.js',datos.replace(uno,"'Preset del hero'"));
  const L=nuevos(revisa(B,E),deuda),de=r=>L.filter(x=>x.r===r).map(x=>x.f),quiere={zona:/^mala \(pieza-mala\.js\)/,jerga:/./,vigilada:/^pieza-mala\.js/,letra:/^pieza-mala\.(js|css)/,'letra-de-casa':/^pieza-mala\.css/,'letra-licencia':/mala-400/,'de-fuera':/^pieza-mala\.js/,movimiento:/^pieza-mala\.js/,pagina:/^pagina-mala\.html/,apuntada:/^pagina-mala\.html/,ingles:/^pagina-mala\.html/,estrecho:/^pagina-mala\.html/,modulo:/PIEZA_MALA_TEST/,'prueba-suelta':/pieza-mala-e2e/,safari:/mala\.yml/,espera:/mala\.yml/,imagen:/^assets\/biblioteca\/tapas$/,captura:/screenshots\/mala/,paquete:/^server\/pieza-mala/,publico:/PIEZA-MALA/};
  assert.deepEqual(Object.keys(quiere).sort(),Object.keys(REGLAS).sort());assert.deepEqual(Object.entries(quiere).filter(([r,x])=>!de(r).some(f=>x.test(f))).map(x=>x[0]),[],'reglas ciegas');return `· ${L.length} avisos`});
ok('una pieza vieja que empeora tampoco pasa',()=>{const [f]=Object.keys(deuda.letra),B=new Map(A);B.set(f,A.get(f)+(f.endsWith('.css')?'\n.x{font-size:9px}':"\nconst x='font-size:9px';"));assert.deepEqual(nuevos(revisa(B,E),deuda).map(x=>x.r+' '+x.f),['letra '+f])});
ok('una pieza buena sí pasa',()=>{const B=new Map(A);B.set('studio-buena.css','.b{font-size:14px;min-height:44px}@media(prefers-reduced-motion:no-preference){.b{animation:x 1s}}@keyframes x{to{opacity:1}}');assert.deepEqual(nuevos(revisa(B,E),deuda),[])});

const baja=Object.entries(deuda).map(([r,o])=>[r,Object.values(o).reduce((a,c)=>a+c,0),Object.values(hoy[r]||{}).reduce((a,c)=>a+c,0)]);
console.log('\nLo que ya estaba y queda por bajar:');for(const [r,a,b] of baja)console.log(`  ${String(b).padStart(4)}  ${r}${b<a?`  (${a-b} menos: ejecuta «apuntar»)`:''}`);
console.log(`\nreglas: ${n} en verde`);

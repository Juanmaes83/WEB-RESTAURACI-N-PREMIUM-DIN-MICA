/* Las letras, servidas desde casa (V4): cada hoja completa y con licencia, y ninguna página pide nada a Google. Con las letras de verdad.
     node tests/letras-en-casa.mjs   MOTOR=chromium|webkit */
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as pw from 'playwright';
import {startServer} from './static-server.mjs';
const motor=process.env.MOTOR||'chromium',D='assets/fuentes/';let n=0;const ok=async(t,f)=>{await f();n++;console.log('PASS',t)};
const hojas=(await readdir(D+'css')).filter(f=>f.endsWith('.css')),usadas=new Set();
await ok('cada hoja apunta a archivos que están, son WOFF2, llevan su huella y tienen la licencia al lado',async()=>{const {createHash}=await import('node:crypto');
  for(const f of hojas){const s=await readFile(D+'css/'+f,'utf8'),L=[...s.matchAll(/url\(\.\.\/([a-z-]+)\/([a-z-]+-([0-9a-f]{8})\.woff2)\)/g)];assert.equal(L.length,s.split('@font-face').length-1,f);assert.equal(s.split('font-display: swap').length-1,L.length,f);
    for(const [,d,a,h] of L){usadas.add(d+'/'+a);const b=await readFile(D+d+'/'+a);assert.equal(b.subarray(0,4).toString(),'wOF2');assert.equal(createHash('sha256').update(b).digest('hex').slice(0,8),h);assert.match(await readFile(D+d+'/OFL.txt','utf8'),/SIL OPEN FONT LICENSE/i)}}
  for(const d of await readdir(D,{withFileTypes:true}))if(d.isDirectory()&&d.name!=='css')for(const f of await readdir(D+d.name))assert.ok(f==='OFL.txt'||usadas.has(d.name+'/'+f),'sobra '+d.name+'/'+f)});
const {server,url}=await startServer(0),b=await pw[motor].launch();
const raiz=(await readdir('.')).filter(f=>f.endsWith('.html')),mas=/* falta cinematic-product-rail: una guarda antigua (project11-cinematic-product-rail.yml) no deja tocarla junto a otros archivos. Ver docs/LETRAS-EN-CASA.md */['experiences/circular-dish-rotator/','experiences/dish-stage/','experiences/kinetic-product-selector/'].map(x=>x+'index.html');
await ok('ninguna página pide letras fuera, y a ninguna le falta un archivo',async()=>{const cola=[...raiz,...mas],mal=[],con=new Set();
  await Promise.all(Array.from({length:4},async()=>{while(cola.length){const f=cola.shift(),c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await c.newPage();
    p.on('request',r=>{if(/fonts\.(googleapis|gstatic)\.com/.test(r.url()))mal.push(f+' → '+r.url())});p.on('response',r=>{if(/assets\/fuentes\//.test(r.url())){con.add(f);if(!r.ok())mal.push(f+' '+r.status()+' '+r.url())}});
    await p.route(u=>u.host!==new URL(url).host,r=>r.abort());await p.goto(new URL(f,url).href,{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);await c.close()}}));
  assert.deepEqual(mal,[]);assert.ok(con.size>=20,'solo '+con.size+' páginas con letra de casa')});
await ok('la letra que se ve es la de siempre: las familias se cargan de verdad, con acentos y con el euro',async()=>{const p=await b.newPage();await p.goto(new URL('q.html',url).href);
  for(const f of hojas){const s=await readFile(D+'css/'+f,'utf8'),F=[...new Set([...s.matchAll(/font-family: '(.*?)'; font-style: (\w+); font-weight: (\d+)/g)].map(m=>`${m[2]} ${m[3]} 40px "${m[1]}"`))];
    const r=await p.evaluate(async([h,F])=>{const l=document.createElement('link');l.rel='stylesheet';l.href=h;await new Promise((a,z)=>{l.onload=a;l.onerror=z;document.head.append(l)});const x=document.createElement('canvas').getContext('2d'),ancho=(q,t)=>{x.font=q;return x.measureText(t).width},out=[];
      for(const q of F){const c=(await document.fonts.load(q,'Ñandú 12 €')).length,fam=q.match(/"(.*)"/)[1];if(!c||!document.fonts.check(q,'Ñandú 12 €')||ancho(q+',monospace','Ñandú il')===ancho(q.replace(`"${fam}"`,'monospace'),'Ñandú il'))out.push(q)}l.remove();return out},['/'+D+'css/'+f,F]);assert.deepEqual(r,[],f)}
  await p.close()});
await b.close();server.close();console.log(`letras-en-casa: ${n} OK · ${motor}`);process.exit();

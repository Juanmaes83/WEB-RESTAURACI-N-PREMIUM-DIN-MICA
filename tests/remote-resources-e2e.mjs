/* RECURSOS REMOTOS — ¿llegan, se ejecutan y se decodifican?

   Comprueba lo que la web necesita de fuera, con la misma prueba en los dos modos:

     · con red:            node tests/remote-resources-e2e.mjs
     · recursos locales:   node --import ./tests/support/local-resources.mjs tests/remote-resources-e2e.mjs
     · contra una Preview: node tests/remote-resources-e2e.mjs --url https://…vercel.app/

   1. los cuatro scripts de GSAP 3.13.0 salen de casa (vendor/gsap, desde el 29/12/2026), son
      los oficiales sin tocar, y la página ejecuta gsap 3.13.0 con ScrollTrigger, Observer y
      Flip; a cdn.jsdelivr.net no se le pide nada;
   2. las fotos de LÚMINA que pinta la página se DECODIFICAN y miden lo que el original
      (tests/fixtures/remote-media/manifest.json): mismo encuadre y proporción;
   3. las tres fotos de MAREA de presets/MAREA-CLASS06.json, tras importar el preset;
   4. la interacción completa: la ficha de producto (que anima con GSAP) abre y cierra.

   La salida dice con qué se ejecutó («red» o «recursos locales») y el commit.
*/
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const argUrl=(()=>{const i=process.argv.indexOf('--url');return i>0?process.argv[i+1]:''})();
const LOCAL=globalThis.__RESTAURANT_LOCAL_RESOURCES||null;
const MODE=LOCAL?'recursos locales':'red';
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'tests/fixtures/remote-media/manifest.json'),'utf8'));
const dims=new Map(manifest.files.map(f=>[f.original,[f.width,f.height]]));
const PRESET=path.join(ROOT,'presets/MAREA-CLASS06.json');
/* Las fotos de los platos de MAREA, tal como las declara el preset. Desde el corte N son propias
   (assets/marea/platos/*.webp); antes eran remotas. Se aceptan las dos formas: una remota se compara
   con el manifiesto de originales y una propia con la cabecera de su archivo WebP. */
const mareaDishes=(JSON.stringify(JSON.parse(fs.readFileSync(PRESET,'utf8'))).match(/"image":"[^"]+"/g)||[]).map(x=>x.slice(9,-1));
const mareaUrls=[...new Set(mareaDishes.filter(u=>/^https:\/\/d8j0ntlcm91z4\.cloudfront\.net\//.test(u)||/^assets\/marea\/platos\//.test(u)))];
function webpDims(file){const b=fs.readFileSync(file);if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;const t=b.toString('ascii',12,16);
  if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3FFF),1+((v>>14)&0x3FFF)]}
  if(t==='VP8 ')return [b.readUInt16LE(26)&0x3FFF,b.readUInt16LE(28)&0x3FFF];return null}
for(const u of mareaUrls)if(!/^https:/.test(u)){const d=webpDims(path.join(ROOT,u));if(d)dims.set(path.basename(u),d)}
let commit='?';try{commit=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}

const results=[];
const check=(name,ok,detail='')=>{results.push({name,ok:!!ok,detail});console.log(`${ok?'PASS':'FAIL'} ${name}${detail?` — ${detail}`:''}`)};
const base=f=>path.basename(String(f).split('?')[0]);
const sameDims=list=>list.every(i=>{const d=dims.get(base(i.src));return d&&d[0]===i.w&&d[1]===i.h});

let server=null,BASE=argUrl;
if(!BASE){({server,url:BASE}=await startServer(0))}
const browser=await chromium.launch();
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const remote=[],errors=[];
  page.on('response',r=>{const u=r.url();if(/cdn\.jsdelivr\.net|cloudfront\.net|\/vendor\/gsap\//.test(u))remote.push({u,status:r.status(),type:r.headers()['content-type']||''})});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(BASE,{waitUntil:'load',timeout:60000});
  await page.waitForFunction(()=>window.gsap&&window.ScrollTrigger&&window.Observer&&window.Flip,null,{timeout:30000}).catch(()=>{});

  const g=await page.evaluate(()=>({v:window.gsap?.version||'',st:!!window.ScrollTrigger,ob:!!window.Observer,fl:!!window.Flip,triggers:window.ScrollTrigger?.getAll?.().length||0}));
  const scripts=remote.filter(x=>x.u.startsWith(new URL('vendor/gsap/',BASE).href));
  const okScripts=['gsap','ScrollTrigger','Observer','Flip'].every(n=>scripts.some(x=>x.u.endsWith(`/${n}.min.js`)&&x.status===200&&/javascript/.test(x.type)));
  check('GSAP · los cuatro scripts responden 200 como JavaScript',okScripts,scripts.map(x=>`${base(x.u)} ${x.status}`).join(', '));
  check('GSAP · a cdn.jsdelivr.net no se le pide nada',!remote.some(x=>/jsdelivr/.test(x.u)),remote.filter(x=>/jsdelivr/.test(x.u)).map(x=>x.u).join(' '));
  /* huellas de gsap@3.13.0/dist en npm y en jsDelivr, comprobadas el 29/12/2026 */
  const HUELLAS={gsap:'96c01b81f44a3290e2b4532f55e2c9534b2adc43273a19f3756b2cb41f0fd0b6',ScrollTrigger:'308219390e5e3b84cda0c481e70caa9820883ae10bda44e6e9a149a81aac4b3f',Observer:'697c7e96aef2efd71331981ce2f29c90238d3f14c4f04d15351d60d9be9b3e2e',Flip:'d2d2f30a8771f814c8002c0c868efe9810640f13a693647297cfd8430c069c79'};
  const tocados=Object.entries(HUELLAS).filter(([n,h])=>{const t=fs.readFileSync(path.join(ROOT,`vendor/gsap/${n}.min.js`),'utf8').replace(/\r\n/g,'\n');return createHash('sha256').update(t).digest('hex')!==h||!/@license Copyright 2025, GreenSock/.test(t)}).map(([n])=>n);
  check('GSAP · los cuatro archivos son los oficiales, sin tocar y con su aviso',!tocados.length,tocados.join());
  check('GSAP · la página ejecuta gsap 3.13.0 con ScrollTrigger, Observer y Flip',g.v==='3.13.0'&&g.st&&g.ob&&g.fl,`gsap ${g.v} · ScrollTrigger ${g.st} · Observer ${g.ob} · Flip ${g.fl} · ${g.triggers} disparadores`);

  /* LÚMINA: recorrer la página para que carguen las fotos perezosas y decodificarlas */
  /* tope de 12 s: algunas secciones fijadas alargan la página mientras se recorre */
  await page.evaluate(async()=>{const t0=performance.now();for(let y=0;y<document.documentElement.scrollHeight&&performance.now()-t0<12000;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}scrollTo(0,0)});
  const lumina=await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('img')].filter(i=>/cloudfront\.net/.test(i.currentSrc||i.src));
    const out=[];
    /* decode() de una <img loading=lazy> fuera de pantalla no termina nunca: tope de 8 s */
    for(const i of imgs){i.loading='eager';try{await Promise.race([i.decode(),new Promise((_,no)=>setTimeout(no,8000))])}catch{}out.push({src:i.currentSrc||i.src,w:i.naturalWidth,h:i.naturalHeight})}
    return out;
  });
  const uniq=[...new Map(lumina.map(i=>[base(i.src),i])).values()];
  check('LÚMINA · las fotos de cloudfront que pinta la página se decodifican',uniq.length>0&&uniq.every(i=>i.w>0&&i.h>0),`${uniq.length} fotos distintas en ${lumina.length} <img>`);
  check('LÚMINA · cada foto mide lo que el original (encuadre y proporción)',uniq.length>0&&sameDims(uniq),uniq.map(i=>`${base(i.src).slice(19,27)} ${i.w}×${i.h}`).join(', '));

  /* la interacción: abrir y cerrar la ficha del primer plato */
  const first=await page.evaluate(()=>document.querySelector('#orbit-stage .orbit-dish')?.dataset.id||'');
  if(first){
    await page.evaluate(id=>window.RestaurantProductDetail?.open?.(id),first);
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail==='open',null,{timeout:15000}).catch(()=>{});
    const opened=await page.evaluate(()=>document.documentElement.dataset.dishDetail);
    await page.evaluate(()=>window.RestaurantProductDetail?.close?.());
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:15000}).catch(()=>{});
    const closed=await page.evaluate(()=>document.documentElement.dataset.dishDetail);
    check('interacción · la ficha del primer plato abre y cierra',opened==='open'&&closed!=='open',`${first}: ${opened} → ${closed}`);
  }else check('interacción · hay platos en la órbita',false);

  /* MAREA: importar el preset y decodificar sus tres fotos desde la página */
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get('brand.name')==='MAREA',null,{timeout:20000}).catch(()=>{});
  const brand=await page.evaluate(()=>window.RestaurantStudioConfig?.get('brand.name'));
  const marea=await page.evaluate(async urls=>Promise.all(urls.map(src=>new Promise(res=>{const i=new Image();i.onload=()=>i.decode().catch(()=>{}).then(()=>res({src,w:i.naturalWidth,h:i.naturalHeight}));i.onerror=()=>res({src,w:0,h:0});i.src=src}))),mareaUrls);
  check('MAREA · el preset se importa',brand==='MAREA',String(brand));
  check('MAREA · sus tres fotos se decodifican con las medidas del original',marea.length===3&&marea.every(i=>i.w>0)&&sameDims(marea),marea.map(i=>`${i.w}×${i.h}`).join(', '));

  const bad=remote.filter(x=>x.status>=400);
  check('ninguna petición a jsdelivr / cloudfront falla',bad.length===0,bad.map(x=>`${x.status} ${base(x.u)}`).join(', ')||`${remote.length} respuestas`);
  check('sin errores de JavaScript',errors.length===0,errors.slice(0,3).join(' | '));
  await ctx.close();
}finally{
  await browser.close();
  if(server)server.close();
}
const passed=results.filter(r=>r.ok).length;
console.log(`\n${passed}/${results.length} · modo: ${MODE} · commit ${commit} · ${argUrl?`URL ${argUrl}`:'servidor local del repositorio'}`);
console.log(passed===results.length?'REMOTE_RESOURCES_PASS':'REMOTE_RESOURCES_FAIL');
process.exit(passed===results.length?0:1);

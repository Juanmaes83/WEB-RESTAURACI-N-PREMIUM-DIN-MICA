/* CORTE NAMI · medios propios de NAMI (12/12/2026)
   NAMI enseñaba en sus seis platos las seis fotos de la carta de LÚMINA (hf_20260824_104106_*),
   con otros nombres. Ahora cada plato tiene foto propia en assets/nami/platos (Nano Banana 2, DEMO).
   Sin navegador:
     1. ningún plato de NAMI enseña una foto de LÚMINA; los seis usan assets/nami/platos;
     2. cada foto existe, está en su PROVENANCE (DEMO, Nano Banana, sha256 del WebP) y es de su plato;
     3. seis platos, seis fotos distintas.
   Con navegador (flujo real del Studio, #import-config), a 1440 y 390:
     4. la carta de NAMI carga sus seis fotos propias (naturalWidth > 0) y no hay errores;
     5. en español y en inglés, portada y carta enseñan los textos de NAMI (antes, sin `i18n`
        propio, el español se rellenaba con LÚMINA: «LÚMINA · después del sol», «Gamba roja salvaje»).
   uso: node tests/nami-media-coherence.mjs  ·  node --import ./tests/support/local-resources.mjs tests/nami-media-coherence.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','nami-medios');fs.mkdirSync(OUT,{recursive:true});
const checks=[];
const check=(n,ok,d='')=>{checks.push(!!ok);console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const FILE=path.join(ROOT,'presets','NAMI-CLASS04.json');
const C=JSON.parse(fs.readFileSync(FILE,'utf8')).project.config;
const src=img=>typeof img==='string'?img:(img?.src||'');

/* 1 */
const lum=C.dishes.filter(x=>/hf_20260824_104106_/.test(src(x.image))).map(x=>x.id);
check('NAMI no enseña fotos de la carta de LÚMINA en sus platos',lum.length===0,lum.join(', '));
check('los seis platos de NAMI tienen foto propia en assets/nami/platos',
  C.dishes.length===6&&C.dishes.every(x=>src(x.image).startsWith('assets/nami/platos/')),C.dishes.map(x=>path.basename(src(x.image))).join(', '));

/* 2 */
const prov=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/nami/platos/PROVENANCE.json'),'utf8'));
const bad=C.dishes.filter(x=>{const u=src(x.image),it=prov.items.find(i=>i.file===u);
  if(!it||!fs.existsSync(path.join(ROOT,u)))return true;
  return it.sha256Webp!==crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,u))).digest('hex')
    ||!it.demo||!/nano_banana/.test(it.model)||it.dishId!==x.id||it.dish!==x.name}).map(x=>x.id);
check('cada foto existe y está en su PROVENANCE (DEMO, Nano Banana, sha256 del WebP, su plato)',bad.length===0,bad.join(', ')||`${prov.items.length} fotos`);

/* 3 */
check('seis platos, seis fotos distintas',new Set(C.dishes.map(x=>src(x.image))).size===6);

/* 4 */
const {server,url}=await startServer(0);const browser=await chromium.launch();
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await browser.newContext({viewport:vp});const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push(m.text())});
  await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
  await page.locator('#import-config').setInputFiles(FILE);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='NAMI',null,{timeout:15000}).catch(()=>{});
  const got=await page.evaluate(async()=>{const list=window.RestaurantStudioConfig.get('dishes').map(d=>typeof d.image==='string'?d.image:d.image?.src);
    const out=[];for(const s of list){const i=new Image();i.src=s;try{await i.decode();out.push(i.naturalWidth)}catch{out.push(0)}}
    return {brand:window.RestaurantStudioConfig.get('brand.name'),list,w:out}});
  check(`${vp.width} · la carta de NAMI carga sus seis fotos propias`,got.brand==='NAMI'&&got.list.every(s=>/^assets\/nami\/platos\//.test(s))&&got.w.every(w=>w===720),
    `${got.brand} · ${got.w.join(',')}`);
  const shown=await page.waitForFunction(()=>[...document.images].some(i=>/assets\/nami\/platos\//.test(i.currentSrc||i.src)&&i.complete&&i.naturalWidth>0),null,{timeout:20000}).then(()=>true).catch(()=>false);
  check(`${vp.width} · la página pinta las fotos de NAMI`,shown);
  if(shown){const loc=page.locator('img[src*="assets/nami/platos/"]').first();await loc.scrollIntoViewIfNeeded().catch(()=>{});await page.waitForTimeout(900);
    await page.screenshot({path:path.join(OUT,`nami-${vp.width}.png`)})}
  /* 5 · los textos son de NAMI en los dos idiomas: nada de LÚMINA */
  for(const lang of ['es','en']){
    await page.click(`button[data-lang="${lang}"]`).catch(()=>{});await page.waitForTimeout(700);
    const t=await page.evaluate(()=>({lang:document.documentElement.lang,text:document.body.innerText}));
    const want=lang==='es'?'Akami y dashi de tomate':'Akami / Tomato Dashi',line=lang==='es'?'marea y fuego.':'tide & fire.';
    check(`${vp.width} · ${lang} · portada y carta con los textos de NAMI, sin LÚMINA`,
      t.lang===lang&&t.text.includes(want)&&t.text.includes(line)&&!/L[ÚU]MINA|después del sol|Gamba roja salvaje/i.test(t.text),
      `${t.lang} · ${t.text.includes(want)} · ${t.text.includes(line)} · ${(t.text.match(/L[ÚU]MINA|después del sol|Gamba roja salvaje/gi)||[]).join(',')}`);
  }
  check(`${vp.width} · sin errores de página`,!errs.length,errs.slice(0,3).join(' | '));
  await ctx.close();
}
await browser.close();server.close();
const ok=checks.every(Boolean);
console.log(`${checks.filter(Boolean).length}/${checks.length} ${ok?'NAMI_MEDIA_COHERENCE_PASS':'NAMI_MEDIA_COHERENCE_FAIL'}`);
process.exit(ok?0:1);

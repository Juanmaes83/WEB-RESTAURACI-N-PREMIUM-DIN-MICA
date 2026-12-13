/* PRESETS DEMO por negocio (presets/demo/*.json, generados por scripts/build-demo-presets.py).

   Para cada preset, con el flujo REAL del Studio (#import-config) y a 1440 y 390 px:
     · la marca y la carta del preset sustituyen a las de LÚMINA;
     · cada motor que el preset enciende se monta y pinta su primera imagen;
     · TODAS las imágenes que el preset referencia existen y decodifican (naturalWidth > 0);
     · ningún error de página.
   Además: catalogo.json cuadra con los ficheros (sha256) y cada familia tiene su PROVENANCE.md.

   Uso: node tests/presets-demo-e2e.mjs   ·   node --import ./tests/support/local-resources.mjs tests/presets-demo-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','presets-demo');fs.mkdirSync(OUT,{recursive:true});
const DIR=path.join(ROOT,'presets','demo');
const checks=[];const ok=(c,n,d='')=>{checks.push({name:n,ok:!!c,detail:d});console.log(`${c?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};

const READY={
  conveyor:['#conveyor',()=>window.RestaurantConveyor?.state().mounted],
  meter:['#meter',()=>!!document.querySelector('#meter .mt-thumb img')],
  xray:['#xray',()=>document.querySelector('#xray .xr-outer')?.complete],
  composer:['#composer',()=>document.documentElement.dataset.composer==='ready'],
  turntable:['#turntable',()=>!!document.querySelector('#turntable img')],
  cellar:['#cellar',()=>document.documentElement.dataset.cellar==='ready'],
  splitCompare:['#compare',()=>document.querySelector('#compare .sc-img')?.complete],
};

/* 1 · catálogo y procedencia, sin navegador */
const cat=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','biblioteca','catalogo.json'),'utf8'));
let bad=[];let n=0;
for(const [fam,items] of Object.entries(cat.familias)){
  for(const it of items){n++;const f=path.join(ROOT,it.file||'');
    if(!it.file||!fs.existsSync(f)||crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==it.sha256)bad.push(it.id)}
}
ok(n>150&&!bad.length,'catálogo · cada imagen existe y su sha256 coincide',`${n} imágenes${bad.length?' · mal: '+bad.slice(0,8):''}`);
const noProv=Object.keys(cat.familias).filter(f=>fs.existsSync(path.join(ROOT,'assets','biblioteca',f))&&!fs.existsSync(path.join(ROOT,'assets','biblioteca',f,'PROVENANCE.md')));
ok(!noProv.length,'cada familia de la biblioteca tiene PROVENANCE.md',noProv.join());

/* 2 · cada preset, importado en el Studio real */
const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).sort();
ok(files.length===Object.keys(cat.presets).length,'catálogo · lista todos los presets',`${files.length}`);
const {server,url}=await startServer(0);const browser=await chromium.launch();
for(const file of files){
  const preset=JSON.parse(fs.readFileSync(path.join(DIR,file),'utf8'));const C=preset.config;const mods=Object.keys(C.modules);
  const srcs=new Set(C.dishes.map(d=>d.image));JSON.stringify(C.modules).replace(/"(assets\/[^"]+\.(?:webp|png|jpg))"/g,(_,s)=>srcs.add(s));
  for(const vp of [{width:1440,height:900},{width:390,height:844}]){
    const ctx=await browser.newContext({viewport:vp});const page=await ctx.newPage();const errs=[];
    page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push(m.text())});
    await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
    await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
    await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
    await page.locator('#import-config').setInputFiles(path.join(DIR,file));
    await page.waitForFunction(n=>window.RestaurantStudioConfig.get('brand.name')===n,C.brand.name,{timeout:15000}).catch(()=>{});
    const tag=`${file.replace('.json','')} ${vp.width}`;
    const brand=await page.evaluate(()=>({n:window.RestaurantStudioConfig.get('brand.name'),d:window.RestaurantStudioConfig.get('dishes').map(d=>d.id)}));
    ok(brand.n===C.brand.name&&brand.d.join()===C.dishes.map(d=>d.id).join(),`${tag} · marca y carta del preset`,brand.n);
    for(const m of mods){
      const [sel,fn]=READY[m]||[];if(!sel){ok(false,`${tag} · motor conocido`,m);continue}
      const up=await page.waitForFunction(fn,null,{timeout:20000}).then(()=>true).catch(()=>false);
      ok(up,`${tag} · ${m} montado`);
      if(up&&m==='composer'){const h=await page.evaluate(()=>[...document.querySelectorAll('#composer .cp-head > *, #composer .cp-sum-label')].map(n=>n.textContent).join(' | '));
        ok(!/entrante|principal|postre|menú/i.test(h)&&/caja|tabla|tarrina/i.test(h),`${tag} · la caja tiene sus propios textos`,h)}
      if(up&&m==='composer'){const want=C.modules.composer.box?.cellRatio||1;
        const L=await page.evaluate(()=>{const q=s=>document.querySelector(s),c=q('#composer .cp-cell').getBoundingClientRect(),p=q('#composer .cp-picker');
          const top=q('header.topbar')?.getBoundingClientRect().height||0,dock=[...document.querySelectorAll('nav.mobile-actions')].find(n=>n.offsetHeight)?.offsetHeight||0;
          const box=q('#composer .cp-box').getBoundingClientRect(),bar=q('#composer .cp-bar').getBoundingClientRect();
          return {r:c.width/c.height,flex:getComputedStyle(p).display==='flex',slides:p.scrollWidth>p.clientWidth+4,span:bar.bottom-box.top,room:innerHeight-top-dock}});
        ok(Math.abs(L.r-want)<.06,`${tag} · huecos con la forma del preset`,`${L.r.toFixed(2)} / ${want}`);
        if(vp.width<820)ok(L.flex&&L.slides&&L.span<=L.room,`${tag} · en móvil: piezas en tira y caja, piezas y total caben entre las barras`,`${Math.round(L.span)} ≤ ${Math.round(L.room)}`)}
      if(up){await page.locator(sel).scrollIntoViewIfNeeded().catch(()=>{});await page.waitForTimeout(900);
        await page.locator(sel).screenshot({path:path.join(OUT,`${file.replace('.json','')}-${vp.width}-${m}.png`)}).catch(()=>{})}
    }
    if(vp.width===1440){
      const broken=await page.evaluate(async list=>{const out=[];for(const s of list){const i=new Image();i.src=s;try{await i.decode();if(!i.naturalWidth)out.push(s)}catch{out.push(s)}}return out},[...srcs]);
      ok(!broken.length,`${tag} · sus ${srcs.size} imágenes cargan`,broken.slice(0,4).join(' '));
    }
    ok(!errs.length,`${tag} · sin errores de página`,errs.slice(0,3).join(' | '));
    await ctx.close();
  }
}
await browser.close();server.close();
const passed=checks.filter(c=>c.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'PRESETS_DEMO_PASS':'PRESETS_DEMO_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

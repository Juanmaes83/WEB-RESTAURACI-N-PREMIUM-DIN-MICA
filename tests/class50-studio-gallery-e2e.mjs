/* CLASS 50 — GALERÍA Y BIBLIOTECA DEL STUDIO · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Studio):
     1. el índice presets/galeria.json está al día con los presets del repo;
     2. «Galería» enseña todos los presets con su portada; los filtros cuentan bien;
     3. cargar DEMO-HELADERIA desde la tarjeta pasa por «Importar JSON»: la web pasa a ser la
        heladería (Mesa giratoria + caja de helados con fotos de la biblioteca) y ↶ la devuelve;
     4. «Módulos de esta web»: los 20 módulos con su interruptor, que enciende de verdad;
     5. «Biblioteca»: las 187 imágenes del disco catalogadas y visibles, por familia y buscando,
        y «Poner en el plato» cambia la foto del plato;
     6. «Arma tu plato» → «Surtido de ejemplo» llena la caja desde el Studio, sin importar nada;
     7. el visitante sin Studio no descarga nada de esto; cero errores.

   Uso:  node tests/class50-studio-gallery-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';
import {build} from '../scripts/build-preset-gallery.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class50-studio-gallery');fs.mkdirSync(OUT,{recursive:true});
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* 1 · el índice */
const fresh=JSON.stringify(build(ROOT))===JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT,'presets','galeria.json'),'utf8')));
check('índice · presets/galeria.json está al día con los presets del repo',fresh,'node scripts/build-preset-gallery.mjs');
const INDEX=build(ROOT);
const onDisk=(function walk(d){return fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name.startsWith('_')?[]:walk(path.join(d,e.name))):/\.webp$/.test(e.name)?[path.relative(ROOT,path.join(d,e.name)).split(path.sep).join('/')]:[])})(path.join(ROOT,'assets','biblioteca'));
const CAT=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','biblioteca','catalogo.json'),'utf8'));
const catFiles=Object.values(CAT.familias).flat().map(x=>x.file);
check('catálogo · cada imagen del disco está catalogada y cada entrada existe',
  onDisk.every(f=>catFiles.includes(f))&&catFiles.every(f=>fs.existsSync(path.join(ROOT,f)))&&new Set(catFiles).size===catFiles.length,
  `${catFiles.length} catalogadas · ${onDisk.length} de la biblioteca en disco`);
/* 14/12/2026 · la biblioteca también ofrece las imágenes de los motores (familias motor-*), p. ej. las pizzas */
const motorFams=Object.keys(CAT.familias).filter(f=>f.startsWith('motor-'));
check('catálogo · incluye las imágenes de los motores (pizzas, horno, kebab)',
  ['motor-pizza-motion','motor-oven-journey','motor-kebab'].every(f=>CAT.familias[f]?.length)&&CAT.familias['motor-pizza-motion'].some(x=>/margarita/.test(x.file)),
  `${motorFams.length} familias de motor`);

async function boot(page){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept().catch(()=>{}));
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick,null,{timeout:30000});
  return errors;
}
async function openStudio(page){
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.studioGallery==='ready',null,{timeout:30000});
}
const cfg=(page,k)=>page.evaluate(k=>window.RestaurantStudioConfig.get(k),k);

/* 7 · el visitante no descarga nada de esto */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),seen=[];
  page.on('request',r=>{if(/class50-studio-gallery|galeria\.json|catalogo\.json/.test(r.url()))seen.push(r.url())});
  const errors=await boot(page);await sleep(1500);
  check('visitante · sin Studio no se descarga la galería, ni su índice, ni el catálogo',seen.length===0,seen.join(' ')||'nada');
  check('visitante · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  const page=await ctx.newPage(),errors=await boot(page);
  await openStudio(page);
  const navFirst=await page.evaluate(()=>[...document.querySelectorAll('#studio .studio-nav button')].slice(0,2).map(b=>b.textContent));
  check('studio · «Galería» y «Biblioteca» abren la barra del Studio',navFirst.join()==='Galería,Biblioteca',navFirst.join(', '));

  /* 2 · galería */
  await page.locator('#studio .studio-nav [data-panel="gallery"]').click();
  await page.waitForFunction(n=>document.querySelectorAll('.sg-panel [data-sg-preset]').length===n,INDEX.presets.length,{timeout:15000});
  await page.waitForFunction(()=>[...document.querySelectorAll('.sg-panel[data-panel="gallery"] .sg-cover img')].slice(0,6).every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  const g=await page.evaluate(()=>{const cards=[...document.querySelectorAll('.sg-panel [data-sg-preset]')];
    return {n:cards.length,covers:cards.filter(c=>c.querySelector('.sg-cover img')).length,loaded:cards.slice(0,6).every(c=>{const i=c.querySelector('img');return i&&i.complete&&i.naturalWidth>0}),
      filters:[...document.querySelectorAll('.sg-panel[data-panel="gallery"] .sg-filter')].map(b=>b.textContent)}});
  const demos=INDEX.presets.filter(p=>p.kind==='demo').length;
  check('galería · una tarjeta por preset, cada una con portada (las primeras ya cargadas)',g.n===INDEX.presets.length&&g.covers===g.n&&g.loaded,`${g.n} tarjetas · ${g.covers} portadas`);
  check('galería · filtros con su recuento',g.filters.join('|')===`Todos · ${INDEX.presets.length}|DEMO · ${demos}|Laboratorio · ${INDEX.presets.length-demos}`,g.filters.join(' | '));
  await page.locator('.sg-panel[data-panel="gallery"] .sg-filter').nth(1).click();
  check('galería · «DEMO» deja sólo las DEMO',await page.locator('.sg-panel [data-sg-preset]').count()===demos);
  await page.screenshot({path:path.join(OUT,'01-galeria.png')});

  /* 4 · módulos de esta web */
  const rows=await page.locator('.sg-panel [data-sg-module]').count();
  check('módulos · los 20, cada uno con su interruptor',rows===Object.keys(INDEX.modules).length,`${rows}`);
  await page.locator('.sg-panel [data-sg-module="cellar"] input').check();
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.cellar.enabled')===true&&document.documentElement.dataset.cellar==='ready',null,{timeout:20000}).catch(()=>{});
  check('módulos · el interruptor enciende la Bodega de verdad',await cfg(page,'modules.cellar.enabled')===true&&await page.evaluate(()=>!!document.querySelector('#cellar')));
  await page.locator('.sg-panel [data-sg-module="cellar"] input').uncheck();
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.cellar.enabled')===false,null,{timeout:5000}).catch(()=>{});
  await page.locator('.sg-panel [data-sg-module="splitCompare"] button').click();
  check('módulos · «Editar» de Comparar abre Motion, donde vive su editor',await page.evaluate(()=>!document.querySelector('.studio-panel[data-panel="motion"]')?.hidden));
  await page.locator('#studio .studio-nav [data-panel="gallery"]').click();

  /* 3 · cargar la heladería desde su tarjeta */
  await page.locator('.sg-panel[data-panel="gallery"] .sg-filter').first().click();
  await page.locator('[data-sg-load="DEMO-HELADERIA"]').click();
  await page.locator('[data-sg-preset="DEMO-HELADERIA"] [data-sg-backup]').uncheck();
  await page.locator('[data-sg-confirm="DEMO-HELADERIA"]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.studioGalleryLoaded==='DEMO-HELADERIA',null,{timeout:20000}).catch(()=>{});
  const h=await page.evaluate(()=>{const C=window.RestaurantStudioConfig;return {brand:C.get('brand.name'),composer:C.get('modules.composer.enabled'),mode:C.get('modules.composer.mode'),
    items:(C.get('modules.composer.box.items')||[]).map(i=>i.image?.src||''),turntable:C.get('modules.turntable.enabled')}});
  check('cargar · DEMO-HELADERIA desde su tarjeta: la web pasa a ser la heladería',
    h.brand==='Heladería DEMO'&&h.composer===true&&h.mode==='box'&&h.turntable===true&&h.items.length>=4&&h.items.every(s=>s.startsWith('assets/biblioteca/heladeria/')),
    `${h.brand} · ${h.mode} · ${h.items.length} helados`);
  await page.waitForFunction(()=>document.documentElement.dataset.composer==='ready'&&!!document.querySelector('#composer'),null,{timeout:20000}).catch(()=>{});
  await page.evaluate(()=>document.querySelector('#composer')?.scrollIntoView({block:'center'}));
  await page.waitForFunction(()=>{const i=[...document.querySelectorAll('#composer img')];return i.length>0&&i.every(x=>x.complete&&x.naturalWidth>0)},null,{timeout:20000}).catch(()=>{});
  const shown=await page.evaluate(()=>[...document.querySelectorAll('#composer img')].filter(i=>i.complete&&i.naturalWidth>0&&/heladeria\//.test(i.src)).length);
  check('cargar · la caja de helados se ve en la página con sus fotos',shown>=4,`${shown} fotos de helado cargadas`);
  const statusText=await page.locator('.sg-panel[data-panel="gallery"] .sg-status').textContent();
  check('cargar · el Studio dice qué se ha cargado',/Heladería/.test(statusText),statusText);
  await page.screenshot({path:path.join(OUT,'02-heladeria-cargada.png')});
  await page.evaluate(()=>document.getElementById('undo-btn').click());   // vive en el panel Proyecto
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='LÚMINA',null,{timeout:10000}).catch(()=>{});
  check('cargar · ↶ devuelve el proyecto anterior',await cfg(page,'brand.name')==='LÚMINA');

  /* 5 · biblioteca */
  await page.locator('#studio .studio-nav [data-panel="library"]').click();
  await page.waitForFunction(n=>document.querySelectorAll('.sg-panel [data-sg-image]').length===n,catFiles.length,{timeout:15000}).catch(()=>{});
  const lib=await page.evaluate(()=>({n:document.querySelectorAll('.sg-panel [data-sg-image]').length,fams:document.querySelectorAll('.sg-panel [data-sg-family]').length-1,
    count:document.querySelector('.sg-panel .sg-count')?.textContent||''}));
  check('biblioteca · todas las imágenes catalogadas, por familias',lib.n===catFiles.length&&lib.fams===Object.keys(CAT.familias).length,lib.count);
  await page.locator('.sg-panel [data-sg-family="heladeria"]').click();
  const hel=await page.evaluate(()=>[...document.querySelectorAll('.sg-panel [data-sg-image]')].map(b=>b.dataset.sgImage));
  check('biblioteca · la familia «heladeria» enseña sólo sus imágenes',hel.length===CAT.familias.heladeria.length&&hel.every(f=>f.includes('/heladeria/')),`${hel.length}`);
  await page.waitForFunction(()=>[...document.querySelectorAll('.sg-panel [data-sg-image] img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  check('biblioteca · sus miniaturas cargan',await page.evaluate(()=>[...document.querySelectorAll('.sg-panel [data-sg-image] img')].every(i=>i.complete&&i.naturalWidth>0)));
  await page.locator('.sg-panel [data-sg-family=""]').click();
  await page.locator('.sg-panel .sg-search').fill('botella');
  const bot=await page.evaluate(()=>[...document.querySelectorAll('.sg-panel [data-sg-image]')].map(b=>b.dataset.sgImage));
  check('biblioteca · buscar «botella» da las botellas de la bodega',bot.length===CAT.familias.bodega.filter(x=>x.id.startsWith('botella-')).length&&bot.length>=8&&bot.every(f=>/bodega\/botella-/.test(f)),bot.map(f=>f.split('/').pop()).join(','));
  await page.locator('.sg-panel .sg-search').fill('');
  const pickFile=CAT.familias.pescados.find(x=>x.id==='lubina-brasa').file;
  await page.locator(`.sg-panel [data-sg-image="${pickFile}"]`).click();
  await page.locator('.sg-panel [data-sg-dish]').selectOption('3');
  await page.waitForFunction(f=>window.RestaurantStudioConfig.get('dishes')[3]?.image===f,pickFile,{timeout:5000}).catch(()=>{});
  check('biblioteca · «Poner en el plato» cambia la foto de ese plato',(await cfg(page,'dishes'))[3]?.image===pickFile,pickFile);
  await page.screenshot({path:path.join(OUT,'03-biblioteca.png')});

  /* 6 · surtido de ejemplo en Arma tu plato */
  await page.locator('#studio .studio-nav button',{hasText:'Arma tu plato'}).first().click();
  await page.waitForSelector('[data-cps-sample]',{timeout:15000});
  await page.locator('[data-cps-sample]').selectOption('DEMO-PASTELERIA');
  await page.waitForFunction(()=>document.documentElement.dataset.composerSample==='DEMO-PASTELERIA',null,{timeout:15000}).catch(()=>{});
  const s=await page.evaluate(()=>{const C=window.RestaurantStudioConfig;return {on:C.get('modules.composer.enabled'),mode:C.get('modules.composer.mode'),items:(C.get('modules.composer.box.items')||[]).map(i=>i.image?.src||'')}});
  check('surtido · «Pastelería» llena la caja con bombones de la biblioteca, sin importar nada',
    s.on===true&&s.mode==='box'&&s.items.length>=4&&s.items.every(x=>x.startsWith('assets/biblioteca/pasteleria')),`${s.mode} · ${s.items.length} piezas`);
  check('surtido · la marca no cambia',await cfg(page,'brand.name')==='LÚMINA');
  await page.screenshot({path:path.join(OUT,'04-surtido.png')});
  check('studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();await local?.close?.();
const ok=checks.filter(c=>c.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({checks},null,2));
console.log(`${ok}/${checks.length} ${ok===checks.length?'CLASS50_STUDIO_GALLERY_PASS':'CLASS50_STUDIO_GALLERY_FAIL'}`);
process.exit(ok===checks.length?0:1);

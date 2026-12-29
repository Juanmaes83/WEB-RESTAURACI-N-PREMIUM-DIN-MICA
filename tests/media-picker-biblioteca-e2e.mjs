/* SELECTOR DE MEDIOS · BIBLIOTECA DEMO (12/12/2026)

   El selector compartido (restaurant-media-picker.js) tiene ahora dos pestañas: «Mis archivos»
   (lo de siempre, la pestaña de entrada) y «Biblioteca DEMO» (assets/biblioteca/catalogo.json).
   Elegir una foto de la biblioteca la COPIA a la Media Library bajo `biblioteca/<id>` y devuelve
   su ref, así que cualquier motor que guarde `{ref}` la usa sin cambios. Comprueba, a 1440 y 390:
     · «Mis archivos» sigue siendo la pestaña de entrada y su aviso de vacío no cambia;
     · la biblioteca lista el catálogo entero, filtra por familia y busca por nombre (ES/EN);
     · elegir copia el archivo byte a byte (sha256 del catálogo) y devuelve {ref,kind,name};
     · la foto copiada aparece después en «Mis archivos»;
     · un motor real (Arma tu plato, modo caja) pinta la foto desde esa ref;
     · con kind 'video' no hay pestaña de biblioteca; Escape cierra; sin errores.

   Uso: node tests/media-picker-biblioteca-e2e.mjs   ·   node --import ./tests/support/local-resources.mjs tests/media-picker-biblioteca-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','media-picker-biblioteca');fs.mkdirSync(OUT,{recursive:true});
const cat=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','biblioteca','catalogo.json'),'utf8'));
const TOTAL=Object.values(cat.familias).reduce((n,l)=>n+l.length,0);
const PICK=cat.familias['pasteleria-piezas'][0];
const checks=[];const ok=(c,n,d='')=>{checks.push({name:n,ok:!!c,detail:d});console.log(`${c?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};

const {server,url}=await startServer(0);const browser=await chromium.launch();
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const tag=`${vp.width}`;
  const ctx=await browser.newContext({viewport:vp});const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push(m.text())});
  await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantStore,null,{timeout:30000});
  /* el runtime carga la Media Library con el Studio; aquí se carga igual que él, con los mismos ficheros */
  await page.evaluate(async()=>{for(const src of ['restaurant-media.js','restaurant-media-picker.js']){
    if(document.querySelector(`script[src="${src}"]`))continue;
    await new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)})}});
  await page.waitForFunction(()=>window.RestaurantMediaPicker&&window.RestaurantMedia,null,{timeout:15000});

  /* 1 · pestaña de entrada */
  await page.evaluate(()=>{window.__pick=window.RestaurantMediaPicker.open({kind:'image',title:'Prueba'})});
  await page.waitForSelector('[data-media-picker="open"]');
  const entry=await page.evaluate(()=>({pane:document.querySelector('.rmp-pane')?.dataset.mediaPickerPane,
    sel:document.querySelector('[data-media-picker-tab="own"]')?.getAttribute('aria-selected'),
    empty:!!document.querySelector('[data-media-picker-empty]'),
    styled:getComputedStyle(document.querySelector('.rmp-layer')).position}));
  ok(entry.pane==='own'&&entry.sel==='true'&&entry.empty&&entry.styled==='fixed',`${tag} · «Mis archivos» es la pestaña de entrada, con su aviso de vacío y sus estilos`,JSON.stringify(entry));

  /* 2 · biblioteca: todo el catálogo, filtro y búsqueda */
  await page.click('[data-media-picker-tab="library"]');
  await page.waitForSelector('[data-media-picker-lib]');
  const all=await page.locator('[data-media-picker-lib]').count();
  ok(all===TOTAL,`${tag} · la biblioteca lista el catálogo entero`,`${all}/${TOTAL}`);
  await page.selectOption('[data-media-picker-family]','pasteleria-piezas');
  const fam=await page.evaluate(()=>[...document.querySelectorAll('[data-media-picker-lib]')].map(n=>n.dataset.family));
  ok(fam.length===cat.familias['pasteleria-piezas'].length&&fam.every(f=>f==='pasteleria-piezas'),`${tag} · filtra por familia`,`${fam.length}`);
  await page.selectOption('[data-media-picker-family]','');
  await page.fill('[data-media-picker-search]',PICK.en.split(' ')[0]);
  const found=await page.evaluate(()=>[...document.querySelectorAll('[data-media-picker-lib]')].map(n=>n.dataset.mediaPickerLib));
  ok(found.includes(PICK.id)&&found.length<TOTAL,`${tag} · busca por nombre (también en inglés)`,`${found.length} · ${PICK.en}`);
  await page.waitForFunction(id=>document.querySelector(`[data-media-picker-lib="${id}"] img`)?.complete,PICK.id,{timeout:15000}).catch(()=>{});
  await page.screenshot({path:path.join(OUT,`biblioteca-${tag}.png`)});

  /* 3 · elegir: se copia byte a byte y devuelve una ref */
  await page.click(`[data-media-picker-lib="${PICK.id}"]`);
  const chosen=await page.evaluate(()=>window.__pick);
  const copied=await page.evaluate(async ref=>{const r=await window.RestaurantMedia.load(ref);if(!r?.file)return null;
    const h=await crypto.subtle.digest('SHA-256',await r.file.arrayBuffer());return {sha:[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join(''),type:r.file.type,kind:r.kind}},chosen?.ref);
  ok(chosen?.ref===`biblioteca/${PICK.id}`&&chosen.kind==='image'&&/DEMO/.test(chosen.name),`${tag} · elegir devuelve {ref,kind,name}`,JSON.stringify(chosen));
  ok(copied?.sha===PICK.sha256&&copied.kind==='image',`${tag} · la foto se copia íntegra a la Media Library (sha256 del catálogo)`,copied?.sha?.slice(0,12));
  ok(await page.evaluate(()=>!document.querySelector('[data-media-picker]')),`${tag} · el selector se cierra al elegir`);

  /* 4 · después aparece en «Mis archivos» */
  await page.evaluate(()=>{window.__pick2=window.RestaurantMediaPicker.open({kind:'image'})});
  await page.waitForSelector('[data-media-picker="open"]');
  ok(await page.locator(`[data-media-picker-ref="biblioteca/${PICK.id}"]`).count()===1,`${tag} · la foto copiada aparece en «Mis archivos»`);
  await page.keyboard.press('Escape');
  ok(await page.evaluate(async()=>(await window.__pick2)===null&&!document.querySelector('[data-media-picker]')),`${tag} · Escape cierra sin elegir`);

  /* 5 · con vídeo no hay biblioteca */
  await page.evaluate(()=>{window.__pick3=window.RestaurantMediaPicker.open({kind:'video'})});
  await page.waitForSelector('[data-media-picker="open"]');
  ok(await page.locator('[data-media-picker-tab]').count()===0,`${tag} · con kind «video» no hay pestaña de biblioteca`);
  await page.click('[data-media-picker-cancel]');

  /* 6 · un motor real pinta la foto desde la ref */
  await page.evaluate(([ref,es])=>{const C=window.RestaurantStudioConfig;
    C.set('modules.composer',{enabled:true,mode:'box',eyebrow:'Prueba',title:'Arma tu caja',
      box:{size:2,columns:2,items:[{id:'a',label:es,price:'2 €',image:{ref}},{id:'b',label:'Otra',price:'2 €',image:{ref}}]}})},[chosen.ref,PICK.es]);
  const painted=await page.waitForFunction(()=>{const i=document.querySelector('#composer .cp-pick img');return i&&i.complete&&i.naturalWidth>0&&/^blob:/.test(i.src)},null,{timeout:20000}).then(()=>true).catch(()=>false);
  ok(painted,`${tag} · Arma tu plato pinta la foto desde la ref de la biblioteca`);

  ok(!errs.length,`${tag} · sin errores de página`,errs.slice(0,3).join(' | '));
  await ctx.close();
}
/* 29/12 · Safari en privado no admite archivos en IndexedDB: la foto se guarda en el sitio de reserva y tiene que salir igual en «Mis archivos» */
{
  const ctx=await browser.newContext(),page=await ctx.newPage();
  await page.addInitScript(()=>{const P=IDBObjectStore.prototype,put=P.put;P.put=function(v,...k){if(Object.values(v||{}).some(x=>x instanceof Blob))throw new DOMException('Error preparing Blob/File data to be stored in object store','UnknownError');return put.call(this,v,...k)}});
  await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStore?.saveMedia&&window.RestaurantProgressiveRuntime?.loadSharedMedia,null,{timeout:30000});
  const r=await page.evaluate(async()=>{await window.RestaurantProgressiveRuntime.loadSharedMedia();const M=window.RestaurantMedia,b=await (await fetch('assets/biblioteca/postres/tarta-queso.webp')).blob();
    await M.save('mia/reserva',new File([b],'mi tarta.webp',{type:'image/webp'}));const l=(await M.list()).filter(x=>x.ref==='mia/reserva'),back=(await M.load('mia/reserva'))?.file?.size;
    await M.forget('mia/reserva');return {modo:window.RestaurantStore.getMode?.(),n:l.length,nombre:l[0]?.name,kind:l[0]?.kind,igual:back===b.size,queda:(await M.list()).filter(x=>x.ref==='mia/reserva').length}});
  ok(r.n===1&&r.nombre==='mi tarta.webp'&&r.kind==='image'&&r.igual,'reserva · una foto guardada fuera de IndexedDB sale en «Mis archivos», entera',JSON.stringify(r));
  ok(r.queda===0,'reserva · y al borrarla desaparece de la lista',JSON.stringify(r));
  await ctx.close();
}
await browser.close();server.close();
const passed=checks.filter(c=>c.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'MEDIA_PICKER_BIBLIOTECA_PASS':'MEDIA_PICKER_BIBLIOTECA_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

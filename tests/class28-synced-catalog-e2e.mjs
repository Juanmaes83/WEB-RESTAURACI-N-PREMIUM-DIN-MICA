/* CLASS 28 — CARTA SINCRONIZADA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):

     1. dos vistas del mismo plato —lista de recortes y foto/vídeo servido— con
        trayectorias DISTINTAS: a mitad de un tramo la lista ya va por la mitad y la
        vista apenas ha empezado; al llegar al reposo las dos coinciden en el mismo plato;
     2. UNA selección activa: un solo recorte seleccionado, y nombre, contador y vista
        son siempre del mismo plato; ida y vuelta devuelven cada pista a su sitio;
     3. el desenfoque depende de la velocidad real de la vista y desaparece al parar;
     4. reduced-motion: de plato en plato, sin tránsito, sin desenfoque, sin vídeo solo;
     5. Studio → página → Preview real → recarga, con un vídeo subido como vista, y un
        segundo restaurante (MAREA: vídeos, otra paleta, otra curva) sin contaminación;
     6. OFF es OFF; una ráfaga de cambios deja UNA sección; scroll nativo; cero errores.

   Uso:  node tests/class28-synced-catalog-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class28-synced-catalog');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-SYNCED-CATALOG.json');
const UPLOAD=path.join(ROOT,'assets','memories-review','brasa.webm');      // un vídeo del proyecto como vista
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const TRACK='dish-02';

const LISTENER_SPY=()=>{
  const log=[];window.__scListeners=log;
  const orig=EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener=function(type,fn,opts){
    if(/class28-synced-catalog/.test(new Error().stack||''))log.push({type,passive:typeof opts==='object'?!!opts.passive:false});
    return orig.call(this,type,fn,opts);
  };
};

async function boot(page,{enable=true}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){
    await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.syncedCatalog.enabled',true));
    await ready(page);
  }
  return errors;
}
async function ready(page){
  await page.waitForFunction(()=>document.documentElement.dataset.syncedCatalog==='ready'&&window.RestaurantSyncedCatalog?.state().mounted,null,{timeout:20000});
  await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#synced-catalog img')];
    await Promise.race([Promise.all(imgs.map(i=>i.complete&&i.naturalWidth?0:i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,15000))]);
  });
}
/* scroll NATIVO e instantáneo (el sitio declara scroll-behavior:smooth). Se espera a
   que el desenfoque se apague: lo que se mide es la posición, no el tránsito. */
async function at(page,p){
  await page.evaluate(p=>scrollTo({top:window.RestaurantSyncedCatalog.scrollYFor(p),behavior:'instant'}),p);
  await page.waitForTimeout(220);
  return page.evaluate(()=>window.RestaurantSyncedCatalog.state());
}
const pack=(s,id)=>s.packs.find(x=>x.id===id);
const frame=(s,id)=>s.frames.find(x=>x.id===id);
const near=(a,b,t=1)=>Math.abs(a-b)<=t;

/* ------------------------------------------------------------- recorrido, 2 layouts */
async function journey(label,viewport,{isMobile=false}={}){
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1});
  await ctx.addInitScript(LISTENER_SPY);
  const page=await ctx.newPage(),errors=await boot(page);
  const tag=isMobile?'m':'d';
  const n=(await at(page,0)).count,names=await page.evaluate(()=>{
    const s=window.RestaurantSyncedCatalog.state();return s.packs.map(p=>p.id)});
  const rest=i=>i/(n-1),seg=1/(n-1);
  const ps=[0,seg*.15,seg*.35,seg*.5,seg*.65,seg*.8,seg*.92,seg,2*seg,1];
  const fw={},bw={};
  for(const p of ps)fw[p]=await at(page,p);
  for(const p of [...ps].reverse())bw[p]=await at(page,p);
  const s0=fw[0],sMid=fw[seg*.5],s1=fw[seg];

  check(`${label} · layout ${isMobile?'mobile':'desktop'}`,s0.layout===(isMobile?'mobile':'desktop'),s0.layout);
  check(`${label} · ${n} platos en la carta (los del Project State)`,n>=3,names.join(','));
  const own=await page.evaluate(()=>{const s=window.RestaurantSyncedCatalog.state(),D=window.RestaurantStudioConfig.get('dishes');
    return s.frames.map(f=>{const d=D.find(x=>x.id===f.id);return {id:f.id,ok:!!d&&(d.catalog?.view?.src?f.src===d.catalog.view.src:f.src===d.image)}})});
  check(`${label} · cada vista es la foto de SU plato, no una escena de otro`,own.length===n&&own.every(o=>o.ok),own.filter(o=>!o.ok).map(o=>o.id).join(',')||'todas');

  /* 1 · dos trayectorias */
  check(`${label} · a mitad de tramo la lista va por la mitad y la vista apenas ha salido`,
    near(sMid.list,.5,.05)&&sMid.view<.15,`lista ${sMid.list.toFixed(3)} · vista ${sMid.view.toFixed(3)}`);
  const lists=ps.slice(0,8).map(p=>fw[p].list),views=ps.slice(0,8).map(p=>fw[p].view);
  /* la referencia: la vista ESPERA (va detrás en la primera mitad del tramo) y después
     cruza más deprisa que la lista, así que llega antes */
  check(`${label} · las dos avanzan en el mismo sentido; la vista espera y luego adelanta`,
    lists.every((v,i)=>!i||v>=lists[i-1]-1e-6)&&views.every((v,i)=>!i||v>=views[i-1]-1e-6)&&
    views.slice(0,4).every((v,i)=>v<=lists[i]+1e-6)&&views[4]>lists[4],
    `L ${lists.map(x=>x.toFixed(2)).join(' ')} · V ${views.map(x=>x.toFixed(2)).join(' ')}`);
  const gap=Math.max(...ps.slice(0,8).map(p=>fw[p].list-fw[p].view));
  check(`${label} · y la distancia entre ellas es real (> 0,3 platos)`,gap>.3,gap.toFixed(3));

  /* el plato seguido: su recorte y su foto, cada uno por su camino */
  const pk=p=>pack(fw[p],TRACK),fr=p=>frame(fw[p],TRACK),vb=s0.viewBox;
  const packPath=[0,seg*.35,seg*.65,seg].map(p=>isMobile?pk(p).cx:pk(p).cy);
  const framePath=[0,seg*.35,seg*.65,seg].map(p=>fr(p).cx);
  check(`${label} · el recorte de ${TRACK} sube por la lista paso a paso`,
    packPath.every((v,i)=>!i||v<packPath[i-1]-3),packPath.map(x=>x.toFixed(0)).join(' → '));
  check(`${label} · su vista cruza en horizontal y en su propio momento`,
    framePath.every((v,i)=>!i||v<=framePath[i-1]+.5)&&(framePath[0]-framePath[1])<(framePath[2]-framePath[3])+(framePath[1]-framePath[2]),
    framePath.map(x=>x.toFixed(0)).join(' → '));
  if(!isMobile){
    const dx=Math.abs(pk(0).cx-pk(seg).cx),dy=Math.abs(fr(0).cy-fr(seg).cy);
    check(`${label} · ejes distintos: la lista no se mueve en x y la vista no se mueve en y`,dx<1&&dy<1,`${dx.toFixed(2)} / ${dy.toFixed(2)}`);
  }
  check(`${label} · a mitad de tramo el recorte ya está casi centrado y su foto aún no entra`,
    fr(seg*.5).left>vb.right-vb.w*.15,`foto left ${fr(seg*.5).left.toFixed(0)} · caja ${vb.left.toFixed(0)}–${vb.right.toFixed(0)}`);
  check(`${label} · en reposo la foto de ${TRACK} llena la vista`,near(fr(seg).left,vb.left,1.5)&&near(fr(seg).right,vb.right,1.5),
    `${fr(seg).left.toFixed(1)}–${fr(seg).right.toFixed(1)} vs ${vb.left.toFixed(1)}–${vb.right.toFixed(1)}`);

  /* 2 · una sola selección */
  const coherent=s=>{const sel=s.packs.filter(p=>p.selected);return sel.length===1&&sel[0].id===s.active};
  check(`${label} · siempre UN recorte seleccionado y es el plato activo`,ps.every(p=>coherent(fw[p])&&coherent(bw[p])));
  const dishNames=await page.evaluate(()=>Object.fromEntries((window.RestaurantStudioConfig.get('dishes')||[]).map(d=>[d.id,d.name])));
  check(`${label} · nombre y contador son del plato activo`,
    [0,1,2].every(i=>{const s=fw[rest(i)];return s.active===names[i]&&s.name===dishNames[names[i]]&&s.counter.startsWith(String(i+1).padStart(2,'0'))}),
    `${s0.name} / ${s1.name} / ${fw[2*seg].name}`);
  check(`${label} · a mitad de tramo la selección sigue a la VISTA, no a la lista`,sMid.active===names[0]&&fw[seg*.92].active===names[1],`${sMid.active} · ${fw[seg*.92].active}`);
  check(`${label} · en reposo lista y vista coinciden en el mismo plato`,
    [0,1,2].every(i=>near(fw[rest(i)].list,i,1e-3)&&near(fw[rest(i)].view,i,1e-3)));

  /* ida = vuelta */
  const drift=Math.max(...ps.flatMap(p=>fw[p].packs.map((q,i)=>Math.hypot(q.cx-bw[p].packs[i].cx,q.cy-bw[p].packs[i].cy))),
    ...ps.flatMap(p=>fw[p].frames.map((q,i)=>Math.abs(q.cx-bw[p].frames[i].cx))));
  check(`${label} · ida y vuelta: cada pista vuelve exactamente a su sitio`,drift<1,drift.toFixed(3)+' px');

  /* continuidad: ningún salto entre muestras finas */
  await at(page,0);
  let maxJump=0,prev=null;
  for(let k=0;k<=40;k++){
    const s=await at(page,seg*k/40);
    const f=frame(s,TRACK).cx,q=isMobile?pack(s,TRACK).cx:pack(s,TRACK).cy;
    if(prev)maxJump=Math.max(maxJump,Math.abs(q-prev.q)/geo(s),Math.abs(f-prev.f)/s.viewBox.w*.5);
    prev={f,q};
  }
  function geo(s){return isMobile?s.viewBox.w:s.viewBox.h}
  check(`${label} · continuidad: sin saltos entre pasos de 1/40 de tramo`,maxJump<.12,maxJump.toFixed(3));

  /* 3 · desenfoque por velocidad, no por posición */
  /* p en el que la VISTA está a mitad de cruce (búsqueda sobre el modelo, no un número a ojo) */
  const midCross=await page.evaluate(seg=>{let a=0,b=seg;for(let k=0;k<40;k++){const m=(a+b)/2;if(window.RestaurantSyncedCatalog.stateAt(m).view<.5)a=m;else b=m}return (a+b)/2},seg);
  await at(page,0);
  const blur=await page.evaluate(async([seg,mc])=>{
    const S=window.RestaurantSyncedCatalog,y0=S.scrollYFor(0),y1=S.scrollYFor(seg);
    const seen=[];const raf=()=>new Promise(r=>requestAnimationFrame(r));
    for(let k=0;k<=30;k++){scrollTo({top:y0+(y1-y0)*k/30,behavior:'instant'});await raf();await raf();seen.push(S.state().blur)}
    scrollTo({top:S.scrollYFor(mc*.97),behavior:'instant'});await raf();await raf();
    scrollTo({top:S.scrollYFor(mc),behavior:'instant'});await raf();
    const during=S.state().blur;
    // El filtro decae por fotograma (0,78 por paso), incluso si el navegador dibuja pocos por segundo.
    for(let i=0;i<20&&S.state().blur!=='none';i++)await raf();
    return {max:Math.max(...seen.map(b=>+(/blur\(([\d.]+)px\)/.exec(b)?.[1]||0))),during,after:S.state().blur,view:S.state().view};
  },[seg,midCross]);
  check(`${label} · durante el cruce la vista se desenfoca`,blur.max>1,`${blur.max.toFixed(2)} px`);
  check(`${label} · parado a mitad de cruce, la imagen se aclara`,blur.during!=='none'&&blur.after==='none'&&blur.view>.4&&blur.view<.6,
    `${blur.during} → ${blur.after} · vista ${blur.view.toFixed(2)}`);

  /* click en un recorte y en «siguiente» */
  await at(page,0);
  await page.locator(`#synced-catalog .sc-pack[data-item-id="${names[2]}"]`).click();
  await page.waitForFunction(id=>window.RestaurantSyncedCatalog.state().active===id&&Math.abs(window.RestaurantSyncedCatalog.state().view-2)<1e-3,names[2],{timeout:8000}).catch(()=>{});
  const clicked=await page.evaluate(()=>window.RestaurantSyncedCatalog.state());
  check(`${label} · click en un recorte lleva a ese plato (con scroll nativo)`,clicked.active===names[2],clicked.active);
  await page.locator('#synced-catalog .sc-next').click();
  await page.waitForFunction(id=>window.RestaurantSyncedCatalog.state().active===id,names[3],{timeout:8000}).catch(()=>{});
  const shift=await page.evaluate(()=>{const st=document.querySelector('#synced-catalog .sc-sticky'),v=document.querySelector('#synced-catalog .sc-view');return [st.scrollLeft,st.scrollTop,v.scrollLeft,v.scrollTop]});
  check(`${label} · REGRESIÓN · enfocar un recorte no desplaza el escenario`,shift.every(x=>x===0),shift.join(','));
  check(`${label} · «siguiente» avanza uno`,(await page.evaluate(()=>window.RestaurantSyncedCatalog.state().active))===names[3]);

  /* evidencia */
  for(const [p,name] of [[0,'01-reposo'],[seg*.5,'02-lista-adelantada'],[midCross,'03-vista-cruzando'],[seg,'04-llegada']]){
    await at(page,p);
    if(name==='03-vista-cruzando'){             // el desenfoque sólo existe en movimiento: se captura en marcha
      await page.evaluate(mc=>{const S=window.RestaurantSyncedCatalog;scrollTo({top:S.scrollYFor(mc*.96),behavior:'instant'})},midCross);
      await page.waitForTimeout(40);
      await page.evaluate(mc=>{const S=window.RestaurantSyncedCatalog;scrollTo({top:S.scrollYFor(mc),behavior:'instant'})},midCross);
      await page.waitForTimeout(20);
    }
    await page.screenshot({path:path.join(OUT,`${tag}-${name}.png`)});
  }

  const lst=await page.evaluate(()=>window.__scListeners||[]);
  const blocking=lst.filter(l=>/^(wheel|mousewheel|touchstart|touchmove)$/.test(l.type)&&!l.passive);
  check(`${label} · scroll nativo: sin listeners de rueda/táctiles que bloqueen`,blocking.length===0&&lst.some(l=>l.type==='scroll'&&l.passive),
    lst.map(l=>`${l.type}${l.passive?'(p)':''}`).join(','));
  const kinds=await page.evaluate(()=>window.RestaurantSyncedCatalog.state().frames.map(f=>f.kind));
  check(`${label} · LÚMINA usa las fotos de escena del Project State`,kinds.every(k=>k==="img"),kinds.join(","));
  check(`${label} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}

await journey('escritorio',{width:1440,height:900});
await journey('móvil',{width:390,height:844},{isMobile:true});

/* --------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  const n=(await at(page,0)).count,seg=1/(n-1);
  const a=await at(page,seg*.4),b=await at(page,seg*.6),c=await at(page,seg*1.3);
  check('reduced-motion · sin tránsito: lista y vista saltan juntas de plato en plato',
    a.reduced&&a.list===0&&a.view===0&&b.list===1&&b.view===1&&c.list===1&&c.view===1,
    `${a.list}/${a.view} · ${b.list}/${b.view} · ${c.list}/${c.view}`);
  const flicker=await page.evaluate(async seg=>{
    const S=window.RestaurantSyncedCatalog,seen=new Set();
    for(let k=0;k<=20;k++){scrollTo({top:S.scrollYFor(seg*k/20),behavior:'instant'});await new Promise(r=>requestAnimationFrame(r));seen.add(S.state().blur)}
    return [...seen];
  },seg);
  check('reduced-motion · nunca hay desenfoque',flicker.length===1&&flicker[0]==='none',flicker.join(','));
  await page.locator('#synced-catalog .sc-next').click();
  await page.waitForTimeout(250);
  const st=await page.evaluate(()=>window.RestaurantSyncedCatalog.state());
  check('reduced-motion · «siguiente» salta sin animar',st.view===Math.round(st.view),String(st.view));
  check('reduced-motion · nombre visible del plato activo',!!st.name,st.name);
  await page.screenshot({path:path.join(OUT,'r-reduced-motion.png')});
  check('reduced-motion · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- apagada / tormenta */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await page.waitForTimeout(800);
  const off=await page.evaluate(()=>({sec:document.querySelectorAll('#synced-catalog').length,engine:!!window.RestaurantSyncedCatalog,css:!!document.querySelector('link[href*="styles-v28"]')}));
  check('apagada · no hay sección ni se descarga el motor',off.sec===0&&!off.engine&&!off.css,JSON.stringify(off));
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.syncedCatalog.enabled',true));
  await ready(page);
  await page.evaluate(()=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set('modules.syncedCatalog.title',`Prueba ${i}`)});
  await page.waitForTimeout(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#synced-catalog').length,t:document.querySelector('#synced-catalog .sc-title')?.textContent}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último texto',storm.n===1&&storm.t==='Prueba 11',JSON.stringify(storm));
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.syncedCatalog.dishIds',['dish-03','dish-01']));
  await page.waitForTimeout(500);
  const order=await page.evaluate(()=>window.RestaurantSyncedCatalog.state().packs.map(p=>p.id));
  check('el orden y la selección de platos salen del Project State',order.join()==='dish-03,dish-01',order.join());
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.syncedCatalog.dishIds',['dish-03']));
  await page.waitForTimeout(500);
  check('con un solo plato no hay nada que sincronizar: la sección no se monta',
    await page.evaluate(()=>document.querySelectorAll('#synced-catalog').length===0));
  await page.evaluate(()=>{window.RestaurantStudioConfig.set('modules.syncedCatalog.dishIds',[]);window.RestaurantStudioConfig.set('modules.syncedCatalog.enabled',false)});
  await page.waitForTimeout(600);
  const gone=await page.evaluate(()=>({n:document.querySelectorAll('#synced-catalog').length,flag:document.documentElement.dataset.syncedCatalog}));
  check('apagarla desde el Studio la retira',gone.n===0&&gone.flag==='off',JSON.stringify(gone));
  check('apagada/tormenta · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const NEW_TITLE='La carta, desde el Studio.';

  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="synced-catalog"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="synced-catalog"]').click();
  await page.waitForSelector('#studio section.sc-panel:not([hidden])');
  const tabs=await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="synced-catalog"]').length);
  check('Studio · la pestaña «Carta sincronizada» existe una sola vez',tabs===1,String(tabs));

  await page.locator('#studio [data-sc-global="enabled"]').check();
  await ready(page);
  await page.locator('#studio [data-sc-global="title"]').fill(NEW_TITLE);
  /* «retardo de la vista»: el control cambia la curva, no la lista */
  const seg=1/5;
  const before=await page.evaluate(seg=>window.RestaurantSyncedCatalog.stateAt(seg*.5),seg);
  await page.evaluate(()=>{const r=document.querySelector('#studio [data-sc-global="motion.lag"]');r.value='0.1';r.dispatchEvent(new Event('change',{bubbles:true}))});
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.syncedCatalog.motion.lag')===0.1);
  await page.waitForTimeout(300);
  const afterLag=await page.evaluate(seg=>window.RestaurantSyncedCatalog.stateAt(seg*.5),seg);
  check('Studio · «Retardo de la vista» cambia la trayectoria de la vista y no la de la lista',
    near(before.list,afterLag.list,1e-6)&&afterLag.view>before.view+.15,`vista ${before.view.toFixed(3)} → ${afterLag.view.toFixed(3)}`);

  await page.locator(`#studio details[data-sc-dish="${TRACK}"] summary strong`).click();
  await page.locator(`#studio input[data-sc-upload="${TRACK}:view"]`).setInputFiles(UPLOAD);
  await page.waitForFunction(id=>{const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.id===id);return d?.catalog?.view?.ref},TRACK,{timeout:15000});
  await page.locator('#studio section.sc-panel').screenshot({path:path.join(OUT,'05-studio-control.png')});

  const pageState=async pg=>pg.evaluate(id=>{
    const sec=document.querySelector('#synced-catalog');
    const m=sec?.querySelector(`.sc-frame[data-item-id="${id}"] .sc-media`);
    const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.id===id);
    return {title:sec?.querySelector('.sc-title')?.textContent||'',tag:m?.tagName.toLowerCase()||'',src:m?.getAttribute('src')||'',
      ref:d?.catalog?.view?.ref||'',kind:d?.catalog?.view?.kind||'',lag:window.RestaurantStudioConfig.get('modules.syncedCatalog.motion.lag')};
  },TRACK);
  await page.waitForFunction(t=>document.querySelector('#synced-catalog .sc-title')?.textContent===t,NEW_TITLE,{timeout:10000});
  await page.waitForFunction(id=>document.querySelector(`#synced-catalog .sc-frame[data-item-id="${id}"] video[src^="blob:"]`),TRACK,{timeout:10000}).catch(()=>{});
  const live=await pageState(page);
  check('Studio → página · el titular editado aparece',live.title===NEW_TITLE,live.title);
  check('Studio → página · el vídeo subido es la vista de ese plato (Media Library)',
    live.tag==='video'&&/^blob:/.test(live.src)&&live.kind==='video'&&/^project\/synced-catalog\/[a-z0-9-]+\//.test(live.ref),`${live.tag} · ${live.ref}`);

  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(t=>window.RestaurantStudioConfig?.get('modules.syncedCatalog.enabled')===true&&
      document.querySelector('#synced-catalog .sc-title')?.textContent===t,NEW_TITLE,{timeout:30000});
    await fr.waitForFunction(id=>document.querySelector(`#synced-catalog .sc-frame[data-item-id="${id}"] video[src^="blob:"]`),TRACK,{timeout:20000}).catch(()=>{});
    const pv=await pageState(fr);
    const role=await fr.evaluate(()=>document.documentElement.dataset.studioPreview);
    check('Studio → Preview real · el iframe hijo muestra el titular editado',pv.title===NEW_TITLE&&role==='child',role);
    check('Studio → Preview real · y el vídeo subido, con la curva editada',pv.tag==='video'&&pv.ref===live.ref&&pv.lag===0.1,`${pv.tag} · lag ${pv.lag}`);
    await fr.evaluate(()=>scrollTo({top:window.RestaurantSyncedCatalog.scrollYFor(1/5),behavior:'instant'}));
    await page.evaluate(()=>document.querySelector(`#studio input[data-sc-upload="dish-02:view"]`)?.closest('details')?.scrollIntoView({block:'center'}));
    await page.waitForTimeout(600);
    await page.screenshot({path:path.join(OUT,'05-studio-control-full.png')});
  }else check('Studio → Preview real · iframe disponible',false,'sin #studio-preview-frame');

  await page.waitForTimeout(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await page.waitForFunction(id=>document.querySelector(`#synced-catalog .sc-frame[data-item-id="${id}"] video[src^="blob:"]`),TRACK,{timeout:15000}).catch(()=>{});
  const after=await pageState(page);
  check('recarga · titular, curva y vídeo de la Media Library siguen ahí',after.title===NEW_TITLE&&after.lag===0.1&&after.tag==='video'&&after.ref===live.ref,JSON.stringify({t:after.title,lag:after.lag,tag:after.tag}));

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class28-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);
  const marea=await page.evaluate(()=>{
    const s=window.RestaurantSyncedCatalog.state(),sec=document.querySelector('#synced-catalog');
    return {ids:s.packs.map(p=>p.id),kinds:s.frames.map(f=>f.kind),srcs:s.frames.map(f=>f.src),packSrcs:[...sec.querySelectorAll('.sc-pack img')].map(i=>i.getAttribute('src')),
      bg:getComputedStyle(sec).backgroundColor,text:sec.innerText,ns:window.RestaurantSyncedCatalog.mediaNamespace(),
      refs:(window.RestaurantStudioConfig.get('dishes')||[]).map(d=>d.catalog?.view?.ref).filter(Boolean),
      mid:window.RestaurantSyncedCatalog.stateAt(.25)};
  });
  check('MAREA · su carta: tres platos suyos, en su orden',marea.ids.join()==='m-01,m-02,m-03',marea.ids.join());
  check('MAREA · su segunda vista es vídeo y sus recortes son los suyos',
    marea.kinds.every(k=>k==='video')&&marea.srcs.every(s=>/memories-review\//.test(s))&&marea.packSrcs.every(s=>/synced-catalog\/marea\//.test(s)),marea.srcs.join(','));
  check('MAREA · su paleta y su curva (lag .55, sin desenfoque)',marea.bg==='rgb(12, 26, 29)'&&marea.mid.view<.01&&marea.mid.blur===0,`${marea.bg} · vista a mitad ${marea.mid.view.toFixed(3)}`);
  check('MAREA · nada de LÚMINA: ni su titular ni sus platos ni su vídeo subido',
    !marea.text.includes(NEW_TITLE)&&!/Wild Red Prawn|Bluefin/.test(marea.text)&&marea.refs.length===0,`refs ${marea.refs.length}`);
  check('MAREA · su espacio de medios es otro',/\/marea$/.test(marea.ns)&&!live.ref.startsWith(marea.ns+'/'),marea.ns);
  for(const [p,name] of [[0,'06-marea-reposo'],[.38,'07-marea-cruce']]){await at(page,p);await page.screenshot({path:path.join(OUT,`${name}.png`)})}

  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);
  await page.waitForFunction(t=>document.querySelector('#synced-catalog .sc-title')?.textContent===t,NEW_TITLE,{timeout:10000}).catch(()=>{});
  const back=await pageState(page);
  check('LÚMINA reimportada · conserva su titular, su curva y su vídeo',back.title===NEW_TITLE&&back.ref===live.ref&&back.lag===0.1,`${back.title} · ${back.ref}`);
  fs.rmSync(luminaFile,{force:true});

  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),
  JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS28_SYNCED_CATALOG_PASS':'CLASS28_SYNCED_CATALOG_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

/* CLASS 27 — EMPLATADO POR ETAPAS · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):

     1. ida y vuelta por los tres estados en escritorio y móvil;
     2. la MISMA pieza (data-piece-id, no una foto) ocupa posiciones distintas en varios
        puntos intermedios, aterriza dentro del plato y vuelve a la misma posición
        cuando se regresa al mismo progreso;
     3. cada etiqueta acompaña a su ingrediente y queda dentro de la ventana; con
        reduced-motion la secuencia conserva etapas, etiquetas y la reserva;
     4. una edición real desde el panel «Emplatado» (texto + imagen subida) llega a la
        página y al Preview real del Studio, sobrevive a una recarga y no contamina a
        otro restaurante (preset MAREA importado por el mismo «Importar JSON»);
     5. apagada no existe; muchos cambios de config seguidos dejan UNA sección; no hay
        listeners de rueda/táctiles que bloqueen el scroll nativo; cero errores de JS.

   Lo que NO demuestra: multi-proyecto en la nube. El almacén local guarda UN proyecto
   (IndexedDB 'restaurant-class4'); el aislamiento se prueba a nivel de Project State
   con export/import, que es la frontera que existe hoy en `main`.

   Uso:  node tests/class27-staged-plating-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class27-staged-plating');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-STAGED-PLATING.json');
const UPLOAD=path.join(ROOT,'assets','staged-plating','marea','citrus-a.webp');   // un recorte propio, distinto del de LÚMINA
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const TRACK='citrus-a';

/* Registra cada addEventListener que hagan los scripts de la Class 27. Un listener de
   rueda o táctil no pasivo podría secuestrar el scroll nativo; esto lo caza. */
const LISTENER_SPY=()=>{
  const log=[];window.__spListeners=log;
  const orig=EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener=function(type,fn,opts){
    const stack=new Error().stack||'';
    if(/class27-staged-plating/.test(stack))log.push({type,passive:typeof opts==='object'?!!opts.passive:false});
    return orig.call(this,type,fn,opts);
  };
};

async function boot(page,{enable=true,query='?platingTrack=1'}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/${query}`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){
    await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.stagedPlating.enabled',true));
    await ready(page);
  }
  return errors;
}
async function ready(page){
  await page.waitForFunction(()=>document.documentElement.dataset.stagedPlating==='ready'&&window.RestaurantStagedPlating?.state().mounted,null,{timeout:20000});
  await page.evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#staged-plating img')];
    imgs.forEach(i=>{i.loading='eager'});
    await Promise.race([Promise.all(imgs.map(i=>i.complete&&i.naturalWidth?0:i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,15000))]);
  });
}
/* scroll NATIVO e instantáneo: el sitio declara scroll-behavior:smooth y una captura a
   mitad de animación mediría un progreso que no es el pedido. */
async function at(page,p){
  await page.evaluate(p=>scrollTo({top:window.RestaurantStagedPlating.scrollYFor(p),behavior:'instant'}),p);
  await page.waitForTimeout(160);
  return page.evaluate(()=>{
    const s=window.RestaurantStagedPlating.state();
    const plate=document.querySelector('#staged-plating .sp-plate')?.getBoundingClientRect();
    const copy=k=>{const c=document.querySelector(`#staged-plating .sp-copy-${k}`);return c?{o:+getComputedStyle(c).opacity,v:getComputedStyle(c).visibility,title:c.querySelector('.sp-title')?.textContent||''}:null};
    const steps=document.querySelector('#staged-plating .sp-steps')?.getBoundingClientRect();
    return {...s,W:innerWidth,H:innerHeight,plate:plate&&{l:plate.left,r:plate.right,t:plate.top,b:plate.bottom},
      steps:steps&&{l:steps.left,r:steps.right,t:steps.top,b:steps.bottom},
      copies:{suspended:copy('suspended'),decomposed:copy('decomposed'),served:copy('served')},
      sections:document.querySelectorAll('#staged-plating').length};
  });
}
const piece=(s,id)=>s.pieces.find(x=>x.id===id);
const dist=(a,b)=>Math.hypot(a.cx-b.cx,a.cy-b.cy);
const overlap=(a,b)=>a&&b&&a.left<b.r&&a.right>b.l&&a.top<b.b&&a.bottom>b.t;

/* ------------------------------------------------------------- recorrido, 2 layouts */
async function journey(label,viewport,{isMobile=false}={}){
  const ctx=await browser.newContext({viewport,isMobile,hasTouch:isMobile,deviceScaleFactor:1});
  await ctx.addInitScript(LISTENER_SPY);
  const page=await ctx.newPage(),errors=await boot(page);
  const tag=label==='escritorio'?'d':'m';

  const forward=[0.02,0.20,0.40,0.54,0.62,0.66,0.70,0.74,0.82,0.97];
  const fw={},bw={};
  for(const p of forward)fw[p]=await at(page,p);
  for(const p of [...forward].reverse())bw[p]=await at(page,p);
  // y una segunda ida, para descartar estado acumulado
  const again=await at(page,0.70);

  const s0=fw[0.02],s1=fw[0.54],s2=fw[0.97];
  check(`${label} · layout ${tag==='d'?'desktop':'mobile'}`,s1.layout===(tag==='d'?'desktop':'mobile'),s1.layout);
  check(`${label} · ida: suspendido → despiece → servido`,
    s0.stage==='suspended'&&s1.stage==='decomposed'&&s2.stage==='served',`${s0.stage}/${s1.stage}/${s2.stage}`);
  check(`${label} · vuelta: servido → despiece → suspendido`,
    bw[0.97].stage==='served'&&bw[0.54].stage==='decomposed'&&bw[0.02].stage==='suspended',
    `${bw[0.97].stage}/${bw[0.54].stage}/${bw[0.02].stage}`);
  check(`${label} · el texto visible es el de la etapa`,
    s0.copies.suspended.o>.95&&s1.copies.decomposed.o>.95&&s2.copies.served.o>.95&&
    s1.copies.served.o<.05&&s2.copies.decomposed.o<.05,
    JSON.stringify([s0.copies.suspended.o,s1.copies.decomposed.o,s2.copies.served.o]));

  /* 2 · seguimiento de una pieza con identidad */
  /* la pieza seguida es la primera en salir: viaja entre .60 y ~.76 */
  const mids=[0.62,0.66,0.70,0.74].map(p=>({p,q:piece(fw[p],TRACK)}));
  const moves=mids.slice(1).map((m,i)=>dist(m.q,mids[i].q));
  check(`${label} · ${TRACK} existe con la misma identidad en las tres etapas`,
    [s0,s1,s2].every(s=>piece(s,TRACK)),'');
  check(`${label} · ${TRACK} cambia de posición entre 4 puntos intermedios`,
    moves.every(d=>d>3),moves.map(d=>d.toFixed(1)).join(' / ')+' px');
  const c=piece(s2,TRACK),pl=s2.plate;
  check(`${label} · ${TRACK} aterriza dentro del plato`,
    c.phase==='served'&&c.cx>pl.l&&c.cx<pl.r&&c.cy>pl.t&&c.cy<pl.b,
    `centro ${c.cx.toFixed(0)},${c.cy.toFixed(0)} · plato ${pl.l.toFixed(0)}–${pl.r.toFixed(0)} × ${pl.t.toFixed(0)}–${pl.b.toFixed(0)}`);
  const drift=Math.max(...forward.map(p=>Math.max(...fw[p].pieces.map(q=>dist(q,piece(bw[p],q.id)||{cx:1e9,cy:1e9}))))),
        drift2=dist(piece(again,TRACK),piece(fw[0.70],TRACK));
  check(`${label} · reversible: mismo progreso ⇒ misma posición (todas las piezas)`,drift<1.5&&drift2<1.5,
    `máx ${drift.toFixed(2)} px · segunda ida ${drift2.toFixed(2)} px`);
  /* continuidad: ninguna pieza salta entre muestras finas */
  let maxJump=0;let prev=null;
  for(let p=0;p<=1.0001;p+=0.01){
    const st=await page.evaluate(p=>window.RestaurantStagedPlating.stateAt(p),p);
    const q=st.pieces.find(x=>x.id===TRACK);
    if(prev)maxJump=Math.max(maxJump,Math.hypot(q.x-prev.x,q.y-prev.y));
    prev=q;
  }
  check(`${label} · continuidad: con pasos de 1% la pieza se desplaza < 6% de la caja`,maxJump<0.06,`máx ${(maxJump*100).toFixed(2)}%`);

  /* 3 · etiquetas */
  const labs=s1.labels;
  const want=await page.evaluate(()=>{
    const s=window.RestaurantStudioConfig.get('modules.stagedPlating')||{};
    const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.id===(s.dishId||'dish-02'))||(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.plating);
    return (d.plating.pieces||[]).filter(p=>p.label).map(p=>({id:p.id,label:p.label}));
  });
  const near=labs.map(l=>{
    const q=piece(s1,l.for);if(!q)return 999;
    const lx=Math.max(l.left,Math.min(q.cx,l.right)),ly=Math.max(l.top,Math.min(q.cy,l.bottom));
    return Math.hypot(lx-q.cx,ly-q.cy)-q.w/2;
  });
  check(`${label} · una etiqueta por ingrediente rotulado, con su texto`,
    labs.length===want.length&&want.every(w=>labs.some(l=>l.for===w.id&&l.text===w.label)),
    labs.map(l=>`${l.for}:${l.text}`).join(', '));
  check(`${label} · en el despiece las etiquetas están visibles`,labs.every(l=>l.opacity>.95),labs.map(l=>l.opacity.toFixed(2)).join(','));
  check(`${label} · cada etiqueta está pegada a SU pieza`,near.every(d=>d<70),near.map(d=>d.toFixed(0)).join(' / ')+' px');
  check(`${label} · etiquetas dentro de la ventana y fuera de la navegación de etapas`,
    labs.every(l=>l.left>=0&&l.right<=s1.W&&l.top>=0&&l.bottom<=s1.H&&!overlap(l,s1.steps)),
    labs.map(l=>`${l.left.toFixed(0)}–${l.right.toFixed(0)}`).join(' '));
  check(`${label} · en suspendido y servido no hay etiquetas`,
    s0.labels.every(l=>l.opacity<.05)&&s2.labels.every(l=>l.opacity<.05));

  /* 5 · scroll nativo */
  const listeners=await page.evaluate(()=>window.__spListeners||[]);
  const blocking=listeners.filter(l=>/^(wheel|mousewheel|touchstart|touchmove)$/.test(l.type)||(l.type==='scroll'&&!l.passive));
  check(`${label} · sin listeners de rueda/táctiles ni scroll no pasivo`,blocking.length===0&&listeners.some(l=>l.type==='scroll'&&l.passive),
    JSON.stringify(listeners.filter(l=>/scroll|wheel|touch/.test(l.type))));
  check(`${label} · UNA sección #staged-plating`,s2.sections===1,String(s2.sections));

  /* capturas de evidencia */
  const shots=[[0.02,'01-inicio'],[0.54,'02-despiece'],[0.72,'03-montaje-intermedio'],[0.97,'04-servido']];
  for(const [p,n] of shots){await at(page,p);await page.screenshot({path:path.join(OUT,`${tag}-${n}.png`)})}

  check(`${label} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}

await journey('escritorio',{width:1440,height:900});
await journey('móvil',{width:390,height:844},{isMobile:true});

/* --------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page,{query:''});
  const a=await at(page,0.12),b=await at(page,0.40),c=await at(page,0.90);
  check('reduced-motion · el progreso salta a etapas completas, sin tránsito',
    a.reduced&&Math.abs(a.effective-0.04)<1e-6&&Math.abs(b.effective-0.54)<1e-6&&Math.abs(c.effective-0.96)<1e-6,
    `${a.effective}/${b.effective}/${c.effective}`);
  check('reduced-motion · se conservan las tres etapas',a.stage==='suspended'&&b.stage==='decomposed'&&c.stage==='served');
  check('reduced-motion · etiquetas visibles en el despiece',b.labels.length>0&&b.labels.every(l=>l.opacity>.95),b.labels.map(l=>l.text).join(', '));
  check('reduced-motion · el texto de cada etapa se lee entero',
    a.copies.suspended.o>.95&&b.copies.decomposed.o>.95&&c.copies.served.o>.95);
  const p1=piece(b,TRACK),p2=piece(await at(page,0.50),TRACK);
  check('reduced-motion · dentro de una etapa las piezas no se mueven',dist(p1,p2)<0.5,dist(p1,p2).toFixed(2)+' px');
  /* los botones de etapa y la reserva */
  await at(page,0.02);
  await page.locator('#staged-plating .sp-steps [data-step="served"]').click();
  await page.waitForTimeout(200);
  const st=await page.evaluate(()=>window.RestaurantStagedPlating.state());
  check('reduced-motion · el botón de etapa 03 lleva al servido sin animación',st.stage==='served',st.stage);
  const cta=page.locator('#staged-plating .sp-cta');
  check('reduced-motion · la reserva está visible',await cta.isVisible());
  await cta.click();
  await page.waitForTimeout(300);
  const opened=await page.evaluate(()=>!!document.querySelector('dialog[open]')||location.hash.length>1);
  check('reduced-motion · «Reservar mesa» abre la reserva canónica del sitio',opened);
  await page.screenshot({path:path.join(OUT,'r-reduced-motion-servido.png')});
  check('reduced-motion · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- apagada / tormenta */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false,query:''});
  await page.waitForTimeout(800);
  const off=await page.evaluate(()=>({sec:document.querySelectorAll('#staged-plating').length,engine:!!window.RestaurantStagedPlating,css:!!document.querySelector('link[href*="styles-v27"]')}));
  check('apagada · no hay sección ni se descarga el motor',off.sec===0&&!off.engine&&!off.css,JSON.stringify(off));
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.stagedPlating.enabled',true));
  await ready(page);
  await page.evaluate(()=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set('dishes.1.plating.stages.decomposed.title',`Prueba ${i}`)});
  await page.waitForTimeout(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#staged-plating').length,t:document.querySelector('#staged-plating .sp-copy-decomposed .sp-title')?.textContent}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último texto',storm.n===1&&storm.t==='Prueba 11',JSON.stringify(storm));
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.stagedPlating.enabled',false));
  await page.waitForTimeout(600);
  const gone=await page.evaluate(()=>({n:document.querySelectorAll('#staged-plating').length,flag:document.documentElement.dataset.stagedPlating}));
  check('apagarla desde el Studio la retira',gone.n===0&&gone.flag==='off',JSON.stringify(gone));
  check('apagada/tormenta · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false,query:''});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const NEW_TITLE='Pieza a pieza, desde el Studio.';

  // por la entrada normal: botón Studio → pestaña Emplatado
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="staged-plating"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="staged-plating"]').click();
  await page.waitForSelector('#studio section.sp-panel:not([hidden])');
  const tabs=await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="staged-plating"]').length);
  check('Studio · la pestaña «Emplatado» existe una sola vez',tabs===1,String(tabs));

  await page.locator('#studio [data-sp-global="modules.stagedPlating.enabled"]').check();
  await ready(page);
  const titleInput=page.locator('#studio [data-sp-path$=".stages.decomposed.title"]');
  await titleInput.fill(NEW_TITLE);
  await page.locator(`#studio details[data-sp-piece="${TRACK}"] summary`).click();
  await page.locator(`#studio input[data-sp-upload="${TRACK}"]`).setInputFiles(UPLOAD);
  await page.waitForFunction(id=>{
    const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.plating);
    return d?.plating?.pieces?.find(p=>p.id===id)?.media?.ref;
  },TRACK,{timeout:15000});
  await page.locator('#studio section.sp-panel').screenshot({path:path.join(OUT,'05-studio-control.png')});

  const pageState=async(pg)=>pg.evaluate(id=>{
    const sec=document.querySelector('#staged-plating');
    const img=sec?.querySelector(`.sp-piece[data-piece-id="${id}"]`);
    const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.plating);
    return {title:sec?.querySelector('.sp-copy-decomposed .sp-title')?.textContent||'',
      src:img?.getAttribute('src')||'',loaded:!!img&&img.complete&&img.naturalWidth>0,
      ref:d?.plating?.pieces?.find(p=>p.id===id)?.media?.ref||'',brand:window.RestaurantStudioConfig.get('brand.name')};
  },TRACK);
  await page.waitForFunction(t=>document.querySelector('#staged-plating .sp-copy-decomposed .sp-title')?.textContent===t,NEW_TITLE,{timeout:10000});
  await page.waitForFunction(id=>/^blob:/.test(document.querySelector(`#staged-plating .sp-piece[data-piece-id="${id}"]`)?.getAttribute('src')||''),TRACK,{timeout:10000});
  const live=await pageState(page);
  check('Studio → página · el titular editado aparece',live.title===NEW_TITLE,live.title);
  check('Studio → página · la imagen subida sustituye a la pieza (Media Library)',
    /^blob:/.test(live.src)&&/^project\/staged-plating\/[a-z0-9-]+\//.test(live.ref),`${live.ref}`);

  // el Preview REAL del Studio (iframe hijo, de solo lectura)
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const frame=fh&&await fh.contentFrame();
  if(frame){
    await frame.waitForFunction(t=>window.RestaurantStudioConfig?.get('modules.stagedPlating.enabled')===true&&
      document.querySelector('#staged-plating .sp-copy-decomposed .sp-title')?.textContent===t,NEW_TITLE,{timeout:30000});
    await frame.waitForFunction(id=>/^blob:/.test(document.querySelector(`#staged-plating .sp-piece[data-piece-id="${id}"]`)?.getAttribute('src')||''),TRACK,{timeout:20000}).catch(()=>{});
    const pv=await pageState(frame);
    const role=await frame.evaluate(()=>({child:document.documentElement.dataset.studioPreview,persist:document.documentElement.dataset.previewPersistence}));
    check('Studio → Preview real · el iframe hijo muestra el titular editado',pv.title===NEW_TITLE&&role.child==='child',JSON.stringify(role));
    check('Studio → Preview real · y la imagen subida',/^blob:/.test(pv.src)&&pv.ref===live.ref,pv.src.slice(0,30));
    /* evidencia: el control editado y su efecto en el Preview, uno al lado del otro */
    await frame.evaluate(()=>scrollTo({top:window.RestaurantStagedPlating.scrollYFor(.54),behavior:'instant'}));
    await page.evaluate(()=>document.querySelector('#studio [data-sp-path$=".stages.decomposed.title"]')?.scrollIntoView({block:'center'}));
    await page.waitForTimeout(400);
    await page.screenshot({path:path.join(OUT,'05-studio-control-full.png')});
  }else check('Studio → Preview real · iframe disponible',false,'sin #studio-preview-frame');

  // persistencia: guardado local (IndexedDB) tras el debounce de 450 ms
  await page.waitForTimeout(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await page.waitForFunction(id=>{const i=document.querySelector(`#staged-plating .sp-piece[data-piece-id="${id}"]`);return i&&/^blob:/.test(i.src)&&i.complete&&i.naturalWidth>0},TRACK,{timeout:15000});
  const after=await pageState(page);
  check('recarga · la sección sigue publicada con el titular editado',after.title===NEW_TITLE,after.title);
  check('recarga · la pieza sigue usando la imagen de la Media Library',after.ref===live.ref&&after.loaded,after.ref);

  // «otro restaurante»: exportar LÚMINA, importar MAREA por el mismo control del Studio
  /* OJO, hallazgo previo en `main` (no se toca aquí): «Exportar JSON» escribe Project
     State v5 ({format, project:{…}}) y «Importar JSON» (app-v4 importConfig) sólo lee
     `project.config`/`config`, así que reimportar un export del propio Studio vuelve a
     los valores por defecto. Por eso LÚMINA se guarda en el formato que SÍ entiende el
     importador —el mismo de los presets—: {config}. */
  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(OUT,'..','..','.class27-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);
  const marea=await page.evaluate(()=>{
    const sec=document.querySelector('#staged-plating');
    const s=window.RestaurantStudioConfig.get('modules.stagedPlating');
    const dishes=window.RestaurantStudioConfig.get('dishes')||[];
    return {dishId:window.RestaurantStagedPlating.state().dishId,setting:s?.dishId,
      text:sec?.innerText||'',srcs:[...sec.querySelectorAll('.sp-piece')].map(i=>i.getAttribute('src')),
      refs:dishes.flatMap(d=>(d.plating?.pieces||[]).map(p=>p.media?.ref).filter(Boolean)),
      ns:window.RestaurantStagedPlating.mediaNamespace(),
      title:sec?.querySelector('.sp-copy-decomposed .sp-title')?.textContent};
  });
  check('MAREA · el motor monta el plato que elige ESE restaurante (dish-04)',marea.dishId==='dish-04'&&marea.setting==='dish-04',marea.dishId);
  check('MAREA · sus piezas son las suyas (assets/staged-plating/marea)',marea.srcs.length>0&&marea.srcs.every(s=>/staged-plating\/marea\//.test(s)),marea.srcs[0]);
  check('MAREA · nada de LÚMINA: ni el titular editado ni sus etiquetas ni su imagen subida',
    !marea.text.includes(NEW_TITLE)&&!/Atún rojo|Naranja sanguina/.test(marea.text)&&marea.refs.length===0,
    `${marea.title} · refs ${marea.refs.length}`);
  check('MAREA · su espacio de medios es otro',/\/marea$/.test(marea.ns)&&!live.ref.startsWith(marea.ns+'/'),marea.ns);
  await at(page,0.54);
  await page.screenshot({path:path.join(OUT,'06-marea-despiece.png')});

  // y LÚMINA vuelve intacta al reimportar su export
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);
  await page.waitForFunction(t=>document.querySelector('#staged-plating .sp-copy-decomposed .sp-title')?.textContent===t,NEW_TITLE,{timeout:10000}).catch(()=>{});
  const back=await pageState(page);
  check('LÚMINA reimportada · conserva su edición y su imagen',back.title===NEW_TITLE&&back.ref===live.ref,`${back.title} · ${back.ref}`);
  fs.rmSync(luminaFile,{force:true});

  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),
  JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS27_STAGED_PLATING_PASS':'CLASS27_STAGED_PLATING_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

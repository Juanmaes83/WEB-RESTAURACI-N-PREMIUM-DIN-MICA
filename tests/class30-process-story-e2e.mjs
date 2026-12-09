/* CLASS 30 — RELATO DE PROCESO · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):

     1. REGISTRO: en cada etapa, y a mitad de cada fundido (con la «respiración» de
        escala incluida), el punto del protagonista de CADA foto visible cae en el punto
        de encuadre y con la anchura de encuadre (medido en el DOM: rect de la foto ×
        ancla declarada, sin usar la matemática del motor). En 01 y 05 (luz neutra) el píxel
        de captura en ese punto es el de la foto original en su ancla;
     2. el fundido es de placa a placa: en reposo una sola etapa visible; la etapa activa
        (número, titular) cambia a mitad; ida y vuelta da el mismo estado;
     3. LUZ: se interpola de forma continua y monótona; en MAREA dos etapas usan la MISMA
        foto y sólo cambia la luz: misma colocación, píxel más cálido en «fuego»;
     4. reduced-motion: de etapa en etapa, sin fundido;
     5. Studio → página → Preview real → recarga: titular, foto subida a la Media Library
        y su REGISTRO marcado con un clic en la miniatura; registro desactivable; segundo
        restaurante (MAREA) sin contaminación y LÚMINA reimportada intacta;
     6. CTA final abre la reserva del sitio; OFF es OFF; ráfaga = UNA sección; scroll
        nativo; cero errores.

   Uso:  node tests/class30-process-story-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class30-process-story');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-PROCESS-STORY.json');
const UPLOAD=path.join(ROOT,'assets','process-story','lumina','05-servir.webp');   // otra foto, otro encuadre
const UPLOAD_ANCHOR=JSON.parse(fs.readFileSync(path.join(ROOT,'assets','process-story','anchors.json'),'utf8')).lumina['05-servir'];
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.processStory';

const LISTENER_SPY=()=>{
  const log=[];window.__psListeners=log;
  const orig=EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener=function(type,fn,opts){
    if(/class30-process-story/.test(new Error().stack||''))log.push({type,passive:typeof opts==='object'?!!opts.passive:false});
    return orig.call(this,type,fn,opts);
  };
};

async function boot(page,{enable=true}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.processStory==='ready'&&window.RestaurantProcessStory?.state().mounted,null,{timeout:20000});
async function at(page,p){
  await page.evaluate(p=>scrollTo({top:window.RestaurantProcessStory.scrollYFor(p),behavior:'instant'}),p);
  await page.waitForTimeout(170);
  return page.evaluate(()=>window.RestaurantProcessStory.state());
}
/* registro medido desde el DOM: para cada foto visible, dónde cae su ancla y qué mide */
const registration=page=>page.evaluate(()=>{
  const S=window.RestaurantProcessStory,st=S.state();
  return {frame:st.frame,shots:S.shots().filter(s=>s.visible&&s.opacity>0).map(s=>({id:s.id,opacity:s.opacity,
    x:s.rect.left+s.anchor.x*s.rect.w,y:s.rect.top+s.anchor.y*s.rect.h,size:s.anchor.size*s.rect.w,w:s.rect.w}))};
});
const regError=r=>Math.max(0,...r.shots.map(s=>Math.max(Math.abs(s.x-r.frame.x),Math.abs(s.y-r.frame.y),Math.abs(s.size-r.frame.size))));
/* a mitad del fundido la «respiración» agranda la escena: el punto sigue clavado y las dos
   fotos miden lo mismo (el protagonista no cambia de tamaño al cambiar de foto) */
const midError=r=>Math.max(0,...r.shots.map(s=>Math.max(Math.abs(s.x-r.frame.x),Math.abs(s.y-r.frame.y),Math.abs(s.size-r.shots[0].size))));
/* píxel real de la captura (media de un cuadrado), decodificado en la propia página */
async function pixel(page,x,y,r=4){
  const buf=await page.screenshot();           // la ventana entera: mismas coordenadas que getBoundingClientRect
  return page.evaluate(async ([b64,x,y,r])=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();
    const k=i.width/innerWidth,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    const d=g.getImageData(Math.round((x-r)*k),Math.round((y-r)*k),Math.max(1,Math.round(2*r*k)),Math.max(1,Math.round(2*r*k))).data,s=[0,0,0];
    for(let q=0;q<d.length;q+=4){s[0]+=d[q];s[1]+=d[q+1];s[2]+=d[q+2]}
    const n=d.length/4;return s.map(v=>Math.round(v/n))},[buf.toString('base64'),x,y,r]);
}
/* el mismo punto en la FOTO original (alrededor del ancla, con el radio equivalente):
   la verdad independiente contra la que se compara el píxel de pantalla */
const sourcePixel=(page,i,r=4)=>page.evaluate(async ([i,r])=>{
  const S=window.RestaurantProcessStory,sh=S.shots()[i],img=document.querySelectorAll('#process-story .ps-shot')[i];
  const W=img.naturalWidth,H=img.naturalHeight,k=sh.rect.w/W,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d');g.drawImage(img,0,0);const R=Math.max(1,r/k);
  const d=g.getImageData(Math.round(sh.anchor.x*W-R),Math.round(sh.anchor.y*H-R),Math.round(2*R),Math.round(2*R)).data,s=[0,0,0];
  for(let q=0;q<d.length;q+=4){s[0]+=d[q];s[1]+=d[q+1];s[2]+=d[q+2]}
  return s.map(v=>Math.round(v/(d.length/4)))},[i,r]);
const near=(a,b,tol=22)=>a.every((v,i)=>Math.abs(v-b[i])<=tol);

/* ------------------------------------------------------------------ recorridos */
async function journey(label,viewport,extra={}){
  const ctx=await browser.newContext({viewport,...extra});
  await ctx.addInitScript(LISTENER_SPY);
  const page=await ctx.newPage(),errors=await boot(page);
  const tag=label==='escritorio'?'d':'m';
  const ids=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.stages`).map(s=>s.id),KEY);
  const n=ids.length,seg=1/(n-1);
  const s0=await at(page,0);
  check(`${label} · monta ${n} etapas con su raíl y su número`,s0.count===5&&s0.number==='01'&&await page.locator('#process-story .ps-dot').count()===5,`${s0.count} · ${s0.number} · ${s0.title}`);

  /* 1 · registro en reposo y a mitad de cada fundido */
  const rest=[],mid=[],meatAt=[];
  for(let i=0;i<n;i++){
    await at(page,i*seg);const r=await registration(page);rest.push(r);
    if([0,4].includes(i))meatAt.push([await pixel(page,r.frame.x,r.frame.y),await sourcePixel(page,i)]);
  }
  check(`${label} · en reposo cada etapa muestra UNA foto, con el protagonista en el punto de encuadre`,rest.every(r=>r.shots.length===1)&&rest.every(r=>regError(r)<1),
    rest.map(r=>`${r.shots[0]?.id}:${regError(r).toFixed(2)}px`).join(' '));
  check(`${label} · el píxel de pantalla en el punto de encuadre es el de la foto en su ancla (01 y 05, luz neutra)`,meatAt.every(([a,b])=>near(a,b)),meatAt.map(([a,b])=>`${a}≈${b}`).join(' · '));
  for(let k=0;k<n-1;k++){await at(page,(k+.5)*seg);mid.push(await registration(page))}
  check(`${label} · a mitad de cada fundido las DOS fotos mantienen el registro`,mid.every(r=>r.shots.length===2&&midError(r)<1),mid.map(r=>`${r.shots.map(s=>s.id).join('>')}:${midError(r).toFixed(2)}px`).join(' '));
  const breathe=mid[0].shots.find(s=>s.id===ids[0]).w/rest[0].shots[0].w;
  check(`${label} · la «respiración» escala alrededor del protagonista (sin moverlo)`,breathe>1.03&&breathe<1.07&&midError(mid[0])<1,`×${breathe.toFixed(3)}`);
  check(`${label} · fundido: la foto que entra, a media opacidad`,mid.every(r=>Math.abs(r.shots.find(s=>s.opacity<1)?.opacity-.5)<.02),mid.map(r=>r.shots.map(s=>s.opacity.toFixed(2)).join('/')).join(' '));

  /* 2 · selección a mitad; ida y vuelta */
  const before=await at(page,.47*seg),after=await at(page,.53*seg);
  check(`${label} · la etapa activa cambia a mitad del fundido`,before.active===ids[0]&&after.active===ids[1]&&before.number==='01'&&after.number==='02'&&before.title!==after.title,`${before.active} → ${after.active}`);
  const there=(await at(page,1.4*seg),await registration(page));
  await at(page,0);const fwd=(await at(page,1.4*seg),await registration(page));
  await at(page,1);const bwd=(await at(page,1.4*seg),await registration(page));
  const same=(a,b)=>a.shots.length===b.shots.length&&a.shots.every((s,i)=>s.id===b.shots[i].id&&Math.abs(s.opacity-b.shots[i].opacity)<1e-3&&Math.abs(s.w-b.shots[i].w)<.5);
  check(`${label} · ida y vuelta: el mismo estado en el mismo punto del scroll`,same(fwd,bwd)&&same(there,fwd));

  /* 3 · luz continua y monótona en el paso al fuego */
  const L=[];for(let k=0;k<=24;k++){const s=await at(page,seg*k/24);L.push(s.light)}
  const mono=key=>L.every((l,i)=>!i||l[key]>=L[i-1][key]-1e-9);
  check(`${label} · la luz viaja al fuego de forma continua (calidez y viñeta suben)`,mono('warm')&&mono('vignette')&&L[0].warm===0&&L[24].warm>.4,
    `${L[0].warm}→${L[12].warm}→${L[24].warm}`);

  /* evidencia */
  for(const [p,name] of [[0,'01-mercado'],[.5*seg,'02-fundido-al-fuego'],[seg,'03-plancha'],[2*seg,'04-queso'],[2.5*seg,'05-fundido-a-la-tabla'],[1,'06-servir']]){
    await at(page,p);await page.screenshot({path:path.join(OUT,`${tag}-${name}.png`)});
  }

  /* raíl, CTA, scroll nativo */
  await at(page,0);
  await page.locator('#process-story [data-ps-go="3"]').click();
  await page.waitForFunction(id=>{const s=window.RestaurantProcessStory.state();return s.active===id&&s.e===0},ids[3],{timeout:8000}).catch(()=>{});
  check(`${label} · el raíl lleva a la etapa con scroll nativo`,(await page.evaluate(()=>window.RestaurantProcessStory.state().active))===ids[3]);
  const ctaMid=(await at(page,2*seg)).cta,ctaEnd=(await at(page,1)).cta;
  check(`${label} · el botón final sólo aparece en la última etapa`,ctaMid===null&&!!ctaEnd,`${ctaMid} · ${ctaEnd}`);
  if(label==='escritorio'){
    await page.locator('#process-story .ps-cta').click();
    const open=await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open,null,{timeout:5000}).then(()=>true).catch(()=>false);
    check('escritorio · sin enlace, el botón final abre la reserva del sitio',open);
    await page.keyboard.press('Escape');
  }
  const lst=await page.evaluate(()=>window.__psListeners||[]);
  const blocking=lst.filter(l=>/^(wheel|mousewheel|touchstart|touchmove)$/.test(l.type)&&!l.passive);
  check(`${label} · scroll nativo: sin listeners que bloqueen`,blocking.length===0&&lst.some(l=>l.type==='scroll'&&l.passive),lst.map(l=>`${l.type}${l.passive?'(p)':''}`).join(','));
  check(`${label} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}

await journey('escritorio',{width:1440,height:900});
await journey('móvil',{width:390,height:844},{isMobile:true});

/* --------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  const es=[];for(const p of [.1,.2,.3,.45,.6,.8,.9]){const s=await at(page,p);const r=await registration(page);es.push(`${s.e}/${r.shots.length}`)}
  check('reduced-motion · nunca hay fundido: siempre una etapa entera',es.every(x=>/^(0|1)\/1$/.test(x)),es.join(' '));
  await at(page,.3);
  check('reduced-motion · el registro se mantiene',regError(await registration(page))<1);
  await page.screenshot({path:path.join(OUT,'r-reduced-motion.png')});
  check('reduced-motion · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- apagada / tormenta */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await page.waitForTimeout(800);
  const off=await page.evaluate(()=>({sec:document.querySelectorAll('#process-story').length,engine:!!window.RestaurantProcessStory,css:!!document.querySelector('link[href*="styles-v30"]')}));
  check('apagada · no hay sección ni se descarga el motor',off.sec===0&&!off.engine&&!off.css,JSON.stringify(off));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  await ready(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Prueba ${i}`)},KEY);
  await page.waitForTimeout(1500);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#process-story').length,t:document.querySelector('#process-story .ps-title')?.textContent}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último texto',storm.n===1&&storm.t==='Prueba 11',JSON.stringify(storm));
  await page.evaluate(k=>{const s=window.RestaurantStudioConfig.get(`${k}.stages`);window.RestaurantStudioConfig.set(`${k}.stages`,s.slice(0,1))},KEY);
  await page.waitForTimeout(600);
  check('con una sola etapa no hay proceso que contar: la sección no se monta',await page.evaluate(()=>document.querySelectorAll('#process-story').length===0));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForTimeout(500);
  check('apagarla la retira',await page.evaluate(()=>document.querySelectorAll('#process-story').length===0&&document.documentElement.dataset.processStory==='off'));
  check('apagada/tormenta · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept());
  const NEW_TITLE='Fuego vivo, desde el Studio.';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="process-story"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="process-story"]').click();
  await page.waitForSelector('#studio section.ps-panel:not([hidden])');
  check('Studio · la pestaña «Proceso» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="process-story"]').length===1));
  await page.locator(`#studio [data-ps-path="${KEY}.enabled"]`).check();
  await ready(page);
  const card=page.locator('#studio details[data-ps-stage="marcar"]');
  await card.locator('summary').click();
  await card.locator(`[data-ps-path="${KEY}.stages.1.title"]`).fill(NEW_TITLE);
  await page.waitForFunction(t=>window.RestaurantProcessStory?.state().mounted&&document.querySelector('#process-story')&&window.RestaurantStudioConfig.get('modules.processStory.stages')[1].title===t,NEW_TITLE);

  /* foto nueva para «marcar», con OTRO encuadre; el registro se marca con un clic */
  await card.locator('input[data-ps-upload="marcar"]').setInputFiles(UPLOAD);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.processStory.stages')[1]?.image?.ref,null,{timeout:15000});
  const cardNow=page.locator('#studio details[data-ps-stage="marcar"]');
  if(!await cardNow.evaluate(d=>d.open))await cardNow.locator('summary').click();
  const thumb=cardNow.locator('[data-ps-register] img');
  await page.waitForFunction(()=>{const i=document.querySelector('#studio details[data-ps-stage="marcar"] [data-ps-register] img');return i&&i.complete&&i.naturalWidth>0&&/^blob:|^data:/.test(i.src)},null,{timeout:10000}).catch(()=>{});
  await thumb.scrollIntoViewIfNeeded();
  const tb=await thumb.boundingBox();
  await page.mouse.click(tb.x+UPLOAD_ANCHOR.x*tb.width,tb.y+UPLOAD_ANCHOR.y*tb.height);
  await page.waitForFunction(a=>{const x=window.RestaurantStudioConfig.get('modules.processStory.stages')[1].anchor;return Math.abs(x.x-a.x)<.01&&Math.abs(x.y-a.y)<.01},UPLOAD_ANCHOR,{timeout:5000}).catch(()=>{});
  await page.evaluate(([k,v])=>{const r=document.querySelector(`#studio details[data-ps-stage="marcar"] [data-ps-path="${k}.stages.1.anchor.size"]`);r.value=String(v);r.dispatchEvent(new Event('change',{bubbles:true}))},[KEY,UPLOAD_ANCHOR.size]);
  const anchorSet=await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.processStory.stages')[1].anchor);
  check('Studio · registro: un clic en la miniatura marca el centro del protagonista',Math.abs(anchorSet.x-UPLOAD_ANCHOR.x)<.01&&Math.abs(anchorSet.y-UPLOAD_ANCHOR.y)<.01&&Math.abs(anchorSet.size-UPLOAD_ANCHOR.size)<.006,JSON.stringify(anchorSet));
  await page.locator('#studio section.ps-panel').screenshot({path:path.join(OUT,'07-studio-control.png')});
  await page.waitForFunction(()=>/^project\/process-story\//.test(window.RestaurantStudioConfig.get('modules.processStory.stages')[1].image.ref||''));
  await page.waitForTimeout(900);await ready(page);
  /* luz neutra para esta etapa desde sus deslizadores, para poder comparar con la foto */
  for(const l of ['warmth','exposure','vignette'])await page.evaluate(([k,l])=>{const r=document.querySelector(`#studio details[data-ps-stage="marcar"] [data-ps-path="${k}.stages.1.light.${l}"]`);r.value='0';r.dispatchEvent(new Event('change',{bubbles:true}))},[KEY,l]);
  await page.waitForFunction(()=>{const l=window.RestaurantStudioConfig.get('modules.processStory.stages')[1].light;return l.warmth===0&&l.exposure===0&&l.vignette===0});
  await page.evaluate(()=>window.RestaurantStudioShell.close());
  await page.waitForTimeout(700);await ready(page);
  await at(page,.25);await page.waitForTimeout(300);
  const reg=await registration(page);
  const px=await pixel(page,reg.frame.x,reg.frame.y),spx=await sourcePixel(page,1);
  await page.screenshot({path:path.join(OUT,'08-foto-subida-registrada.png')});
  await page.evaluate(()=>window.RestaurantStudioShell.open());
  await page.locator('#studio .studio-nav [data-panel="process-story"]').click();
  await page.waitForSelector('#studio section.ps-panel:not([hidden])');
  const ref=await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.processStory.stages')[1].image.ref);
  check('Studio → página · la foto subida queda registrada: su protagonista en el punto de encuadre',reg.shots.length===1&&regError(reg)<1&&near(px,spx)&&/^project\/process-story\/[a-z0-9-]+\/marcar\//.test(ref),`${ref} · ${regError(reg).toFixed(2)}px · ${px}≈${spx}`);

  /* registro desactivado: la foto cubre el escenario y deja de alinearse */
  await page.locator(`#studio [data-ps-path="${KEY}.motion.register"]`).uncheck();
  await page.waitForTimeout(700);await ready(page);await at(page,.25);
  const cover=await page.evaluate(()=>{const S=window.RestaurantProcessStory,st=S.state().stage,s=S.shots()[1].rect;return s.left<=st.left+.5&&s.top<=st.top+.5&&s.left+s.w>=st.left+st.w-.5&&s.top+s.h>=st.top+st.h-.5});
  check('Studio · sin registro, cada foto cubre el escenario (modo galería)',cover);
  await page.locator(`#studio [data-ps-path="${KEY}.motion.register"]`).check();
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('modules.processStory.motion.register')===true);
  await page.evaluate(k=>{const r=document.querySelector(`#studio [data-ps-path="${k}.frame.desktop.x"]`);r.value='0.5';r.dispatchEvent(new Event('change',{bubbles:true}))},KEY);
  await page.waitForTimeout(700);await ready(page);
  const fx=await at(page,.25);
  check('Studio · el encuadre se mueve desde el Studio y el registro lo sigue',Math.abs(fx.frame.x-fx.stage.left-.5*fx.stage.w)<1&&regError(await registration(page))<1,`${fx.frame.x.toFixed(1)}px`);

  const pageState=pg=>pg.evaluate(()=>({title:window.RestaurantStudioConfig.get('modules.processStory.stages')[1].title,
    shown:[...document.querySelectorAll('#process-story .ps-stitle')].map(n=>n.textContent).join(''),
    ref:window.RestaurantStudioConfig.get('modules.processStory.stages')[1].image.ref||'',
    x:window.RestaurantStudioConfig.get('modules.processStory.stages')[1].anchor.x,
    child:document.documentElement.dataset.studioPreview||''}));
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(r=>window.RestaurantProcessStory?.state().mounted&&window.RestaurantStudioConfig.get('modules.processStory.stages')[1].image.ref===r,ref,{timeout:30000});
    await fr.evaluate(()=>scrollTo({top:window.RestaurantProcessStory.scrollYFor(.25),behavior:'instant'}));
    await fr.waitForFunction(t=>document.querySelector('#process-story .ps-stitle')?.textContent===t,NEW_TITLE,{timeout:10000}).catch(()=>{});
    const pv=await pageState(fr);
    check('Studio → Preview real · titular, foto subida y registro en el iframe hijo',pv.child==='child'&&pv.shown===NEW_TITLE&&pv.ref===ref&&Math.abs(pv.x-UPLOAD_ANCHOR.x)<.01,JSON.stringify(pv));
    await page.evaluate(()=>document.querySelector('#studio details[data-ps-stage="marcar"] [data-ps-register]')?.scrollIntoView({block:'center'}));
    await page.waitForTimeout(700);
    await page.screenshot({path:path.join(OUT,'07-studio-control-full.png')});
  }else check('Studio → Preview real · iframe disponible',false);

  await page.waitForTimeout(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await at(page,.25);
  const after=await pageState(page);
  check('recarga · titular, foto de la Media Library y registro siguen ahí',after.title===NEW_TITLE&&after.shown===NEW_TITLE&&after.ref===ref&&Math.abs(after.x-UPLOAD_ANCHOR.x)<.01,JSON.stringify(after));

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class30-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await page.waitForTimeout(500);
  const marea=await page.evaluate(()=>{const S=window.RestaurantProcessStory,c=window.RestaurantStudioConfig.get('modules.processStory');
    return {ids:c.stages.map(s=>s.id),text:document.querySelector('#process-story').innerText,refs:c.stages.map(s=>s.image.ref).filter(Boolean),ns:S.mediaNamespace()}});
  check('MAREA · sus etapas (leña, reposo, mesa)',marea.ids.join()==='fuego,reposo,mesa',marea.ids.join());
  check('MAREA · nada de LÚMINA (titular, etapas, foto subida)',!marea.text.includes(NEW_TITLE)&&!/mercado|hamburguesa/i.test(marea.text)&&marea.refs.length===0);
  check('MAREA · su espacio de medios es otro',/\/marea$/.test(marea.ns)&&!ref.startsWith(marea.ns+'/'),marea.ns);
  /* misma foto en «fuego» y «reposo»: misma colocación, sólo cambia la luz */
  const f0=(await at(page,0),await registration(page)),pf=await pixel(page,f0.frame.x,f0.frame.y,10);
  const r0=(await at(page,.5),await registration(page)),pr=await pixel(page,r0.frame.x,r0.frame.y,10);
  const warmth=([r,,b])=>r/Math.max(1,b);
  check('MAREA · la misma foto en dos etapas: misma colocación, más cálida en el fuego',Math.abs(f0.shots[0].w-r0.shots[0].w)<.5&&regError(f0)<1&&regError(r0)<1&&warmth(pf)>warmth(pr)*1.15,
    `fuego ${pf} (${warmth(pf).toFixed(2)}) · reposo ${pr} (${warmth(pr).toFixed(2)})`);
  await at(page,.75);
  {const m=await registration(page);check('MAREA · dos fotos reales distintas, la paellera registrada a mitad del fundido',m.shots.length===2&&midError(m)<1,`${midError(m).toFixed(2)}px`)}
  for(const [p,name] of [[0,'09-marea-fuego'],[.5,'10-marea-reposo'],[.75,'11-marea-fundido'],[1,'12-marea-mesa']]){await at(page,p);await page.screenshot({path:path.join(OUT,`${name}.png`)})}

  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);await at(page,.25);
  await page.waitForFunction(t=>document.querySelector('#process-story .ps-stitle')?.textContent===t,NEW_TITLE,{timeout:10000}).catch(()=>{});
  const back=await pageState(page);
  check('LÚMINA reimportada · conserva su titular, su foto y su registro',back.title===NEW_TITLE&&back.ref===ref&&Math.abs(back.x-UPLOAD_ANCHOR.x)<.01,JSON.stringify(back));
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS30_PROCESS_STORY_PASS':'CLASS30_PROCESS_STORY_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

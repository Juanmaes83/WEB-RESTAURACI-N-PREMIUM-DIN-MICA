/* CLASS 43 — VISITA INMERSIVA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: recorrido = zonas activas con foto o capas (una zona sin medios se omite),
        paquete de capas sólo con dos planos o más, ids únicos, enlaces saneados, máscara
        del portal, y que los planos cercanos se desplazan más que los lejanos;
     2. OFF es OFF: sin sección, sin motor, sin estilos, sin fotos;
     3. ESCRITORIO: la sección va antes de «Visita»; las fotos sólo se piden al acercarse
        (sólo la portada); al entrar, la zona actual y como máximo la siguiente;
        fachada → sala POR EL PORTAL (la sala aparece recortada al hueco de la puerta y se
        abre); terraza EN CAPAS: con el puntero, el primer plano se mueve más que el
        intermedio y éste más que el fondo; índice, anterior/siguiente, contador; teclado
        (flechas, Inicio/Fin, Escape sale y devuelve el foco); «Reservar» abre la reserva;
     4. una capa que no carga deja la escena en su foto original;
     5. MÓVIL: escena vertical, la interfaz debajo, sin desbordes; tocar «Siguiente»;
     6. movimiento reducido: sin animaciones ni desplazamientos;
     7. la terraza quieta reproduce su foto original; peso transferido y fluidez de la escena en
        capas frente a la fija (medidas en report.json);
     8. Studio → página → Preview real → recarga tras «Guardado»; MAREA con SU recorrido
        (libre, barra → cocina por la puerta, fotos propias) y nada de LÚMINA; LÚMINA
        reimportada intacta.

   Ningún texto ni id está escrito aquí: todo se lee de la configuración.

   Uso:  node tests/class43-immersive-visit-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class43-immersive-visit-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class43-immersive-visit');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MENU-WALL.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class43-immersive-visit-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.immersiveVisit';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file=u=>String(u||'').split('?')[0].split('/').pop();

/* ------------------------------------------------------------------ 1 · modelo */
{
  const s=M.normalize({enabled:true,start:'nada',scenes:[
    {id:'a',zone:'fachada',photo:'a.webp',portal:{x:.5,y:.5,w:.2,h:.4},link:{label:'Ir',href:'javascript:alert(1)'}},
    {id:'a',zone:'sala',photo:{ref:'project/x'},cta:{action:'url',href:'https://ejemplo.es'}},
    {id:'c',zone:'cocina'},
    {id:'d',zone:'terraza',photo:'d.webp',layers:[{role:'fondo',media:'f.webp',depth:0},{role:'primer',media:'p.webp',depth:1}]},
    {id:'e',zone:'barra',layers:[{role:'medio',media:'m.webp'}]},
    {id:'f',zone:'nada',photo:'f.webp',enabled:false}]});
  const t=M.tour(s);
  check('modelo · recorrido: sólo zonas activas con foto o paquete de capas; una zona sin medios (o con una sola capa) se omite',
    t.map(x=>x.id).join()==='a,a-2,d'&&s.scenes.find(x=>x.id==='e').layered===false&&s.scenes.find(x=>x.id==='f').zone==='otra',t.map(x=>x.id).join());
  check('modelo · capas sólo con dos planos o más; ids repetidos se renombran; zona inicial inexistente → la primera',
    t[2].layered&&!t[0].layered&&s.start==='a'&&M.indexOf(s,'d')===2&&M.ready(s)&&!M.ready({...s,enabled:false}));
  check('modelo · enlaces: javascript: se descarta; https y #id se aceptan sólo en «sección» o «enlace»',
    t[0].link===null&&t[1].cta.href==='https://ejemplo.es'&&M.safeHref('#visit')==='#visit'&&M.normalize({scenes:[{photo:'x',cta:{action:'next',href:'#a'}}]}).scenes[0].cta.href==='');
  check('modelo · máscara del portal (inset en % del marco)',M.portalClip({x:.5,y:.5,w:.2,h:.4})==='inset(30% 40% 30% 40%)'&&M.portalClip(null)==='');
  const far=M.layerMotion({depth:0,px:1,py:0,intensity:.6}),mid=M.layerMotion({depth:.45,px:1,py:0,intensity:.6}),near=M.layerMotion({depth:1,px:1,py:0,intensity:.6});
  const z=M.layerMotion({depth:1,px:0,py:0,dolly:0,intensity:.6});
  check('modelo · paralaje: el primer plano se desplaza más que el intermedio y éste más que el fondo; en reposo no se desplaza; siempre sobreescalado',
    Math.abs(near.x)>Math.abs(mid.x)&&Math.abs(mid.x)>Math.abs(far.x)&&z.x===0&&z.y===0&&far.scale>1&&near.scale>far.scale,`${far.x} / ${mid.x} / ${near.x}`);
  check('modelo · como mucho 12 zonas y 4 capas',M.normalize({scenes:Array.from({length:20},(_,i)=>({id:`z${i}`,photo:'x'}))}).scenes.length===M.MAX_SCENES&&M.MAX_LAYERS===4);
}

/* ------------------------------------------------------------------ utilidades */
function track(page){
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  page.on('request',r=>requests.push(r.url()));
  return {errors,requests};
}
async function boot(page,{enable=true}={}){
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.immersiveVisit==='ready'&&window.RestaurantImmersiveVisit?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantImmersiveVisit.state());
const settled=page=>page.waitForFunction(()=>{const s=window.RestaurantImmersiveVisit.state();return !s.busy},null,{timeout:8000}).catch(()=>{});
const cfgOf=page=>page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY).then(r=>M.normalize(r));
const visitFiles=reqs=>[...new Set(reqs.filter(u=>u.includes('/assets/immersive-visit/')).map(file))];
async function toVisit(page){
  await page.evaluate(()=>{const s=document.querySelector('#immersive-visit');scrollTo({top:scrollY+s.getBoundingClientRect().top-80,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().cover.src,null,{timeout:10000}).catch(()=>{});
  await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-cover-img')?.decode?.().catch(()=>{}));
}
const layerShift=t=>{const m=/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(t||'');return m?{x:+m[1],y:+m[2]}:{x:NaN,y:NaN}};
async function frame(page){await page.evaluate(()=>{const v=document.querySelector('#immersive-visit .ivs-viewer');scrollTo({top:scrollY+v.getBoundingClientRect().top-90,behavior:'instant'})});await sleep(150)}

/* ------------------------------------------------------------------ 2 · OFF */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors,requests}=track(page);
  await boot(page,{enable:false});
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await sleep(800);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#immersive-visit'),api:!!window.RestaurantImmersiveVisit,
    css:!!document.querySelector('link[href*="styles-v43"]'),flag:document.documentElement.dataset.immersiveVisit||''}));
  check('OFF · sin sección, sin motor, sin estilos y ninguna foto de la visita descargada',
    !off.sec&&!off.api&&!off.css&&!off.flag&&!requests.some(u=>/class43-|styles-v43|assets\/immersive-visit\//.test(u)),JSON.stringify(off));
  check('OFF · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors,requests}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S);
  const order=await page.evaluate(()=>{const v=document.querySelector('#immersive-visit'),n=document.querySelector('#visit');return !!(v&&n&&v.nextElementSibling===n)});
  check('escritorio · una sección justo antes de «Visita»',order&&await page.evaluate(()=>document.querySelectorAll('#immersive-visit').length===1));
  check('configuración · el recorrido omite la zona sin medios (cocina) y la terraza va en capas',
    T.length===S.scenes.filter(x=>x.enabled).length-1&&!T.some(x=>!x.photo&&!x.layered)&&T.some(x=>x.layered),T.map(x=>`${x.id}:${x.layered?'capas':'foto'}`).join(' '));
  const before=visitFiles(requests);
  await toVisit(page);
  let s=await st(page);
  const cover=visitFiles(requests);
  check('carga · ninguna foto lejos de la sección; al acercarse sólo la portada (la primera zona)',
    before.length===0&&cover.length===1&&cover[0]===file(T[0].photo.src)&&s.cover.visible&&!s.open,`antes ${before.join()||'—'} · cerca ${cover.join()}`);
  check('portada · titular, entradilla y aviso «demostración» desde la configuración',
    await page.evaluate(([t,l,d])=>document.querySelector('#immersive-visit .ivs-title').textContent===t&&document.querySelector('#immersive-visit .ivs-lead').textContent===l&&!document.querySelector('#immersive-visit .ivs-demo').hidden===d,[S.title,S.lead,S.demoMedia]));
  await frame(page);
  await page.screenshot({path:path.join(OUT,'d-01-portada.png')});

  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open&&window.RestaurantImmersiveVisit.state().layers.length,null,{timeout:10000});
  await sleep(300);
  s=await st(page);
  const inside=visitFiles(requests);
  const wantNext=M.mediaFor(T[1]).map(m=>file(m.src));
  check('explorar · empieza en la zona inicial, foto fija, el foco en la escena',s.scene===S.start&&s.mode==='photo'&&s.index===0&&
    await page.evaluate(()=>document.activeElement?.classList.contains('ivs-stage')),`${s.scene} · ${s.mode}`);
  check('carga · al entrar: la zona actual y como máximo la siguiente (nada de la terraza todavía)',
    inside.every(f=>[file(T[0].photo.src),...wantNext].includes(f))&&!inside.some(f=>M.mediaFor(T[2]).some(m=>file(m.src)===f)),inside.join());
  check('tarjeta · antetítulo, nombre, texto, botón y enlace secundario de la zona; índice con la actual marcada',
    s.card.name===T[0].name&&s.card.text===T[0].text&&s.card.cta===T[0].cta.label&&s.index_buttons.join()===T.map(x=>x.zone).join()&&
    await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-zone[aria-current="step"]')?.dataset.ivsGo==='0')&&
    await page.evaluate(h=>{const a=document.querySelector('#immersive-visit .ivs-link');return !a.hidden&&a.getAttribute('href')===h},T[0].link?.href),JSON.stringify(s.card));
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.5,{steps:4});await sleep(120);
  const p1=layerShift((await st(page)).layers[0].transform);
  await page.mouse.move(box.x+box.width*.1,box.y+box.height*.5,{steps:4});await sleep(120);
  const p2=layerShift((await st(page)).layers[0].transform);
  check('foto fija · un leve desplazamiento con el puntero (sin capas)',p1.x<0&&p2.x>0&&Math.abs(p1.x)<20,`${p1.x} → ${p2.x}`);
  await page.screenshot({path:path.join(OUT,'d-02-fachada.png')});

  /* fachada → sala por el portal */
  await page.locator('#immersive-visit .ivs-cta').click();
  await sleep(260);
  const mid=await page.evaluate(()=>{const inc=document.querySelector('#immersive-visit .ivs-scene.is-incoming');
    return {incoming:inc?.dataset.scene||'',clip:inc?getComputedStyle(inc).clipPath:'',via:document.querySelector('#immersive-visit').dataset.ivsVia,
      origin:document.querySelector('#immersive-visit .ivs-scene.is-on')?.style.transformOrigin||''}});
  await page.screenshot({path:path.join(OUT,'d-03-portal.png')});
  await settled(page);
  s=await st(page);
  const P=T[0].portal;
  check('portal · la zona siguiente aparece recortada al hueco de la puerta y la fachada se acerca a él',
    mid.via==='portal'&&mid.incoming===T[1].id&&/^inset\(/.test(mid.clip)&&mid.clip!=='inset(0px)'&&mid.origin.startsWith(`${P.x*100}%`),JSON.stringify(mid));
  check('portal · al terminar: la sala, entera, una sola escena visible',s.scene===T[1].id&&!s.busy&&
    await page.evaluate(()=>document.querySelectorAll('#immersive-visit .ivs-scene.is-on').length===1&&!document.querySelector('#immersive-visit .ivs-scene.is-incoming')),s.scene);
  await page.screenshot({path:path.join(OUT,'d-04-sala.png')});

  /* índice → terraza en capas */
  await page.locator(`#immersive-visit .ivs-zone[data-ivs-go="2"]`).click();
  await settled(page);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  s=await st(page);
  check('índice · salta a la terraza con un fundido; escena en capas con sus planos y profundidades',
    s.scene===T[2].id&&s.via==='index'&&s.mode==='layers'&&s.layers.map(l=>`${l.role}:${l.depth}`).join()===T[2].layers.map(l=>`${l.role}:${l.depth}`).join(),s.layers.map(l=>`${l.role}:${l.depth}`).join());
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  const R=(await st(page)).layers.map(l=>layerShift(l.transform).x);
  await page.mouse.move(box.x+box.width*.05,box.y+box.height*.5,{steps:4});await sleep(150);
  const L=(await st(page)).layers.map(l=>layerShift(l.transform).x);
  const span=R.map((x,i)=>Math.abs(x-L[i]));
  check('capas · con el puntero, el primer plano se desplaza más que el intermedio y éste más que el fondo',span[2]>span[1]&&span[1]>span[0]&&span[0]>0,span.map(v=>v.toFixed(1)).join(' < '));
  await page.screenshot({path:path.join(OUT,'d-05-terraza-izquierda.png')});
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  await page.screenshot({path:path.join(OUT,'d-06-terraza-derecha.png')});
  /* las capas cubren el marco: ninguna deja ver el borde */
  const cover2=await page.evaluate(()=>{const st=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();
    return [...document.querySelectorAll('#immersive-visit .ivs-scene.is-on .ivs-layer')].map(i=>{const r=i.getBoundingClientRect();return r.left<=st.left+.5&&r.right>=st.right-.5&&r.top<=st.top+.5&&r.bottom>=st.bottom-.5})});
  check('capas · cada plano cubre el marco aun desplazado (no asoman bordes)',cover2.length===3&&cover2.every(Boolean));
  check('terraza · su botón es «Reservar en la terraza» y el contador dice la última',s.card.ctaAction==='reserve'&&s.card.cta===T[2].cta.label&&
    await page.evaluate(([n])=>document.querySelector('#immersive-visit .ivs-count').textContent.startsWith(`${n} `)&&document.querySelector('#immersive-visit [data-ivs-act="next"]').disabled,[T.length]));

  /* anterior / siguiente */
  await page.locator('#immersive-visit [data-ivs-act="prev"]').click();await settled(page);
  const a=(await st(page)).scene;
  await page.locator('#immersive-visit [data-ivs-act="next"]').click();await settled(page);
  const b=(await st(page)).scene;
  check('anterior / siguiente',a===T[1].id&&b===T[2].id,`${a} → ${b}`);

  /* teclado */
  await page.locator('#immersive-visit .ivs-stage').focus();
  await page.keyboard.press('Home');await settled(page);const k1=(await st(page)).scene;
  await page.keyboard.press('ArrowRight');await settled(page);const k2=(await st(page)).scene;
  await page.keyboard.press('End');await settled(page);const k3=(await st(page)).scene;
  await page.keyboard.press('ArrowLeft');await settled(page);const k4=(await st(page)).scene;
  check('teclado · Inicio, →, Fin, ←',k1===T[0].id&&k2===T[1].id&&k3===T[2].id&&k4===T[1].id,[k1,k2,k3,k4].join(' → '));
  await page.locator('#immersive-visit .ivs-zone[data-ivs-go="0"]').focus();
  await page.keyboard.press('ArrowRight');
  const fz=await page.evaluate(()=>document.activeElement?.dataset.ivsGo);
  check('teclado · en el índice las flechas mueven el foco entre zonas sin cambiar de escena',fz==='1'&&(await st(page)).scene===T[1].id,fz);
  await page.keyboard.press('Escape');
  s=await st(page);
  check('teclado · Escape sale: vuelve la portada y el foco a «Explorar»',!s.open&&s.cover.visible&&await page.evaluate(()=>document.activeElement?.classList.contains('ivs-explore')));

  /* Reservar */
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:5000});
  await page.locator('#immersive-visit [data-ivs-act="reserve"]').click();
  await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open||document.documentElement.dataset.reservationsOpen==='true'||document.querySelector('.rv-dialog[open]'),null,{timeout:5000}).catch(()=>{});
  const opened=await page.evaluate(()=>({base:!!document.querySelector('#reserve-dialog')?.open,module:!!document.querySelector('.rv-dialog[open],[data-reservations-open="true"]')}));
  check('«Reservar» (siempre a mano) abre la reserva de la web',opened.base||opened.module,JSON.stringify(opened));
  await page.screenshot({path:path.join(OUT,'d-07-reservar.png')});
  await page.keyboard.press('Escape');await sleep(200);
  await page.evaluate(()=>document.querySelector('#reserve-dialog')?.open&&document.querySelector('#reserve-dialog').close());
  await page.evaluate(()=>window.RestaurantImmersiveVisit.go(2));await settled(page);
  await page.locator('#immersive-visit .ivs-cta').click();
  await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open||document.querySelector('.rv-dialog[open]'),null,{timeout:5000}).catch(()=>{});
  check('terraza · «Reservar en la terraza» abre la reserva',await page.evaluate(()=>!!(document.querySelector('#reserve-dialog')?.open||document.querySelector('.rv-dialog[open]'))));
  await page.evaluate(()=>document.querySelector('#reserve-dialog')?.open&&document.querySelector('#reserve-dialog').close());
  const ov=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  check('escritorio · sin desbordes horizontales',ov);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4 · una capa que no carga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await page.route('**/assets/immersive-visit/terraza-medio.webp',r=>r.abort());
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[2].id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().failed.length,null,{timeout:10000}).catch(()=>{});
  const s=await st(page);
  check('capa rota · la terraza queda en su foto original, sin huecos',s.scene===T[2].id&&s.mode==='photo'&&s.failed.includes(T[2].id)&&s.layers.length===1&&file(s.layers[0].src)===file(T[2].photo.src),JSON.stringify({mode:s.mode,failed:s.failed}));
  check('capa rota · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.locator('#immersive-visit .ivs-explore').tap();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  await frame(page);
  const g=await page.evaluate(()=>{const q=s=>document.querySelector('#immersive-visit '+s).getBoundingClientRect();const st=q('.ivs-stage'),ui=q('.ivs-card');
    return {w:st.width,h:st.height,uiTop:ui.top,stBottom:st.bottom,over:document.documentElement.scrollWidth>innerWidth+1}});
  check('móvil · escena vertical (4:5), la tarjeta debajo de la escena, sin desbordes',g.h>g.w&&Math.abs(g.h/g.w-1.25)<.05&&g.uiTop>=g.stBottom-1&&!g.over,JSON.stringify(g));
  await page.screenshot({path:path.join(OUT,'m-01-fachada.png')});
  await page.locator('#immersive-visit [data-ivs-act="next"]').scrollIntoViewIfNeeded();
  await page.evaluate(()=>{const b=document.querySelector('#immersive-visit [data-ivs-act="next"]').getBoundingClientRect();scrollBy({top:b.top-innerHeight/2,behavior:'instant'})});
  await page.locator('#immersive-visit [data-ivs-act="next"]').tap();await settled(page);
  const s=await st(page);await sleep(500);
  const seen=await page.evaluate(()=>{const r=document.querySelector('#immersive-visit .ivs-stage').getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom)}});
  check('móvil · tocar «Siguiente» pasa a la sala y la escena nueva queda a la vista (no por encima del borde)',s.scene===T[1].id&&seen.top>=0&&seen.top<200,`${s.scene} · escena ${seen.top}–${seen.bottom}`);
  await page.screenshot({path:path.join(OUT,'m-02-sala.png')});
  const btn=await page.evaluate(()=>[...document.querySelectorAll('#immersive-visit .ivs-controls .ivs-btn')].every(b=>{const r=b.getBoundingClientRect();return r.height>=40}));
  check('móvil · los botones de control miden al menos 40 px de alto',btn);
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 6 · movimiento reducido */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  await page.locator('#immersive-visit .ivs-cta').click();
  await settled(page);
  const r=await page.evaluate(()=>({anims:document.querySelector('#immersive-visit').getAnimations({subtree:true}).length,s:window.RestaurantImmersiveVisit.state()}));
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),T[2].id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  await page.mouse.move(box.x+box.width*.95,box.y+box.height*.5,{steps:4});await sleep(150);
  const L=(await st(page)).layers.map(l=>layerShift(l.transform));
  check('movimiento reducido · el cambio de zona es inmediato (sin animaciones) y las capas no se desplazan',
    r.s.reduced&&r.anims===0&&!r.s.busy&&r.s.scene===T[1].id&&L.length===3&&L.every(p=>p.x===0&&p.y===0),JSON.stringify({anims:r.anims,L}));
  await page.screenshot({path:path.join(OUT,'r-01-terraza.png')});
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------- 6b · reposo frente a la foto original; peso y fluidez */
const metrics={};
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page);
  const S=await cfgOf(page),T=M.tour(S),ti=S.scenes.findIndex(x=>x.id===T[2].id);
  await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[2].id);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  await frame(page);await page.mouse.move(2,2);await sleep(300);
  const clip=await page.locator('#immersive-visit .ivs-stage').boundingBox();
  const layered=(await page.screenshot({clip})).toString('base64');
  await page.evaluate(([k,i])=>{const l=structuredClone(window.RestaurantStudioConfig.get(`${k}.scenes`));l[i].useLayers=false;window.RestaurantStudioConfig.set(`${k}.scenes`,l)},[KEY,ti]);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='photo',null,{timeout:10000}).catch(()=>{});
  await sleep(400);
  const photo=(await page.screenshot({clip})).toString('base64');
  const diff=await page.evaluate(async([a,b])=>{const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});
    const [A,B]=await Promise.all([load(a),load(b)]),w=A.width,h=A.height,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(A,0,0);const da=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(B,0,0);const db=g.getImageData(0,0,w,h).data;
    let sum=0,big=0;for(let i=0;i<da.length;i+=4){const d=(Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2]))/3;sum+=d;if(d>40)big++}
    return {mean:+(sum/(da.length/4)).toFixed(2),over40:+(100*big/(da.length/4)).toFixed(2)}},[layered,photo]);
  metrics.restVsOriginal=diff;
  check('reposo · la terraza en capas, quieta, reproduce su foto original (diferencia media < 6/255 y < 3 % de píxeles muy distintos)',diff.mean<6&&diff.over40<3,JSON.stringify(diff));
  fs.writeFileSync(path.join(OUT,'r-02-reposo-capas.png'),Buffer.from(layered,'base64'));fs.writeFileSync(path.join(OUT,'r-03-reposo-foto.png'),Buffer.from(photo,'base64'));
  await ctx.close();
}
{
  /* peso transferido y fluidez: escena fija (fachada) frente a escena en capas (terraza) */
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await boot(page);
  const T=M.tour(await cfgOf(page));
  await toVisit(page);
  const bytes=list=>page.evaluate(names=>performance.getEntriesByType('resource').filter(e=>names.some(n=>e.name.endsWith('/'+n))).reduce((a,e)=>a+(e.encodedBodySize||e.transferSize||0),0),list);
  const fluid=async()=>{const box=await page.locator('#immersive-visit .ivs-stage').boundingBox();
    await page.evaluate(()=>{window.__ft=[];let p=performance.now();const f=t=>{window.__ft.push(t-p);p=t;if(window.__ft.length<240)requestAnimationFrame(f)};requestAnimationFrame(f)});
    for(let k=0;k<3;k++){await page.mouse.move(box.x+box.width*.05,box.y+box.height*.4,{steps:30});await page.mouse.move(box.x+box.width*.95,box.y+box.height*.6,{steps:30})}
    return page.evaluate(()=>{const a=window.__ft.slice(5).sort((x,y)=>x-y),q=p=>+a[Math.floor(p*(a.length-1))].toFixed(1);return {frames:a.length,p50:q(.5),p95:q(.95),over50:a.filter(x=>x>50).length}})};
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T[0].id);await settled(page);await frame(page);
  const staticF=await fluid();
  await page.evaluate(id=>window.RestaurantImmersiveVisit.go(id),T[2].id);await settled(page);
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().mode==='layers',null,{timeout:10000}).catch(()=>{});
  const layerF=await fluid();
  metrics.weight={staticScene:await bytes([file(T[0].photo.src)]),layeredScene:await bytes(T[2].layers.map(l=>file(l.media.src))),layeredScenePhotoFile:fs.statSync(path.join(ROOT,T[2].photo.src)).size};
  metrics.fluidity={static:staticF,layered:layerF};
  console.log('MEDIDAS',JSON.stringify(metrics));
  check('medidas · peso y fluidez registrados (escena fija frente a escena en capas)',metrics.weight.staticScene>0&&metrics.weight.layeredScene>0&&staticF.frames>100&&layerF.frames>100,JSON.stringify(metrics));
  await ctx.close();
}

/* ------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),{errors}=track(page);
  await boot(page,{enable:false});
  page.on('dialog',d=>d.accept());
  const TITLE='Titular de la visita escrito en el Studio',NAME='Sala renombrada en el Studio';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="immersive-visit"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="immersive-visit"]').click();
    await page.waitForSelector('#studio section.ivss-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  await openPanel();
  check('Studio · la pestaña «Visita 2.5D» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="immersive-visit"]').length===1));
  const S0=await cfgOf(page),T0=M.tour(S0);
  const sala=S0.scenes.findIndex(x=>x.id===T0[1].id);
  const badges=await page.evaluate(()=>[...document.querySelectorAll('#studio details[data-ivss-scene] summary')].map(s=>s.textContent));
  check('Studio · cada zona dice si va en capas, foto fija o «sin foto: no se muestra»; las fotos de demo llevan «DEMO»',
    badges.some(t=>/3 capas/.test(t))&&badges.some(t=>/foto fija/.test(t))&&badges.some(t=>/sin foto/.test(t))&&await page.locator('#studio .ivss-panel .ivss-demo').count()>0,badges.join(' | '));
  await page.locator(`#studio [data-ivss-path="${KEY}.enabled"]`).check();
  await ready(page);
  await page.locator(`#studio [data-ivss-path="${KEY}.title"]`).fill(TITLE);
  const card=page.locator(`#studio details[data-ivss-scene="${T0[1].id}"]`);
  if(!await card.evaluate(d=>d.open))await card.locator(':scope > summary').click();
  const nameIn=card.locator(`[data-ivss-scene-field="${sala}:name"]`);
  await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  /* la visita está cerrada (portada): el nombre de la zona se lee abriéndola en esa zona */
  const zoneName=(f,id)=>f.evaluate(async id=>{const V=window.RestaurantImmersiveVisit;await V.open(id);const n=V.state().name;
    const zones=[...document.querySelectorAll('#immersive-visit .ivs-zone')].map(b=>b.textContent);V.exit();return {name:n,zones}},id);
  await page.waitForFunction(([t,n])=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,[TITLE,NAME],{timeout:8000}).catch(()=>{});
  await page.waitForFunction(([k,i,n])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i]?.name===n,[KEY,sala,NAME],{timeout:8000}).catch(()=>{});
  await sleep(200);
  const pg={title:await page.evaluate(()=>document.querySelector('#immersive-visit .ivs-title')?.textContent),...await zoneName(page,T0[1].id)};
  check('Studio → página · publicar, el titular y el nombre de una zona llegan a la visita (tarjeta e índice)',pg.title===TITLE&&pg.name===NAME&&pg.zones.includes(NAME),JSON.stringify(pg));
  /* foto propia subida para la sala (generada en la página a partir de la de demo, invertida) */
  const png=await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();
    const c=document.createElement('canvas');c.width=960;c.height=536;const g=c.getContext('2d');g.translate(960,0);g.scale(-1,1);g.drawImage(i,0,0,960,536);
    return c.toDataURL('image/png').split(',')[1]},T0[1].photo.src);
  await card.locator(`[data-ivss-upload="${T0[1].id}:photo"]`).setInputFiles({name:'sala.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(([k,i])=>String(window.RestaurantStudioConfig.get(`${k}.scenes`)[i].photo?.ref||'').startsWith('project/immersive-visit/'),[KEY,sala],{timeout:10000}).catch(()=>{});
  const ref=await page.evaluate(([k,i])=>window.RestaurantStudioConfig.get(`${k}.scenes`)[i].photo?.ref||'',[KEY,sala]);
  check('Studio · foto de una zona subida a la Media Library del proyecto',ref.startsWith('project/immersive-visit/'),ref);
  /* la cocina, sin foto, no está en «Zona inicial» */
  const starts=await page.evaluate(k=>[...document.querySelectorAll(`#studio [data-ivss-path="${k}.start"] option`)].map(o=>o.value),KEY);
  check('Studio · «Zona inicial» sólo ofrece zonas del recorrido',starts.join()===T0.map(x=>x.id).join(),starts.join());
  await page.locator('#studio .ivss-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});
  /* «Ver en la visita ↗» */
  await card.locator(`[data-ivss-show="${T0[1].id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantImmersiveVisit.state().open&&window.RestaurantImmersiveVisit.state().scene===id,T0[1].id,{timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantImmersiveVisit.state().layers[0]?.src||''),null,{timeout:10000}).catch(()=>{});
  let s=await st(page);
  check('Studio → página · «Ver en la visita» cierra el Studio y abre esa zona, con la foto subida',s.open&&s.scene===T0[1].id&&s.name===NAME&&/^blob:|^data:/.test(s.layers[0]?.src||''),`${s.scene} · ${s.layers[0]?.src.slice(0,16)}`);
  await page.screenshot({path:path.join(OUT,'s-02-ver-en-la-visita.png')});
  /* Preview real */
  await openPanel();
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(t=>window.RestaurantImmersiveVisit?.state().mounted&&document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv={...await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',title:document.querySelector('#immersive-visit .ivs-title')?.textContent||''})),
      ...await zoneName(fr,T0[1].id)};
    check('Studio → Preview real · el iframe hijo enseña la visita con el titular y la zona renombrada',pv.child==='child'&&pv.title===TITLE&&pv.name===NAME&&pv.zones.includes(NAME),JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();

  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toVisit(page);
  await page.evaluate(id=>window.RestaurantImmersiveVisit.open(id),T0[1].id);
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantImmersiveVisit.state().layers[0]?.src||''),null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('recarga tras «Guardado» · publicada, titular, zona renombrada y su foto subida siguen ahí',
    await page.evaluate(t=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE)&&s.name===NAME&&/^blob:|^data:/.test(s.layers[0]?.src||''),`${s.name} · ${s.layers[0]?.src.slice(0,12)}`);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class43-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await page.waitForFunction(()=>!window.RestaurantImmersiveVisit?.state().open,null,{timeout:10000}).catch(()=>{});
  check('cambio de marca · la visita abierta en una zona que la nueva marca no tiene vuelve a la portada',!(await st(page)).open);
  const MS=M.normalize(JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.immersiveVisit),MT=M.tour(MS);
  await page.waitForFunction(t=>window.RestaurantImmersiveVisit?.state().mounted&&document.querySelector('#immersive-visit .ivs-title')?.textContent===t,MS.title,{timeout:15000}).catch(()=>{});
  const mv=await page.evaluate(k=>({cfg:JSON.stringify(window.RestaurantStudioConfig.get(k)||{})}),KEY);
  check('MAREA · su propia visita (otro titular, otras zonas, otro orden) y nada de LÚMINA (titular, zona renombrada, foto subida, fotos de LÚMINA)',
    !mv.cfg.includes(TITLE)&&!mv.cfg.includes(NAME)&&!mv.cfg.includes(ref)&&!/\/(fachada|sala|terraza)(-[a-z]+)?\.webp/.test(mv.cfg)&&MT.map(x=>x.zone).join()==='barra,cocina,terraza',MT.map(x=>x.id).join());
  await toVisit(page);
  const mcov=(await st(page)).cover.src;
  await page.locator('#immersive-visit .ivs-explore').click();
  await page.waitForFunction(()=>window.RestaurantImmersiveVisit.state().open,null,{timeout:10000});
  let ms=await st(page);
  const mfoc=await page.evaluate(()=>document.activeElement?.classList.contains('ivs-zone')?document.activeElement.dataset.ivsZone:'');
  check('MAREA · recorrido libre: al entrar, el foco va al índice de zonas; empieza en la barra con foto fija; portada con su foto',
    MS.mode==='free'&&mfoc===MT[0].zone&&ms.scene===MT[0].id&&ms.mode==='photo'&&file(mcov)===file(MT[0].photo.src),`${mfoc} · ${ms.scene} · ${file(mcov)}`);
  await frame(page);
  await page.screenshot({path:path.join(OUT,'s-03-marea-barra.png')});
  await page.locator('#immersive-visit .ivs-cta').click();
  await sleep(300);
  const mvia=await page.evaluate(()=>document.querySelector('#immersive-visit').dataset.ivsVia);
  await settled(page);ms=await st(page);
  check('MAREA · «Pasar a la cocina» cruza la puerta del fondo de la barra (portal) y llega a la brasa',mvia==='portal'&&ms.scene===MT[1].id&&file(ms.layers[0].src)===file(MT[1].photo.src),`${mvia} · ${ms.scene}`);
  await page.screenshot({path:path.join(OUT,'s-04-marea-cocina.png')});
  await page.evaluate(()=>window.RestaurantImmersiveVisit.exit());
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page).catch(()=>{});
  await page.waitForFunction(t=>document.querySelector('#immersive-visit .ivs-title')?.textContent===t,TITLE,{timeout:15000}).catch(()=>{});
  const back=await page.evaluate(k=>({title:document.querySelector('#immersive-visit .ivs-title')?.textContent,cfg:window.RestaurantStudioConfig.get(k)}),KEY);
  check('LÚMINA reimportada · vuelve la visita con su titular, su zona renombrada y su foto subida',back.title===TITLE&&back.cfg.scenes[sala].name===NAME&&back.cfg.scenes[sala].photo?.ref===ref);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',metrics,checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS43_IMMERSIVE_VISIT_PASS':'CLASS43_IMMERSIVE_VISIT_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

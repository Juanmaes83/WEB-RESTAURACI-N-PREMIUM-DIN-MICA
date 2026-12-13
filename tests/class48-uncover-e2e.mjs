/* CLASS 48 · DESTAPAR (`modules.uncover`) — prueba de extremo a extremo.
   Sin navegador: el modelo (normalizar, listo, contador, nombres en dos idiomas, caja de la tapa,
   utensilio, pedido) y los medios (cada foto de LÚMINA y de NAMI existe y está en su PROVENANCE,
   DEMO, Nano Banana 2 o derivada, con el sha256 del WebP).
   Con navegador:
     1 · LÚMINA, 1440: apagado no descarga nada; se publica desde el Studio («Destapar»); la sección va
         antes de «Visita»; tapado → destapado (la tapa sube, vapor, contador); piezas, utensilio y lupa;
         cambio de recipiente con nube de vapor; foto «por dentro»; Pedido apagado y encendido; volver a
         tapar; teclado; inglés; destapar con el scroll; despublicar quita la sección.
     2 · Movimiento reducido: destapar es inmediato, sin vapor ni utensilio.
     3 · NAMI, 390 (preset importado por #import-config): pila en horizontal, textos de NAMI, palillos,
         gamba por dentro y Pedido simulado; sin desbordar la página.
   uso: node tests/class48-uncover-e2e.mjs  ·  node --import ./tests/support/local-resources.mjs tests/class48-uncover-e2e.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const require=createRequire(import.meta.url);
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class48-uncover');fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra).slice(0,600))}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ------------------------------------------------------------------ modelo */
console.log('0 · Modelo y medios');
const M=require('../class48-uncover-model.js');
globalThis.window={};require('../class4-config.js');
const LUM=window.RestaurantDefaults.modules.uncover;
const NAMI_FILE=path.join(ROOT,'presets','NAMI-DESTAPAR.json');
const NAMI=JSON.parse(fs.readFileSync(NAMI_FILE,'utf8')).project.config.modules.uncover;
{
  const off=M.normalize(LUM),on=M.normalize({...LUM,enabled:true});
  ok(off.enabled===false&&!M.ready(off)&&M.ready(on)&&M.usable(on).length===3,'LÚMINA: apagado por defecto, tres platos completos al publicar');
  ok(M.ready(M.normalize(NAMI))&&M.usable(M.normalize(NAMI)).length===3,'NAMI: publicado en su preset, tres platos completos');
  const e=M.normalize({enabled:true,trigger:'raro',steam:{amount:9,color:'rojo'},ratio:9,dishes:[{id:'a',media:{closed:'x',open:'y'}},{id:'a',media:{closed:'x',open:'y',lid:'z'},pieces:[{name:'Á b'},{name:'Á b'}]}]});
  ok(e.trigger==='tap'&&e.steam.amount===2&&e.steam.color==='#f4efe6'&&e.ratio===2.5,'valores fuera de rango se corrigen',{t:e.trigger,s:e.steam,r:e.ratio});
  ok(e.dishes.length===2&&e.dishes[1].id==='a-2'&&!M.complete(e.dishes[0])&&M.complete(e.dishes[1])&&e.dishes[1].pieces.map(p=>p.id).join()==='a-b,a-b-2','ids únicos; sin tapa recortada el plato no se usa');
  ok(M.clock(7)==='00:07'&&M.clock(125)==='02:05'&&M.clock(1e9)==='99:59'&&M.freshText('Recién destapado · {t}',61)==='Recién destapado · 01:01','contador mm:ss con tope');
  const d=M.normalize({...LUM,enabled:true}).dishes[1];
  const carta=new Map([['dish-05',{name:'Iberian Presa',i18nName:''}]]),cartaT=new Map([['dish-05',{name:'Iberian Presa',i18nName:'Presa (carta)'}]]);
  ok(M.dishName(d,'es',carta)==='Presa ibérica'&&M.dishName(d,'en',carta)==='Iberian Presa'&&M.dishName(d,'es',cartaT)==='Presa (carta)','nombre: la traducción de la carta manda; si no, el del módulo (es) o el de la carta (en)');
  ok(M.texts(M.normalize(LUM),'en').labels.uncover==='Lift the lid'&&M.dishText(d,'en').vessel==='Cast-iron cocotte'&&M.pieceText(d.pieces[0],'en').name==='Iberian presa','textos en inglés del módulo, el plato y la pieza');
  const st=M.lidStyle(d);ok(st.left===23.58&&st.top===39.51&&st.width===51.92&&M.liftDistance(d)>.18,'caja de la tapa en % y recorrido al levantarse',st);
  const u=M.normalize(LUM).utensil,pos=M.utensilAt(u,500,300,1000,1);
  ok(Math.abs(pos.left+u.tip.x*pos.width-500)<.01&&Math.abs(pos.top+u.tip.y*pos.height-300)<.01,'utensilio: la punta cae en el punto pedido',pos);
  const cat=new Map([['dish-05',{orderable:true,price:36}],['dish-04',{orderable:false,price:null}]]);
  ok(M.orderInfo(d,cat,false).reason==='noOrder'&&M.orderInfo(d,cat,true).ok&&M.orderInfo({dishId:'dish-04'},cat,true).reason==='noPrice'&&M.orderInfo({dishId:'zz'},cat,true).reason==='noDish','pedido: apagado, con precio, sin precio, fuera de la carta');
  /* medios */
  const prov=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/uncover/PROVENANCE.json'),'utf8'));
  const files=new Set();
  for(const raw of [LUM,NAMI]){const n=M.normalize({...raw,enabled:true});
    for(const x of n.dishes){for(const k of ['closed','open','lid'])files.add(x.media[k].src);x.pieces.forEach(p=>p.inside&&files.add(p.inside.src))}
    if(n.utensil)files.add(n.utensil.media.src)}
  const bad=[...files].filter(f=>{const it=prov.items.find(i=>i.file===f);if(!it||!fs.existsSync(path.join(ROOT,f)))return true;
    const sha=crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,f))).digest('hex');
    return sha!==it.sha256||!it.demo||!(/nano_banana/.test(it.model)||(it.role==='lid'&&it.from?.length===2))||(it.role!=='lid'&&!it.job)});
  ok(files.size===22&&bad.length===0,`22 fotos usadas, todas en PROVENANCE (DEMO, Nano Banana 2 o tapa derivada, sha256)`,{n:files.size,bad});
  ok(prov.creditsSpent<=50&&prov.discarded.length===2&&prov.discarded.every(x=>x.used===false),'créditos dentro del presupuesto (≤ 50) y descartes anotados',prov.creditsSpent);
}

/* ------------------------------------------------------------------ navegador */
const {server,url}=await startServer(0);
const browser=await chromium.launch({headless:true});
async function open({viewport={width:1440,height:960},reducedMotion='no-preference',hasTouch=false,isMobile=false}={}){
  const context=await browser.newContext({viewport,reducedMotion,hasTouch,isMobile});
  const page=await context.newPage();
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_NAME_NOT_RESOLVED|net::ERR_/.test(m.text()))errors.push('console: '+m.text())});
  page.on('request',r=>requests.push(r.url()));
  await page.goto(url+'/',{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&document.querySelectorAll('#orbit-stage .orbit-dish').length>=6,null,{timeout:45000});
  await page.waitForTimeout(500);
  return {context,page,errors,requests};
}
const S=page=>page.evaluate(()=>window.RestaurantUncover?.state?.()||null);
async function openStudioPanel(page){
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',null,{timeout:8000});
  await page.waitForFunction(()=>document.querySelector('#studio .studio-nav [data-panel="uncover"]'),null,{timeout:30000});
  await page.click('#studio .studio-nav [data-panel="uncover"]');
  await page.waitForFunction(()=>!document.querySelector('.studio-panel[data-panel="uncover"]')?.hidden,null,{timeout:5000});
}
async function closeStudio(page){
  if(await page.locator('#studio').getAttribute('aria-hidden')!=='false')return;
  await page.click('#studio-close');
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:5000});
}
async function toScene(page){
  await page.evaluate(()=>document.querySelector('#uncover .unc-scene').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>{const s=window.RestaurantUncover.state();return s.near&&document.querySelector('#uncover .unc-closed').naturalWidth>0},null,{timeout:20000});
}
const waitState=(page,st,t=6000)=>page.waitForFunction(s=>window.RestaurantUncover?.state?.().state===s,st,{timeout:t}).then(()=>true).catch(()=>false);

console.log('1 · LÚMINA · escritorio');
{
  const {context,page,errors,requests}=await open();
  ok(await page.evaluate(()=>!window.RestaurantUncover&&!document.getElementById('uncover')&&!document.querySelector('link[href*="styles-v48"]')),'apagado: ni sección, ni motor, ni estilos');
  ok(!requests.some(u=>/class48-|uncover\//.test(u)),'apagado: no se descarga ni el código ni las fotos',requests.filter(u=>/class48|uncover/.test(u)));

  await openStudioPanel(page);
  ok(await page.evaluate(()=>{const p=document.querySelector('.studio-panel[data-panel="uncover"]');return !!p&&p.querySelector('[data-uncs-path="modules.uncover.enabled"]').checked===false&&p.querySelectorAll('[data-uncs-dish]').length===3&&p.querySelectorAll('[data-uncs-upload]').length>=10&&/Sin publicar/.test(p.querySelector('[data-uncs-ready]').textContent)}),
    'Studio › Destapar: sin publicar, tres platos con subida y Media Library');
  await page.check('[data-uncs-path="modules.uncover.enabled"]');
  await page.waitForFunction(()=>window.RestaurantUncover?.state?.().mounted,null,{timeout:20000});
  ok(await page.evaluate(()=>/Publicado con 3 plato/.test(document.querySelector('[data-uncs-ready]').textContent)),'Studio: «Publicado con 3 plato(s)»');
  /* el Studio escribe la caja de la tapa en el Project State */
  await page.fill('[data-uncs-field="0:lid.x"]','0.25');await page.dispatchEvent('[data-uncs-field="0:lid.x"]','change');
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.uncover.dishes')[0].lid.x===.25),'Studio: la caja de la tapa se guarda en modules.uncover');
  await page.fill('[data-uncs-field="0:lid.x"]','0.2517');await page.dispatchEvent('[data-uncs-field="0:lid.x"]','change');
  await closeStudio(page);

  let s=await S(page);
  ok(s.mounted&&s.dish==='lubina'&&s.state==='closed'&&s.stack.join()==='lubina,presa,alcachofa'&&s.checked==='lubina'&&s.demo,'montado: lubina tapada, pila de tres, aviso DEMO',s);
  ok(await page.evaluate(()=>document.getElementById('uncover').nextElementSibling?.id==='visit'),'la sección va justo antes de «Visita»');
  ok(s.texts.title==='Llega tapado. Se descubre en la mesa.'&&s.name==='Lubina salvaje'&&s.vessel==='Campana de plata'&&s.texts.toggle==='Destapar','textos en español');
  await toScene(page);
  s=await S(page);
  ok(s.src.closed.endsWith('lubina-tapado.webp')&&s.src.lid.endsWith('lubina-tapa.webp')&&s.lidVisible&&!s.openVisible,'fotos pedidas al acercarse: tapado y tapa visibles',s.src);
  ok(s.loaded.includes('presa:closed')&&s.loaded.includes('alcachofa:closed')&&!s.loaded.includes('presa:open'),'de los demás sólo se pide la foto tapada (para la pila)',s.loaded);
  const lid0=await page.evaluate(()=>document.querySelector('#uncover .unc-lid').getBoundingClientRect().top);
  await page.screenshot({path:path.join(OUT,'1440-1-tapado.png')});

  /* destapar tocando la escena */
  await page.click('#uncover .unc-scene',{position:{x:300,y:200}});
  await page.waitForTimeout(450);
  const mid=await page.evaluate(()=>({top:document.querySelector('#uncover .unc-lid').getBoundingClientRect().top,st:window.RestaurantUncover.state()}));
  ok(mid.st.state==='opening'&&mid.top<lid0-20&&mid.st.steaming,'al tocar: la tapa sube y sale vapor',{lid0,mid:mid.top,st:mid.st.state,steam:mid.st.steaming});
  await page.screenshot({path:path.join(OUT,'1440-2-destapando.png')});
  ok(await waitState(page,'open'),'termina destapado');
  s=await S(page);
  ok(!s.lidVisible&&s.openVisible&&/^Recién destapado · 00:0\d$/.test(s.fresh),'destapado: sin tapa, foto destapada y contador',s.fresh);
  await page.waitForTimeout(2100);
  const f2=(await S(page)).fresh;
  ok(/00:0[2-9]/.test(f2),'el contador avanza',f2);
  ok(await page.evaluate(()=>{const h=[...document.querySelectorAll('#uncover .unc-hot')];return h.length===3&&getComputedStyle(document.querySelector('#uncover .unc-hots')).pointerEvents==='auto'}),'tres piezas sobre el plato');
  /* coger una pieza con el ratón: el utensilio sigue al cursor y va a la pieza */
  const box=await page.locator('#uncover .unc-scene').boundingBox();
  await page.mouse.move(box.x+box.width*.3,box.y+box.height*.4);await page.waitForTimeout(150);
  ok((await S(page)).utensil,'con ratón, el utensilio (pinzas) sigue al cursor');
  await page.click('#uncover .unc-hot[data-unc-piece="lomo"]');
  await page.waitForTimeout(700);
  s=await S(page);
  ok(s.piece==='lomo'&&s.lens==='zoom'&&s.utensil,'coger «Lomo de lubina»: lupa sobre la foto y utensilio',s);
  const card=await page.evaluate(()=>({n:document.querySelector('#uncover .unc-piece-name').textContent,t:document.querySelector('#uncover .unc-piece-text').textContent,
    tip:(()=>{const u=document.querySelector('#uncover .unc-utensil'),r=u.getBoundingClientRect(),h=document.querySelector('#uncover .unc-hot[data-unc-piece="lomo"]').getBoundingClientRect();return {dx:Math.round(r.left+r.width*.0075-(h.left+h.width/2)),dy:Math.round(r.top+r.height*.9874-(h.top+h.height/2))}})()}));
  ok(card.n==='Lomo de lubina'&&/Piel crujiente/.test(card.t),'la ficha de la pieza',card);
  ok(Math.abs(card.tip.dx)<=6&&Math.abs(card.tip.dy)<=6,'la punta del utensilio está sobre la pieza',card.tip);
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.95);await page.waitForTimeout(100);
  await page.screenshot({path:path.join(OUT,'1440-3-pieza.png')});
  await page.keyboard.press('Escape');await page.waitForTimeout(150);
  /* el chip de la lista hace lo mismo */
  await page.click('#uncover .unc-chip[data-unc-chip="hinojo"]');
  ok((await S(page)).piece==='hinojo','las piezas también se eligen desde la lista');

  /* Pedido apagado: explica por qué no se puede añadir */
  s=await S(page);
  ok(!s.order.ok&&s.order.reason==='noOrder'&&/no está activo/.test(s.order.status),'sin Pedido: lo explica y no añade',s.order);

  /* cambio de recipiente: nube de vapor y la presa tapada */
  await page.click('#uncover .unc-pick[data-unc-dish="presa"]');
  await page.waitForTimeout(120);
  ok((await S(page)).fog,'cambiar de recipiente pasa por la nube de vapor');
  await page.waitForFunction(()=>{const s=window.RestaurantUncover.state();return s.dish==='presa'&&!s.fog&&document.querySelector('#uncover .unc-closed').naturalWidth>0&&/presa-tapado/.test(s.src.closed)},null,{timeout:8000});
  s=await S(page);
  ok(s.state==='closed'&&s.name==='Presa ibérica'&&s.vessel==='Cocotte de hierro'&&!s.fresh&&s.checked==='presa','la presa llega tapada, sin contador',s);
  /* teclado: Enter sobre la escena destapa */
  await page.focus('#uncover .unc-scene');await page.keyboard.press('Enter');
  ok(await waitState(page,'open'),'Enter sobre la escena destapa');
  await page.click('#uncover .unc-hot[data-unc-piece="presa"]');await page.waitForTimeout(500);
  s=await S(page);
  ok(s.piece==='presa'&&s.lens==='inside'&&await page.evaluate(()=>/presa-interior\.webp/.test(document.querySelector('#uncover .unc-lens-img').style.backgroundImage)),'«Presa ibérica»: la lupa enseña la foto de dentro');
  await page.screenshot({path:path.join(OUT,'1440-4-por-dentro.png')});

  /* Pedido encendido: añade el plato de la carta con su precio */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>window.RestaurantUncover.state().order.ok,null,{timeout:15000}).catch(()=>{});
  s=await S(page);
  ok(s.order.ok&&s.order.dish==='dish-05'&&/36/.test(s.order.text),'con Pedido: precio de la carta (36)',s.order);
  await page.click('#uncover .unc-add');
  await page.waitForTimeout(300);
  const bag=await page.evaluate(()=>window.RestaurantOrder.state());
  s=await S(page);
  ok(bag.lines.some(l=>l.dishId==='dish-05'&&l.qty>=1)&&/Añadido al pedido: Presa ibérica/.test(s.order.status),'«Añadir al pedido» mete la presa en la bolsa',{lines:bag.lines,st:s.order.status});

  /* volver a tapar */
  await page.click('#uncover [data-unc-act="toggle"]');
  ok(await waitState(page,'closed'),'«Volver a tapar» deja el plato tapado');
  s=await S(page);
  ok(s.lidVisible&&!s.fresh&&!s.piece&&!s.utensil,'tapado otra vez: sin contador, pieza ni utensilio');

  /* inglés */
  await page.click('button[data-lang="en"]');await page.waitForTimeout(600);
  s=await S(page);
  ok(s.lang==='en'&&s.texts.eyebrow==='Uncover'&&s.texts.toggle==='Lift the lid'&&s.name==='Iberian Presa'&&s.vessel==='Cast-iron cocotte','en inglés: textos del módulo, nombre de la carta y recipiente',s);
  await page.click('#uncover [data-unc-act="toggle"]');await waitState(page,'open');
  await page.waitForTimeout(300);
  ok(/^Just uncovered · 00:0\d$/.test((await S(page)).fresh),'contador en inglés');
  await page.click('button[data-lang="es"]');await page.waitForTimeout(400);

  /* destapar con el scroll (una vez por plato) */
  await page.evaluate(()=>{window.RestaurantStudioConfig.set('modules.uncover.trigger','scroll');scrollTo({top:0,behavior:'instant'})});
  await page.waitForTimeout(300);
  await page.evaluate(()=>window.RestaurantUncover.select('alcachofa'));
  await page.waitForFunction(()=>window.RestaurantUncover.state().dish==='alcachofa'&&!window.RestaurantUncover.state().fog,null,{timeout:6000});
  ok((await S(page)).state==='closed','arriba de la página, la alcachofa sigue tapada');
  await page.evaluate(()=>document.querySelector('#uncover .unc-scene').scrollIntoView({block:'center',behavior:'instant'}));
  ok(await waitState(page,'open'),'con trigger «scroll», al llegar se destapa sola');
  ok((await S(page)).from==='scroll','…y lo anota como «scroll»');

  /* despublicar quita la sección */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.uncover.enabled',false));
  await page.waitForFunction(()=>!document.getElementById('uncover'),null,{timeout:8000}).catch(()=>{});
  ok(await page.evaluate(()=>!document.getElementById('uncover')&&!window.RestaurantUncover.state().mounted),'despublicar quita la sección');
  ok(!errors.length,'sin errores de página',errors.slice(0,4));
  await context.close();
}

console.log('2 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.uncover.enabled',true));
  await page.waitForFunction(()=>window.RestaurantUncover?.state?.().mounted,null,{timeout:20000});
  await toScene(page);
  await page.click('#uncover [data-unc-act="toggle"]');
  const s=await S(page);
  ok(s.state==='open'&&!s.steaming&&s.reduced,'destapar es inmediato y sin vapor',s);
  const box=await page.locator('#uncover .unc-scene').boundingBox();
  await page.mouse.move(box.x+box.width*.4,box.y+box.height*.5);await page.click('#uncover .unc-hot[data-unc-piece="lomo"]');
  ok(!(await S(page)).utensil&&(await S(page)).piece==='lomo','sin utensilio, pero la pieza se elige igual');
  await page.click('#uncover .unc-pick[data-unc-dish="presa"]');
  ok((await S(page)).dish==='presa'&&!(await S(page)).fog,'cambio de recipiente sin nube');
  ok(!errors.length,'sin errores de página',errors.slice(0,4));
  await context.close();
}

console.log('3 · NAMI · móvil 390');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
  await page.locator('#import-config').setInputFiles(NAMI_FILE);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='NAMI'&&window.RestaurantUncover?.state?.().mounted,null,{timeout:30000});
  await toScene(page);
  let s=await S(page);
  const names=await page.evaluate(()=>{const tr=window.RestaurantStudioConfig.get('i18n').es.dishes;return ['dish-02','dish-04','dish-03'].map(id=>tr[id].name)});
  ok(s.dish==='chawanmushi'&&s.name===names[0]&&s.vessel==='Taza con tapa'&&s.texts.title==='Bajo la tapa, el vapor.','NAMI: chawanmushi tapado, con el nombre de su carta',{s:s.name,names});
  const row=await page.evaluate(()=>{const r=[...document.querySelectorAll('#uncover .unc-pick')].map(b=>b.getBoundingClientRect());return {sameRow:r.every(x=>Math.abs(x.top-r[0].top)<14),n:r.length,stack:getComputedStyle(document.querySelector('#uncover .unc-stack')).flexDirection}});
  ok(row.n===3&&row.sameRow&&row.stack==='row','en móvil la pila va en horizontal',row);
  ok(await page.evaluate(()=>!/L[ÚU]MINA|Lubina salvaje|Presa ibérica/.test(document.getElementById('uncover').innerText)),'en la sección no hay nada de LÚMINA');
  await page.screenshot({path:path.join(OUT,'390-1-nami-tapado.png'),fullPage:false});
  await page.tap('#uncover .unc-scene');
  ok(await waitState(page,'open'),'al tocar, se destapa');
  await page.tap('#uncover .unc-hot[data-unc-piece="gamba"]');await page.waitForTimeout(700);
  s=await S(page);
  ok(s.piece==='gamba'&&s.lens==='inside'&&s.utensil&&/palillos\.webp/.test(s.src.utensil),'«Gamba roja»: palillos hasta la pieza y foto de dentro',s);
  await page.screenshot({path:path.join(OUT,'390-2-nami-gamba.png')});
  await page.waitForFunction(()=>window.RestaurantUncover.state().order.ok,null,{timeout:15000}).catch(()=>{});
  s=await S(page);
  ok(s.order.ok&&s.order.dish==='dish-02','Pedido simulado de NAMI activo para el chawanmushi',s.order);
  await page.tap('#uncover .unc-add');await page.waitForTimeout(300);
  ok((await page.evaluate(()=>window.RestaurantOrder.state())).lines.some(l=>l.dishId==='dish-02'),'añadido a la bolsa');
  await page.tap('#uncover .unc-pick[data-unc-dish="berenjena"]');
  await page.waitForFunction(()=>window.RestaurantUncover.state().dish==='berenjena'&&!window.RestaurantUncover.state().fog,null,{timeout:8000});
  await page.tap('#uncover [data-unc-act="toggle"]');await waitState(page,'open');
  ok((await S(page)).vessel==='Caja lacada','la caja lacada también se destapa');
  ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'la página no se desborda en horizontal');
  await page.click('button[data-lang="en"]').catch(()=>{});await page.waitForTimeout(500);
  s=await S(page);
  ok(s.texts.title==='Under the lid, the steam.'&&s.vessel==='Lacquered box','NAMI en inglés',s.texts);
  ok(!errors.length,'sin errores de página',errors.slice(0,4));
  await context.close();
}

await browser.close();server.close();
console.log(`\n${pass}/${pass+fail} ${fail?'CLASS48_UNCOVER_FAIL':'CLASS48_UNCOVER_PASS'}`);
process.exit(fail?1:0);

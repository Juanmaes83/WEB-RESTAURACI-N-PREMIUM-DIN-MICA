/* CLASS 39 — MEDIDOR · Playwright gate

   La prueba clave: al cambiar de plato o aplicar un filtro, la AGUJA, la CIFRA y la FICHA
   corresponden al plato activo. Se comprueba en cada cambio, comparando la página con lo
   que dice el modelo a partir de la configuración y la carta (ningún id, nombre ni valor
   está escrito aquí), y además:
     · durante el giro, la cifra es la lectura de la aguja (nunca dicen cosas distintas);
     · dos cambios seguidos sin esperar: gana el último;
     · un plato sin valor dice «Sin dato» y la aguja descansa en el mínimo;
     · un valor de ejemplo lo dice;
     · «Ver la ficha» abre la ficha compartida de ESE plato, también con un filtro puesto.
   Matriz: LÚMINA y MAREA × (ratón en escritorio, teclado, móvil táctil, movimiento
   reducido). Además: modelo, OFF es OFF, encuadre, Studio → página → Preview → recarga.

   Uso:  node tests/class39-meter-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class39-meter-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class39-meter');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MEDIDOR.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class39-meter-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.meter';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,t=.01)=>Math.abs(a-b)<=t;

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'a',name:'Uno',price:'€10',image:'uno.webp'},{id:'b',name:'Dos',enabled:false},{id:'c',name:'Tres'},{id:'d',name:'Cuatro'},{id:'e',name:'Cinco'}];
  const s=M.normalize({enabled:true,values:{picante:{a:{v:4,demo:true},c:7,d:{v:'x'},b:{v:1}},curacion:{a:{v:12}}}},menu);
  check('modelo · los platos son los de la carta (apagados fuera); sin valor = null; valor fuera de escala acotado; demo sólo si hay valor',
    s.items.map(i=>i.id).join()==='a,c,d,e'&&s.items[0].value===4&&s.items[0].demo&&s.items[1].value===5&&!s.items[1].demo&&s.items[2].value===null&&s.items[3].value===null&&M.ready(s),
    s.items.map(i=>`${i.id}:${i.value}${i.demo?'*':''}`).join(' '));
  const cur=M.normalize({enabled:true,...M.TEMPLATES.curacion,values:{picante:{a:4},curacion:{a:{v:12}}}},menu);
  check('modelo · los valores van por atributo: con «Curación» el picante no se reinterpreta',cur.attribute.key==='curacion'&&cur.items[0].value===12&&cur.items[1].value===null&&cur.scale.max===36);
  check('modelo · sin ningún valor el medidor no se publica',!M.ready(M.normalize({enabled:true},menu))&&!M.ready({...s,enabled:false}));
  const bad=M.normalize({scale:{min:5,max:1,step:-2,decimals:9},bands:[{upTo:3,label:'B'},{upTo:2,label:'C'},{upTo:1},{upTo:4,label:'D'}]},menu);
  check('modelo · escala saneada (mín < máx, paso > 0, 0–2 decimales); tramos crecientes con nombre y el último llega al máximo',
    bad.scale.min===0&&bad.scale.max===5&&bad.scale.step===1&&bad.scale.decimals===2&&bad.bands.map(b=>`${b.upTo}:${b.label}`).join()==='3:B,5:D',JSON.stringify(bad.bands));
  const d=M.normalize({enabled:true},menu);
  check('modelo · tramos por defecto (picante 0–5): 0 «Sin picante», 1–2 «Suave», 3 «Medio», 4–5 «Picante»; sin dato = −1',
    [0,1,2,2.5,3,4,5].map(v=>M.bandOf(d,v)).join()==='0,1,1,2,2,3,3'&&M.bandOf(d,null)===-1&&JSON.stringify(M.rangeOf(d,1))==='{"from":0,"to":2,"includeFrom":false}');
  check('modelo · ángulo: mínimo −90°, centro 0°, máximo +90°; sin dato en el mínimo; la lectura inversa coincide',
    M.angle(d,0)===-90&&M.angle(d,2.5)===0&&M.angle(d,5)===90&&M.angle(d,null)===-90&&near(M.valueAt(d,M.angle(d,3.7)),3.7,1e-9));
  check('modelo · filtro por tramo, recuento y plato que queda activo',
    M.filter(s,3).map(i=>i.id).join()==='a,c'&&M.filter(s,'all').length===4&&M.counts(s).join()==='0,0,0,2'&&M.keepActive(M.filter(s,3),'c')==='c'&&M.keepActive(M.filter(s,0),'a')===''&&M.keepActive(M.filter(s,3),'e')==='a');
  const g=M.normalize({...M.TEMPLATES.graduacion},menu);
  check('modelo · la cifra: decimales de la escala, coma en español, «Sin dato» sin valor',M.format(g,12.5)==='12,5'&&M.format(g,12.5,'en')==='12.5'&&M.format(d,3)==='3'&&M.format(d,null)==='Sin dato');
  {
    const sc=M.normalize({...M.TEMPLATES.scoville,enabled:true},[]),lin=M.normalize({scale:{min:0,max:5,step:1}},[]);
    const back=[0,1,2500,50000,2200000,3000000].every(v=>near(M.valueAt(sc,M.angle(sc,v)),v,Math.max(.01,v*1e-9)));
    check('modelo · escala logarítmica (Scoville): 0 en −90°, 3.000.000 en +90°, 50.000 pasada la mitad; la lectura inversa recupera el valor',
      sc.scale.type==='log'&&M.angle(sc,0)===-90&&near(M.angle(sc,3e6),90)&&M.angle(sc,50000)>0&&M.angle(sc,2500)>0&&M.angle(sc,2500)<M.angle(sc,50000)&&back,
      [0,2500,50000,2200000].map(v=>`${v}→${M.angle(sc,v).toFixed(1)}°`).join(' '));
    check('modelo · la lineal sigue igual (sin tipo = lineal) y una logarítmica con mínimo negativo vuelve a lineal',
      lin.scale.type==='linear'&&M.angle(lin,2.5)===0&&M.normalize({scale:{min:-5,max:5,type:'log'}},[]).scale.type==='linear');
    check('modelo · cifras grandes con separador de miles; durante el giro, dos cifras significativas en logarítmica',
      M.format(sc,2200000)==='2.200.000'&&M.format(sc,2200000,'en')==='2,200,000'&&M.format(sc,2500)==='2500'&&M.spinValue(sc,123456)===120000&&M.spinValue(lin,2.4)===2);
  }
  check('modelo · plantillas válidas (picante, curación, maduración, Scoville, graduación)',Object.values(M.TEMPLATES).every(t=>{const n=M.normalize(t,[]);return n.bands.length===t.bands.length&&n.bands.at(-1).upTo===n.scale.max}));
  let x=-90,v=0,n=0,dn=false,peak=-90;while(!dn&&n<600){({x,v,done:dn}=M.spring(x,v,54,M.NEEDLE,1/60));peak=Math.max(peak,x);n++}
  check('modelo · la aguja llega y se para, pasándose un poco antes (como la referencia)',dn&&x===54&&peak>54&&peak<70,`${n} fotogramas · pico ${peak.toFixed(1)}°`);
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true,marea=false}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(marea){
    /* el gestor de «Importar JSON» se engancha al iniciar el Studio; si la página aún no lo
       tenía, el fichero se pierde: se vuelve a elegir (un intento más), no se espera más */
    const isMarea=()=>page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:10000}).then(()=>true,()=>false);
    await page.locator('#import-config').setInputFiles(PRESET);
    if(!await isMarea()){await page.locator('#import-config').setInputFiles([]);await page.locator('#import-config').setInputFiles(PRESET);
      if(!await isMarea())throw new Error('MAREA: la importación del preset no se aplicó tras dos intentos')}
  }else if(enable)await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  if(enable||marea)await ready(page);
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.meter==='ready'&&window.RestaurantMeter?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantMeter.state());
/* lo que debe enseñar la página, según el modelo, la configuración y la carta */
const expected=async page=>{
  const raw=await page.evaluate(k=>{
    const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'es').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
    return {lang,cfg:C.get(k)||{},dishes:(C.get('dishes')||[]).map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta,short:tr[d.id].short||d.short}:d)};
  },KEY);
  return {...M.normalize(raw.cfg,raw.dishes),lang:raw.lang};
};
/* espera a que la aguja se pare */
const settle=page=>page.waitForFunction(()=>{const s=window.RestaurantMeter.state();return !s.moving&&s.needle.angle===s.needle.target},null,{timeout:8000}).catch(()=>{});
/* LA comprobación: aguja (estado y DOM), cifra, unidad, tramo, aviso de demo, meter
   accesible, ficha corta y tira dicen todos lo mismo: el plato activo */
async function agree(page,E,id){
  const s=await st(page);
  const dom=await page.evaluate(()=>{
    const t=document.querySelector('#meter .mt-needle').getAttribute('transform')||'';
    const on=[...document.querySelectorAll('#meter .mt-dish[aria-checked="true"]')].map(b=>b.dataset.mtDish);
    return {rot:Number((t.match(/rotate\(([-\d.]+)/)||[])[1]),checked:on,fig:document.querySelector('#meter .mt-value').textContent,
      name:document.querySelector('#meter .mt-name').textContent,arc:[...document.querySelectorAll('#meter .mt-arc.is-on')].map(p=>Number(p.dataset.mtBand))};
  });
  const it=E.items.find(i=>i.id===(id??s.active));
  const why=[];
  if(!it)return {ok:false,why:`sin plato ${id??s.active}`,s};
  if(id&&s.active!==id)why.push(`activo ${s.active}≠${id}`);
  const bi=M.bandOf(E,it.value),a=M.angle(E,it.value),fig=M.format(E,it.value,E.lang);
  if(!near(s.needle.angle,a)||!near(dom.rot,a,.001))why.push(`aguja ${s.needle.angle}/${dom.rot}≠${a}`);
  if(s.figure!==fig||dom.fig!==fig)why.push(`cifra «${s.figure}»≠«${fig}»`);
  if(s.card.id!==it.id||s.card.name!==it.name||dom.name!==it.name||s.card.price!==it.price)why.push(`ficha ${s.card.id} «${s.card.name}» ${s.card.price}`);
  if(s.band!==(bi<0?'':E.bands[bi].label)||JSON.stringify(dom.arc)!==JSON.stringify(bi<0?[]:[bi]))why.push(`tramo «${s.band}» ${dom.arc}`);
  if(s.demo!==it.demo)why.push(`demo ${s.demo}`);
  if(s.empty!==(it.value===null))why.push(`vacío ${s.empty}`);
  if(s.aria.now!==(it.value===null?null:String(it.value))||!s.aria.text?.startsWith(it.name))why.push(`aria ${s.aria.now} «${s.aria.text}»`);
  if(dom.checked.join()!==it.id)why.push(`tira ${dom.checked}`);
  return {ok:!why.length,why:why.join(' · '),s,it};
}
async function toMeter(page){
  await page.evaluate(()=>{const s=document.querySelector('#meter');scrollTo({top:scrollY+s.getBoundingClientRect().top-80,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantMeter.state().inView,null,{timeout:8000}).catch(()=>{});
  await page.evaluate(()=>Promise.race([Promise.all(document.querySelector('#meter').getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,2000))]));
  await settle(page);
}
/* encuadre de las capturas: el dial bajo la barra fija; en móvil, `on` elige qué parte */
const frame=(page,on='.mt-body')=>page.evaluate(q=>{const e=document.querySelector('#meter '+q);scrollTo({top:scrollY+e.getBoundingClientRect().top-96,behavior:'instant'})},on).then(()=>sleep(150));
const dishSel=id=>`#meter .mt-dish[data-mt-dish="${id}"]`;
const filterSel=k=>`#meter .mt-filter[data-mt-filter="${k}"]`;
/* elegir un plato con el modo de la pasada */
async function pick(page,how,id){
  if(how==='keyboard'){
    /* desde el plato activo, con flechas hasta el pedido (la tira es un grupo de opciones) */
    const s=await st(page),vis=s.visible,from=vis.indexOf(s.active),to=vis.indexOf(id);
    await page.locator(`#meter .mt-dish[tabindex="0"]`).focus();
    const k=to>=from?'ArrowRight':'ArrowLeft';
    for(let i=0;i<Math.abs(to-from);i++)await page.keyboard.press(k);
    return;
  }
  const b=page.locator(dishSel(id));
  await b.scrollIntoViewIfNeeded();
  if(how==='touch')await b.tap();else await b.click();
}
async function press(page,how,sel){
  const b=page.locator(sel);
  if(how==='keyboard'){await b.focus();await page.keyboard.press('Enter');return}
  await b.scrollIntoViewIfNeeded();
  if(how==='touch')await b.tap();else await b.click();
}
/* muestrea la aguja y la cifra mientras gira (para ver que la cifra es su lectura) */
const sampleFlight=page=>page.evaluate(()=>new Promise(res=>{const out=[],t0=performance.now();
  const f=()=>{const s=window.RestaurantMeter.state();if(s.moving)out.push({a:s.needle.angle,fig:s.figure});
    if(performance.now()-t0<1600&&(s.moving||out.length===0))requestAnimationFrame(f);else res(out)};requestAnimationFrame(f)}));

/* ------------------------------------------------------------------ 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),asked=[];
  page.on('request',r=>{if(/class39|styles-v39/.test(r.url()))asked.push(r.url())});
  const errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#meter'),engine:!!window.RestaurantMeter,css:!!document.querySelector('link[href*="styles-v39"]')}));
  check('apagado · sin sección, sin motor, sin estilos y sin descargar nada del medidor',!off.sec&&!off.engine&&!off.css&&asked.length===0,JSON.stringify(off)+(asked.length?` · ${asked.join(' ')}`:''));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 3 · la matriz */
const PASSES=[
  {how:'mouse',label:'ratón',ctx:{viewport:{width:1440,height:900}}},
  {how:'keyboard',label:'teclado',ctx:{viewport:{width:1440,height:900}}},
  {how:'touch',label:'móvil',ctx:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}},
  {how:'mouse',label:'movimiento reducido',reduced:true,ctx:{viewport:{width:1440,height:900},reducedMotion:'reduce'}}
];
for(const brand of (process.env.ONLY==='studio'?[]:['LÚMINA','MAREA']))for(const P of PASSES){
  const tag=`${brand} · ${P.label}`,slug=`${brand==='MAREA'?'marea':'lumina'}-${P.label.split(' ')[0].normalize('NFD').replace(/[^a-z]/gi,'').toLowerCase()}`;
  const ctx=await browser.newContext(P.ctx);
  const page=await ctx.newPage();
  const errors=await boot(page,{marea:brand==='MAREA'});
  const E=await expected(page);
  if(brand==='MAREA'){
    const pre=JSON.parse(fs.readFileSync(PRESET,'utf8')).config;
    check(`${tag} · la carta de MAREA y sus ids, sin nada de LÚMINA`,E.items.map(i=>i.id).join()===pre.dishes.map(d=>d.id).join()&&E.title===pre.modules.meter.title&&
      !JSON.stringify(E.items).match(/dish-0|depth-carousel|cloudfront/),E.items.map(i=>`${i.id}:${i.value??'—'}`).join(' '));
  }
  /* entrada: antes de verse la aguja espera en el mínimo; al entrar sube (sin movimiento reducido, salta) */
  let s=await st(page);
  const before=s.needle.angle;
  if(P.how==='mouse'&&!P.reduced){
    const place=await page.evaluate(()=>{const x=document.querySelector('#meter'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#meter').length}});
    check(`${tag} · UNA sección, antes de «Visita»`,place.n===1&&place.before,JSON.stringify(place));
  }
  await toMeter(page);
  const first=M.firstActive(E);
  let r=await agree(page,E,first);
  check(`${tag} · al entrar: el plato inicial y aguja, cifra y ficha de ese plato`+(P.reduced?'':' (la aguja sube desde el mínimo)'),
    r.ok&&(P.reduced||before===-90),`${r.it?.name} · ${r.s.figure} · ${before}°→${r.s.needle.angle.toFixed(1)}° ${r.why}`);

  /* encuadre */
  const fr=await page.evaluate(()=>{const g=document.querySelector('#meter .mt-dial').getBoundingClientRect(),c=document.querySelector('#meter .mt-card').getBoundingClientRect(),
    f=document.querySelector('#meter .mt-filters').getBoundingClientRect();
    return {vw:innerWidth,sw:document.scrollingElement.scrollWidth,dial:{l:g.left,r:g.right,t:g.top,b:g.bottom,w:g.width},card:{l:c.left,t:c.top,b:c.bottom},f:{l:f.left,r:f.right,t:f.top,b:f.bottom}}});
  if(P.how==='touch')
    check(`${tag} · encuadre: dial arriba a lo ancho, filtros y tira justo debajo, ficha al final y la página no desborda`,fr.sw<=fr.vw&&fr.dial.w>=300&&fr.dial.l>=0&&fr.dial.r<=fr.vw&&fr.f.t>=fr.dial.b-1&&fr.card.t>=fr.f.b&&fr.f.l>=0,
      `dial ${Math.round(fr.dial.w)} px · ficha a ${Math.round(fr.card.t)} (dial acaba en ${Math.round(fr.dial.b)}) · ancho ${fr.sw}/${fr.vw}`);
  else check(`${tag} · encuadre: dial y ficha lado a lado, la página no desborda`,fr.sw<=fr.vw&&fr.card.l>=fr.dial.r-1&&fr.dial.w>=380,`dial ${Math.round(fr.dial.w)} px · ficha desde ${Math.round(fr.card.l)} · ancho ${fr.sw}/${fr.vw}`);
  await frame(page,'.mt-body');await page.screenshot({path:path.join(OUT,`${slug}-1-inicio.png`)});

  /* todos los platos, uno a uno (en móvil, como una persona: el dial arriba y la tira debajo, a la vista) */
  if(P.how==='touch')await frame(page,'.mt-gauge');
  const bad=[];let flight=null;
  const order=[...E.items.map(i=>i.id).filter(id=>id!==first),first];
  for(const id of order){
    const fromA=(await st(page)).needle.angle,it=E.items.find(i=>i.id===id);
    await pick(page,P.how,id);
    if(P.reduced){
      /* sin muelle: en el fotograma siguiente la aguja ya está */
      const j=await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{const s=window.RestaurantMeter.state();r({m:s.moving,a:s.needle.angle,t:s.needle.target})})));
      if(j.m||j.a!==j.t)bad.push(`${id}: se mueve con movimiento reducido`);
    }else if(!flight&&Math.abs(M.angle(E,it.value)-fromA)>60)flight=await sampleFlight(page);
    await settle(page);
    const q=await agree(page,E,id);if(!q.ok)bad.push(`${id}: ${q.why}`);
    if(P.how==='keyboard'){const f=await page.evaluate(()=>document.activeElement?.dataset.mtDish);if(f!==id)bad.push(`${id}: el foco está en ${f}`)}
    if(P.how==='touch'){const v=await page.evaluate(i=>{const g=document.querySelector('#meter .mt-dial').getBoundingClientRect(),d=document.querySelector(`#meter .mt-dish[data-mt-dish="${i}"]`).getBoundingClientRect();
      return g.top>=0&&g.bottom<=innerHeight&&d.top>=0&&d.bottom<=innerHeight},id);if(!v)bad.push(`${id}: al tocarlo no se ven a la vez el dial y el plato`)}
  }
  check(`${tag} · cada plato (${order.length}): aguja, cifra, tramo, aviso de ejemplo, meter accesible y ficha corta son los de ESE plato`+(P.how==='keyboard'?'; el foco va con él':''),!bad.length,bad.join(' | ')||E.items.map(i=>`${i.name}=${M.format(E,i.value,E.lang)}`).join(' · '));
  if(!P.reduced){
    const off=(flight||[]).filter(f=>{const v=M.valueAt(E,f.a),rv=Math.min(E.scale.max,Math.max(E.scale.min,Math.round(v/E.scale.step)*E.scale.step));return f.fig!==M.format(E,rv,E.lang)});
    check(`${tag} · durante el giro la cifra es la lectura de la aguja (fotograma a fotograma)`,flight&&flight.length>=5&&!off.length,`${flight?.length||0} fotogramas · ${flight?.map(f=>f.fig).filter((x,i,a)=>x!==a[i-1]).join('→')}${off.length?` · ${off.length} distintos`:''}`);
  }

  /* sin dato */
  const none=E.items.find(i=>i.value===null);
  if(none){
    await pick(page,P.how,none.id);await settle(page);
    r=await agree(page,E,none.id);
    check(`${tag} · un plato sin valor: «${E.labels.noData}», aguja en el mínimo y apagada, sin tramo ni aviso`,r.ok&&r.s.figure===E.labels.noData&&r.s.needle.angle===-90&&r.s.empty&&!r.s.band&&!r.s.demo&&r.s.aria.now===null,
      `${none.name} · ${r.s.figure} ${r.why}`);
    await frame(page,'.mt-body');await page.screenshot({path:path.join(OUT,`${slug}-2-sin-dato.png`)});
  }
  const demoShown=await page.evaluate(()=>{window.RestaurantMeter.select(window.RestaurantMeter.state().items.find(i=>i.demo)?.id);
    return getComputedStyle(document.querySelector('#meter .mt-demo')).display!=='none'&&document.querySelector('#meter .mt-demo').textContent});
  check(`${tag} · un valor de ejemplo lo dice en la página`,demoShown===E.labels.demo,String(demoShown));
  await settle(page);

  /* dos cambios seguidos sin esperar: gana el último */
  {
    const vis=(await st(page)).visible,a=vis[1],b=vis[vis.length-1];
    if(P.how==='keyboard'){await page.locator('#meter .mt-dish[tabindex="0"]').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await page.keyboard.press('End')}
    else{const t=P.how==='touch';await page.locator(dishSel(a))[t?'tap':'click']();await page.locator(dishSel(b)).scrollIntoViewIfNeeded();await page.locator(dishSel(b))[t?'tap':'click']()}
    await settle(page);r=await agree(page,E,b);
    check(`${tag} · dos cambios seguidos sin esperar: aguja, cifra y ficha del ÚLTIMO`,r.ok,`${E.items.find(i=>i.id===b).name} · ${r.s.figure} ${r.why}`);
  }
  if(P.how==='mouse'&&!P.reduced){
    const v=(await st(page)).visible,i0=v.indexOf((await st(page)).active);
    await page.locator('#meter .mt-next').click();await settle(page);const n1=await agree(page,E,v[(i0+1)%v.length]);
    await page.locator('#meter .mt-prev').click();await settle(page);const n2=await agree(page,E,v[i0]);
    check(`${tag} · flechas siguiente / anterior (dan la vuelta)`,n1.ok&&n2.ok,`${n1.why} ${n2.why}`);
  }

  /* filtro: un tramo que deja fuera al plato activo */
  {
    const c=M.counts(E),cur=(await st(page)).active,curBand=M.bandOf(E,E.items.find(i=>i.id===cur).value);
    const bi=c.findIndex((n,i)=>n>0&&i!==curBand);
    await press(page,P.how,filterSel(String(bi)));
    await settle(page);
    s=await st(page);
    const want=M.filter(E,bi).map(i=>i.id),act=M.keepActive(M.filter(E,bi),cur);
    const shown=await page.evaluate(()=>[...document.querySelectorAll('#meter .mt-dish')].filter(b=>!b.hidden).map(b=>b.dataset.mtDish));
    r=await agree(page,E,act);
    const pressed=await page.evaluate(k=>document.querySelector(`#meter .mt-filter[data-mt-filter="${k}"]`).getAttribute('aria-pressed'),String(bi));
    check(`${tag} · filtro «${E.bands[bi].label}»: sólo sus platos; el activo pasa al primero que queda y aguja, cifra y ficha lo siguen`,
      s.filter===String(bi)&&JSON.stringify(s.visible)===JSON.stringify(want)&&JSON.stringify(shown)===JSON.stringify(want)&&pressed==='true'&&r.ok,
      `${E.items.find(i=>i.id===cur).name} → ${r.it?.name} · ${want.length} platos ${r.why}`);
    await frame(page,P.how==='touch'?'.mt-gauge':'.mt-body');await page.screenshot({path:path.join(OUT,`${slug}-3-filtro.png`)});
    const empty=c.findIndex(n=>n===0);
    if(empty>=0)check(`${tag} · un tramo sin platos no se puede elegir`,await page.locator(filterSel(String(empty))).isDisabled());
    /* ficha con el filtro puesto */
    const before2=(await st(page)).active;
    await press(page,P.how,'#meter .mt-open');
    await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,before2,{timeout:15000}).catch(()=>{});
    const det=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id,
      title:(document.querySelector('#detail-title, .class6-detail-title, #detail-name')?.textContent||'').trim(),story:(document.querySelector('#class6-story-text')?.textContent||'').trim()}));
    check(`${tag} · «${E.labels.open}» (con el filtro puesto) abre la ficha compartida de ESE plato`+(brand==='MAREA'?', con su historia':''),
      det.open==='open'&&det.id===before2&&(brand!=='MAREA'||det.story.length>20),`${det.id} · ${det.title||''} ${det.story.slice(0,40)}`);
    await page.screenshot({path:path.join(OUT,`${slug}-4-ficha.png`)});
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:6000}).catch(()=>{});
    await page.evaluate(()=>{const s=document.querySelector('#meter');scrollTo({top:scrollY+s.getBoundingClientRect().top-80,behavior:'instant'})});
    /* «Todos»: vuelven todos y el activo se queda */
    await press(page,P.how,filterSel('all'));await settle(page);
    s=await st(page);r=await agree(page,E,before2);
    check(`${tag} · «${E.labels.all}»: vuelven todos y el plato activo se queda`,s.filter==='all'&&s.visible.length===E.items.length&&r.ok,r.why);
  }
  check(`${tag} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ---------------------------------------- 4 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  const TITLE='Titular escrito en el Studio',BAND='Muy suave';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="meter"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="meter"]').click();
    await page.waitForSelector('#studio section.mts-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  await openPanel();
  check('Studio · la pestaña «Medidor» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="meter"]').length===1));
  await page.locator(`#studio [data-mts-path="${KEY}.enabled"]`).check();
  await ready(page);
  let E=await expected(page);
  await page.locator(`#studio [data-mts-path="${KEY}.title"]`).fill(TITLE);
  /* el valor de un plato: el sin dato pasa a 3, sin marca de ejemplo */
  const none=E.items.find(i=>i.value===null),some=E.items.find(i=>i.value!==null&&i.demo);
  const vin=page.locator(`#studio [data-mts-value="${none.id}"]`);
  await vin.fill('3');await vin.dispatchEvent('change');
  await page.waitForFunction(id=>window.RestaurantMeter.state().items.find(i=>i.id===id)?.value===3,none.id,{timeout:8000}).catch(()=>{});
  await page.locator(`#studio [data-mts-demo="${some.id}"]`).uncheck();
  const bandIn=page.locator('#studio [data-mts-band-field="1:label"]');
  await bandIn.fill(BAND);await bandIn.dispatchEvent('change');
  await page.waitForFunction(([t,b])=>{const s=window.RestaurantMeter.state();return s.title===t&&s.bands[1]?.label===b},[TITLE,BAND],{timeout:8000}).catch(()=>{});
  E=await expected(page);let s=await st(page);
  const chip=await page.evaluate(()=>document.querySelector('#meter .mt-filter[data-mt-filter="1"] .mt-filter-label')?.textContent);
  check('Studio · titular, valor de un plato, «valor de ejemplo» y nombre de un tramo llegan a la página (y al filtro)',
    s.title===TITLE&&s.items.find(i=>i.id===none.id).value===3&&!s.items.find(i=>i.id===some.id).demo&&chip===BAND,`«${s.title}» · ${none.name}=3 · ${some.name} sin demo · filtro «${chip}»`);
  await page.locator('#studio section.mts-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});
  /* «Ver en el medidor» */
  await page.locator(`#studio [data-mts-show="${none.id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantMeter.state().active===id,none.id,{timeout:15000}).catch(()=>{});
  await settle(page);
  let r=await agree(page,E,none.id);
  const foc=await page.evaluate(()=>document.activeElement?.dataset.mtDish);
  check('Studio → página · «Ver en el medidor» cierra el Studio y activa ese plato con su nuevo valor (aguja, cifra y ficha)',r.ok&&r.s.figure===M.format(E,3)&&foc===none.id,`${r.s.figure} · foco ${foc} ${r.why}`);
  await page.screenshot({path:path.join(OUT,'s-02-ver-en-el-medidor.png')});
  /* otra plantilla: sus valores van aparte (ninguno) → no se publica; volver al picante los recupera */
  await openPanel();
  await page.locator('#studio [data-mts-template]').selectOption('curacion');
  await page.waitForFunction(()=>!window.RestaurantMeter.state().mounted,null,{timeout:8000}).catch(()=>{});
  const warn=await page.locator('#studio [data-mts-ready]').textContent();
  const off=await page.evaluate(()=>({m:window.RestaurantMeter.state().mounted,sec:!!document.querySelector('#meter')}));
  check('Studio · con «Curación» y sin valores de curación la sección se retira y el Studio lo avisa',!off.m&&!off.sec&&/al menos un plato/.test(warn),`${JSON.stringify(off)} · «${warn}»`);
  /* Scoville en escala logarítmica: la plantilla pone el tipo, el Studio lo enseña y la aguja va donde dice el modelo */
  await page.locator('#studio [data-mts-template]').selectOption('scoville');
  await page.evaluate(([a,b])=>window.RestaurantStudioConfig.set('modules.meter.values.scoville',{[a]:{v:2200000,demo:true},[b]:{v:2500,demo:true}}),[none.id,some.id]);
  await ready(page);
  const tySel=await page.locator('#studio [data-mts-scale-type]').inputValue();
  await closeStudio();await toMeter(page);
  await page.evaluate(id=>window.RestaurantMeter.select(id),none.id);await settle(page);
  const EL=await expected(page),rl=await agree(page,EL,none.id),sl=await st(page);
  check('Studio → página · Scoville: escala logarítmica (selector y estado), aguja en su ángulo logarítmico y cifra «2.200.000 SHU»',
    tySel==='log'&&sl.scale.type==='log'&&rl.ok&&sl.figure==='2.200.000'&&sl.unit==='SHU'&&near(sl.needle.angle,M.angle(EL,2200000),.6),
    `${tySel} · ${sl.figure} ${sl.unit} · ${sl.needle.angle.toFixed(1)}° ${rl.why}`);
  await page.screenshot({path:path.join(OUT,'s-03-scoville-log.png')});
  await openPanel();
  await page.locator('#studio [data-mts-template]').selectOption('picante');
  await ready(page);
  await page.waitForFunction(n=>{const s=window.RestaurantMeter.state();return s.attribute?.key==='picante'&&s.bands.length===n},M.TEMPLATES.picante.bands.length,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('Studio · al volver al picante, sus valores siguen ahí y la plantilla repone sus tramos',s.items.find(i=>i.id===none.id).value===3&&s.attribute.key==='picante'&&
    s.bands.map(b=>b.label).join()===M.TEMPLATES.picante.bands.map(b=>b.label).join(),s.bands.map(b=>b.label).join(' / '));
  const bandIn2=page.locator('#studio [data-mts-band-field="1:label"]');
  await bandIn2.fill(BAND);await bandIn2.dispatchEvent('change');
  await page.waitForFunction(b=>window.RestaurantMeter.state().bands[1]?.label===b,BAND,{timeout:8000}).catch(()=>{});
  /* Preview real */
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const frm=fh&&await fh.contentFrame();
  if(frm){
    await frm.waitForFunction(t=>window.RestaurantMeter?.state().mounted&&window.RestaurantMeter.state().title===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv=await frm.evaluate(id=>{const s=window.RestaurantMeter?.state();return {child:document.documentElement.dataset.studioPreview||'',title:s?.title||'',v:s?.items?.find(i=>i.id===id)?.value}},none.id);
    check('Studio → Preview real · el iframe hijo enseña el medidor con el titular y el valor nuevos',pv.child==='child'&&pv.title===TITLE&&pv.v===3,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  const savedState=await page.evaluate(()=>document.querySelector('#studio-status')?.dataset.state);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toMeter(page);
  E=await expected(page);s=await st(page);
  check('recarga tras «Guardado» · titular, valor, marca de ejemplo y nombre del tramo siguen ahí',s.title===TITLE&&s.items.find(i=>i.id===none.id).value===3&&!s.items.find(i=>i.id===some.id).demo&&s.bands[1].label===BAND,
    `«${s.title}» · ${none.id}=${s.items.find(i=>i.id===none.id).value} · demo ${s.items.find(i=>i.id===some.id).demo} · «${s.bands[1].label}» · estado ${savedState}`);
  /* apagar lo retira */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.querySelector('#meter')&&document.documentElement.dataset.meter==='off',null,{timeout:8000}).catch(()=>{});
  check('apagar desde la configuración retira la sección',await page.evaluate(()=>!document.querySelector('#meter')));
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS39_METER_PASS':'CLASS39_METER_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

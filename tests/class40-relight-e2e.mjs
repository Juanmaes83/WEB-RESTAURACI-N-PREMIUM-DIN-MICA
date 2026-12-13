/* CLASS 40 — LUZ RASANTE · Playwright gate

   La prueba clave: lo que pinta el lienzo ES la foto del plato activo reiluminada con SU
   mapa de normales y la luz que dice el estado. Se comprueba leyendo los píxeles del
   lienzo y recalculándolos con RestaurantRelightModel.shade (el mismo cálculo que el
   shader) a partir de la foto y el mapa servidos; ningún id, nombre ni valor está escrito
   aquí. Además:
     · la luz va hacia donde está el cursor / el dedo / las flechas, y la sombra al revés;
     · «Foto original» enseña la foto tal cual;
     · dos cambios de plato seguidos sin esperar: gana el último (estado Y píxeles);
     · un plato sin mapa no inventa relieve y lo dice; sin WebGL, luz aproximada con CSS;
     · «Ver la ficha» abre la ficha compartida de ESE plato;
     · con scroll y sin nadie tocando, la luz barre de izquierda a derecha; con movimiento
       reducido no barre y salta sin transición.
   Matriz: LÚMINA y MAREA × (ratón, teclado, móvil táctil, movimiento reducido). Además:
   modelo, OFF es OFF, sin WebGL, Studio → página → Preview → recarga.

   Uso:  node tests/class40-relight-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class40-relight-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class40-relight');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-LUZ-RASANTE.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class40-relight-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.relight';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,t=.01)=>Math.abs(a-b)<=t;

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'a',name:'Uno',price:'€10',image:'uno.webp'},{id:'b',name:'Dos',enabled:false,image:'dos.webp'},{id:'c',name:'Tres'},{id:'d',name:'Cuatro',image:'cuatro.webp'}];
  const s=M.normalize({enabled:true,items:[{dishId:'a',normal:'a-n.webp'},{dishId:'b'},{dishId:'c'},{dishId:'d',normal:'d-n.webp',demo:false},{dishId:'a',image:'otra.webp'}],start:'zz'},menu);
  check('modelo · platos de la carta (apagados y sin foto fuera); id repetido renombrado; demo sólo con mapa; inicio inválido = el primero',
    s.items.map(i=>i.id).join()==='a,d,a-2'&&s.items[0].demo&&!s.items[1].demo&&!s.items[2].demo&&s.items[0].normal.src==='a-n.webp'&&s.items[2].image.src==='otra.webp'&&s.start==='a'&&M.ready(s),
    s.items.map(i=>`${i.id}${i.demo?'*':''}`).join(' '));
  const d=M.normalize({enabled:true},menu);
  check('modelo · sin lista propia usa la carta (con foto) y sin mapa; apagado o sin platos no se publica',
    d.items.map(i=>i.id).join()==='a,d'&&d.items.every(i=>!i.normal&&!i.demo)&&!M.ready(M.normalize({enabled:true},[]))&&!M.ready({...s,enabled:false}));
  const bad=M.normalize({relief:9,sheen:-1,roughness:0,ambient:2,shadow:'x',follow:'raro',light:{x:0,y:0,z:-3,warmth:4},stage:{ground:'rojo',ink:'#ABCDEF'}},menu);
  check('modelo · ajustes acotados (relieve ≤ 2,5, brillo ≥ 0, rugosidad ≥ 0,05, ambiente ≤ 0,9), seguimiento válido, luz nunca bajo el plato, colores hex',
    bad.relief===2.5&&bad.sheen===0&&bad.roughness===.05&&bad.ambient===.9&&bad.shadow===M.DEFAULTS.shadow&&bad.follow==='both'&&bad.light.z>0&&bad.light.warmth===1&&bad.stage.ground===''&&bad.stage.ink==='#abcdef');
  const c=M.fromPointer(0,0),r=M.fromPointer(1,0),l=M.fromPointer(-1,0),u=M.fromPointer(0,-1);
  check('modelo · cursor → luz: centro cenital; borde derecho = luz desde la derecha y rasante; arriba (v<0) = luz desde arriba',
    c.z>.99&&r.x>.9&&near(r.z,M.Z.low,.01)&&l.x<-.9&&u.y>.9&&near(Math.hypot(r.x,r.y,r.z),1,1e-9),`borde z=${r.z.toFixed(2)}`);
  const back=[[.4,-.3],[-.7,.2],[0,.9]].every(([a,b])=>{const p=M.toPointer(M.fromPointer(a,b));return near(p.u,a,1e-6)&&near(p.v,b,1e-6)});
  check('modelo · luz → cursor es la inversa exacta',back);
  check('modelo · el scroll barre de rasante por la izquierda a rasante por la derecha, más alta en el centro',
    M.fromScroll(0).x<-.5&&M.fromScroll(1).x>.5&&M.fromScroll(0).z<.4&&M.fromScroll(.5).z>M.fromScroll(0).z&&near(M.fromScroll(.5).x,0,1e-9));
  check('modelo · teclado: flechas mueven el punto 0,2 y no salen del círculo; otras teclas no son suyas',
    JSON.stringify(M.step({u:0,v:0},'ArrowRight'))==='{"u":0.2,"v":0}'&&JSON.stringify(M.step({u:0,v:0},'ArrowUp'))==='{"u":0,"v":-0.2}'&&Math.hypot(...Object.values(M.step({u:.9,v:.5},'ArrowRight')))<=1.0001&&M.step({u:0,v:0},'a')===null);
  check('modelo · palabras de la luz',M.describe(r)==='Luz desde la derecha, rasante'&&M.describe(c)==='Luz cenital, desde encima'&&/arriba y la izquierda, media/.test(M.describe(M.fromPointer(-.5,-.5))),M.describe(M.fromPointer(-.5,-.5)));
  const flatN={x:0,y:0,z:1},S={relief:1.15,ambient:.32,sheen:0,roughness:.4};
  const facing=M.shade({x:.6,y:0,z:.8},r,S).factor,away=M.shade({x:-.6,y:0,z:.8},r,S).factor;
  check('modelo · sombreado: plano = exposición original con cualquier luz; lo que mira a la luz gana, lo que le da la espalda pierde',
    [r,l,c,u].every(L=>near(M.shade(flatN,L,S).factor,1,1e-9))&&facing>1.3&&away<.8,`cara a la luz ×${facing.toFixed(2)} · de espaldas ×${away.toFixed(2)}`);
  const sh=M.shadowOf(r,{shadow:.5}),sc=M.shadowOf(c,{shadow:.5});
  check('modelo · la sombra cae al lado contrario de la luz y se alarga cuanto más rasante',sh.dx<0&&near(sh.dy,0,1e-9)&&Math.abs(sh.dx)>Math.abs(sc.dx)&&sh.opacity>sc.opacity);
  let L={...l},n=0;while(M.angle(L,r)>.15&&n<400){L=M.approach(L,r,1/60,12);n++}
  check('modelo · la luz llega al objetivo (aproximación suave, sin pasarse)',n<120&&M.angle(L,r)<=.15,`${n} fotogramas`);
  check('modelo · tinte cálido: blanco a 0, menos azul que verde a 1',M.tint(0).join()==='1,1,1'&&M.tint(1)[2]<M.tint(1)[1]&&M.tint(1)[1]<1);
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
    const isMarea=()=>page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:10000}).then(()=>true,()=>false);
    await page.locator('#import-config').setInputFiles(PRESET);
    if(!await isMarea()){await page.locator('#import-config').setInputFiles([]);await page.locator('#import-config').setInputFiles(PRESET);
      if(!await isMarea())throw new Error('MAREA: la importación del preset no se aplicó tras dos intentos')}
  }else if(enable)await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  if(enable||marea)await ready(page);
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.relight==='ready'&&window.RestaurantRelight?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantRelight.state());
const expected=async page=>{
  const raw=await page.evaluate(k=>{
    const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'es').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
    return {cfg:C.get(k)||{},dishes:(C.get('dishes')||[]).map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta,short:tr[d.id].short||d.short}:d)};
  },KEY);
  return M.normalize(raw.cfg,raw.dishes);
};
/* espera a que la luz llegue y las texturas del plato estén en la GPU */
const settle=(page,id)=>page.waitForFunction(id=>{const s=window.RestaurantRelight.state();return !s.moving&&(!id||s.loaded===id)},id||'',{timeout:10000}).catch(()=>{});
async function toRelight(page){
  await page.evaluate(()=>{const s=document.querySelector('#relight');scrollTo({top:scrollY+s.getBoundingClientRect().top-70,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantRelight.state().inView,null,{timeout:8000}).catch(()=>{});
  await page.evaluate(()=>Promise.race([Promise.all(document.querySelector('#relight').getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,2000))]));
  await settle(page);
}
/* LA comprobación de píxeles: el lienzo frente a la foto y el mapa servidos, reiluminados con
   el modelo y la luz del estado. Sólo se miran píxeles (casi) opacos del interior del plato. */
const pixels=page=>page.evaluate(async()=>{
  const R=window.RestaurantRelight,X=window.RestaurantRelightModel,s=R.state();
  const cv=document.querySelector('#relight canvas.lr-canvas'),w=cv.width,h=cv.height;
  const img=src=>new Promise((ok,ko)=>{const i=new Image();if(/^https?:/.test(src)&&!src.startsWith(location.origin))i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>ko(new Error(src));i.src=src});
  const grab=im=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
  const [ci,ni]=await Promise.all([img(s.image),s.hasMap&&s.normal?img(s.normal):Promise.resolve(null)]);
  const C=grab(ci),N=ni?grab(ni):null,O=grab(cv),t=X.tint(s.params.warmth);
  const P={relief:s.params.relief,ambient:s.params.ambient,sheen:s.params.sheen,roughness:s.params.roughness};
  let n=0,good=0,lit=0,sum=0;const diffs=[];
  for(let y=Math.round(h*.06);y<h*.94;y+=Math.max(1,Math.round(h/48)))for(let x=Math.round(w*.06);x<w*.94;x+=Math.max(1,Math.round(w/48))){
    const k=(y*w+x)*4;if(C[k+3]<245||O[k+3]<240)continue;  /* las fotos WebP de MAREA guardan el alfa del plato en 252–253 */
    let e;
    if(s.flat)e=[C[k],C[k+1],C[k+2]];
    else{
      const nn=N?{x:N[k]/127.5-1,y:N[k+1]/127.5-1,z:N[k+2]/127.5-1}:{x:0,y:0,z:1};
      const q=X.shade(nn,s.light,P);sum+=q.factor;
      e=[0,1,2].map(i=>Math.min(255,(C[k+i]/255*q.factor*t[i]+q.spec*t[i])*255));
      if(Math.abs(q.factor-1)>.08)lit++;
    }
    const dd=Math.max(...[0,1,2].map(i=>Math.abs(O[k+i]-e[i])));diffs.push(dd);n++;if(dd<=16)good++;
  }
  diffs.sort((a,b)=>a-b);
  return {n,frac:n?good/n:0,median:diffs[diffs.length>>1]??999,p90:diffs[Math.floor(diffs.length*.9)]??999,lit:n?lit/n:0,meanFactor:n?sum/n:0,id:s.loaded,flat:s.flat,hasMap:s.hasMap};
});
const pxOk=p=>p.n>200&&p.frac>=.9;
const pxTxt=p=>`${p.n} píxeles · ${(p.frac*100).toFixed(1)}% a ≤16 niveles · mediana ${p.median} · p90 ${p.p90} · relieve en ${(p.lit*100).toFixed(0)}%`;
/* mover la luz: ratón, dedo (CDP, arrastre real) o teclado */
async function lightTo(page,how,u,v,cdp){
  const b=await page.locator('#relight .lr-stage').boundingBox();
  const X=b.x+b.width*(.5+u*.5),Y=b.y+b.height*(.5+v*.5);
  if(how==='touch'){
    const cx=b.x+b.width/2,cy=b.y+b.height/2;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
    for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx+(X-cx)*i/6,y:cy+(Y-cy)*i/6}]});
    /* el dedo se detiene antes de levantarse: soltar a velocidad hace que Chromium lo trate como un
       deslizamiento con inercia y se coma el siguiente toque (no genera click) */
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:X,y:Y}]});
    await new Promise(r=>setTimeout(r,150));
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:X,y:Y}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else await page.mouse.move(X,Y,{steps:5});
}
const dishSel=id=>`#relight .lr-dish[data-lr-dish="${id}"]`;
async function pick(page,how,id){
  if(how==='keyboard'){
    const s=await st(page),ids=s.items.map(i=>i.id),from=ids.indexOf(s.active),to=ids.indexOf(id);
    await page.locator('#relight .lr-dish[tabindex="0"]').focus();
    for(let i=0;i<Math.abs(to-from);i++)await page.keyboard.press(to>=from?'ArrowRight':'ArrowLeft');
    return;
  }
  const b=page.locator(dishSel(id));await b.scrollIntoViewIfNeeded();
  if(how==='touch')await b.tap();else await b.click();
}
async function press(page,how,sel){
  const b=page.locator(sel);
  if(how==='keyboard'){await b.focus();await page.keyboard.press('Enter');return}
  await b.scrollIntoViewIfNeeded();
  if(how!=='touch'){await b.click();return}
  /* en la CI, en móvil, el toque llegó a veces sin que el botón recibiera el clic (la página aún se
     movía tras el desplazamiento): se toca cuando el botón lleva quieto unos fotogramas, se comprueba que
     el clic llegó y, si no, se apunta qué había bajo el dedo y se toca otra vez */
  const still=()=>page.waitForFunction(s=>new Promise(res=>{const el=document.querySelector(s);let last='',n=0;
    const f=()=>{const r=el.getBoundingClientRect(),k=Math.round(r.left)+','+Math.round(r.top);n=k===last?n+1:0;last=k;n>=4?res(true):requestAnimationFrame(f)};f()}),sel,{timeout:5000}).catch(()=>{});
  for(let i=0;i<2;i++){
    await still();
    await page.evaluate(s=>{window.__tapHit=false;document.querySelector(s)?.addEventListener('click',()=>{window.__tapHit=true},{once:true,capture:true})},sel);
    await b.tap();
    if(await page.waitForFunction(()=>window.__tapHit,null,{timeout:1200}).then(()=>true).catch(()=>false))return;
    console.log('DIAG toque sin clic',sel,JSON.stringify(await page.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {rect:[r.left,r.top,r.width,r.height].map(Math.round),under:e?(e.tagName+'.'+[...e.classList].join('.')):null,scrollY:Math.round(scrollY)}},sel)));
  }
}
/* ficha corta y tira = plato activo */
async function agree(page,E,id){
  const s=await st(page),it=E.items.find(i=>i.id===(id??s.active)),why=[];
  if(!it)return {ok:false,why:`sin plato ${id??s.active}`,s};
  const dom=await page.evaluate(()=>({on:[...document.querySelectorAll('#relight .lr-dish[aria-checked="true"]')].map(b=>b.dataset.lrDish),name:document.querySelector('#relight .lr-name').textContent}));
  if(id&&s.active!==id)why.push(`activo ${s.active}`);
  if(s.card.id!==it.id||s.card.name!==it.name||dom.name!==it.name||s.card.price!==it.price)why.push(`ficha ${s.card.id} «${s.card.name}»`);
  if(dom.on.join()!==it.id)why.push(`tira ${dom.on}`);
  if(s.demo!==it.demo)why.push(`demo ${s.demo}`);
  if(!s.aria.startsWith(it.name))why.push(`aria «${s.aria}»`);
  return {ok:!why.length,why:why.join(' · '),s,it};
}
const frame=page=>page.evaluate(()=>{const e=document.querySelector('#relight .lr-body');scrollTo({top:scrollY+e.getBoundingClientRect().top-90,behavior:'instant'})}).then(()=>sleep(150));
const shadowX=s=>parseFloat(s.shadow.x);

/* ------------------------------------------------------------------ 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),asked=[];
  page.on('request',r=>{if(/class40|styles-v40|assets\/relight/.test(r.url()))asked.push(r.url())});
  const errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#relight'),engine:!!window.RestaurantRelight,css:!!document.querySelector('link[href*="styles-v40"]')}));
  check('apagado · sin sección, sin motor, sin estilos y sin descargar ni un mapa',!off.sec&&!off.engine&&!off.css&&asked.length===0,JSON.stringify(off)+(asked.length?` · ${asked.join(' ')}`:''));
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
  const cdp=P.how==='touch'?await ctx.newCDPSession(page):null;
  const errors=await boot(page,{marea:brand==='MAREA'});
  const E=await expected(page);
  if(brand==='MAREA'){
    const pre=JSON.parse(fs.readFileSync(PRESET,'utf8')).config;
    check(`${tag} · los platos, fotos y mapas de MAREA, sin nada de LÚMINA`,E.items.map(i=>i.dishId).join()===pre.modules.relight.items.map(i=>i.dishId).join()&&E.title===pre.modules.relight.title&&
      E.items.every(i=>/marea/.test(i.image.src)&&/relight\/marea/.test(i.normal.src))&&!JSON.stringify(E.items).match(/lumina|dish-0/),E.items.map(i=>i.name).join(' · '));
  }
  if(P.how==='mouse'&&!P.reduced){
    const place=await page.evaluate(()=>{const x=document.querySelector('#relight'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#relight').length}});
    check(`${tag} · UNA sección, antes de «Visita»`,place.n===1&&place.before,JSON.stringify(place));
  }
  await toRelight(page);
  await settle(page,E.start);
  let s=await st(page),r=await agree(page,E,E.start);
  check(`${tag} · al entrar: WebGL, el plato inicial con su foto y su mapa cargados, ficha y tira de ese plato`,
    s.mode==='webgl'&&s.loaded===E.start&&s.hasMap&&!s.noMap&&r.ok&&s.canvas.w>100,`${s.mode} · ${r.it?.name} · lienzo ${s.canvas.w}×${s.canvas.h} ${r.why}`);
  if(P.how==='touch'){
    const lay=await page.evaluate(()=>{const b=document.querySelector('#relight .lr-stage').getBoundingClientRect();return {w:b.width,vw:innerWidth,sw:document.documentElement.scrollWidth}});
    check(`${tag} · el plato cabe en la pantalla, sin scroll lateral, y la pista habla de arrastrar el dedo`,lay.w<=lay.vw&&lay.sw<=lay.vw&&s.coarse&&
      (await page.locator('#relight .lr-hint').textContent())===E.hint.touch,`${Math.round(lay.w)}px de ${lay.vw}`);
  }

  /* el barrido con el scroll (sólo sin movimiento reducido y antes de tocar la luz) */
  if(P.how==='mouse'){
    const at=p=>page.evaluate(p=>{const sec=document.querySelector('#relight'),b=sec.getBoundingClientRect(),vh=innerHeight;scrollTo({top:scrollY+b.top-(vh-p*(vh+b.height)),behavior:'instant'})},p);
    await at(.2);await sleep(80);await settle(page);const a=await st(page);
    await at(.8);await sleep(80);await settle(page);const b=await st(page);
    if(P.reduced)check(`${tag} · con movimiento reducido el scroll NO mueve la luz`,a.source==='default'&&b.source==='default'&&M.angle(a.light,b.light)<.01&&M.angle(b.light,E.light)<.01);
    else check(`${tag} · sin nadie tocándola, la luz barre con el scroll: rasante por la izquierda → por la derecha`,a.source==='scroll'&&b.source==='scroll'&&a.light.x<-.3&&b.light.x>.3,
      `x ${a.light.x.toFixed(2)} → ${b.light.x.toFixed(2)}`);
    await toRelight(page);
  }

  /* la luz va a donde está el cursor / el dedo / las flechas; la sombra, al revés */
  const y0=await page.evaluate(()=>scrollY);
  if(P.how==='keyboard'){
    await page.locator('#relight .lr-stage').focus();
    await page.keyboard.press('Home');await settle(page);
    const h=await st(page);
    const p0=M.toPointer(E.light);
    for(let i=0;i<8;i++)await page.keyboard.press('ArrowRight');
    await settle(page);s=await st(page);
    const want=M.fromPointer(...Object.values([0,0,0,0,0,0,0,0].reduce(p=>M.step(p,'ArrowRight'),p0)));
    await sleep(350);
    const live=await page.locator('#relight .lr-live').textContent();
    check(`${tag} · Inicio devuelve la luz de partida; 8 × → la lleva a la derecha, rasante (la del modelo), y se anuncia`,
      M.angle(h.light,E.light)<.2&&M.angle(s.light,want)<.2&&s.light.x>.5&&/derecha/.test(s.words)&&live===M.describe(s.target)&&s.source==='keyboard',`«${s.words}» · anuncio «${live}»`);
  }else{
    await lightTo(page,P.how,.96,0,cdp);await settle(page);s=await st(page);
    const want=M.fromPointer(.96,0);
    check(`${tag} · ${P.how==='touch'?'arrastrar el dedo':'el cursor'} al borde derecho → luz desde la derecha, rasante${P.reduced?' (salta, sin transición)':''}`,
      M.angle(s.light,want)<(P.how==='touch'?3:.5)&&s.words==='Luz desde la derecha, rasante'&&s.source===(P.how==='touch'?'touch':'pointer')&&s.aria.endsWith(s.words),`«${s.words}» · ${s.source}`);
  }
  check(`${tag} · la sombra cae al lado contrario (izquierda) y el punto de luz está a la derecha`,shadowX(s)<0&&parseFloat(await page.locator('#relight .lr-stage').evaluate(e=>e.style.getPropertyValue('--lr-u')))>75,`sombra x ${s.shadow.x}`);
  if(P.how==='touch')check(`${tag} · arrastrar sobre el plato no desplaza la página`,await page.evaluate(()=>scrollY)===y0,`${y0} → ${await page.evaluate(()=>scrollY)}`);
  if(P.reduced){
    await page.evaluate(()=>window.RestaurantRelight.pointAt(-.9,-.2));
    const j=await st(page);
    check(`${tag} · con movimiento reducido la luz salta al instante (sin animación)`,!j.moving&&M.angle(j.light,j.target)<.001&&j.reduced);
    await lightTo(page,'mouse',.96,0);await settle(page);s=await st(page);
  }
  let px=await pixels(page);
  check(`${tag} · PÍXELES: el lienzo es la foto de ${r.it.name} reiluminada con SU mapa y la luz del estado`,pxOk(px)&&px.id===E.start&&px.lit>.15,pxTxt(px));
  await frame(page);await page.screenshot({path:path.join(OUT,`${slug}-1-derecha.png`)});
  /* la luz al otro lado cambia el relieve (no es una foto fija) */
  if(P.how==='keyboard'){for(let i=0;i<12;i++)await page.keyboard.press('ArrowLeft')}else await lightTo(page,P.how,-.96,-.1,cdp);
  await settle(page);s=await st(page);
  const px2=await pixels(page);
  check(`${tag} · luz al otro lado: luz desde la izquierda, la sombra cambia de lado y los píxeles siguen cuadrando`,s.light.x<-.5&&/izquierda/.test(s.words)&&shadowX(s)>0&&pxOk(px2),`«${s.words}» · ${pxTxt(px2)}`);
  await frame(page);await page.screenshot({path:path.join(OUT,`${slug}-2-izquierda.png`)});

  /* «Foto original» */
  await press(page,P.how,'#relight .lr-toggle');
  await page.waitForFunction(()=>window.RestaurantRelight.state().flat,null,{timeout:4000}).catch(()=>{});
  s=await st(page);px=await pixels(page);
  const pressed=await page.locator('#relight .lr-toggle').getAttribute('aria-pressed');
  check(`${tag} · «${E.labels.flat}» enseña la foto tal cual (píxeles = foto) y se marca pulsado`,s.flat&&pressed==='true'&&pxOk(px)&&s.words===E.labels.flat,pxTxt(px));
  await press(page,P.how,'#relight .lr-toggle');
  await page.waitForFunction(()=>!window.RestaurantRelight.state().flat,null,{timeout:4000}).catch(()=>{});

  /* cambiar de plato: ficha, tira y lienzo lo siguen */
  const other=E.items[(E.items.findIndex(i=>i.id===E.start)+1)%E.items.length];
  await pick(page,P.how,other.id);await settle(page,other.id);
  r=await agree(page,E,other.id);s=r.s;px=await pixels(page);
  check(`${tag} · elegir ${other.name}${P.how==='keyboard'?' con flechas en la tira':''}: ficha, tira y PÍXELES de ese plato`,r.ok&&s.loaded===other.id&&s.hasMap&&pxOk(px),`${r.why} ${pxTxt(px)}`);
  if(P.how==='mouse'&&!P.reduced){
    /* dos cambios seguidos sin esperar: gana el último (también en la GPU) */
    const [a,b]=E.items.filter(i=>i.id!==other.id).slice(-2);
    await page.evaluate(([a,b])=>{window.RestaurantRelight.select(a);window.RestaurantRelight.select(b)},[a.id,b.id]);
    await settle(page,b.id);await sleep(400);
    r=await agree(page,E,b.id);px=await pixels(page);
    check(`${tag} · dos cambios seguidos sin esperar: gana el último (ficha, tira, textura y píxeles)`,r.ok&&r.s.loaded===b.id&&r.s.photo===r.s.image&&pxOk(px),`${a.name} → ${b.name} · ${r.why} ${pxTxt(px)}`);
  }
  await frame(page);await page.screenshot({path:path.join(OUT,`${slug}-3-otro-plato.png`)});

  /* «Ver la ficha» */
  const cur=(await st(page)).active,dish=E.items.find(i=>i.id===cur).dishId;
  /* diagnóstico: «Ver la ficha» falló alguna vez en la CI sin poder reproducirse en local; si vuelve a
     fallar, la salida dice qué adaptador había, si el plato existía y quién estaba al frente de la órbita */
  await page.evaluate(d=>{window.__vf=[];const t0=performance.now();const log=x=>window.__vf.push(Math.round(performance.now()-t0)+':'+x);
    window.addEventListener('restaurant:class6-open-dish',e=>{const el=document.querySelector(`#orbit-stage .orbit-dish[data-id="${e.detail.id}"]`);log('pide '+e.detail.id+' existe='+!!el+' frente='+(document.querySelector('#orbit-stage .orbit-dish[data-orbit-hero="1"]')?.dataset.id)+' órbita=['+[...document.querySelectorAll('.orbit-dish')].map(x=>(x.closest('#orbit-stage')?'':'fuera:')+x.dataset.id).join(',')+']'+' stage='+!!document.getElementById('orbit-stage')+' motor='+(document.documentElement.dataset.orbitalMotion||'-')+' activos='+(window.RestaurantStudioConfig?.get?.('dishes')||[]).filter(d=>d.enabled!==false).map(d=>d.id).join(','))},true);
    log('adaptador='+window.RestaurantProductDetail?.activeAdapter?.()+' plato='+d+' botón oculto='+document.querySelector('#relight .lr-open')?.hidden);
    /* y qué contesta la ficha compartida al pulsar, con las marcas de arranque de Class 06 */
    const R=document.documentElement,PD=window.RestaurantProductDetail,orig=PD.open;
    log('class6='+(R.dataset.class6||'-')+' class6Open='+(R.dataset.class6Open||'-')+' describe='+!!PD.describe?.(d));
    PD.open=function(...a){const r=orig.apply(this,a);log('open('+a[0]+')='+r+' class6Open='+(R.dataset.class6Open||'-'));PD.open=orig;return r};
    document.querySelector('#relight .lr-open')?.addEventListener('click',()=>log('clic en el botón'),{once:true,capture:true});
    let n=0;const iv=setInterval(()=>{log('frente='+(document.querySelector('#orbit-stage .orbit-dish[data-orbit-hero="1"]')?.dataset.id)+' ficha='+document.documentElement.dataset.dishDetail);if(++n>20)clearInterval(iv)},200)},dish);
  await press(page,P.how,'#relight .lr-open');
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,dish,{timeout:15000}).catch(()=>{});
  const det=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  if(!(det.open==='open'&&det.id===dish))console.log('DIAG «Ver la ficha»',tag,JSON.stringify(await page.evaluate(()=>window.__vf)));
  check(`${tag} · «${E.labels.open}» abre la ficha compartida de ESE plato`,det.open==='open'&&det.id===dish,JSON.stringify(det));
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:6000}).catch(()=>{});
  check(`${tag} · sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4 · sin mapa y sin WebGL */
if(process.env.ONLY!=='studio'){
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page),victim=E.items[1];
  await page.evaluate(([k,id])=>{const C=window.RestaurantStudioConfig,l=structuredClone(C.get(`${k}.items`));const x=l.find(i=>(i.id||i.dishId)===id);delete x.normal;C.set(`${k}.items`,l)},[KEY,victim.id]);
  await page.waitForFunction(id=>window.RestaurantRelight.state().items.find(i=>i.id===id)?.normal===false,victim.id,{timeout:8000}).catch(()=>{});
  await toRelight(page);
  await page.evaluate(id=>window.RestaurantRelight.select(id),victim.id);await settle(page,victim.id);
  await page.evaluate(()=>window.RestaurantRelight.pointAt(.95,0));await settle(page);
  let s=await st(page),px=await pixels(page);
  check('sin mapa · el plato se ve con su foto, sin relieve inventado (píxeles = foto con brillo plano), sin «demo» y avisando de la luz aproximada',
    s.loaded===victim.id&&!s.hasMap&&s.noMap&&!s.demo&&pxOk(px)&&px.lit===0,`${pxTxt(px)} · aviso ${s.noMap}`);
  check('sin mapa · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();

  const ctx2=await browser.newContext({viewport:{width:1440,height:900}});
  await ctx2.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}});
  const p2=await ctx2.newPage(),e2=await boot(p2);
  await toRelight(p2);
  const E2=await expected(p2);
  s=await st(p2);
  const css=await p2.evaluate(()=>{const sec=document.querySelector('#relight'),ph=sec.querySelector('.lr-photo'),cs=getComputedStyle(ph);return {cls:sec.classList.contains('is-css'),vis:cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0,w:ph.naturalWidth}});
  const u0=await p2.locator('#relight .lr-stage').evaluate(e=>e.style.getPropertyValue('--lr-u'));
  await lightTo(p2,'mouse',.96,0);await settle(p2);
  const s2=await st(p2),u1=await p2.locator('#relight .lr-stage').evaluate(e=>e.style.getPropertyValue('--lr-u'));
  check('sin WebGL · luz aproximada con CSS: la foto del plato se ve, el aviso lo dice y la luz sigue al cursor (punto y sombra)',
    s.mode==='css'&&css.cls&&css.vis&&css.w>0&&s.photo===s.image&&s.noMap&&s.card.id===E2.start&&/derecha/.test(s2.words)&&u0!==u1&&shadowX(s2)<0,`${JSON.stringify(css)} · --lr-u ${u0}→${u1}`);
  await frame(p2);await p2.screenshot({path:path.join(OUT,'sin-webgl.png')});
  check('sin WebGL · sin errores de JS',e2.length===0,e2.join(' | '));
  await ctx2.close();
}

/* ---------------------------------------- 5 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  const TITLE='Titular escrito en el Studio';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="relight"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="relight"]').click();
    await page.waitForSelector('#studio section.lrs-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  const slide=async(p,v)=>{await page.locator(`#studio [data-lrs-path="${KEY}.${p}"]`).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},v)};
  await openPanel();
  check('Studio · la pestaña «Luz» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="relight"]').length===1&&document.querySelector('#studio .studio-nav [data-panel="relight"]').textContent.trim()==='Luz'));
  await page.locator(`#studio [data-lrs-path="${KEY}.enabled"]`).check();
  await ready(page);
  await page.locator(`#studio [data-lrs-path="${KEY}.title"]`).fill(TITLE);
  await slide('relief',1.8);await slide('sheen',.5);await slide('light.warmth',.8);
  await page.waitForSelector('#studio details[data-lrs-item]',{timeout:8000}).catch(()=>{});
  await page.locator('#studio details[data-lrs-item]').first().evaluate(d=>{d.open=true});
  await page.locator('#studio [data-lrs-demo="0"]').uncheck();
  await page.waitForFunction(t=>{const s=window.RestaurantRelight.state();return s.title===t&&s.params.relief===1.8&&s.params.sheen===.5&&s.params.warmth===.8&&s.items[0].demo===false},TITLE,{timeout:8000}).catch(()=>{});
  let s=await st(page);
  check('Studio · titular, relieve, brillo, calidez y la marca «demo» del primer plato llegan a la página',
    s.title===TITLE&&s.params.relief===1.8&&s.params.sheen===.5&&s.params.warmth===.8&&s.items[0].demo===false,JSON.stringify({t:s.title,...s.params,demo0:s.items[0].demo}));
  const out=await page.locator(`#studio [data-lrs-path="${KEY}.relief"]`).evaluate(e=>e.closest('.lrs-field').querySelector('output').textContent);
  check('Studio · el deslizador enseña su cifra',out==='1.8',out);
  await page.locator('#studio section.lrs-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});
  /* «Ver en Luz rasante» del tercer plato */
  const third=s.items[2];
  await page.locator(`#studio details[data-lrs-item="${third.id}"]`).evaluate(d=>{d.open=true});
  await page.locator(`#studio [data-lrs-show="${third.id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantRelight.state().active===id,third.id,{timeout:15000}).catch(()=>{});
  await settle(page,third.id);
  const E=await expected(page);
  const r=await agree(page,E,third.id),px=await pixels(page);
  const foc=await page.evaluate(()=>document.activeElement?.dataset.lrDish);
  check('Studio → página · «Ver en Luz rasante» cierra el Studio, activa ese plato (ficha, foco y PÍXELES con el relieve nuevo)',r.ok&&foc===third.id&&pxOk(px),`${third.name} · foco ${foc} ${r.why} ${pxTxt(px)}`);
  await frame(page);await page.screenshot({path:path.join(OUT,'s-02-ver-en-luz-rasante.png')});
  /* Preview real */
  await openPanel();
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const frm=fh&&await fh.contentFrame();
  if(frm){
    await frm.waitForFunction(t=>window.RestaurantRelight?.state().mounted&&window.RestaurantRelight.state().title===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv=await frm.evaluate(()=>{const s=window.RestaurantRelight?.state();return {child:document.documentElement.dataset.studioPreview||'',title:s?.title||'',relief:s?.params?.relief,mode:s?.mode}});
    check('Studio → Preview real · el iframe hijo enseña la Luz rasante con el titular y el relieve nuevos',pv.child==='child'&&pv.title===TITLE&&pv.relief===1.8&&!!pv.mode,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  const savedState=await page.evaluate(()=>document.querySelector('#studio-status')?.dataset.state);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toRelight(page);
  s=await st(page);
  check('recarga tras «Guardado» · titular, relieve, brillo, calidez y marca «demo» siguen ahí',s.title===TITLE&&s.params.relief===1.8&&s.params.sheen===.5&&s.params.warmth===.8&&s.items[0].demo===false,
    `«${s.title}» · relieve ${s.params.relief} · estado ${savedState}`);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.querySelector('#relight')&&document.documentElement.dataset.relight==='off',null,{timeout:8000}).catch(()=>{});
  check('apagar desde la configuración retira la sección',await page.evaluate(()=>!document.querySelector('#relight')&&document.documentElement.dataset.relight==='off'));
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS40_RELIGHT_PASS':'CLASS40_RELIGHT_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

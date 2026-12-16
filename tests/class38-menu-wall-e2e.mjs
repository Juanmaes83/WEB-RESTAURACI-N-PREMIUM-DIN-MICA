/* CLASS 38 — MURO DE LA CARTA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: platos desde la configuración o desde la carta, orden sin vecinos
        repetidos, rotación de filas y columnas, envoltura en el borde, muelle,
        lanzamiento, velocidad, eje del gesto y lado de la etiqueta;
     2. OFF es OFF: sin sección, sin motor, sin estilos, sin descargas;
     3. ESCRITORIO con el RATÓN REAL: una sección antes de «Visita»; el muro en orden;
        encuadre (cabe en la pantalla, celdas cuadradas, sin desbordes); las segundas
        vistas sólo se piden cuando el muro se acerca; al pasar por un plato cambia su
        foto y sale la etiqueta con nombre y precio (en la última columna, a la
        izquierda); arrastrar una fila y una columna, la copia que asoma por el otro
        borde, el lanzamiento, coger otra línea mientras una se asienta; sin etiqueta
        mientras algo se mueve; clic → ficha de ESE plato; teclado (flechas mueven la
        línea y el foco va con el plato; Intro abre);
     4. MÓVIL: unas tres figuras por fila, sin etiqueta; deslizar en horizontal mueve la
        fila sin desplazar la página; deslizar en vertical desplaza la página y no mueve
        nada; un toque abre la ficha;
     5. movimiento reducido; ráfaga de cambios = UNA sección; apagar lo retira;
     6. Studio → página → Preview real → recarga tras «Guardado»; MAREA sin
        contaminación; LÚMINA reimportada intacta;
     7. si el Pedido (Class 32) está en la página, la ficha abierta desde el muro añade
        ESE plato a la bolsa (sólo en la rama de revisión, donde conviven).

   Ningún id, nombre o texto está escrito aquí: todo se lee de la configuración y de la carta.

   Uso:  node tests/class38-menu-wall-e2e.mjs [baseUrl]
         node --import ./tests/support/local-resources.mjs tests/class38-menu-wall-e2e.mjs
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class38-menu-wall');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-MENU-WALL.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class38-menu-wall-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
let COMMIT='';try{COMMIT=execSync('git rev-parse --short HEAD',{cwd:ROOT}).toString().trim()}catch{}
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.menuWall';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,t=1.5)=>Math.abs(a-b)<=t;

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'d1',name:'Uno',price:'€10',image:'uno.webp'},{id:'d2',name:'Dos',enabled:false,image:'dos.webp'},{id:'d3',name:'Tres',price:'€30'},{id:'d4',name:'Cuatro',image:'cuatro.webp'}];
  const s=M.normalize({enabled:true,items:[{id:'a',dishId:'d1',hover:'uno-b.webp'},{id:'a',dishId:'d2',image:'propia.webp'},{dishId:'d3'},{label:'Suelto',image:{ref:'project/x'},price:'€5'},{image:'sin-nombre.webp'}]},menu);
  check('modelo · sólo platos con foto y nombre (propios o de la carta); un plato apagado de la carta no presta nada; precio propio o de la carta',
    s.items.map(i=>i.id).join()==='a,plato-4'&&s.items[0].label==='Uno'&&s.items[0].price==='€10'&&s.items[0].hover.src==='uno-b.webp'&&s.items[1].dishId===''&&s.items[1].label==='Suelto'&&s.items[1].price==='€5'&&s.items[1].image.ref==='project/x',
    s.items.map(i=>`${i.id}:${i.label}:${i.price}`).join(' '));
  const all=M.normalize({enabled:true},menu);
  check('modelo · sin lista propia, el muro es la carta entera con su foto',all.items.map(i=>i.dishId).join()==='d1,d4'&&M.ready(all)&&!M.ready({...all,enabled:false})&&!M.ready(M.normalize({enabled:true},menu.slice(0,1))));
  const d=M.normalize({grid:{rows:99,cols:1},wall:{ground:'rojo',tag:'#ABCDEF'},title:'  '},[]);
  check('modelo · rejilla acotada (1–6 × 2–12), colores saneados y textos por defecto',d.grid.rows===M.MAX_ROWS&&d.grid.cols===M.MIN_COLS&&d.wall.ground===''&&d.wall.tag==='#abcdef'&&d.title===''&&M.normalize({},[]).title===M.DEFAULTS.title,JSON.stringify(d.grid));
  let ok=true;
  for(let n=3;n<=M.MAX_ITEMS;n++)for(let r=1;r<=M.MAX_ROWS;r++)for(let c=M.MIN_COLS;c<=M.MAX_COLS;c++){
    const g=M.arrange(n,r,c);
    for(let i=0;i<r;i++)for(let j=0;j<c;j++){if(g[i][j]===g[i][(j+1)%c]||(r>1&&g[i][j]===g[(i+1)%r][j]))ok=false}
  }
  check('modelo · el orden inicial no pone el mismo plato junto a sí mismo (fila, columna ni en las costuras) con 3 a 24 platos y cualquier rejilla',ok&&JSON.stringify(M.arrange(6,3,8)[0])==='[0,1,2,3,4,5,0,1]');
  const g=[[0,1,2,3],[4,5,6,7],[8,9,10,11]];
  check('modelo · rotar una fila o una columna (positivo: derecha / abajo; da la vuelta)',
    JSON.stringify(M.rotateRow(g,1,1)[1])==='[7,4,5,6]'&&JSON.stringify(M.rotateRow(g,1,-5)[1])==='[5,6,7,4]'&&M.rotateCol(g,2,1).map(r=>r[2]).join()==='10,2,6'&&JSON.stringify(M.rotateRow(g,0,0))===JSON.stringify(g));
  const p0=M.place(0,-.3,8),p7=M.place(7,.4,8),p3=M.place(3,.2,8);
  check('modelo · envoltura: la figura que sale por un borde tiene su copia en el otro',near(p0.p,-.3,1e-9)&&near(p0.clone,7.7,1e-9)&&near(p7.p,7.4,1e-9)&&near(p7.clone,-.6,1e-9)&&p3.clone===null,
    `${JSON.stringify(p0)} ${JSON.stringify(p7)} ${JSON.stringify(p3)}`);
  let x=0,v=0,n=0,done=false;while(!done&&n<400){({x,v,done}=M.spring(x,v,3,M.SETTLE,1/60));n++}
  let hx=0,hv=0,hn=0,hd=false;while(!hd&&hn<400){({x:hx,v:hv,done:hd}=M.spring(hx,hv,3,M.HOLD,1/60));hn++}
  check('modelo · muelles: llegan y se paran; el de sujetar es más rápido que el de asentar',done&&x===3&&hd&&hn<n,`asentar ${n} fotogramas · sujetar ${hn}`);
  check('modelo · lanzamiento: siempre una celda entera; la velocidad se limita',M.landing(1.3,0)===1&&M.landing(1.3,10)===4&&M.landing(0,999)===Math.round(M.THROW.max*M.THROW.t)&&M.landing(-.2,-10)===-2);
  check('modelo · velocidad de los últimos 100 ms',near(M.velocity([{t:0,x:0},{t:900,x:1},{t:950,x:1.5},{t:1000,x:2}],1000),10,1e-9)&&M.velocity([{t:0,x:0}],500)===0);
  check('modelo · el gesto empieza a más de 6 px y manda el eje dominante; la etiqueta se gira en la última columna',
    M.axisOf(4,4)===''&&M.axisOf(10,3)==='x'&&M.axisOf(-2,-9)==='y'&&M.tagSide(6,8)==='right'&&M.tagSide(7,8)==='left'&&M.tagSide(2,3.15)==='right'&&M.tagSide(3,3.15)==='left');
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.menuWall==='ready'&&window.RestaurantMenuWall?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantMenuWall.state());
const still=page=>page.waitForFunction(()=>!window.RestaurantMenuWall.state().moving,null,{timeout:8000}).catch(()=>{});
const expected=async page=>{
  const raw=await page.evaluate(k=>{
    const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
    return {cfg:C.get(k)||{},dishes:(C.get('dishes')||[]).map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta}:d)};
  },KEY);
  const s=M.normalize(raw.cfg,raw.dishes);
  return {...s,order:M.arrange(s.items.length,s.grid.rows,s.grid.cols).map(r=>r.map(i=>s.items[i].id)),raw:raw.cfg};
};
const rot=(order,axis,line,k)=>axis==='x'?M.rotateRow(order,line,k):M.rotateCol(order,line,k);
async function toWall(page){
  await page.evaluate(()=>{const s=document.querySelector('#menu-wall');scrollTo({top:scrollY+s.getBoundingClientRect().top,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantMenuWall.state().inView,null,{timeout:8000}).catch(()=>{});
  await page.evaluate(()=>Promise.race([Promise.all(document.querySelector('#menu-wall').getAnimations({subtree:true})
    .filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]));
  /* el muro entero a la vista (la cabecera fija de la página no lo tapa): si caben el
     titular y el muro bajo la barra fija, se encuadra la sección entera; si no, el muro centrado */
  await page.evaluate(()=>{const head=document.querySelector('#menu-wall .mw-head').getBoundingClientRect(),
    v=document.querySelector('#menu-wall .mw-viewport').getBoundingClientRect(),BAR=88;
    const fits=BAR+(v.bottom-head.top)<=innerHeight-8;
    scrollBy({top:fits?head.top-BAR:v.top-Math.max(0,(innerHeight-v.height)/2),behavior:'instant'})});
  await sleep(120);
}
/* el centro de la celda (r, c) en la pantalla */
const at=(s,r,c)=>({x:s.grid.left+(c+.5)*s.cell,y:s.grid.top+(r+.5)*s.cell});
/* arrastre con el ratón real: `ms` entre pasos; `hold` ms quieto antes de soltar */
async function mouseDrag(page,from,dx,dy,{steps=16,ms=16,hold=180,mid=null}={}){
  await page.mouse.move(from.x,from.y);await page.mouse.down();
  for(let i=1;i<=steps;i++){await page.mouse.move(from.x+dx*i/steps,from.y+dy*i/steps);await sleep(ms);if(mid&&i>=Math.round(steps*.5)&&i<=Math.round(steps*.8))await mid()}
  if(hold)await sleep(hold);
  await page.mouse.up();
}
const hoverUi=page=>page.evaluate(()=>{
  const h=document.querySelector('#menu-wall .mw-cell.is-hover');
  const op=s=>h?.querySelector(s)?Number(getComputedStyle(h.querySelector(s)).opacity):null;
  const t=document.querySelector('#menu-wall .mw-tag').getBoundingClientRect();
  return {front:op('.mw-front'),back:op('.mw-back'),tag:{left:t.left,right:t.right,top:t.top,bottom:t.bottom,op:Number(getComputedStyle(document.querySelector('#menu-wall .mw-tag')).opacity)},vw:innerWidth};
});

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),asked=[];
  page.on('request',r=>{if(/class38|styles-v38|assets\/menu-wall/.test(r.url()))asked.push(r.url())});
  const errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#menu-wall'),engine:!!window.RestaurantMenuWall,css:!!document.querySelector('link[href*="styles-v38"]')}));
  check('apagado · sin sección, sin motor, sin estilos y sin descargar nada del muro',!off.sec&&!off.engine&&!off.css&&asked.length===0,JSON.stringify(off)+(asked.length?` · ${asked.join(' ')}`:''));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- 3 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),hov=[];
  page.on('request',r=>{if(/assets\/depth-carousel\/dish-0\d-food|tres-cuartos/.test(r.url()))hov.push(r.url())});
  const errors=await boot(page);
  const E=await expected(page);
  await sleep(400);
  const far=await page.evaluate(()=>document.querySelector('#menu-wall').getBoundingClientRect().top-innerHeight);
  check('segundas vistas · lejos de la pantalla NO se descargan',far>500&&hov.length===0,`a ${Math.round(far)} px · ${hov.length} peticiones`);
  await toWall(page);
  let s=await st(page);
  const place=await page.evaluate(()=>{const x=document.querySelector('#menu-wall'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#menu-wall').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  check('muro · filas, columnas y orden de la configuración (sin vecinos repetidos)',s.rows===E.grid.rows&&s.cols===E.grid.cols&&JSON.stringify(s.order)===JSON.stringify(E.order),`${s.rows}×${s.cols} · ${s.order[0].join(',')}`);
  const texts=await page.evaluate(()=>({t:document.querySelector('#menu-wall .mw-title').textContent,e:document.querySelector('#menu-wall .mw-eyebrow').textContent,
    cells:document.querySelectorAll('#menu-wall .mw-cell:not(.mw-ghost)').length,
    imgs:[...document.querySelectorAll('#menu-wall .mw-cell:not(.mw-ghost) .mw-front')].map(i=>({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0}))}));
  await page.waitForFunction(()=>[...document.querySelectorAll('#menu-wall .mw-cell:not(.mw-ghost) .mw-front')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  const decoded=await page.evaluate(()=>[...document.querySelectorAll('#menu-wall .mw-cell:not(.mw-ghost) .mw-front')].filter(i=>i.naturalWidth>0).length);
  const srcOk=texts.imgs.every((im,k)=>{const id=s.order[Math.floor(k/s.cols)]?.[k%s.cols];const it=E.items.find(x=>x.id===id);return it&&im.src===(it.image.src||'')||!!it?.image.ref});
  check('textos y fotos · titular, antetítulo y una figura por hueco con la vista frontal de su plato (decodificada)',
    texts.t===E.title&&texts.e===E.eyebrow&&texts.cells===s.rows*s.cols&&srcOk&&decoded===texts.cells,`«${texts.t}» · ${texts.cells} figuras · ${decoded} decodificadas`);
  const frame=await page.evaluate(()=>{const v=document.querySelector('#menu-wall .mw-viewport').getBoundingClientRect(),c=document.querySelector('#menu-wall .mw-cell').getBoundingClientRect();
    return {vw:innerWidth,vh:innerHeight,sw:document.scrollingElement.scrollWidth,left:v.left,right:v.right,top:v.top,bottom:v.bottom,cw:c.width,ch:c.height}});
  check('encuadre · escritorio: el muro ocupa el ancho, celdas cuadradas, cabe entero en la pantalla y la página no desborda',
    near(frame.left,0,1)&&near(frame.right,frame.vw,1)&&near(frame.cw,frame.ch,.5)&&near(s.cell*s.cols,frame.vw,1)&&frame.top>=0&&frame.bottom<=frame.vh&&frame.sw<=frame.vw,
    `celda ${frame.cw.toFixed(1)}×${frame.ch.toFixed(1)} · muro ${Math.round(frame.top)}–${Math.round(frame.bottom)} de ${frame.vh} · ancho ${frame.sw}/${frame.vw}`);
  await page.waitForFunction(n=>window.RestaurantMenuWall.state().hoverLoaded.length===n,E.items.filter(i=>i.hover).length,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('segundas vistas · al acercarse el muro se piden todas (una vez por plato)',s.hoverLoaded.length===E.items.filter(i=>i.hover).length&&hov.length===s.hoverLoaded.length,`${s.hoverLoaded.length} vistas · ${hov.length} peticiones`);
  await page.screenshot({path:path.join(OUT,'d-01-muro.png')});

  /* pasar el ratón: segunda vista y etiqueta con nombre y precio */
  const r1=1,c1=2,id1=s.order[r1][c1],it1=E.items.find(i=>i.id===id1);
  await page.mouse.move(...Object.values(at(s,r1,c1)),{steps:6});
  await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('#menu-wall .mw-tag')).opacity)>.99,null,{timeout:3000}).catch(()=>{});
  await sleep(200);
  s=await st(page);let ui=await hoverUi(page);
  check('ratón real · al pasar: cambia a la segunda vista y la etiqueta dice nombre y precio de ESE plato, a su derecha',
    s.hover?.id===id1&&s.hover.name===it1.label&&s.hover.price===it1.price&&s.hover.side==='right'&&ui.back===1&&ui.front===0&&ui.tag.op>.99&&ui.tag.left>=at(s,r1,c1).x,
    `${s.hover?.id} · «${s.hover?.name}» ${s.hover?.price} · ${s.hover?.side} · vistas ${ui.front}/${ui.back}`);
  await page.screenshot({path:path.join(OUT,'d-02-etiqueta.png')});
  const cl=Math.ceil(s.visible)-1;
  await page.mouse.move(...Object.values(at(s,0,cl)),{steps:8});await sleep(260);
  s=await st(page);ui=await hoverUi(page);
  check('ratón real · en la última columna la etiqueta va a la izquierda y no se sale de la pantalla',s.hover?.c===cl&&s.hover.side==='left'&&ui.tag.left>=0&&ui.tag.right<=ui.vw&&ui.tag.right<=at(s,0,cl).x,
    `columna ${s.hover?.c} · ${s.hover?.side} · etiqueta ${Math.round(ui.tag.left)}–${Math.round(ui.tag.right)}`);

  /* arrastrar una fila dos celdas, despacio: la fila da la vuelta y el resto no cambia */
  let o0=(await st(page)).order;
  const mids=[];
  await mouseDrag(page,at(s,1,3),2*s.cell,6,{steps:20,ms:18,hold:200,mid:async()=>{mids.push(await page.evaluate(()=>{
    const s=window.RestaurantMenuWall.state();
    /* lo que se ve de la fila 1: sus figuras y las copias encendidas, en coordenadas del muro */
    const els=[...document.querySelectorAll('#menu-wall .mw-cell[data-mw-row="1"]:not(.mw-ghost), #menu-wall .mw-ghost.is-on')]
      .map(n=>{const r=n.getBoundingClientRect();return {id:n.dataset.mwItem,l:r.left-s.grid.left,ghost:n.classList.contains('mw-ghost')}}).sort((a,b)=>a.l-b.l);
    const W=s.cell*s.cols,vis=els.filter(e=>e.l+s.cell>0&&e.l<W);
    const gaps=vis.slice(1).map((e,i)=>e.l-vis[i].l);
    const left=vis[0],right=vis[vis.length-1];
    return {moving:s.moving,held:s.motion?.held,axis:s.motion?.axis,x:s.motion?.x,hover:s.hover,
      tag:Number(getComputedStyle(document.querySelector('#menu-wall .mw-tag')).opacity),cell:s.cell,W,
      first:left.l,last:right.l,gaps:gaps.map(g=>Math.round(g)),ghost:vis.some(e=>e.ghost),
      /* el plato que sale por un borde es el que entra por el otro */
      seam:(left.l<0&&right.l+s.cell>W)?els.filter(e=>e.id===left.id).length>1||els.filter(e=>e.id===right.id).length>1:true}}));
    await page.screenshot({path:path.join(OUT,'d-03-arrastre.png')})}});
  /* varias muestras: se usa la primera que cae entre dos celdas (si el arrastre va con retraso, una sola muestra puede caer justo en el borde) */
  const gm=mids.find(m=>m.moving&&Math.abs(m.x%1)>.1&&Math.abs(m.x%1)<.9)||mids[0];
  check('arrastre · mientras se sujeta: la fila se mueve sin etiqueta ni segunda vista y da la vuelta sin huecos (lo que sale por la derecha entra por la izquierda)',
    gm?.moving&&gm.held&&gm.axis==='x'&&!gm.hover&&gm.tag<.05&&gm.ghost&&gm.first<=0.5&&gm.last+gm.cell>=gm.W-.5&&gm.gaps.every(g=>Math.abs(g-gm.cell)<=1.5)&&gm.seam&&Math.abs(gm.x%1)>.05,
    gm?`desplazada ${gm.x.toFixed(2)} celdas · de ${Math.round(gm.first)} a ${Math.round(gm.last+gm.cell)} px de ${Math.round(gm.W)} · saltos ${[...new Set(gm.gaps)].join('/')} px · copia ${gm.ghost}`:'sin muestra');
  await still(page);s=await st(page);
  check('arrastre · fila: al soltar despacio aterriza dos celdas más allá; las demás filas no cambian',JSON.stringify(s.order)===JSON.stringify(rot(o0,'x',1,2)),`${o0[1].join(',')} → ${s.order[1].join(',')}`);
  /* columna, hacia arriba */
  o0=s.order;
  await mouseDrag(page,at(s,2,5),4,-1*s.cell,{steps:14,ms:18,hold:200});
  await still(page);s=await st(page);
  check('arrastre · columna: hacia arriba una celda',JSON.stringify(s.order)===JSON.stringify(rot(o0,'y',5,-1)),`${o0.map(r=>r[5]).join(',')} → ${s.order.map(r=>r[5]).join(',')}`);
  /* lanzamiento: menos de una celda deprisa → varias celdas */
  o0=s.order;
  let thrown=null;
  await mouseDrag(page,at(s,0,2),-.9*s.cell,2,{steps:5,ms:12,hold:0});
  thrown=(await st(page)).motion;
  await still(page);s=await st(page);
  const k=thrown?Math.round(thrown.target):0;
  check('lanzamiento · un gesto rápido de menos de una celda viaja varias y aterriza en una celda entera',thrown&&!thrown.held&&k<=-2&&JSON.stringify(s.order)===JSON.stringify(rot(o0,'x',0,k)),
    `velocidad ${thrown?.thrown?.toFixed(1)} celdas/s → ${k} celdas`);
  /* coger una columna mientras la fila se asienta: la fila queda primero en su sitio */
  o0=s.order;
  await mouseDrag(page,at(s,2,1),1.2*s.cell,0,{steps:4,ms:10,hold:0});
  const t2=(await st(page)).motion;const kr=t2?Math.round(t2.target):0;
  await mouseDrag(page,at(s,0,6),0,1*s.cell,{steps:12,ms:16,hold:200});
  await still(page);s=await st(page);
  check('otro eje · coger una columna mientras una fila se asienta deja la fila en su celda y luego mueve la columna',
    t2&&kr!==0&&JSON.stringify(s.order)===JSON.stringify(rot(rot(o0,'x',2,kr),'y',6,1)),`fila 2 → ${kr} · columna 6 → +1`);
  /* clic sin arrastre → la ficha de ESE plato */
  await page.mouse.move(at(s,1,4).x,at(s,1,4).y);await sleep(150);
  s=await st(page);
  const cid=s.order[1][4],cit=E.items.find(i=>i.id===cid);
  await page.mouse.click(at(s,1,4).x,at(s,1,4).y);
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,cit.dishId,{timeout:15000}).catch(()=>{});
  const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id,moving:window.RestaurantMenuWall.state().moving,trace:document.documentElement.dataset.class6OpenTrace||null}));
  check('clic · sin arrastrar abre la ficha compartida de ESE plato (y no mueve nada)',opened.open==='open'&&opened.id===cit.dishId&&!opened.moving,JSON.stringify(opened));
  await page.screenshot({path:path.join(OUT,'d-04-ficha.png')});
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:5000}).catch(()=>{});
  /* tras un arrastre, el clic no abre la ficha */
  await mouseDrag(page,at(s,1,1),1*s.cell,0,{steps:10,ms:16,hold:200});await still(page);await sleep(200);
  const after=await page.evaluate(()=>document.documentElement.dataset.dishDetail||'');
  check('arrastre · soltar después de arrastrar NO abre la ficha',after!=='open',after);

  /* teclado: las flechas mueven la línea de la figura enfocada y el foco va con el plato */
  s=await st(page);o0=s.order;
  const kid=s.order[0][3];
  await page.locator('#menu-wall .mw-cell[data-mw-row="0"][data-mw-col="3"]').focus();
  await page.keyboard.press('ArrowRight');await still(page);
  let f=await page.evaluate(()=>({id:document.activeElement?.dataset.mwItem,r:document.activeElement?.dataset.mwRow,c:document.activeElement?.dataset.mwCol}));
  s=await st(page);
  const okR=JSON.stringify(s.order)===JSON.stringify(rot(o0,'x',0,1))&&f.id===kid&&f.r==='0'&&f.c==='4';
  await page.keyboard.press('ArrowDown');await still(page);
  const f2=await page.evaluate(()=>({id:document.activeElement?.dataset.mwItem,r:document.activeElement?.dataset.mwRow,c:document.activeElement?.dataset.mwCol}));
  const s2=await st(page);
  check('teclado · → mueve la fila y ↓ la columna de la figura enfocada; el foco va con el plato',
    okR&&JSON.stringify(s2.order)===JSON.stringify(rot(rot(o0,'x',0,1),'y',4,1))&&f2.id===kid&&f2.r==='1'&&f2.c==='4',`${JSON.stringify(f)} → ${JSON.stringify(f2)}`);
  await page.keyboard.press('Enter');
  const kdish=E.items.find(i=>i.id===kid).dishId;
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,kdish,{timeout:15000}).catch(()=>{});
  const ko=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('teclado · Intro abre la ficha de ese plato',ko.open==='open'&&ko.id===kdish,JSON.stringify(ko));
  await page.keyboard.press('Escape');
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 4 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  await toWall(page);
  let s=await st(page);
  const lay=await page.evaluate(()=>{const v=document.querySelector('#menu-wall .mw-viewport').getBoundingClientRect();
    return {sw:document.scrollingElement.scrollWidth,cw:innerWidth,vh:innerHeight,top:v.top,bottom:v.bottom,tag:getComputedStyle(document.querySelector('#menu-wall .mw-tag')).display}});
  check('móvil · encuadre: unas tres figuras por fila, el muro entero a la vista, sin desbordar la página; aviso táctil y sin etiqueta',
    s.coarse&&s.visible>=3&&s.visible<3.5&&lay.sw<=lay.cw&&lay.top>=0&&lay.bottom<=lay.vh&&s.hint===E.hint.touch&&lay.tag==='none',
    `${s.visible.toFixed(2)} por fila · celda ${Math.round(s.cell)} px · muro ${Math.round(lay.top)}–${Math.round(lay.bottom)} · ancho ${lay.sw}/${lay.cw}`);
  await page.screenshot({path:path.join(OUT,'m-01-muro.png')});
  const cdp=await ctx.newCDPSession(page);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  const swipe=async(from,dx,dy,n=14)=>{await touch('touchStart',from.x,from.y);
    for(let i=1;i<=n;i++){await touch('touchMove',from.x+dx*i/n,from.y+dy*i/n);await sleep(18)}
    await sleep(160);await touch('touchEnd');await sleep(200)};
  /* deslizar en horizontal: la fila se mueve, la página no */
  let o0=s.order;const y0=await page.evaluate(()=>scrollY);
  await swipe(at(s,1,1),-2*s.cell,4);await still(page);
  s=await st(page);const y1=await page.evaluate(()=>scrollY);
  check('móvil · deslizar una fila la mueve (da la vuelta) y la página no se desplaza',JSON.stringify(s.order)===JSON.stringify(rot(o0,'x',1,-2))&&y1===y0,`${o0[1].slice(0,4).join(',')} → ${s.order[1].slice(0,4).join(',')} · scroll ${y0}→${y1}`);
  await page.screenshot({path:path.join(OUT,'m-02-fila.png')});
  /* deslizar en vertical sobre el muro: la página se desplaza y nada se mueve */
  o0=s.order;
  await swipe(at(s,2,1),0,-200,10);await sleep(400);
  s=await st(page);const y2=await page.evaluate(()=>scrollY);
  check('móvil · deslizar en vertical sobre el muro desplaza la página y no mueve ninguna columna',y2>y1+60&&JSON.stringify(s.order)===JSON.stringify(o0)&&!s.moving,`scroll ${y1}→${y2}`);
  await toWall(page);s=await st(page);
  const tid=s.order[0][1],tdish=E.items.find(i=>i.id===tid).dishId;
  await page.touchscreen.tap(...Object.values(at(s,0,1)));
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,tdish,{timeout:15000}).catch(()=>{});
  const to=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id,hover:window.RestaurantMenuWall.state().hover}));
  check('móvil · un toque abre la ficha de ESE plato, sin etiqueta',to.open==='open'&&to.id===tdish&&!to.hover,JSON.stringify(to));
  await page.screenshot({path:path.join(OUT,'m-03-ficha.png')});
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await toWall(page);
  const s0=await st(page);
  const r=await page.evaluate(async()=>{
    const W=window.RestaurantMenuWall;W.shift('x',0,1);
    const moving=W.state().moving;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return {moving,after:W.state().moving,order:W.state().order,reduced:W.state().reduced,
      d:getComputedStyle(document.querySelector('#menu-wall .mw-front')).transitionDuration};
  });
  check('movimiento reducido · la línea salta a su celda sin animar y la foto cambia sin transición',r.reduced&&!r.moving&&!r.after&&JSON.stringify(r.order)===JSON.stringify(M.rotateRow(s0.order,0,1))&&parseFloat(r.d)<.01,JSON.stringify({moving:r.moving,d:r.d}));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await page.waitForFunction(()=>window.RestaurantMenuWall.state().title==='Titular 11',null,{timeout:5000}).catch(()=>{});
  await sleep(300);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#menu-wall').length,t:document.querySelector('#menu-wall .mw-title').textContent,cells:document.querySelectorAll('#menu-wall .mw-cell:not(.mw-ghost)').length,s:window.RestaurantMenuWall.state()}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular y un solo muro',storm.n===1&&storm.t==='Titular 11'&&storm.cells===storm.s.rows*storm.s.cols,`${storm.n} · «${storm.t}» · ${storm.cells}`);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.querySelector('#menu-wall'),null,{timeout:5000}).catch(()=>{});
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#menu-wall').length,flag:document.documentElement.dataset.menuWall}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 6 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const TITLE='Titular escrito en el Studio',NAME='Plato renombrado en el Studio';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="menuWall"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="menuWall"]').click();
    await page.waitForSelector('#studio section.mws-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  await openPanel();
  check('Studio · la pestaña «Muro» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="menuWall"]').length===1));
  await page.locator(`#studio [data-mws-path="${KEY}.enabled"]`).check();
  await ready(page);
  const E=await expected(page),it=E.items[0];
  await page.locator(`#studio [data-mws-path="${KEY}.title"]`).fill(TITLE);
  const card=page.locator(`#studio details[data-mws-item="${it.id}"]`);
  await card.locator('summary').click();
  const nameIn=card.locator('[data-mws-item-field="0:label"]');
  await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  const rowsIn=page.locator(`#studio [data-mws-path="${KEY}.grid.rows"]`);
  await rowsIn.fill('2');await rowsIn.dispatchEvent('change');
  await page.locator(`#studio [data-mws-path="${KEY}.showPrice"]`).uncheck();
  await page.waitForFunction(([t,n])=>{const s=window.RestaurantMenuWall.state();return s.title===t&&s.items[0].label===n&&s.rows===2&&!s.showPrice},[TITLE,NAME],{timeout:8000}).catch(()=>{});
  let s=await st(page);
  check('Studio · titular, nombre de un plato, filas y «precio en la etiqueta» llegan a la página',s.title===TITLE&&s.items[0].label===NAME&&s.rows===2&&s.order.length===2&&!s.showPrice,
    `«${s.title}» · «${s.items[0].label}» · ${s.rows} filas · precio ${s.showPrice}`);
  /* segunda vista subida aquí (generada en la página desde la vista frontal, girada) */
  const png=await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();
    const c=document.createElement('canvas');c.width=c.height=480;const g=c.getContext('2d');g.translate(240,240);g.rotate(Math.PI/2);g.drawImage(i,-240,-240,480,480);
    return c.toDataURL('image/png').split(',')[1]},s.items[0].image);
  await card.locator('[data-mws-upload="0:hover"]').setInputFiles({name:'segunda.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(k=>String(window.RestaurantStudioConfig.get(`${k}.items`)[0].hover?.ref||'').startsWith('project/menu-wall/'),KEY,{timeout:10000}).catch(()=>{});
  const ref=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`)[0].hover?.ref||'',KEY);
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantMenuWall.state().items[0].hover),null,{timeout:10000}).catch(()=>{});
  s=await st(page);
  check('Studio · segunda vista subida a la Media Library del proyecto y servida al muro',ref.startsWith('project/menu-wall/')&&/^blob:|^data:/.test(s.items[0].hover),`${ref} · ${s.items[0].hover.slice(0,20)}…`);
  await page.locator('#studio section.mws-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});
  /* «Ver en el muro»: el Studio se cierra y el muro señala ese plato */
  const showId=E.items[2].id;
  const showCard=page.locator(`#studio details[data-mws-item="${showId}"]`);
  if(!await showCard.evaluate(d=>d.open))await showCard.locator('summary').click();
  await showCard.locator(`[data-mws-show="${showId}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantMenuWall.state().hover?.id===id,showId,{timeout:15000}).catch(()=>{});
  s=await st(page);
  const foc=await page.evaluate(()=>document.activeElement?.dataset.mwItem);
  check('Studio → página · «Ver en el muro» cierra el Studio y señala ese plato (foco y etiqueta)',s.hover?.id===showId&&foc===showId,`${s.hover?.id} · foco ${foc}`);
  await page.screenshot({path:path.join(OUT,'s-02-ver-en-el-muro.png')});
  /* Preview real */
  await openPanel();
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(t=>window.RestaurantMenuWall?.state().mounted&&window.RestaurantMenuWall.state().title===t,TITLE,{timeout:30000}).catch(()=>{});
    const pv=await fr.evaluate(()=>{const s=window.RestaurantMenuWall?.state();return {child:document.documentElement.dataset.studioPreview||'',title:s?.title||'',rows:s?.rows||0,name:s?.items?.[0]?.label||''}});
    check('Studio → Preview real · el iframe hijo enseña el muro con el titular, el nombre y las filas nuevas',pv.child==='child'&&pv.title===TITLE&&pv.name===NAME&&pv.rows===2,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();

  /* recarga cuando el propio Studio declara «Guardado» */
  await page.waitForFunction(()=>document.querySelector('#studio-status')?.dataset.state==='saved',null,{timeout:20000}).catch(()=>{});
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toWall(page);
  await page.waitForFunction(()=>/^blob:|^data:/.test(window.RestaurantMenuWall.state().items[0].hover),null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('recarga tras «Guardado» · titular, nombre, filas, precio oculto y segunda vista subida siguen ahí',
    s.title===TITLE&&s.items[0].label===NAME&&s.rows===2&&!s.showPrice&&/^blob:|^data:/.test(s.items[0].hover),`«${s.title}» · ${s.rows} filas · ${s.items[0].hover.slice(0,12)}…`);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class38-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  const mc=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.menuWall;
  await page.waitForFunction(t=>window.RestaurantMenuWall?.state().mounted&&window.RestaurantMenuWall.state().title===t,mc.title,{timeout:15000}).catch(()=>{});
  await toWall(page);
  const EM=await expected(page);
  await page.waitForFunction(n=>window.RestaurantMenuWall.state().hoverLoaded.length>=n,EM.items.length,{timeout:15000}).catch(()=>{});
  let ms=await st(page);
  const bg=await page.evaluate(()=>getComputedStyle(document.querySelector('#menu-wall')).backgroundColor);
  const hex=c=>'#'+c.match(/\d+/g).slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');
  check('MAREA · sus seis platos, su orden, sus textos, su fondo de arena y sus segundas vistas',
    ms.items.map(i=>i.id).join()===EM.items.map(i=>i.id).join()&&JSON.stringify(ms.order)===JSON.stringify(EM.order)&&ms.title===mc.title&&hex(bg)===mc.wall.ground&&
    ms.items.every((i,k)=>i.hover.endsWith(mc.items[k].hover))&&ms.hoverLoaded.length===EM.items.length,
    `${ms.items.map(i=>i.label).join(' / ')} · «${ms.title}» · ${hex(bg)}`);
  check('MAREA · precios de la carta en la etiqueta y nada de LÚMINA',
    ms.items.every(i=>i.price&&i.price===EM.items.find(x=>x.id===i.id).price)&&!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).match(new RegExp(`${NAME}|${TITLE}|depth-carousel|lumina`)),
    ms.items.map(i=>i.price).join(' '));
  const mid=ms.order[1][3],mit=EM.items.find(i=>i.id===mid);
  await page.mouse.move(...Object.values(at(ms,1,3)),{steps:6});await sleep(300);
  ms=await st(page);const mui=await hoverUi(page);
  check('MAREA · al pasar: la vista a tres cuartos y la etiqueta con su nombre y precio',ms.hover?.id===mid&&ms.hover.name===mit.label&&ms.hover.price===mit.price&&mui.back===1,`${ms.hover?.name} ${ms.hover?.price}`);
  await page.screenshot({path:path.join(OUT,'s-03-marea.png')});
  /* el Pedido (Class 32), si convive en esta rama: se publica ANTES de abrir la ficha,
     como lo tendría el restaurante, para que la ficha monte su bloque «Añadir» */
  const hasOrder=await page.evaluate(()=>typeof window.RestaurantProgressiveRuntime?.loadOrder==='function');
  if(hasOrder){
    await page.evaluate(async()=>{window.RestaurantStudioConfig.set('modules.order.enabled',true);await window.RestaurantProgressiveRuntime.loadOrder()});
    await page.waitForFunction(()=>!!window.RestaurantOrder?.state?.().enabled,null,{timeout:10000}).catch(()=>{});
  }
  await page.mouse.click(...Object.values(at(ms,1,3)));
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,mit.dishId,{timeout:15000}).catch(()=>{});
  const mo=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('MAREA · el clic abre la ficha de ese plato de MAREA',mo.open==='open'&&mo.id===mit.dishId,JSON.stringify(mo));
  /* la ficha no queda a medias: el preset trae la historia y la elaboración de cada plato */
  const mtx=await page.evaluate(id=>{const t=window.RestaurantStudioConfig.get('i18n')?.es?.dishes?.[id]||{};
    const txt=sel=>(document.querySelector(sel)?.textContent||'').trim();
    return {story:!!t.story&&!!t.elaboration&&!!t.note,shown:txt('#class6-story-text'),elab:txt('#class6-elaboration-text')};},mit.dishId);
  check('MAREA · la ficha abierta desde el muro trae su historia, elaboración y nota (no secciones vacías)',mtx.story&&mtx.shown.length>20&&mtx.elab.length>20,mtx.shown.slice(0,60));
  await page.screenshot({path:path.join(OUT,'s-04-marea-ficha.png')});
  /* la ficha abierta desde el muro añade ESE plato a la bolsa */
  if(hasOrder){
    const ADD='[data-order-block]:not([hidden]) [data-order-add]';
    await page.waitForFunction(sel=>!!document.querySelector(sel),ADD,{timeout:10000}).catch(()=>{});
    const lines=()=>page.evaluate(()=>(window.RestaurantOrder.state().lines||[]).map(l=>`${l.dishId}×${l.qty}`));
    const before=await lines();
    const add=page.locator(ADD).first();
    const vis=await add.isVisible().catch(()=>false);
    if(vis)await add.click();
    await page.waitForFunction(n=>(window.RestaurantOrder.state().count||0)>n,before.length,{timeout:5000}).catch(()=>{});
    const after=await lines();
    check('Pedido · desde la ficha abierta en el muro se añade ESE plato a la bolsa',vis&&after.some(l=>l.startsWith(mit.dishId+'×'))&&after.join()!==before.join(),
      `botón ${vis} · bolsa ${before.join(',')||'vacía'} → ${after.join(',')}`);
    await page.screenshot({path:path.join(OUT,'s-05-pedido.png')});
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:5000}).catch(()=>{});
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await page.waitForFunction(t=>window.RestaurantMenuWall?.state().title===t,TITLE,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('LÚMINA reimportada · conserva su titular, su plato renombrado, sus filas y su segunda vista subida',s.title===TITLE&&s.items[0].label===NAME&&s.rows===2&&!!s.items[0].hover);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({mode:MODE,commit:COMMIT,passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} · modo: ${MODE} · commit ${COMMIT} ${passed===checks.length?'CLASS38_MENU_WALL_PASS':'CLASS38_MENU_WALL_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

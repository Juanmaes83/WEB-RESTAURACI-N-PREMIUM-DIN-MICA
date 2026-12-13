/* CLASS 35 — ARMA TU PLATO · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: grupos y platos desde la carta (foto recortada si la hay), elección por
        grupo (opcional = se puede vaciar), sitios en la bandeja, caja (añadir, quitar,
        al azar, recuento), precios de la carta y total «a consultar»;
     2. OFF es OFF: sin sección, sin motor, sin estilos;
     3. MENÚ: los grupos y platos son los de la configuración y la carta; un clic REAL en
        otro plato lo hace volar a su sitio (cambian los píxeles), el pie y el total
        cambian; grupo opcional «Sin»; clic en la bandeja → ficha de ESE plato, flechas,
        «Ver la ficha», Escape; teclado; Pedido (Class 32): añade el menú plato a plato;
     4. CAJA: cada clic llena el siguiente hueco volando; quitar; al azar; vaciar;
        recuento y total; con el Pedido, sólo se pide llena y entra lo que hay dentro;
     5. móvil (bandeja arriba, platos debajo, tocar cambia y abre la ficha debajo);
        movimiento reducido (sin vuelos);
     6. ráfaga de cambios = UNA sección; apagar lo retira;
     7. Studio → página → Preview real → recarga; MAREA sin contaminación; LÚMINA intacta.

   Ningún id de grupo, plato, foto o texto está escrito aquí: todo se lee de la
   configuración y de la carta.

   Uso:  node tests/class35-composer-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class35-composer');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-COMPOSER.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class35-composer-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.composer';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'a',name:'A',meta:'ma',price:'€10',image:'a.jpg'},{id:'b',name:'B',image:'b.jpg',enabled:false,price:'€5'},
    {id:'c',name:'C',price:'12,50 €',image:'c.jpg',depthCarousel:{asset:'c-cut.webp'}},{id:'d',name:'D',price:'€3'},{id:'e',name:'E',price:'consultar',image:'e.jpg',cutout:'e-cut.png'}];
  const s=M.normalize({enabled:true,groups:[
    {id:'g1',label:'Uno',options:[{id:'x',dishId:'a'},{id:'y',dishId:'b'},{id:'z',dishId:'c'},{dishId:'zz'}]},
    {id:'g1',label:'Dos',optional:true,options:[{id:'w',dishId:'e',label:'Mi nombre',image:{ref:'r'}}]},
    {id:'g3',label:'Vacío',options:[{dishId:'d'}]}]},menu);
  check('modelo · grupos con los platos de la carta que existen, encendidos y con foto (la recortada si la hay)',
    s.groups.length===2&&s.groups[0].options.map(o=>o.id).join()==='x,z'&&s.groups[0].options[1].image.src==='c-cut.webp'&&s.groups[0].options[0].image.src==='a.jpg',
    s.groups.map(g=>`${g.id}:${g.options.map(o=>o.id)}`).join(' '));
  check('modelo · ids de grupo únicos, nombre y foto propios, precio de la carta',
    s.groups[1].id!==s.groups[0].id&&s.groups[1].options[0].label==='Mi nombre'&&s.groups[1].options[0].image.ref==='r'&&s.groups[1].options[0].price==='consultar'&&s.groups[0].options[1].value===12.5,
    `${s.groups[1].id} · ${s.groups[0].options[1].value}`);
  let p=M.initialPicks(s);
  const p1=M.choose(s,p,'g1','z'),p2=M.choose(s,p1,'g1','z'),p3=M.choose(s,p,s.groups[1].id,'w'),p4=M.choose(s,p,'g1','nada');
  check('modelo · empieza con el primero de cada grupo; elegir cambia; repetir en un grupo opcional lo vacía, en uno obligatorio no',
    p.g1==='x'&&p[s.groups[1].id]==='w'&&p1.g1==='z'&&p2.g1==='z'&&p3[s.groups[1].id]===''&&p4.g1==='x'&&M.initialPicks(s,p3)[s.groups[1].id]===''&&M.initialPicks(s,p1).g1==='z',
    JSON.stringify({p,p3}));
  check('modelo · total de la carta; un precio que no se entiende deja el total «a consultar»',
    M.total([{value:10},{value:12.5,n:2}])===35&&M.total([{value:10},{value:null}])===null&&M.parsePrice('1.250,00 €')===1250&&M.parsePrice('€28')===28&&M.parsePrice('12.5')===12.5&&M.parsePrice('a consultar')===null);
  const lay=[1,2,3,4].map(n=>M.layout(n));
  check('modelo · cada grupo tiene su sitio en la bandeja, dentro de ella y sin repetir',
    lay.every((l,i)=>l.length===i+1&&l.every(q=>q.x-q.s/2>=-.01&&q.x+q.s/2<=1.01&&q.y-q.s/2>=-.01&&q.y+q.s/2<=1.01)&&new Set(l.map(q=>`${q.x},${q.y}`)).size===l.length));
  check('modelo · hace falta algo que elegir: dos grupos, o un grupo con dos platos; la caja, dos platos',
    M.ready(s)&&!M.ready(M.normalize({enabled:true,groups:[{options:[{dishId:'a'}]}]},menu))&&M.ready(M.normalize({enabled:true,groups:[{options:[{dishId:'a'},{dishId:'c'}]}]},menu))
    &&M.ready(M.normalize({enabled:true,mode:'box'},menu))&&!M.ready(M.normalize({enabled:true,mode:'box',box:{fromMenu:1}},menu))&&!M.ready({...s,enabled:false}));
  const b=M.normalize({enabled:true,mode:'box',box:{size:40,columns:1}},menu);
  let f=[];f=M.boxAdd(f,'a',3);f=M.boxAdd(f,'c',3);f=M.boxAdd(f,'a',3);const full=M.boxAdd(f,'e',3);
  const rnd=M.boxRandom(['c'],['a','c','e'],4,()=>.99);
  check('modelo · caja: llena hasta el último hueco, quita por hueco, rellena al azar, cuenta por plato y sanea',
    b.box.size===12&&b.box.columns===2&&b.box.items.map(i=>i.id).join()==='a,c,e'&&full.join()==='a,c,a'&&M.boxRemove(full,1).join()==='a,a'
    &&rnd.join()==='c,e,e,e'&&M.boxCounts(['e','a','a'],b.box.items).map(x=>`${x.item.id}${x.n}`).join()==='a2,e1'&&M.sanitizeFill(['a','q','c','a'],b.box.items,2).join()==='a,c',
    `${full} · ${rnd}`);
  /* la caja no hereda los textos del menú por defecto; lo escrito a mano se respeta */
  const bt=M.normalize({enabled:true,mode:'box',labels:{total:'Tu menú',add:'Añadir el menú al pedido'},title:'Arma tu menú',lead:'Elige un entrante, un principal y el postre. Cada plato se sienta en la bandeja; tócalo para ver su ficha.'},menu),
    bm=M.normalize({enabled:true,mode:'menu',labels:{total:'Tu menú'},title:'Arma tu menú',lead:'Elige un entrante, un principal y el postre. Cada plato se sienta en la bandeja; tócalo para ver su ficha.'},menu),
    bo=M.normalize({enabled:true,mode:'box',title:'Tu surtido',lead:'Seis bombones.'},menu),be=M.normalize({enabled:true,mode:'box',lead:''},menu);
  check('modelo · modo caja: titular y entradilla propios en vez de los del menú; lo escrito a mano no se toca',
    bt.title==='Arma tu caja'&&/llenar la caja/.test(bt.lead)&&bt.labels.total==='Tu caja'&&bt.labels.add==='Añadir la caja al pedido'
    &&bm.title==='Arma tu menú'&&/entrante/.test(bm.lead)&&bm.labels.total==='Tu menú'
    &&bo.title==='Tu surtido'&&bo.lead==='Seis bombones.'&&be.lead==='',`${bt.title} · ${bt.lead}`);
  const cr=v=>M.normalize({enabled:true,mode:'box',box:{cellRatio:v}},menu).box.cellRatio;
  check('modelo · forma de los huecos: número, «4/3», «2:1»; fuera de rango se acota; lo que no se entiende, cuadrado',
    cr(2)===2&&cr('4/3')===1.33&&cr('2:1')===2&&cr('0,75')===.75&&cr(9)===3&&cr(.1)===.5&&cr('ancho')===1&&cr(undefined)===1,
    [2,'4/3','2:1','0,75',9,.1,'ancho'].map(cr).join());
  const r=M.normalize({enabled:true,mode:'nada',stage:{crop:'cuadrado',rim:'rojo'},box:{size:1}},menu);
  check('modelo · rangos sanos: modo, recorte y colores válidos, caja de 2 a 12',r.mode==='menu'&&r.stage.crop==='none'&&r.stage.rim==='#c9a55c'&&r.box.size===2);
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
const ready=(page,mode)=>page.waitForFunction(m=>document.documentElement.dataset.composer==='ready'&&window.RestaurantComposer?.state().mounted
  &&(!m||window.RestaurantComposer.state().mode===m),mode||'',{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantComposer.state());
const landed=page=>page.waitForFunction(()=>!document.querySelector('.cp-fly')&&!document.querySelector('#composer .is-arriving'),null,{timeout:5000}).catch(()=>{});
async function toStage(page){
  await page.evaluate(()=>document.querySelector('#composer .cp-stage').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>[...document.querySelectorAll('#composer img')].every(i=>i.complete),null,{timeout:30000}).catch(()=>{});
  await sleep(400);
  return page.evaluate(()=>{const r=document.querySelector('#composer .cp-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
}
/* la configuración y la carta, leídas sin el motor (nombres en el idioma de la página) */
const expected=page=>page.evaluate(k=>{
  const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
  const dishes=C.get('dishes').filter(d=>d.enabled!==false);
  const dish=id=>{const d=dishes.find(x=>x.id===id);return d?{id:d.id,name:tr[d.id]?.name||d.name,price:d.price,image:d.cutout||d.depthCarousel?.asset||d.image}:null};
  const cfg=C.get(k)||{};
  return {
    groups:(cfg.groups||[]).map(g=>({id:g.id,label:g.label,optional:!!g.optional,options:(g.options||[]).map(o=>({...dish(o.dishId),id:o.id,dishId:o.dishId,image:o.image?.src||dish(o.dishId)?.image}))})),
    box:{size:cfg.box?.size,items:(cfg.box?.items?.length?cfg.box.items.map(it=>({...dish(it.dishId),id:it.id,dishId:it.dishId,image:it.image?.src||dish(it.dishId)?.image}))
      :dishes.slice(0,cfg.box?.fromMenu??8).map(d=>({...dish(d.id),dishId:d.id})))},
    labels:cfg.labels||{},title:cfg.title
  };
},KEY);
const fmt=v=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:v%1?2:0,maximumFractionDigits:2}).format(v);
/* Pedido (Class 32): si la rama lo tiene se prueba de verdad; si no, con su contrato público */
async function withOrder(page){
  const real=await page.evaluate(()=>!!window.RestaurantProgressiveRuntime?.loadOrder);
  if(real){
    await page.evaluate(async()=>{window.RestaurantStudioConfig.set('modules.order.enabled',true);await window.RestaurantProgressiveRuntime.loadOrder()});
    await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:15000});
    await page.evaluate(()=>window.RestaurantOrder.clear());
  }else{
    await page.evaluate(()=>{const calls=[];window.__cpOrderCalls=calls;
      window.RestaurantOrder={state:()=>({enabled:true,mounted:true}),dishes:()=>window.RestaurantStudioConfig.get('dishes'),add:(id,o)=>{calls.push({id,qty:o?.qty});return true}}});
  }
  await page.waitForFunction(()=>window.RestaurantComposer.state().add.visible,null,{timeout:5000}).catch(()=>{});
  return real;
}
const ordered=(page,real)=>page.evaluate(real=>{
  const m=new Map();
  if(real)window.RestaurantOrder.state().lines.forEach(l=>m.set(l.dishId,(m.get(l.dishId)||0)+l.qty));
  else window.__cpOrderCalls.forEach(c=>m.set(c.id,(m.get(c.id)||0)+c.qty));
  return Object.fromEntries(m);
},real);
const clearOrder=(page,real)=>page.evaluate(real=>{if(real)window.RestaurantOrder.clear();else window.__cpOrderCalls.length=0},real);

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#composer'),engine:!!window.RestaurantComposer,css:!!document.querySelector('link[href*="styles-v35"]')}));
  check('apagado · sin sección, sin motor, sin estilos',!off.sec&&!off.engine&&!off.css,JSON.stringify(off));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- 3 · menú en escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  const G=E.groups;
  const s0=await st(page);
  check('menú · grupos y platos son los de la configuración y la carta, a izquierda y derecha',
    s0.mode==='menu'&&JSON.stringify(s0.groups.map(g=>[g.id,g.label,g.options]))===JSON.stringify(G.map(g=>[g.id,g.label,g.options.map(o=>o.id)]))
    &&s0.rails.left.join()===G.filter((_,i)=>i%2===0).map(g=>g.id).join()&&s0.rails.right.join()===G.filter((_,i)=>i%2===1).map(g=>g.id).join(),
    `${s0.groups.map(g=>`${g.id}:${g.options.length}`).join(' ')} · izq ${s0.rails.left} · der ${s0.rails.right}`);
  const place=await page.evaluate(()=>{const x=document.querySelector('#composer'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#composer').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  const firstTotal=G.reduce((a,g)=>a+M.parsePrice(g.options[0].price),0);
  check('menú · empieza con el primero de cada grupo en la bandeja, con su foto recortada; el pie y el total, de la carta',
    s0.slots.every((sl,i)=>sl.option===G[i].options[0].id&&sl.src===G[i].options[0].image)
    &&JSON.stringify(s0.caption)===JSON.stringify(G.map(g=>[g.label,g.options[0].name]))&&s0.total.value===firstTotal&&s0.total.text===fmt(firstTotal),
    `${s0.caption.map(c=>c.join(':')).join(' · ')} · ${s0.total.text}`);
  check('menú · sin Pedido no hay botón de pedir',!s0.add.visible);
  const b=await toStage(page);
  await page.screenshot({path:path.join(OUT,'d-01-menu.png')});

  /* un grupo con más de un plato: se elige el segundo con el ratón real */
  const gi=G.findIndex(g=>g.options.length>1),g=G[gi],o2=g.options[1];
  const clip={x:Math.round(b.x),y:Math.round(b.y),width:Math.round(b.w),height:Math.round(b.h*.8)};
  const before=await page.screenshot({clip});
  await page.locator(`#composer .cp-opt[data-cp-group="${g.id}"][data-cp-option="${o2.id}"]`).click();
  const flying=await page.evaluate(()=>document.querySelectorAll('.cp-fly').length);
  await landed(page);await sleep(250);
  const s1=await st(page);
  const after=await page.screenshot({clip});
  const pressed=await page.evaluate(([g,o])=>document.querySelector(`#composer .cp-opt[data-cp-group="${g}"][data-cp-option="${o}"]`).getAttribute('aria-pressed'),[g.id,o2.id]);
  check('elegir · un clic real en otro plato lo hace volar a su sitio en la bandeja',flying===1&&s1.slots[gi].option===o2.id&&s1.slots[gi].src===o2.image&&pressed==='true'&&s1.flights===0,
    `vuelos ${flying} · ${s1.slots[gi].option}`);
  check('elegir · la bandeja cambia de verdad (píxeles distintos)',!before.equals(after));
  const t1=G.reduce((a,x,i)=>a+M.parsePrice(i===gi?o2.price:x.options[0].price),0);
  check('elegir · el pie y el total cambian con el plato elegido',s1.caption[gi][1]===o2.name&&s1.total.value===t1&&s1.total.text===fmt(t1),`${s1.caption[gi][1]} · ${s1.total.text}`);

  /* grupo opcional: «Sin» lo vacía y el total baja */
  const oi=G.findIndex(x=>x.optional);
  if(oi>=0){
    const og=G[oi];
    await page.locator(`#composer .cp-opt-none[data-cp-group="${og.id}"]`).click();await sleep(450);
    const s2=await st(page);
    await page.locator(`#composer .cp-opt[data-cp-group="${og.id}"][data-cp-option="${og.options[0].id}"]`).click();await landed(page);
    const s3=await st(page);
    check('opcional · «Sin» deja su sitio vacío y quita su precio; volver a elegirlo lo trae',
      s2.slots[oi].empty&&!s2.slots[oi].src&&s2.caption.length===G.length-1&&Math.abs(s2.total.value-(t1-M.parsePrice(og.options[0].price)))<.001&&s3.slots[oi].option===og.options[0].id&&s3.total.value===t1,
      `${s2.total.text} → ${s3.total.text}`);
  }else check('opcional · (la configuración no tiene grupo opcional)',true);

  /* clic en la bandeja → ficha */
  await page.locator(`#composer [data-cp-slot="${g.id}"]`).click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#composer .cp-panel')).opacity==='1',null,{timeout:5000}).catch(()=>{});
  await sleep(200);
  let s=await st(page);
  const pad=k=>String(k+1).padStart(2,'0');
  const focus=await page.evaluate(()=>({id:document.activeElement?.id,hidden:document.querySelector('#composer .cp-panel').getAttribute('aria-hidden')}));
  check('ficha · clic en un plato de la bandeja: su grupo «0k / 0n», nombre, precio y foto; el foco va a la ficha',
    s.panel.open&&s.panel.group===g.id&&s.panel.count===`${g.label} · ${pad(1)} / ${pad(g.options.length-1)}`&&s.panel.name===o2.name&&s.panel.price===o2.price&&s.panel.img===o2.image&&focus.id==='cp-p-name'&&focus.hidden==='false',
    `${s.panel.count} · ${s.panel.name} · ${JSON.stringify(focus)}`);
  await page.screenshot({path:path.join(OUT,'d-02-ficha.png')});
  await page.locator('#composer [data-cp-panel-next]').click();await landed(page);await sleep(200);
  s=await st(page);
  const o3=g.options[2%g.options.length];
  check('ficha · → cambia el plato de ESE grupo en la bandeja y en la ficha',s.panel.name===o3.name&&s.picks[g.id]===o3.id&&s.slots[gi].option===o3.id&&s.caption[gi][1]===o3.name,`${s.panel.name}`);
  await page.locator('#composer [data-cp-dish]').click();
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,o3.dishId,{timeout:15000}).catch(()=>{});
  const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('«Ver la ficha» abre la ficha compartida de ESE plato',opened.open==='open'&&opened.id===o3.dishId,JSON.stringify(opened));
  await page.evaluate(()=>window.RestaurantProductDetail?.close?.());
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open'&&!document.querySelector('#dish-detail.is-open'),null,{timeout:5000}).catch(()=>{});
  await sleep(300);
  await page.locator('#composer .cp-p-name').focus();
  await page.keyboard.press('Escape');await sleep(250);
  s=await st(page);
  const back=await page.evaluate(g=>document.activeElement?.dataset?.cpSlot===g&&document.querySelector('#composer .cp-panel').getAttribute('aria-hidden')==='true',g.id);
  check('Escape cierra la ficha y devuelve el foco a ese plato de la bandeja',!s.panel.open&&back);

  /* teclado: los platos son botones */
  const o0=g.options[0];
  await page.locator(`#composer .cp-opt[data-cp-group="${g.id}"][data-cp-option="${o0.id}"]`).focus();
  await page.keyboard.press('Enter');await landed(page);
  check('teclado · Intro sobre un plato lo elige',(await st(page)).picks[g.id]===o0.id);

  /* Pedido */
  const real=await withOrder(page);
  s=await st(page);
  await page.locator('#composer [data-cp-add]').click();await sleep(300);
  const got=await ordered(page,real);
  const want=Object.fromEntries(s.lines.map(l=>[l.dishId,1]));
  const after2=await st(page);
  check(`Pedido ${real?'(Class 32 real)':'(contrato público de Class 32)'} · «Añadir» mete el menú entero, un plato de cada grupo`,
    s.add.visible&&!s.add.disabled&&JSON.stringify(got)===JSON.stringify(want)&&after2.status.includes(String(s.lines.length)),
    `${JSON.stringify(got)} · «${after2.status}»`);
  await page.evaluate(()=>window.RestaurantComposer.open(window.RestaurantComposer.state().groups[0].id));await sleep(400);
  await page.screenshot({path:path.join(OUT,'d-03-menu-con-pedido.png')});
  await page.evaluate(()=>window.RestaurantComposer.close());

  /* --------------------------------------------------------- 4 · caja */
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.mode`,'box'),KEY);
  await ready(page,'box');
  const EB=(await expected(page)).box;
  let c=await st(page);
  check('caja · los platos son los de la carta y la caja tiene sus huecos, vacía',
    c.picker.map(p=>p.id).join()===EB.items.map(i=>i.id).join()&&c.box.cells.length===EB.size&&c.box.fill.length===0&&c.box.count===M.fill(M.DEFAULTS.labels.count,{n:0,max:EB.size}),
    `${c.picker.length} platos · ${c.box.cells.length} huecos · ${c.box.count}`);
  check('caja · con el Pedido, vacía no se puede pedir',c.add.visible&&c.add.disabled&&c.add.reason==='empty');
  await toStage(page);
  const A=EB.items[0],B2=EB.items[1%EB.items.length];
  await page.locator(`#composer .cp-pick[data-cp-pick="${A.id}"]`).click();
  const fly2=await page.evaluate(()=>document.querySelectorAll('.cp-fly').length);
  await landed(page);
  await page.locator(`#composer .cp-pick[data-cp-pick="${A.id}"]`).click();await landed(page);
  await page.locator(`#composer .cp-pick[data-cp-pick="${B2.id}"]`).click();await landed(page);await sleep(200);
  c=await st(page);
  check('caja · cada clic real vuela al siguiente hueco libre; recuento y total de la carta',
    fly2===1&&c.box.cells.slice(0,3).join()===[A.id,A.id,B2.id].join()&&c.box.count===M.fill(M.DEFAULTS.labels.count,{n:3,max:EB.size})
    &&c.total.value===M.parsePrice(A.price)*2+M.parsePrice(B2.price)&&c.picker.find(p=>p.id===A.id).n==='×2'&&c.add.disabled&&c.add.reason==='incomplete',
    `${c.box.cells.join()} · ${c.box.count} · ${c.total.text}`);
  await page.screenshot({path:path.join(OUT,'d-04-caja.png')});
  await page.locator('#composer [data-cp-cell="1"]').click();await sleep(250);
  c=await st(page);
  check('caja · tocar un hueco lo vacía y los demás se recolocan',c.box.fill.join()===[A.id,B2.id].join()&&c.box.cells[2]==='',c.box.cells.join());
  await page.locator('#composer [data-cp-random]').click();await sleep(800);
  c=await st(page);
  const tf=c.box.fill.reduce((a,id)=>a+M.parsePrice(EB.items.find(i=>i.id===id).price),0);
  check('caja · «Rellenar al azar» llena los huecos libres con platos de la carta y la caja queda completa',
    c.box.fill.length===EB.size&&c.box.fill.slice(0,2).join()===[A.id,B2.id].join()&&c.box.fill.every(id=>EB.items.some(i=>i.id===id))&&c.picker.every(p=>p.disabled)
    &&Math.abs(c.total.value-tf)<.001&&c.pending===M.DEFAULTS.labels.full&&!c.add.disabled,`${c.box.fill.join()} · ${c.total.text}`);
  await clearOrder(page,real);
  await page.locator('#composer [data-cp-add]').click();await sleep(300);
  const gotBox=await ordered(page,real),wantBox={};c.box.fill.forEach(id=>{const d=EB.items.find(i=>i.id===id).dishId;wantBox[d]=(wantBox[d]||0)+1});
  const sortObj=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
  check(`Pedido ${real?'(Class 32 real)':'(contrato público)'} · la caja llena entra entera: cada plato con las raciones que hay dentro`,sortObj(gotBox)===sortObj(wantBox),JSON.stringify(gotBox));
  await page.screenshot({path:path.join(OUT,'d-05-caja-llena.png')});
  await page.locator('#composer [data-cp-clear]').click();await sleep(200);
  c=await st(page);
  check('caja · «Vaciar» la deja vacía y el total a cero',c.box.fill.length===0&&c.total.value===0,c.total.text);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=await boot(page);
  const G=(await expected(page)).groups;
  await toStage(page);
  const lay=await page.evaluate(()=>{const t=document.querySelector('#composer .cp-tray').getBoundingClientRect(),
    gs=[...document.querySelectorAll('#composer [data-cp-group-box]')].map(n=>({id:n.dataset.cpGroupBox,top:n.getBoundingClientRect().top})).sort((a,b)=>a.top-b.top);
    return {fit:t.left>=0&&t.right<=innerWidth,w:t.width,trayFirst:gs.every(g=>g.top>=t.bottom-1),order:gs.map(g=>g.id),scroll:document.documentElement.scrollWidth<=innerWidth}});
  check('móvil · la bandeja arriba y ancha, los grupos debajo en el orden del menú; nada se sale de la pantalla',
    lay.fit&&lay.w>300&&lay.trayFirst&&lay.scroll&&lay.order.join()===G.map(g=>g.id).join(),JSON.stringify(lay));
  await page.evaluate(()=>document.querySelector('#composer .cp-stage').scrollIntoView({block:'start',behavior:'instant'}));await sleep(300);
  await page.screenshot({path:path.join(OUT,'m-01-menu.png')});
  const gi=G.findIndex(g=>g.options.length>1),g=G[gi],o2=g.options[1];
  await page.locator(`#composer .cp-opt[data-cp-group="${g.id}"][data-cp-option="${o2.id}"]`).tap();await landed(page);
  const s1=await st(page);
  check('móvil · tocar un plato lo pone en la bandeja',s1.slots[gi].option===o2.id&&s1.caption[gi][1]===o2.name);
  await page.locator(`#composer [data-cp-slot="${g.id}"]`).tap();await sleep(500);
  const s2=await st(page);
  const panel=await page.evaluate(()=>{const r=document.querySelector('#composer .cp-panel').getBoundingClientRect(),t=document.querySelector('#composer .cp-tray').getBoundingClientRect();
    return {below:r.top>=t.bottom-1,fit:r.left>=0&&r.right<=innerWidth,h:r.height}});
  check('móvil · tocar el plato de la bandeja abre su ficha debajo, dentro de la pantalla',s2.panel.open&&s2.panel.name===o2.name&&panel.below&&panel.fit&&panel.h>100,JSON.stringify(panel));
  await page.evaluate(()=>document.querySelector('#composer .cp-panel').scrollIntoView({block:'center',behavior:'instant'}));await sleep(200);
  await page.screenshot({path:path.join(OUT,'m-02-ficha.png')});
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.mode`,'box'),KEY);await ready(page,'box');
  await toStage(page);
  const items=(await expected(page)).box.items;
  for(const it of items.slice(0,3)){await page.locator(`#composer .cp-pick[data-cp-pick="${it.id}"]`).tap();await landed(page)}
  const c=await st(page);
  const boxLay=await page.evaluate(()=>{const b=document.querySelector('#composer .cp-box').getBoundingClientRect();return {fit:b.left>=0&&b.right<=innerWidth}});
  check('móvil · caja: tocar los platos la va llenando y cabe en la pantalla',c.box.fill.join()===items.slice(0,3).map(i=>i.id).join()&&boxLay.fit,c.box.fill.join());
  await page.evaluate(()=>document.querySelector('#composer .cp-stage').scrollIntoView({block:'start',behavior:'instant'}));await sleep(250);
  await page.screenshot({path:path.join(OUT,'m-03-caja.png')});
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  const G=(await expected(page)).groups,gi=G.findIndex(g=>g.options.length>1),g=G[gi];
  await toStage(page);
  await page.locator(`#composer .cp-opt[data-cp-group="${g.id}"][data-cp-option="${g.options[1].id}"]`).click();
  const r=await page.evaluate(gid=>({fly:document.querySelectorAll('.cp-fly').length,arriving:document.querySelectorAll('#composer .is-arriving').length,
    opt:window.RestaurantComposer.state().slots.find(s=>s.group===gid).option}),g.id);
  check('movimiento reducido · sin vuelos: el plato aparece en su sitio al momento',r.fly===0&&r.arriving===0&&r.opt===g.options[1].id,JSON.stringify(r));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await sleep(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#composer').length,t:document.querySelector('#composer .cp-title').textContent,slots:document.querySelectorAll('#composer .cp-slot').length,g:window.RestaurantComposer.state().groups.length}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular',storm.n===1&&storm.t==='Titular 11'&&storm.slots===storm.g,JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await sleep(500);
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#composer').length,flag:document.documentElement.dataset.composer}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const LABEL='Grupo escrito en el Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="composer"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="composer"]').click();
  await page.waitForSelector('#studio section.cps-panel:not([hidden])');
  check('Studio · la pestaña «Arma tu plato» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="composer"]').length===1));
  await page.locator(`#studio [data-cps-path="${KEY}.enabled"]`).check();
  await ready(page);
  const G=(await expected(page)).groups;
  const gi=G.findIndex(g=>g.options.length>1),g=G[gi];
  const card=page.locator(`#studio details[data-cps-group="${g.id}"]`);
  await card.locator('summary').click();
  await card.locator(`[data-cps-group-field="${gi}:label"]`).fill(LABEL);
  await card.locator(`[data-cps-group-field="${gi}:label"]`).dispatchEvent('change');
  await page.waitForFunction(([k,i,c])=>window.RestaurantStudioConfig.get(`${k}.groups`)?.[i]?.label===c,[KEY,gi,LABEL]);
  await page.waitForFunction(c=>window.RestaurantComposer.state().groups.some(g=>g.label===c),LABEL,{timeout:5000}).catch(()=>{});
  let s=await st(page);
  check('Studio · el nombre del grupo llega a la página (lado y pie de la bandeja)',s.groups[gi].label===LABEL&&s.caption[gi][0]===LABEL,s.caption.map(c=>c[0]).join());
  /* cambiar el plato de una opción: la foto y el nombre salen de la carta */
  const all=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').filter(d=>d.enabled!==false).map(d=>d.id));
  const newDish=all.find(id=>id!==G[0].options[0].dishId);
  await page.locator(`#studio [data-cps-option-dish="0:0"]`).selectOption(newDish);
  await page.waitForFunction(([k,d])=>window.RestaurantStudioConfig.get(`${k}.groups`)[0].options[0].dishId===d,[KEY,newDish]);
  await sleep(400);
  const nd=(await expected(page)).groups[0].options[0];
  s=await st(page);
  check('Studio · cambiar el plato de una opción cambia su foto, su nombre y el total en la página',s.slots[0].src===nd.image&&s.caption[0][1]===nd.name,`${nd.id} → ${s.caption[0][1]}`);
  const n0=G.length;
  await page.locator('#studio [data-cps-group-add]').click();
  await page.waitForFunction(n=>window.RestaurantComposer.state().groups.length===n+1,n0,{timeout:5000}).catch(()=>{});
  s=await st(page);
  check('Studio · «Añadir grupo» añade un sitio en la bandeja y un grupo al lado que toca',s.groups.length===n0+1&&s.slots.length===n0+1&&s.rails.left.length+s.rails.right.length===n0+1,`${s.groups.length} grupos`);
  await page.locator('#studio section.cps-panel').screenshot({path:path.join(OUT,'s-01-studio-control.png')});
  const c2=page.locator(`#studio details[data-cps-group="${g.id}"]`);
  if(!await c2.evaluate(d=>d.open))await c2.locator('summary').click();
  await c2.locator(`[data-cps-show="${g.id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantComposer.state().panel.open&&window.RestaurantComposer.state().panel.group===id,g.id,{timeout:15000}).catch(()=>{});
  await sleep(700);
  s=await st(page);
  await page.screenshot({path:path.join(OUT,'s-02-pagina-desde-el-studio.png')});
  check('Studio → página · «Ver en la página» abre la ficha de ESE grupo con su nombre nuevo',s.panel.open&&s.panel.group===g.id&&s.panel.count.startsWith(LABEL),s.panel.count);
  await page.evaluate(()=>window.RestaurantComposer.close());

  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(c=>window.RestaurantComposer?.state().mounted&&window.RestaurantComposer.state().groups.some(g=>g.label===c),LABEL,{timeout:30000}).catch(()=>{});
    const pv=await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',labels:window.RestaurantComposer?.state().caption?.map(c=>c[0])||[]}));
    check('Studio → Preview real · el iframe hijo muestra el grupo con su nombre nuevo',pv.child==='child'&&pv.labels.includes(LABEL),JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  /* modo caja desde el Studio */
  await page.locator('#studio .studio-nav [data-panel="composer"]').click();
  await page.locator(`#studio [data-cps-path="${KEY}.mode"]`).selectOption('box');
  await page.locator(`#studio [data-cps-path="${KEY}.box.size"]`).fill('4');
  await page.waitForFunction(()=>{const s=window.RestaurantComposer.state();return s.mode==='box'&&s.box.size===4},null,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('Studio · modo caja y número de huecos llegan a la página',s.mode==='box'&&s.box.cells.length===4,`${s.mode} · ${s.box?.cells.length}`);
  const heads=await page.evaluate(()=>[...document.querySelectorAll('#composer .cp-head > *')].map(n=>n.hidden?'':n.textContent).join(' | '));
  check('Studio · la caja de LÚMINA no habla de entrante, principal y postre',/Arma tu caja/.test(heads)&&/llenar la caja/.test(heads)&&!/entrante/i.test(heads),heads);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  await sleep(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page,'box');
  s=await st(page);
  const persisted=await page.evaluate(([k,i,c])=>window.RestaurantStudioConfig.get(`${k}.groups`)[i].label===c,[KEY,gi,LABEL]);
  check('recarga · el modo caja, sus huecos y el grupo renombrado siguen ahí',s.box.cells.length===4&&persisted);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class35-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page,'box');await sleep(400);
  const mf=JSON.parse(fs.readFileSync(PRESET,'utf8')).config,mc=mf.modules.composer;
  await toStage(page);
  let ms=await st(page);
  const crop=await page.evaluate(()=>document.querySelector('#composer').dataset.crop);
  check('MAREA · su caja: sus platos con sus fotos, sus huecos, sus textos y platos en círculo',
    ms.picker.map(p=>p.id).join()===mc.box.items.map(i=>i.id).join()&&ms.box.cells.length===mc.box.size&&ms.title===mc.title
    &&ms.box.count===M.fill(mc.labels.count,{n:0,max:mc.box.size})&&crop==='round'
    &&await page.evaluate(()=>[...document.querySelectorAll('#composer .cp-pick img')].map(i=>i.getAttribute('src')).join())===mc.box.items.map(i=>i.image.src).join(),
    `${ms.picker.length} · ${ms.box.count} · ${crop}`);
  check('MAREA · nada de LÚMINA',!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).includes(LABEL));
  await page.locator('#composer [data-cp-random]').click();await sleep(900);
  ms=await st(page);
  check('MAREA · «Que elija la cocina» llena la bandeja',ms.box.fill.length===mc.box.size&&ms.pending===mc.labels.full,ms.box.fill.join());
  await page.screenshot({path:path.join(OUT,'s-03-marea.png')});
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page,'box');
  const back=await page.evaluate(([k,i,c])=>window.RestaurantStudioConfig.get(`${k}.groups`)?.[i]?.label===c&&window.RestaurantStudioConfig.get(`${k}.stage.crop`)!=='round'&&window.RestaurantStudioConfig.get(`${k}.box.size`)===4,[KEY,gi,LABEL]);
  check('LÚMINA reimportada · conserva su grupo renombrado, su caja y sus fotos recortadas',back);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS35_COMPOSER_PASS':'CLASS35_COMPOSER_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

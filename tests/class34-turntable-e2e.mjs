/* CLASS 34 — MESA GIRATORIA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: platos desde la carta (foto recortada si la hay) o elegidos, datos de la
        ficha, raciones, geometría de la mesa, encaje e inercia;
     2. OFF es OFF: sin sección, sin motor, sin estilos;
     3. los platos son los de la carta (leídos de la configuración); el de delante es el
        más grande y nítido; arrastrar con el ratón REAL gira la mesa (cambian los píxeles)
        y al soltar encaja en un plato; flechas; clic en un plato lo trae delante;
     4. clic en el de delante → ficha: «0k / 0n», nombre, precio, datos de ESE plato, mesa
        desenfocada; flechas de la ficha; «Ver la ficha» abre ESE plato; «Volver a la mesa»;
        teclado; Pedido (Class 32): con él, raciones y «Añadir al pedido» añaden de verdad;
     5. móvil (deslizar con el dedo gira; tocar abre la ficha debajo); movimiento reducido
        (sin inercia ni giro solo); giro solo que se para al pasar el ratón;
     6. ráfaga de cambios = UNA sección; apagar lo retira;
     7. Studio → página → Preview real → recarga; MAREA sin contaminación; LÚMINA intacta.

   Uso:  node tests/class34-turntable-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class34-turntable');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-TURNTABLE.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class34-turntable-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.turntable';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TAU=Math.PI*2;
const onDish=(rot,n)=>{const st=TAU/n,r=((rot%st)+st)%st;return Math.min(r,st-r)<.002};

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'a',name:'A',meta:'ma',price:'€1',image:'a.jpg',origin:'Lonja',technique:'Brasa'},{id:'b',name:'B',image:'b.jpg',enabled:false},
    {id:'c',name:'C',image:'c.jpg',depthCarousel:{asset:'c-cut.webp'}},{id:'d',name:'D'},{id:'e',name:'E',image:'e.jpg',cutout:'e-cut.png'}];
  const auto=M.normalize({enabled:true,fromMenu:8},menu);
  check('modelo · sin platos propios: los encendidos y con foto, y la recortada si la carta la tiene',
    auto.items.map(i=>i.id).join()==='a,c,e'&&auto.items[1].image.src==='c-cut.webp'&&auto.items[2].image.src==='e-cut.png'&&auto.items[0].image.src==='a.jpg'&&!auto.explicit,
    auto.items.map(i=>`${i.id}:${i.image.src}`).join());
  check('modelo · la ficha lleva los datos elegidos que el plato tiene (y ninguno vacío)',
    JSON.stringify(auto.items[0].facts)===JSON.stringify([{label:'Origen',value:'Lonja'},{label:'Técnica',value:'Brasa'}])&&auto.items[1].facts.length===0);
  const ex=M.normalize({enabled:true,items:[{id:'x',dishId:'e',label:'Mi nombre'},{id:'y',dishId:'zz'},{id:'z',dishId:'a',image:{ref:'r'},meta:'Otra'}]},menu);
  check('modelo · platos propios: nombre propio, foto propia; un plato que no existe se cae',
    ex.items.map(i=>i.id).join()==='x,z'&&ex.items[0].label==='Mi nombre'&&ex.items[0].price===''&&ex.items[1].image.ref==='r'&&ex.items[1].meta==='Otra'&&ex.items[1].price==='€1'&&ex.explicit,ex.items.map(i=>i.id).join());
  const r=M.normalize({enabled:true,facts:[{label:'X',field:'password'},{label:'',field:'origin'},{label:'O',field:'origin'}],qty:{options:[2,2,0,99,3],default:7},
    table:{tilt:9,depth:-1,blur:99,auto:-3,rim:'red',crop:'cuadrado'}},menu);
  check('modelo · rangos sanos: datos válidos, raciones sin repetir, mesa dentro de límites',
    r.facts.length===1&&r.facts[0].field==='origin'&&r.qty.options.join()==='2,3'&&r.qty.default===2&&r.table.tilt===.6&&r.table.depth===0&&r.table.blur===8&&r.table.auto===0&&r.table.rim==='#c9a55c'&&r.table.crop==='none',
    JSON.stringify({f:r.facts,q:r.qty,t:r.table}));
  check('modelo · hacen falta dos platos',!M.ready(M.normalize({enabled:true,fromMenu:1},menu))&&M.ready(M.normalize({enabled:true,fromMenu:2},menu)));
  const f=M.place(0,6,0,{depth:.5,blur:3}),b=M.place(3,6,0,{depth:.5,blur:3}),s=M.place(1,6,0,{depth:.5,blur:3});
  check('modelo · geometría: delante grande y nítido, al fondo pequeño y desenfocado, al lado a la derecha',
    f.d===1&&f.scale===1&&f.blur===0&&Math.abs(b.d)<1e-9&&Math.abs(b.scale-.5)<1e-9&&Math.abs(b.blur-3)<1e-9&&s.x>0&&f.z>s.z&&s.z>b.z);
  const st=M.step(6);
  check('modelo · el de delante, el camino corto y el encaje con inercia',
    M.front(st*2.2,6)===2&&M.front(-st,6)===5&&Math.abs(M.rotFor(5,6,0)-(-st))<1e-9&&Math.abs(M.rotFor(1,6,TAU*3)-(TAU*3+st))<1e-9
    &&Math.abs(M.snap(st*.4,6,0)-0)<1e-9&&Math.abs(M.snap(st*.4,6,.002)-st)<1e-9);
  let c={value:0,settled:false},k=0;while(!c.settled&&k<400){c=M.follow(c.value,1.5,.14);k++}
  check('modelo · el muelle llega y se para',c.settled&&c.value===1.5&&k<120,`${k} pasos`);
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
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.turntable==='ready'&&window.RestaurantTurntable?.state().mounted
  &&window.RestaurantTurntable.state().items.length===window.RestaurantTurntable.state().count,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantTurntable.state());
const settle=page=>page.waitForFunction(()=>{const s=window.RestaurantTurntable.state();return s.settled&&!s.spinning},null,{timeout:6000}).catch(()=>{});
async function toStage(page){
  await page.evaluate(()=>document.querySelector('#turntable .tt-stage').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>{const l=[...document.querySelectorAll('#turntable .tt-item')];return l.length&&l.every(b=>b.classList.contains('is-loaded'))},null,{timeout:30000});
  await sleep(350);
  return page.evaluate(()=>{const r=document.querySelector('#turntable .tt-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
}
/* la carta, leída sin el motor: id, foto (la recortada si la hay), nombre y datos en el idioma de la página */
const menuFirst=(page,n)=>page.evaluate(([k,n])=>{
  const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
  const facts=C.get(`${k}.facts`)||[];
  return C.get('dishes').filter(d=>d.enabled!==false&&d.image).slice(0,n).map(d=>{const t={...d,...(tr[d.id]||{})};
    return {id:d.id,image:d.cutout||d.depthCarousel?.asset||d.image,name:t.name,price:d.price,facts:facts.filter(f=>t[f.field]).map(f=>[f.label,t[f.field]])}});
},[KEY,n]);
/* un punto para hacer clic sobre un plato de la mesa, en coordenadas de la página */
const itemPoint=(s,i)=>{const it=s.items[i];return {x:s.stage.left+it.x,y:s.stage.top+it.y-s.geo.size*it.scale*.3}};

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#turntable'),engine:!!window.RestaurantTurntable,css:!!document.querySelector('link[href*="styles-v34"]')}));
  check('apagado · sin sección, sin motor, sin estilos',!off.sec&&!off.engine&&!off.css,JSON.stringify(off));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------- 3-4 · recorrido de escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const fromMenu=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.fromMenu`),KEY);
  const menu=await menuFirst(page,fromMenu);
  const s0=await st(page);
  check('platos · son los primeros de la carta, con su foto recortada si la hay (de la configuración)',
    s0.count===menu.length&&s0.items.map(i=>i.id).join()===menu.map(m=>m.id).join()&&s0.images.join()===menu.map(m=>m.image).join(),`${s0.count} · ${s0.items.map(i=>i.id).join()}`);
  const place=await page.evaluate(()=>{const x=document.querySelector('#turntable'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#turntable').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  const b=await toStage(page);
  const s1=await st(page);
  const fr=s1.items[0],others=s1.items.slice(1);
  check('mesa · el de delante es el más grande, el más bajo y nítido; los del fondo, pequeños y desenfocados',
    others.every(o=>o.scale<fr.scale&&o.y<fr.y&&o.z<fr.z)&&fr.blur===0&&Math.max(...others.map(o=>o.blur))>1&&Math.abs(fr.x-s1.geo.cx)<1,
    `delante ${fr.scale.toFixed(2)} · fondo ${Math.min(...others.map(o=>o.scale)).toFixed(2)} blur ${Math.max(...others.map(o=>o.blur)).toFixed(1)}`);
  check('mesa · el de delante da su número, nombre y precio (los de la carta)',
    s1.front_label.num==='01'&&s1.front_label.name===menu[0].name&&s1.front_label.price===menu[0].price,JSON.stringify(s1.front_label));
  await page.screenshot({path:path.join(OUT,'d-01-mesa.png')});

  const clip={x:Math.round(b.x+b.w*.3),y:Math.round(b.y+b.h*.3),width:Math.round(b.w*.4),height:Math.round(b.h*.4)};
  const before=await page.screenshot({clip});
  await page.mouse.move(b.x+b.w*.6,b.y+b.h*.5);
  await page.mouse.down();
  await page.mouse.move(b.x+b.w*.6-s1.geo.rx*.7,b.y+b.h*.5,{steps:14});
  const mid=await st(page);
  await page.mouse.up();
  await settle(page);
  const s2=await st(page);
  const after=await page.screenshot({clip});
  check('arrastre · la mesa sigue al ratón real y, al soltar, encaja en un plato',mid.dragging&&s2.front!==0&&onDish(s2.rot,s2.count)&&s2.settled,`delante ${s2.front} · giro ${s2.rot.toFixed(3)}`);
  check('arrastre · la mesa ha girado de verdad (píxeles distintos)',!before.equals(after));
  check('arrastre · el rótulo cambia al plato que queda delante',s2.front_label.name===menu[s2.front].name);

  await page.locator('#turntable [data-tt-next]').click();await settle(page);
  const s3=await st(page);
  await page.locator('#turntable [data-tt-prev]').click();await settle(page);
  check('flechas · siguiente y anterior',s3.front===(s2.front+1)%s2.count&&(await st(page)).front===s2.front,`${s2.front} → ${s3.front} → ${(await st(page)).front}`);

  await page.evaluate(()=>window.RestaurantTurntable.turnTo(0));await settle(page);
  let s=await st(page);
  const p1=itemPoint(s,1);
  await page.mouse.click(p1.x,p1.y);await settle(page);
  s=await st(page);
  check('clic en un plato de un lado → gira hasta dejarlo delante (sin abrir la ficha)',s.front===1&&!s.detail,`delante ${s.front}`);

  const pf=itemPoint(s,1);
  await page.mouse.click(pf.x,pf.y);
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#turntable .tt-panel')).opacity==='1',null,{timeout:5000}).catch(()=>{});
  await sleep(300);
  s=await st(page);
  const look=await page.evaluate(()=>({blur:getComputedStyle(document.querySelector('#turntable .tt-stage')).filter,focus:document.activeElement?.id,
    hidden:document.querySelector('#turntable .tt-panel').getAttribute('aria-hidden')}));
  const n2=String(s.count).padStart(2,'0');
  check('ficha · clic en el de delante: «02 / 0n», nombre, precio y SUS datos',
    s.detail&&s.panel.count===`02 / ${n2}`&&s.panel.name===menu[1].name&&s.panel.price===menu[1].price&&JSON.stringify(s.panel.facts)===JSON.stringify(menu[1].facts),
    `${s.panel.count} · ${s.panel.name} · ${s.panel.facts.length} datos`);
  check('ficha · la mesa se desenfoca, el plato pasa al frente y el foco va a la ficha',/blur/.test(look.blur)&&s.panel.hero===menu[1].image&&look.focus==='tt-p-name'&&look.hidden==='false',JSON.stringify(look));
  const hasOrder=await page.evaluate(()=>!!window.RestaurantOrder);
  if(!hasOrder)check('ficha · sin Pedido: sin raciones ni «Añadir», «Ver la ficha» como botón principal',!s.panel.canAdd&&s.panel.qty.length===0&&s.panel.dish
    &&await page.evaluate(()=>document.querySelector('#turntable [data-tt-dish]').classList.contains('is-primary')));
  await page.screenshot({path:path.join(OUT,'d-02-ficha.png')});
  await page.locator('#turntable [data-tt-panel-next]').click();await settle(page);await sleep(200);
  s=await st(page);
  check('ficha · → pasa al siguiente plato (y la mesa gira detrás)',s.detail&&s.front===2&&s.panel.name===menu[2].name&&s.panel.count===`03 / ${n2}`,`${s.panel.count} · ${s.panel.name}`);
  await page.locator('#turntable [data-tt-dish]').click();
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,menu[2].id,{timeout:15000}).catch(()=>{});
  const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('«Ver la ficha» abre la ficha compartida de ESE plato',opened.open==='open'&&opened.id===menu[2].id,JSON.stringify(opened));
  await page.evaluate(()=>window.RestaurantProductDetail?.close?.());await sleep(600);
  await page.locator('#turntable [data-tt-back]').click();await sleep(300);
  s=await st(page);
  const backFocus=await page.evaluate(()=>document.activeElement?.classList.contains('tt-stage')&&document.querySelector('#turntable .tt-panel').getAttribute('aria-hidden')==='true');
  check('«Volver a la mesa» cierra la ficha y devuelve el foco a la mesa',!s.detail&&backFocus);

  await page.locator('#turntable .tt-stage').focus();
  const k0=(await st(page)).front;
  await page.keyboard.press('ArrowRight');await settle(page);
  const k1=(await st(page)).front;
  await page.keyboard.press('Enter');await sleep(150);
  const k2=(await st(page)).detail;
  await page.keyboard.press('Escape');await sleep(150);
  check('teclado · → gira, Intro abre la ficha, Escape vuelve',k1===(k0+1)%s.count&&k2&&!(await st(page)).detail,`${k0} → ${k1}`);

  /* Pedido (Class 32): si la rama lo tiene se prueba de verdad; si no, con su contrato público */
  const real=await page.evaluate(()=>!!window.RestaurantProgressiveRuntime?.loadOrder);
  if(real){
    await page.evaluate(async()=>{window.RestaurantStudioConfig.set('modules.order.enabled',true);await window.RestaurantProgressiveRuntime.loadOrder()});
    await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:15000});
    await page.evaluate(()=>window.RestaurantOrder.clear());
  }else{
    await page.evaluate(()=>{const calls=[];window.__ttOrderCalls=calls;
      window.RestaurantOrder={state:()=>({enabled:true,mounted:true}),dishes:()=>window.RestaurantStudioConfig.get('dishes'),add:(id,o)=>{calls.push({id,qty:o?.qty});return true}}});
  }
  const pick=await page.evaluate(()=>{const s=window.RestaurantTurntable.state();const OM=window.RestaurantOrderModel;
    if(!OM)return 0;const cat=OM.catalog(window.RestaurantOrder.dishes(),OM.normalize(window.RestaurantStudioConfig.get('modules.order')));
    const i=s.items.findIndex(it=>cat.get(it.id)?.orderable);return Math.max(0,i)});
  await page.evaluate(i=>{window.RestaurantTurntable.turnTo(i)},pick);await settle(page);
  await page.evaluate(()=>window.RestaurantTurntable.open());await sleep(400);
  s=await st(page);
  const qtyOk=s.panel.canAdd&&s.panel.qty.length>1;
  await page.locator(`#turntable [data-tt-qty="${s.panel.qty[1]}"]`).click().catch(()=>{});
  await page.locator('#turntable [data-tt-add]').click().catch(()=>{});
  await sleep(300);
  const added=await page.evaluate(([real,id])=>real?(window.RestaurantOrder.state().lines.find(l=>l.dishId===id)?.qty||0):(window.__ttOrderCalls.find(c=>c.id===id)?.qty||0),[real,s.dishId]);
  const ps=(await st(page)).panel.status;
  check(`Pedido ${real?'(Class 32 real)':'(contrato público de Class 32)'} · raciones + «Añadir al pedido» añade ESE plato con ESAS raciones`,
    qtyOk&&added===s.panel.qty[1]&&ps.includes(s.panel.name),`${s.dishId} × ${added} · «${ps}»`);
  /* variantes de precio del Pedido (media / entera): la ficha de la mesa deja elegir cuál */
  if(real){
    const vid=s.dishId;
    await page.evaluate(id=>window.RestaurantStudioConfig.set('modules.order.variants',[{dishId:id,options:[{id:'media',label:'Media',price:8},{id:'entera',label:'Entera',price:15}]}]),vid);
    await page.waitForFunction(id=>window.RestaurantOrder.variants(id).length===2,vid,{timeout:5000}).catch(()=>{});
    await page.locator('#turntable [data-tt-back]').click();await sleep(250);
    await page.evaluate(()=>window.RestaurantTurntable.open());await sleep(400);
    const sv=await st(page);
    await page.locator('#turntable [data-tt-variant="entera"]').click().catch(()=>{});
    await page.evaluate(()=>window.RestaurantOrder.clear());
    await page.locator('#turntable [data-tt-add]').click().catch(()=>{});
    await sleep(300);
    const lv=await page.evaluate(id=>window.RestaurantOrder.state().lines.find(l=>l.dishId===id),vid);
    const ps2=(await st(page)).panel.status;
    check('Pedido · variantes: la ficha de la mesa deja elegir media o entera y «Añadir» lleva ESA, con su precio',
      sv.panel.variants?.join()==='media,entera'&&sv.panel.varSel==='media'&&lv?.variant==='entera'&&lv?.unit===15&&ps2.includes('(Entera)'),
      `${JSON.stringify(sv.panel.variants)} · ${JSON.stringify(lv)} · «${ps2}»`);
  }
  await page.screenshot({path:path.join(OUT,'d-03-ficha-con-pedido.png')});
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=await boot(page);
  const b=await toStage(page);
  const s0=await st(page);
  check('móvil · la mesa cabe en la pantalla y los platos se ven grandes',b.x>=0&&b.x+b.w<=390&&s0.geo.size>b.w*.3,`${b.w.toFixed(0)}×${b.h.toFixed(0)} · plato ${s0.geo.size.toFixed(0)}px`);
  const cdp=await ctx.newCDPSession(page);
  const y=b.y+b.h*.55,x0=b.x+b.w*.75,x1=b.x+b.w*.2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y}]});
  for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/10,y}]});await sleep(16)}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await settle(page);
  const s1=await st(page);
  check('móvil · deslizar con el dedo gira la mesa y encaja en un plato',s1.front!==0&&onDish(s1.rot,s1.count),`delante ${s1.front}`);
  await page.screenshot({path:path.join(OUT,'m-01-mesa.png')});
  const pf=itemPoint(s1,s1.front);
  await page.touchscreen.tap(pf.x,pf.y);
  await page.waitForFunction(()=>window.RestaurantTurntable.state().detail,null,{timeout:4000}).catch(()=>{});
  await sleep(600);
  const s2=await st(page);
  const panel=await page.evaluate(()=>{const r=document.querySelector('#turntable .tt-panel').getBoundingClientRect(),s=document.querySelector('#turntable .tt-stage').getBoundingClientRect();
    return {below:r.top>=s.bottom-1,fit:r.left>=0&&r.right<=innerWidth}});
  check('móvil · tocar el de delante abre su ficha debajo de la mesa, dentro de la pantalla',s2.detail&&s2.panel.name===s2.front_label.name&&panel.below&&panel.fit,JSON.stringify(panel));
  await page.evaluate(()=>document.querySelector('#turntable .tt-stage').scrollIntoView({block:'start',behavior:'instant'}));await sleep(200);
  await page.screenshot({path:path.join(OUT,'m-02-ficha.png')});
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.table.auto`,12),KEY);
  await page.waitForFunction(()=>window.RestaurantTurntable.state().mounted,null,{timeout:10000});
  await toStage(page);
  const r0=(await st(page)).rot;await sleep(900);
  const r1=(await st(page)).rot;
  await page.locator('#turntable [data-tt-next]').click();await sleep(40);
  const s=await st(page);
  check('movimiento reducido · la mesa no gira sola y cada paso es inmediato',r0===r1&&s.settled&&s.rot===s.target&&s.front===1,`giro ${r0}→${r1} · delante ${s.front}`);
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------- giro solo */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.table.auto`,12),KEY);
  await sleep(300);
  const b=await toStage(page);
  await page.mouse.move(5,5);
  const r0=(await st(page)).rot;await sleep(900);
  const s1=await st(page);
  await page.mouse.move(b.x+b.w*.5,b.y+b.h*.3);
  await settle(page);
  const s2=await st(page);
  check('giro solo · la mesa gira despacio y se para (encajada) al pasar el ratón',s1.rot>r0+.05&&s1.spinning&&!s2.spinning&&onDish(s2.rot,s2.count),`${r0.toFixed(2)} → ${s1.rot.toFixed(2)} · parada en ${s2.front}`);
  check('giro solo · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await sleep(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#turntable').length,t:document.querySelector('#turntable .tt-title').textContent,items:document.querySelectorAll('#turntable .tt-item').length,c:window.RestaurantTurntable.state().count}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular',storm.n===1&&storm.t==='Titular 11'&&storm.items===storm.c,JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await sleep(500);
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#turntable').length,flag:document.documentElement.dataset.turntable}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const LABEL='Nombre escrito en el Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="turntable"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="turntable"]').click();
  await page.waitForSelector('#studio section.tt-s-panel:not([hidden])');
  check('Studio · la pestaña «Mesa giratoria» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="turntable"]').length===1));
  await page.locator(`#studio [data-tt-path="${KEY}.enabled"]`).check();
  await ready(page);
  const ids=await page.evaluate(()=>[...document.querySelectorAll('#studio details[data-tt-item]')].map(d=>d.dataset.ttItem));
  const B=ids[1];
  const card=page.locator(`#studio details[data-tt-item="${B}"]`);
  await card.locator('summary').click();
  await card.locator(`[data-tt-item-field="${B}:label"]`).fill(LABEL);
  await card.locator(`[data-tt-item-field="${B}:label"]`).dispatchEvent('change');
  await page.waitForFunction(([k,id,c])=>(window.RestaurantStudioConfig.get(`${k}.items`)||[]).some(x=>x.id===id&&x.label===c),[KEY,B,LABEL]);
  const saved=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`),KEY);
  check('Studio · al editar un plato, los de la carta pasan a ser platos propios (y se guarda el nombre)',saved.length===ids.length&&saved.map(x=>x.id).join()===ids.join(),saved.map(x=>x.id).join());
  await page.locator('#studio [data-tt-fact="0:field"]').selectOption('allergens');
  await page.waitForFunction(k=>(window.RestaurantStudioConfig.get(`${k}.facts`)||[])[0]?.field==='allergens',KEY,{timeout:5000}).catch(()=>{});
  const ry0=(await st(page)).geo.ry;
  await page.locator(`#studio [data-tt-path="${KEY}.table.tilt"]`).evaluate(e=>{e.value='.5';e.dispatchEvent(new Event('change',{bubbles:true}))});
  await page.waitForFunction(r=>window.RestaurantTurntable.state().geo.ry>r*1.4,ry0,{timeout:5000}).catch(()=>{});
  const ry1=(await st(page)).geo.ry;
  check('Studio · datos de la ficha e inclinación de la mesa llegan a la página',
    await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.facts`)[0].field==='allergens',KEY)&&ry1>ry0*1.4,`ry ${ry0.toFixed(0)} → ${ry1.toFixed(0)}`);
  const c2=page.locator(`#studio details[data-tt-item="${B}"]`);
  if(!await c2.evaluate(d=>d.open))await c2.locator('summary').click();
  await page.locator('#studio section.tt-s-panel').screenshot({path:path.join(OUT,'s-01-studio-control.png')});
  await c2.locator(`[data-tt-show="${B}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantTurntable.state().frontId===id&&window.RestaurantTurntable.state().detail,B,{timeout:15000}).catch(()=>{});
  await sleep(700);
  const seen=await st(page);
  await page.screenshot({path:path.join(OUT,'s-02-pagina-desde-el-studio.png')});
  const allergens=await page.evaluate(id=>{const d=window.RestaurantStudioConfig.get('dishes').find(x=>x.id===id),lang=(document.documentElement.lang||'').slice(0,2);
    return window.RestaurantStudioConfig.get('i18n')?.[lang]?.dishes?.[id]?.allergens||d?.allergens||''},seen.dishId);
  check('Studio → página · «Ver en la página» trae ESE plato delante y abre su ficha con el nombre y el dato nuevos',
    seen.frontId===B&&seen.detail&&seen.panel.name===LABEL&&(!allergens||seen.panel.facts[0]?.[1]===allergens),JSON.stringify({f:seen.frontId,n:seen.panel.name,d:seen.panel.facts[0]}));
  await page.evaluate(()=>window.RestaurantTurntable.close());

  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(()=>window.RestaurantTurntable?.state().mounted,null,{timeout:30000}).catch(()=>{});
    await fr.evaluate(id=>{const s=window.RestaurantTurntable.state();window.RestaurantTurntable.turnTo(s.items.findIndex(i=>i.id===id))},B).catch(()=>{});
    await fr.waitForFunction(c=>window.RestaurantTurntable.state().front_label.name===c,LABEL,{timeout:15000}).catch(()=>{});
    const pv=await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',name:window.RestaurantTurntable?.state().front_label.name||''}));
    check('Studio → Preview real · el iframe hijo muestra el plato con su nombre nuevo',pv.child==='child'&&pv.name===LABEL,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  await sleep(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  check('recarga · el nombre nuevo sigue ahí',await page.evaluate(([id,c])=>{const s=window.RestaurantTurntable.state();window.RestaurantTurntable.turnTo(s.items.findIndex(i=>i.id===id));
    return new Promise(r=>setTimeout(()=>r(window.RestaurantTurntable.state().front_label.name===c),900))},[B,LABEL]));

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class34-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await sleep(400);
  const mareaFile=JSON.parse(fs.readFileSync(PRESET,'utf8')).config;
  const mt=mareaFile.modules.turntable;
  const mb=await toStage(page);
  await page.mouse.move(5,5);await sleep(700);
  const marea=await page.evaluate(()=>({s:window.RestaurantTurntable.state(),crop:document.querySelector('#turntable .tt-stage').dataset.crop}));
  const mDishes=mareaFile.dishes.filter(d=>d.enabled!==false&&d.image).slice(0,mt.fromMenu);
  check('MAREA · sus platos, sus textos, platos en círculo y la barra girando sola',
    marea.s.count===mDishes.length&&marea.s.items.map(i=>i.id).join()===mDishes.map(d=>d.id).join()&&marea.s.title===mt.title
    &&marea.s.count_label===mt.labels.count.replace('{n}',String(mDishes.length))&&marea.crop==='round'&&marea.s.spinning,
    `${marea.s.count} · ${marea.s.count_label} · ${marea.crop} · girando ${marea.s.spinning}`);
  check('MAREA · nada de LÚMINA',!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).includes(LABEL));
  await page.mouse.move(mb.x+mb.w*.5,mb.y+mb.h*.4);await settle(page);
  await page.evaluate(()=>window.RestaurantTurntable.open());await sleep(700);
  await page.screenshot({path:path.join(OUT,'s-03-marea.png')});
  await page.evaluate(()=>window.RestaurantTurntable.close());
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);
  const back=await page.evaluate(([k,id,c])=>(window.RestaurantStudioConfig.get(`${k}.items`)||[]).some(x=>x.id===id&&x.label===c)&&window.RestaurantStudioConfig.get(`${k}.table.crop`)!=='round',[KEY,B,LABEL]);
  check('LÚMINA reimportada · conserva su plato editado y sus fotos recortadas',back);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS34_TURNTABLE_PASS':'CLASS34_TURNTABLE_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

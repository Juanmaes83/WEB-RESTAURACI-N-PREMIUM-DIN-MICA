/* CLASS 36 — BODEGA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: vinos desde la configuración (tipo → forma y vidrio, texto de la etiqueta
        según su color, platos de la carta que existen), escena saneada, y la geometría
        del lienzo: cubrir, parte visible, pared visible, botellas en las baldas;
     2. OFF es OFF: sin sección, sin motor, sin estilos;
     3. ESCRITORIO: las botellas son las de la configuración; el ratón real levanta una y
        dice su nombre; un clic la saca: la etiqueta SALE DE LA BOTELLA y se despliega en
        la pared (cambian los píxeles), la copa se llena, el título y la ficha dicen SUS
        datos y «Marida con» abre la ficha de ESE plato; flechas; Escape la devuelve y el
        foco vuelve a la botella; filtros por tipo; teclado;
     4. LA TÉCNICA DE LA REFERENCIA: con una foto subida en el Studio (generada aquí, con
        la pared y la balda pintadas de colores puros), la pared y las botellas caen
        EXACTAMENTE sobre lo pintado en la foto, a cuatro tamaños de pantalla (píxeles);
     5. móvil (pared estrecha, todo dentro de la pantalla); movimiento reducido;
     6. ráfaga de cambios = UNA sección; apagar lo retira;
     7. Studio → página → Preview real → recarga; MAREA (cerveza, sonido opcional) sin
        contaminación; LÚMINA reimportada intacta.

   Ningún id, nombre, precio o texto está escrito aquí: todo se lee de la configuración
   y de la carta.

   Uso:  node tests/class36-cellar-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class36-cellar');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-CELLAR.json');
const ROOM=path.join(ROOT,'tests','.class36-room.png');
const M=createRequire(import.meta.url)(path.join(ROOT,'class36-cellar-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.cellar';
const M_ORDER=createRequire(import.meta.url)(path.join(ROOT,'class32-order-model.js'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,t=1.5)=>Math.abs(a-b)<=t;

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'d1',name:'Uno'},{id:'d2',name:'Dos',enabled:false},{id:'d3',name:'Tres'}];
  const s=M.normalize({enabled:true,wines:[
    {id:'a',name:'A',type:'tinto',dishes:['d1','d2','zz','d1','d3']},
    {id:'a',name:'B',type:'nada',label:{color:'#111111'}},
    {name:'',type:'blanco'},
    {name:'C',type:'cerveza',shape:'cava',label:{color:'#f5f0e0'},vintage:'2019'}]},menu);
  check('modelo · vinos de la configuración: sin nombre fuera, ids únicos, platos que existen y están encendidos',
    s.wines.map(w=>w.id).join()==='a,a-2,vino-4'&&s.wines[0].dishes.join()==='d1,d3',s.wines.map(w=>`${w.id}:${w.dishes}`).join(' '));
  check('modelo · el tipo decide forma y vidrio (tipo desconocido = el primero); se puede forzar la forma',
    s.wines[0].shape==='bordeaux'&&s.wines[1].type==='tinto'&&s.wines[2].shape==='cava'&&s.wines[2].type==='cerveza'&&s.types.map(t=>t.id).join()==='tinto,cerveza',
    s.wines.map(w=>`${w.type}/${w.shape}`).join());
  check('modelo · el texto de la etiqueta es claro sobre etiqueta oscura y oscuro sobre clara',
    s.wines[1].label.ink==='#f6f1e6'&&s.wines[2].label.ink==='#17130f'&&s.wines[2].vintage==='2019');
  check('modelo · hacen falta dos botellas',M.ready(s)&&!M.ready(M.normalize({enabled:true,wines:[{name:'x'}]},menu))&&!M.ready({...s,enabled:false}));
  const sc=M.normalize({scene:{wall:{x:.7,w:.9,y:-1,h:3},ledges:[{x0:.8,x1:.2,y:.9},{x0:.1,x1:.12,y:.5},{x0:.1,x1:.9,y:.6}],wallColor:'rojo'}},[]).scene;
  check('modelo · escena saneada: la pared no se sale, las baldas al revés se enderezan, las cortas fuera, ordenadas de arriba abajo',
    near(sc.wall.x+sc.wall.w,1,1e-9)&&sc.wall.y===0&&sc.wall.h===1&&sc.ledges.length===2&&sc.ledges[0].y===.6&&sc.ledges[1].x0===.2&&sc.wallColor===M.DEFAULTS.scene.wallColor,
    JSON.stringify(sc.ledges));
  const W=1600,H=900;
  const c1=M.cover(1600,900,W,H),c2=M.cover(390,844,W,H),v2=M.visible(390,844,W,H);
  check('modelo · lienzo: en 16:9 se ve entero; en un móvil se recorta por los lados y se centra',
    c1.s===1&&c1.ox===0&&near(c2.s,844/900,1e-9)&&near(v2.x0+v2.x1,W,1e-6)&&v2.y0===0&&v2.y1===H&&near(v2.x1-v2.x0,390/c2.s,1e-6));
  const wb=M.wallBox({x:.1,y:.1,w:.8,h:.5},v2,W,H);
  check('modelo · la pared que se usa es la que se ve (con margen)',near(wb.x,v2.x0+8,1e-6)&&near(wb.w,v2.x1-v2.x0-16,1e-6)&&wb.y===90,JSON.stringify(wb));
  const sh=M.shelf(8,[{x0:.2,x1:.8,y:.6},{x0:.2,x1:.8,y:.85}],v2,W,H,{max:70,min:26,gap:10});
  const sh1=M.shelf(6,[{x0:.2,x1:.8,y:.85}],M.visible(1600,900,W,H),W,H,{max:70,gap:10});
  check('modelo · botellas: caben todas en lo visible, en orden de balda, sin pisarse y con el pie en la balda',
    sh.length===8&&sh.every((p,i)=>i===0||p.ledge>sh[i-1].ledge||p.x-sh[i-1].x>=p.w+9.99)&&sh.every(p=>p.x-p.w/2>=v2.x0&&p.x+p.w/2<=v2.x1)
    &&sh1.length===6&&sh1.every(p=>p.w===70&&p.y===.85*H),sh.map(p=>`${p.ledge}:${Math.round(p.x)}`).join(' '));
  check('modelo · anterior / siguiente dan la vuelta',M.step(['a','b','c'],'c',1)==='a'&&M.step(['a','b','c'],'a',-1)==='c'&&M.step(['a','b'],'x',1)==='a');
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
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.cellar==='ready'&&window.RestaurantCellar?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantCellar.state());
const settle=page=>page.waitForFunction(()=>{const s=window.RestaurantCellar.state();return !s.animating&&(!s.out||s.landed)},null,{timeout:6000}).catch(()=>{});
async function toCellar(page){
  await page.evaluate(()=>{const s=document.querySelector('#cellar');scrollTo({top:scrollY+s.getBoundingClientRect().top,behavior:'instant'})});
  await sleep(450);
}
/* la configuración y la carta, leídas sin el motor */
const expected=page=>page.evaluate(k=>{
  const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
  const dishes=C.get('dishes').filter(d=>d.enabled!==false);
  const cfg=C.get(k)||{};
  return {wines:(cfg.wines||[]).filter(w=>w.name).map(w=>({...w,pairs:(w.dishes||[]).filter(id=>dishes.some(d=>d.id===id)).map(id=>tr[id]?.name||dishes.find(d=>d.id===id).name)})),
    labels:cfg.labels||{},types:cfg.types||[],title:cfg.title,scene:cfg.scene||{},sound:cfg.sound||{}};
},KEY);
/* dónde DEBEN estar la pared y la balda en pantalla, con la geometría del modelo */
const expectedGeo=(sec,scene,H)=>{
  const W=1600,c=M.cover(sec.w,sec.h,W,H),v=M.visible(sec.w,sec.h,W,H),wb=M.wallBox(scene.wall,v,W,H);
  return {wall:{x:sec.x+c.ox+wb.x*c.s,y:sec.y+c.oy+wb.y*c.s,w:wb.w*c.s,h:wb.h*c.s},
    ledges:scene.ledges.map(l=>sec.y+c.oy+l.y*H*c.s),s:c.s};
};
/* saca cada botella visible y mide: ninguna pieza (etiqueta, copa, título, ficha, filtros visibles) pisa a otra y todas caben en la pared */
async function collisions(page){
  const ids=(await st(page)).bottles.filter(b=>b.shown).map(b=>b.id),bad=[];
  for(const id of ids){
    await page.evaluate(id=>window.RestaurantCellar.pull(id),id);await settle(page);
    /* se mide quieto: la copa, el título y la ficha entran con transiciones CSS (hasta 0,8 s) */
    await page.evaluate(()=>Promise.race([
      Promise.all(document.querySelector('#cellar').getAnimations({subtree:true})
        .filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))),
      new Promise(r=>setTimeout(r,3000))]));
    const r=await page.evaluate(()=>{
      const q=k=>document.querySelector('#cellar '+k),box=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width}};
      const out={};
      for(const k of ['.bd-label','.bd-glass','.bd-tblock','.bd-card','.bd-filters']){
        const e=q(k);if(!e)continue;const cs=getComputedStyle(e),b=box(e);
        if(cs.visibility!=='hidden'&&+cs.opacity>0&&b.w>0&&e.childElementCount)out[k]=b;
      }
      return {wall:box(q('.bd-wall')),out};
    });
    const ks=Object.keys(r.out);
    for(const k of ks){const a=r.out[k];if(a.x<r.wall.x-1||a.r>r.wall.r+1||a.y<r.wall.y-1||a.b>r.wall.b+1)bad.push(`${id}: ${k} se sale de la pared`)}
    for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){
      const a=r.out[ks[i]],b=r.out[ks[j]];
      if(Math.min(a.r,b.r)-Math.max(a.x,b.x)>1&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>1)bad.push(`${id}: ${ks[i]} pisa ${ks[j]}`);
    }
  }
  await page.evaluate(()=>window.RestaurantCellar.back());await settle(page);
  return bad;
}
const secRect=page=>page.evaluate(()=>{const r=document.querySelector('#cellar').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#cellar'),engine:!!window.RestaurantCellar,css:!!document.querySelector('link[href*="styles-v36"]')}));
  check('apagado · sin sección, sin motor, sin estilos',!off.sec&&!off.engine&&!off.css,JSON.stringify(off));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------- 2b · botellas reales, también guardadas */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await toCellar(page);
  const lib=src=>/^assets\/biblioteca\/bodega\/(botella-[a-z]+|pared-bodega)\.webp$/.test(src||'');
  const shelf=()=>page.evaluate(()=>[...document.querySelectorAll('#cellar img')].map(i=>({src:i.getAttribute('src')||'',ok:i.complete&&i.naturalWidth>0})));
  await page.waitForFunction(()=>[...document.querySelectorAll('#cellar img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  let imgs=await shelf();const n=(await st(page)).bottles.length;
  check('bodega por defecto · pared y botellas son las fotos de la biblioteca, cargadas',
    imgs.length===n+1&&imgs.every(i=>lib(i.src)&&i.ok),imgs.map(i=>i.src.split('/').pop()).join(','));
  /* un proyecto guardado antes de esto: vinos sin foto, una balda, pared dibujada, botellas de 210 */
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;
    C.set(`${k}.wines`,C.get(`${k}.wines`).map(w=>{const x={...w};delete x.image;return x}));
    C.set(`${k}.scene.wall`,{x:0.1,y:0.1,w:0.8,h:0.52});C.set(`${k}.scene.ledges`,[{x0:0.24,x1:0.76,y:0.86}]);C.set(`${k}.bottle.height`,210)},KEY);
  await sleep(900);await ready(page);await settle(page);
  await page.waitForFunction(()=>[...document.querySelectorAll('#cellar img')].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:15000}).catch(()=>{});
  imgs=await shelf();const s=await st(page),sec=await secRect(page);
  const g=expectedGeo(sec,M.normalize(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY),[]).scene,s.geo.H);
  check('proyecto guardado sin fotos · cada vino sale con la botella real de su tipo',
    imgs.filter(i=>/botella-/.test(i.src)).length===n&&imgs.every(i=>lib(i.src)&&i.ok),imgs.map(i=>i.src.split('/').pop()).join(','));
  check('proyecto guardado · la pared de la foto trae su balda y cada pie cae en ella',
    g.ledges.length===1&&s.bottles.every(b=>g.ledges.some(y=>near(b.rect.y+b.rect.h,y,2))),`${g.ledges.length} balda(s) · y ${g.ledges.map(Math.round)}`);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.bottle.photos`,'drawn'),KEY);
  await sleep(900);await ready(page);await settle(page);
  imgs=await shelf();
  check('«dibujadas» en el Studio · las botellas vuelven a dibujarse',imgs.filter(i=>/botella-/.test(i.src)).length===0,imgs.map(i=>i.src.split('/').pop()).join(',')||'ninguna foto de botella');
  await page.screenshot({path:path.join(OUT,'d-00-botellas-reales.png')});
  check('botellas reales · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- 3 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  await toCellar(page);
  let s=await st(page);
  const place=await page.evaluate(()=>{const x=document.querySelector('#cellar'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#cellar').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  check('estantería · una botella por vino de la configuración, en su orden, todas en la balda',
    s.bottles.map(b=>b.id).join()===E.wines.map(w=>w.id).join()&&s.bottles.every(b=>b.shown)&&s.title===E.title&&s.count===M.fill(E.labels.count||M.DEFAULTS.labels.count,{n:E.wines.length}),
    `${s.bottles.length} botellas · «${s.count}»`);
  /* el orden es el de la carta (la lista de tipos), no el de la primera botella de cada tipo */
  const types=M.types(E.types).map(t=>t.id).filter(id=>E.wines.some(w=>w.type===id));
  check('estantería · un filtro por cada tipo que hay, en el orden de la carta, más «Todos»',s.filters.length===types.length+1&&s.filters.slice(1).map(f=>f.type).join()===types.join(),s.filters.map(f=>f.label).join(' · '));
  const sec=await secRect(page);
  const g=expectedGeo(sec,M.normalize(E,[]).scene,s.geo.H);   // con foto, el alto del lienzo es el de la foto
  check('lienzo · la pared en pantalla es la que dice la geometría del modelo',
    near(s.wall.x,g.wall.x)&&near(s.wall.y,g.wall.y)&&near(s.wall.w,g.wall.w)&&near(s.wall.h,g.wall.h),`${JSON.stringify(s.wall)} ≈ ${JSON.stringify(g.wall)}`);
  check('lienzo · cada botella tiene el pie en una balda',s.bottles.every(b=>g.ledges.some(y=>near(b.rect.y+b.rect.h,y,2))),`${Math.round(s.bottles[0].rect.y+s.bottles[0].rect.h)} ≈ ${Math.round(g.ledges[0])}`);
  check('sin sonido configurado: ni botón ni audio',!s.sound.available&&!s.sound.context);
  await page.screenshot({path:path.join(OUT,'d-01-estanteria.png')});

  /* ratón real: pasar por encima levanta la botella y dice su nombre */
  const wi=E.wines.findIndex(w=>w.pairs.length&&(w.glass||w.bottle)),w=E.wines[wi];
  const b0=s.bottles[wi].rect;
  await page.mouse.move(b0.x+b0.w/2,b0.y+b0.h*.6,{steps:8});await sleep(550);
  const hov=await page.evaluate(id=>{const b=document.querySelector(`#cellar [data-bd-wine="${id}"]`),t=b.querySelector('.bd-tip');
    return {y:b.getBoundingClientRect().top,tip:getComputedStyle(t).opacity,text:t.textContent}},w.id);
  check('ratón · pasar por encima levanta la botella y dice su nombre',hov.y<b0.y-6&&hov.tip==='1'&&hov.text.includes(w.name),`${Math.round(b0.y-hov.y)} px · «${hov.text}»`);
  const wallClip={x:Math.round(s.wall.x),y:Math.round(s.wall.y),width:Math.round(s.wall.w),height:Math.round(s.wall.h)};
  const before=await page.screenshot({clip:wallClip});
  /* clic real: la etiqueta sale DE la botella */
  const start=await page.evaluate(async([x,y])=>{
    const ev={bubbles:true,cancelable:true,clientX:x,clientY:y,view:window};
    const b=document.elementFromPoint(x,y)?.closest('.bd-bottle');
    b.dispatchEvent(new PointerEvent('pointerdown',ev));b.dispatchEvent(new MouseEvent('mousedown',ev));
    b.dispatchEvent(new PointerEvent('pointerup',ev));b.dispatchEvent(new MouseEvent('mouseup',ev));b.click();
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const l=document.querySelector('#cellar .bd-label').getBoundingClientRect(),q=b.getBoundingClientRect();
    return {lw:l.width,lx:l.left+l.width/2,ly:l.top,bx:q.left+q.width/2,by:q.top,anim:window.RestaurantCellar.state().animating};
  },[b0.x+b0.w/2,b0.y+b0.h*.6]);
  await settle(page);await sleep(1300);
  s=await st(page);
  const finalLabel=await page.evaluate(()=>{const l=document.querySelector('#cellar .bd-label').getBoundingClientRect();return {w:l.width,x:l.left+l.width/2}});
  check('sacar · la etiqueta empieza pequeña SOBRE la botella y se despliega en la pared',
    start.anim>0&&start.lw<finalLabel.w*.5&&Math.abs(start.lx-start.bx)<Math.abs(finalLabel.x-start.bx)*.5&&start.ly>s.wall.y+s.wall.h*.4,
    `inicio ${Math.round(start.lw)} px en x ${Math.round(start.lx)} (botella ${Math.round(start.bx)}) → ${Math.round(finalLabel.w)} px en x ${Math.round(finalLabel.x)}`);
  const after=await page.screenshot({clip:wallClip});
  check('sacar · la pared cambia de verdad (píxeles distintos)',!before.equals(after));
  const meta=[w.vintage,w.grape].filter(Boolean);
  check('sacar · etiqueta, título y ficha dicen SUS datos (de la configuración)',
    s.out===w.id&&s.landed&&s.label.name===w.name&&s.label.do===(w.do||'')&&s.title2.name===w.name
    &&meta.every(m=>s.title2.meta.includes(m))
    &&JSON.stringify(s.card.prices.map(p=>p[1]))===JSON.stringify([w.glass,w.bottle].filter(Boolean))&&s.card.notes===(w.notes||'')
    &&JSON.stringify(s.card.pairs.map(p=>p.name))===JSON.stringify(w.pairs),
    `${s.label.name} · ${s.card.prices.map(p=>p.join(' ')).join(' / ')} · ${s.card.pairs.map(p=>p.name)}`);
  const pour=await page.evaluate(()=>{const l=document.querySelector('#cellar .bd-liquid');return {t:getComputedStyle(l).transform,glass:getComputedStyle(document.querySelector('#cellar .bd-glass')).opacity}});
  check('sacar · la copa aparece y se llena',pour.glass==='1'&&(pour.t==='none'||pour.t==='matrix(1, 0, 0, 1, 0, 0)'),JSON.stringify(pour));
  const focus=await page.evaluate(()=>document.activeElement?.id);
  check('sacar · el foco va al nombre del vino; la botella queda levantada',focus==='bd-t-name'&&s.bottles[wi].out,focus);
  await page.screenshot({path:path.join(OUT,'d-02-etiqueta.png')});

  /* flechas */
  await page.locator('#cellar [data-bd-next]').click();await settle(page);await sleep(300);
  s=await st(page);
  const nxt=E.wines[(wi+1)%E.wines.length];
  check('→ saca el siguiente vino de la balda',s.out===nxt.id&&s.label.name===nxt.name&&s.bottles.filter(b=>b.out).length===1,s.out);
  await page.locator('#cellar [data-bd-prev]').click();await settle(page);await sleep(300);
  check('← vuelve al anterior',(await st(page)).out===w.id);

  /* «Marida con» → ficha del plato */
  const pid=s.card.pairs[0]?.id||(await st(page)).card.pairs[0].id;
  await page.locator(`#cellar [data-bd-dish="${(await st(page)).card.pairs[0].id}"]`).click();
  const dId=(await st(page)).card.pairs[0].id;
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,dId,{timeout:15000}).catch(()=>{});
  const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
  check('«Marida con» abre la ficha compartida de ESE plato',opened.open==='open'&&opened.id===dId,JSON.stringify(opened));
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open'&&!document.querySelector('#dish-detail.is-open'),null,{timeout:5000}).catch(()=>{});
  await sleep(300);
  check('Escape cierra sólo la ficha del plato: la botella sigue fuera',(await st(page)).out===w.id,pid);
  await page.locator('#cellar .bd-t-name').focus();
  await page.keyboard.press('Escape');await settle(page);await sleep(900);
  s=await st(page);
  const back=await page.evaluate(id=>document.activeElement?.dataset?.bdWine===id,w.id);
  check('Escape devuelve la botella a la balda y el foco a ella',!s.out&&!s.bottles[wi].out&&back,`out «${s.out}»`);

  /* filtros */
  const ty=types.find(t=>E.wines.filter(x=>x.type===t).length<E.wines.length)||types[0];
  await page.locator(`#cellar .bd-filter[data-bd-type="${ty}"]`).click();await sleep(400);
  s=await st(page);
  check('filtro · las botellas de otros tipos se apagan; las de ese tipo siguen',
    s.filter===ty&&s.bottles.every(b=>b.dim===(b.type!==ty))&&s.filters.find(f=>f.type===ty).pressed,`${ty}: ${s.bottles.filter(b=>!b.dim).map(b=>b.id)}`);
  const inType=E.wines.filter(x=>x.type===ty).map(x=>x.id);
  await page.locator(`#cellar [data-bd-wine="${inType[0]}"]`).click();await settle(page);await sleep(200);
  const seen=[];for(let i=0;i<inType.length+1;i++){seen.push((await st(page)).out);await page.locator('#cellar [data-bd-next]').click();await settle(page);await sleep(150)}
  check('filtro · → recorre sólo los de ese tipo',seen.every(id=>inType.includes(id))&&new Set(seen).size===inType.length,seen.join(' → '));
  await page.screenshot({path:path.join(OUT,'d-03-filtro.png')});
  /* con la pared de foto, la ficha de la botella fuera cubre los filtros: se devuelve antes */
  await page.evaluate(()=>window.RestaurantCellar.back());await settle(page);await sleep(300);
  await page.locator('#cellar .bd-filter[data-bd-type=""]').click();await sleep(300);
  check('filtro · «Todos» vuelve a encender la balda entera',(await st(page)).bottles.every(b=>!b.dim));
  await page.evaluate(()=>window.RestaurantCellar.back());await settle(page);await sleep(900);

  /* teclado */
  const k=E.wines[E.wines.length-1];
  await page.locator(`#cellar [data-bd-wine="${k.id}"]`).focus();
  await page.keyboard.press('Enter');await settle(page);await sleep(200);
  check('teclado · Intro sobre una botella la saca',(await st(page)).out===k.id);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------- 3b · composición: con cualquier vino fuera, nada se pisa */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  for(const [vw,vh] of [[1920,1080],[1440,900],[1280,720],[1024,768],[820,1180]]){
    await page.setViewportSize({width:vw,height:vh});await toCellar(page);await sleep(300);
    const narrow=(await st(page)).narrow,bad=await collisions(page);
    check(`composición ${vw}×${vh} · con cada vino fuera, etiqueta, copa, título, ficha y filtros dentro de la pared y sin pisarse`,
      bad.length===0,`${narrow?'apilada':'tres columnas'}${bad.length?' · '+bad.join(' | '):''}`);
  }
  check('composición · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------- 4 · la técnica: foto del local */
{
  /* una «foto» de prueba: pared magenta y balda cian, en fracciones conocidas */
  const PH={w:2000,h:1250},WALL={x:.14,y:.12,w:.72,h:.5},LEDGE={x0:.26,x1:.74,y:.84};
  {
    const ctx=await browser.newContext({viewport:{width:PH.w,height:PH.h}});const p=await ctx.newPage();
    await p.setContent(`<body style="margin:0"><div style="position:relative;width:${PH.w}px;height:${PH.h}px;background:#6b6f73">
      <div style="position:absolute;left:${WALL.x*100}%;top:${WALL.y*100}%;width:${WALL.w*100}%;height:${WALL.h*100}%;background:#ff00aa"></div>
      <div style="position:absolute;left:${LEDGE.x0*100}%;width:${(LEDGE.x1-LEDGE.x0)*100}%;top:${LEDGE.y*100}%;height:${PH.h*.03}px;background:#00e5ff"></div></div></body>`);
    await p.screenshot({path:ROOM,clip:{x:0,y:0,width:PH.w,height:PH.h}});await ctx.close();
  }
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="cellar"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="cellar"]').click();
  await page.waitForSelector('#studio section.bds-panel:not([hidden])');
  await page.locator('#studio [data-bds-photo-upload]').setInputFiles(ROOM);
  await page.waitForFunction(k=>!!window.RestaurantStudioConfig.get(`${k}.scene.photo`)?.ref,KEY,{timeout:15000});
  await page.evaluate(([k,w,l])=>{window.RestaurantStudioConfig.set(`${k}.scene.wall`,w);window.RestaurantStudioConfig.set(`${k}.scene.ledges`,[l])},[KEY,WALL,LEDGE]);
  await page.waitForFunction(()=>window.RestaurantCellar.state().scene.mode==='photo',null,{timeout:15000}).catch(()=>{});
  await page.locator('#studio [data-bds-guides]').click();
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});
  await sleep(500);
  let s=await st(page);
  check('foto · subida en el Studio: la escena pasa a la foto, con su proporción, y se marcan pared y balda',
    s.scene.mode==='photo'&&!!s.scene.photo&&s.geo.H===Math.round(1600*PH.h/PH.w)&&s.scene.guides,
    `${s.scene.mode} · H ${s.geo.H} · marcas ${s.scene.guides}`);
  const px=async(x,y)=>{const b=await page.screenshot({clip:{x:Math.round(x)-1,y:Math.round(y)-1,width:3,height:3}});
    const img=await page.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=3;c.height=3;
      const g=c.getContext('2d');g.drawImage(i,0,0);return [...g.getImageData(1,1,1,1).data].slice(0,3)},b.toString('base64'));return img};
  /* por el tono, no por el brillo: la sombra de contacto de la botella oscurece la balda bajo el pie */
  const magenta=c=>c[0]>200&&c[1]<80&&c[2]>120,cyan=c=>c[0]<60&&c[1]>100&&c[2]>120&&Math.abs(c[1]/c[2]-229/255)<.08;
  const sizes=[[1440,900],[1280,720],[1920,1080],[390,844]];
  for(const [vw,vh] of sizes){
    await page.setViewportSize({width:vw,height:vh});
    await page.evaluate(()=>window.RestaurantCellar.back());
    await toCellar(page);await sleep(500);
    s=await st(page);
    const inset=Math.max(6,10*s.geo.s);
    const vis=await page.evaluate(()=>{const r=document.querySelector('#cellar').getBoundingClientRect();return {l:Math.max(0,r.left),r:Math.min(innerWidth,r.right)}});
    /* dentro de la pared (esquinas, sin tapar por textos): magenta; la balda bajo los pies: cian */
    const wallTL=await px(s.wall.x+inset,s.wall.y+s.wall.h-inset),wallTR=await px(s.wall.x+s.wall.w-inset,s.wall.y+s.wall.h-inset);
    const shown=s.bottles.filter(b=>b.shown);
    const feet=[];for(const b of [shown[0],shown[shown.length-1]])feet.push(await px(b.rect.x+b.rect.w/2,b.rect.y+b.rect.h+3*s.geo.s+1));
    const outside=s.wall.x-inset>vis.l+2?await px(s.wall.x-inset,s.wall.y+s.wall.h/2):[0,0,0];
    check(`foto ${vw}×${vh} · la pared cae sobre la pared de la foto y los pies de las botellas sobre su balda (píxeles)`,
      magenta(wallTL)&&magenta(wallTR)&&!magenta(outside)&&feet.every(cyan)&&shown.length===s.bottles.length,
      `pared ${wallTL}/${wallTR} · fuera ${outside} · pies ${feet.map(f=>f.join(',')).join(' / ')} · ${shown.length}/${s.bottles.length}`);
    if(vw===1440||vw===390)await page.screenshot({path:path.join(OUT,`f-${vw}-foto.png`)});
  }
  await page.setViewportSize({width:1440,height:900});
  check('foto · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
  fs.rmSync(ROOM,{force:true});
}

/* ------------------------------------------------------------------ móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  await toCellar(page);
  let s=await st(page);
  check('móvil · pared estrecha dentro de la pantalla y todas las botellas en la balda visible',
    s.narrow&&s.wall.x>=0&&s.wall.x+s.wall.w<=390&&s.bottles.every(b=>b.shown&&b.rect.x>=0&&b.rect.x+b.rect.w<=390),
    `pared ${Math.round(s.wall.x)}–${Math.round(s.wall.x+s.wall.w)} · ${s.bottles.filter(b=>b.shown).length}/${s.bottles.length}`);
  await page.screenshot({path:path.join(OUT,'m-01-estanteria.png')});
  const wi=E.wines.findIndex(w=>w.pairs.length),w=E.wines[wi],b=s.bottles[wi].rect;
  await page.touchscreen.tap(b.x+b.w/2,b.y+b.h*.6);await settle(page);await sleep(1200);
  s=await st(page);
  const rects=await page.evaluate(()=>Object.fromEntries(['.bd-label','.bd-tblock','.bd-card','.bd-glass'].map(k=>{const r=document.querySelector('#cellar '+k).getBoundingClientRect();return [k,{x:r.left,y:r.top,r:r.right,b:r.bottom}]})));
  const inside=Object.values(rects).every(r=>r.x>=s.wall.x-1&&r.r<=s.wall.x+s.wall.w+1);
  const noOverlap=rects['.bd-tblock'].b<=rects['.bd-card'].y+1&&rects['.bd-label'].b<=rects['.bd-tblock'].y+1;
  check('móvil · tocar una botella: etiqueta, título y ficha dentro de la pared, sin pisarse',s.out===w.id&&s.landed&&inside&&noOverlap,JSON.stringify(rects));
  await page.screenshot({path:path.join(OUT,'m-02-etiqueta.png')});
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await toCellar(page);
  const id=(await st(page)).bottles[1].id;
  const r=await page.evaluate(async id=>{const p=window.RestaurantCellar.pull(id);const a=window.RestaurantCellar.state().animating;await p;const s=window.RestaurantCellar.state();return {a,landed:s.landed,out:s.out}},id);
  check('movimiento reducido · sin animación: la etiqueta está desplegada al momento',r.a===0&&r.landed&&r.out===id,JSON.stringify(r));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await sleep(900);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#cellar').length,t:document.querySelector('#cellar .bd-title').textContent,b:document.querySelectorAll('#cellar .bd-bottle').length,w:window.RestaurantCellar.state().bottles.length}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular',storm.n===1&&storm.t==='Titular 11'&&storm.b===storm.w,JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await sleep(500);
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#cellar').length,flag:document.documentElement.dataset.cellar}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------- 6b · Pedido (Class 32): la copa y la botella, a la bolsa */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  const w=E.wines.find(x=>x.glass&&x.bottle)||E.wines.find(x=>x.glass||x.bottle);
  await toCellar(page);
  await page.evaluate(id=>window.RestaurantCellar.pull(id),w.id);await settle(page);
  const noOrder=await page.evaluate(()=>document.querySelectorAll('#cellar .bd-add').length);
  check('pedido · sin Pedido publicado, la ficha del vino no tiene «Añadir»',noOrder===0,`${noOrder} botones`);
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>document.documentElement.dataset.order==='ready'&&document.querySelectorAll('#cellar .bd-add').length>0,null,{timeout:20000}).catch(()=>{});
  const want=[w.glass&&'copa',w.bottle&&'botella'].filter(Boolean);
  const btns=await page.evaluate(()=>[...document.querySelectorAll('#cellar .bd-add')].map(b=>({id:b.dataset.bdOrder,aria:b.getAttribute('aria-label'),serving:b.closest('.bd-price')?.dataset.bdServing})));
  check('pedido · con el Pedido publicado, un «Añadir» por cada precio del vino',
    btns.map(b=>b.id).join()===want.map(s=>`bodega:${w.id}:${s}`).join()&&btns.every(b=>b.aria.includes(w.name)),JSON.stringify(btns));
  const first=want[0],price=M_ORDER.parsePrice(first==='copa'?w.glass:w.bottle);
  await page.locator(`#cellar .bd-add[data-bd-order="bodega:${w.id}:${first}"]`).click();
  await page.waitForFunction(()=>window.RestaurantOrder.bag().length>0,null,{timeout:5000}).catch(()=>{});
  const bag=await page.evaluate(()=>({bag:window.RestaurantOrder.bag(),count:document.documentElement.dataset.orderCount}));
  check('pedido · al pulsar, la bebida entra en la bolsa con su precio',
    bag.bag.length===1&&bag.bag[0].dishId===`bodega:${w.id}:${first}`&&bag.bag[0].qty===1&&bag.count==='1',JSON.stringify(bag));
  await page.evaluate(()=>window.RestaurantOrder.open());
  await page.waitForFunction(()=>document.querySelector('.ord-drawer.is-open'),null,{timeout:5000}).catch(()=>{});
  const drawer=await page.evaluate(()=>document.querySelector('.ord-drawer')?.textContent||'');
  check('pedido · la bolsa muestra el vino, la copa o botella y el total',drawer.includes(w.name)&&drawer.includes(new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(price)),drawer.replace(/\s+/g,' ').slice(0,160));
  await page.evaluate(()=>window.RestaurantOrder.close());
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.drinks.enabled',false));
  await page.waitForFunction(()=>!document.querySelector('#cellar .bd-add')&&window.RestaurantOrder.bag().length===0,null,{timeout:5000}).catch(()=>{});
  const off=await page.evaluate(()=>({btn:document.querySelectorAll('#cellar .bd-add').length,bag:window.RestaurantOrder.bag().length}));
  check('pedido · sin vinos en el Pedido (Studio): se van los botones y la bebida sale de la bolsa',off.btn===0&&off.bag===0,JSON.stringify(off));
  check('pedido · cero errores',errors.length===0,errors.slice(0,3).join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const NAME='Vino escrito en el Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="cellar"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="cellar"]').click();
  await page.waitForSelector('#studio section.bds-panel:not([hidden])');
  check('Studio · la pestaña «Bodega» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="cellar"]').length===1));
  await page.locator(`#studio [data-bds-path="${KEY}.enabled"]`).check();
  await ready(page);
  const E=await expected(page);
  const i=1,w=E.wines[i];
  const card=page.locator(`#studio details[data-bds-wine="${w.id}"]`);
  await card.locator('summary').click();
  const nameIn=card.locator(`[data-bds-wine-field="${i}:name"]`);
  await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  await page.waitForFunction(([k,i,n])=>window.RestaurantStudioConfig.get(`${k}.wines`)[i].name===n,[KEY,i,NAME]);
  /* un plato más con el que marida */
  const dishes=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').filter(d=>d.enabled!==false).map(d=>d.id));
  const extra=dishes.find(d=>!(w.dishes||[]).includes(d));
  await page.locator(`#studio [data-bds-wine-dish="${i}:${extra}"]`).check();
  await page.waitForFunction(([k,i,d])=>window.RestaurantStudioConfig.get(`${k}.wines`)[i].dishes.includes(d),[KEY,i,extra]);
  const otherType=(await page.evaluate(()=>window.RestaurantCellarModel.TYPES.map(t=>t.id))).find(t=>t!==w.type);
  await page.locator(`#studio [data-bds-wine-field="${i}:type"]`).selectOption(otherType);
  await page.waitForFunction(([i,t])=>window.RestaurantCellar.state().bottles[i]?.type===t,[i,otherType],{timeout:5000}).catch(()=>{});
  let s=await st(page);
  check('Studio · nombre, tipo y maridaje llegan a la página (la botella cambia de forma)',
    s.bottles[i].type===otherType&&s.bottles[i].shape===M.TYPES.find(t=>t.id===otherType).shape,`${s.bottles[i].type}/${s.bottles[i].shape}`);
  const n0=E.wines.length;
  await page.locator('#studio [data-bds-wine-add]').click();
  await page.waitForFunction(n=>window.RestaurantCellar.state().bottles.length===n+1,n0,{timeout:5000}).catch(()=>{});
  await page.locator('#studio [data-bds-ledge-add]').click();
  await page.waitForFunction(()=>new Set(window.RestaurantCellar.state().bottles.map(b=>Math.round(b.rect.y+b.rect.h))).size===2,null,{timeout:5000}).catch(()=>{});
  s=await st(page);
  const feet=[...new Set(s.bottles.map(b=>Math.round(b.rect.y+b.rect.h)))];
  check('Studio · «Añadir vino» pone otra botella; «Añadir balda» las reparte en dos baldas',s.bottles.length===n0+1&&feet.length===2&&s.bottles.every(b=>b.shown),`${s.bottles.length} botellas · pies ${feet}`);
  await page.locator('#studio section.bds-panel').screenshot({path:path.join(OUT,'s-01-studio-control.png')});
  if(!await card.evaluate(d=>d.open))await card.locator('summary').click();
  await card.locator(`[data-bds-show="${w.id}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantCellar.state().out===id&&window.RestaurantCellar.state().landed,w.id,{timeout:15000}).catch(()=>{});
  await sleep(800);
  s=await st(page);
  await page.screenshot({path:path.join(OUT,'s-02-pagina-desde-el-studio.png')});
  check('Studio → página · «Ver en la página» saca ESA botella con su nombre nuevo y el plato añadido',
    s.out===w.id&&s.label.name===NAME&&s.card.pairs.some(p=>p.id===extra),`${s.label?.name} · ${s.card?.pairs.map(p=>p.id)}`);
  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(id=>window.RestaurantCellar?.state().mounted&&window.RestaurantCellar.state().bottles.some(b=>b.id===id),w.id,{timeout:30000}).catch(()=>{});
    const pv=await fr.evaluate(async id=>{await window.RestaurantCellar?.pull(id);const s=window.RestaurantCellar?.state();return {child:document.documentElement.dataset.studioPreview||'',name:s?.label?.name||''}},w.id);
    check('Studio → Preview real · el iframe hijo saca la botella con su nombre nuevo',pv.child==='child'&&pv.name===NAME,JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  await sleep(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  s=await st(page);
  const persisted=await page.evaluate(([k,i,n])=>window.RestaurantStudioConfig.get(`${k}.wines`)[i].name===n,[KEY,i,NAME]);
  check('recarga · el vino renombrado, el vino nuevo y las dos baldas siguen ahí',persisted&&s.bottles.length===n0+1&&new Set(s.bottles.map(b=>Math.round(b.rect.y+b.rect.h))).size===2);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class36-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await sleep(400);
  const mc=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.cellar;
  await toCellar(page);
  let ms=await st(page);
  const wallVar=await page.evaluate(()=>getComputedStyle(document.querySelector('#cellar')).getPropertyValue('--bd-wall').trim());
  check('MAREA · su barra: sus botellas (con la cerveza), sus textos y sus colores',
    ms.bottles.map(b=>b.id).join()===mc.wines.map(x=>x.id).join()&&ms.bottles.some(b=>b.shape==='beer')&&ms.title===mc.title&&wallVar===mc.scene.wallColor,
    `${ms.bottles.map(b=>`${b.id}/${b.shape}`).join(' ')} · ${wallVar}`);
  {const beer=await page.evaluate(()=>{const b=document.querySelector('#cellar .bd-bottle[data-type="cerveza"]');const i=b?.querySelector('img.bd-bottle-img');
     return {img:!!i,src:i?.getAttribute('src')||'',svg:!!b?.querySelector('svg'),loaded:!!i&&i.complete&&i.naturalWidth>0}});
   check('MAREA · la cerveza sale con su foto DEMO de la biblioteca, no dibujada',beer.img&&!beer.svg&&/assets\/biblioteca\/bodega\/botella-cerveza\.webp$/.test(beer.src)&&beer.loaded,JSON.stringify(beer))}
  {const bad=await collisions(page);check('MAREA · con cada bebida fuera, nada se pisa ni se sale de la pared',bad.length===0,bad.join(' | '))}
  check('MAREA · nada de LÚMINA',!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).includes(NAME));
  check('MAREA · el sonido está disponible pero no suena (ni existe) hasta pulsarlo',ms.sound.available&&!ms.sound.on&&!ms.sound.context);
  await page.locator('#cellar [data-bd-wine="'+ms.bottles[1].id+'"]').click();await settle(page);await sleep(900);
  await page.locator('#cellar [data-bd-sound]').click();await sleep(300);
  ms=await st(page);
  check('MAREA · al pulsar «Sonido» se crea el audio y suena; otra pulsación lo para',ms.sound.on&&ms.sound.context&&await page.locator('#cellar [data-bd-sound]').getAttribute('aria-pressed')==='true');
  await page.screenshot({path:path.join(OUT,'s-03-marea.png')});
  await page.locator('#cellar [data-bd-sound]').click();await sleep(200);
  check('MAREA · sonido parado',!(await st(page)).sound.on);
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);
  const backL=await page.evaluate(([k,i,n])=>window.RestaurantStudioConfig.get(`${k}.wines`)?.[i]?.name===n&&window.RestaurantStudioConfig.get(`${k}.scene.ledges`).length===2&&window.RestaurantStudioConfig.get(`${k}.sound.enabled`)!==true,[KEY,i,NAME]);
  check('LÚMINA reimportada · conserva su vino renombrado, sus dos baldas y su bodega sin sonido',backL);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------- 9b · más de 24 vinos: la estantería por tramos (29/12/2026) */
for(const [vw,vh,tag] of [[1440,900,'escritorio'],[390,844,'móvil'],[320,568,'móvil pequeño'],[1024,768,'tableta']]){
  const ctx=await browser.newContext({viewport:{width:vw,height:vh},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;C.set(`${k}.wines`,Array.from({length:61},(_,i)=>({id:'w'+(i+1),name:'Ficticio '+(i+1),type:i<47?'tinto':'blanco',vintage:String(2000+i%24),bottle:(10+i)+' €'})))},KEY);
  await sleep(900);await ready(page);await toCellar(page);await settle(page);
  let s=await st(page);const seen=[],per=s.pager?.per;
  const fits=async()=>page.evaluate(()=>{const v=document.querySelector('#cellar .bd-viewport').getBoundingClientRect(),q=[...document.querySelectorAll('#cellar .bd-pages,#cellar .bd-pages .bd-ctrl')].map(e=>e.getBoundingClientRect()),p=document.querySelector('#cellar .bd-pages-now').getBoundingClientRect();
    const hit=[...document.querySelectorAll('#cellar .bd-filters,#cellar .bd-head')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect()).some(f=>[...q.slice(1),p].some(r=>Math.min(r.right,f.right)-Math.max(r.left,f.left)>1&&Math.min(r.bottom,f.bottom)-Math.max(r.top,f.top)>1));
    return {inside:q.every(r=>r.left>=v.left-1&&r.right<=v.right+1&&r.bottom<=v.bottom+1),size:q.slice(1).every(r=>r.width>=44&&r.height>=44),hit,free:q.slice(1).every(r=>!!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.bd-pages'))}});
  /* con el final de la sección a la vista, la barra fija de la web no las tapa */
  await page.evaluate(()=>{const r=document.querySelector('#cellar').getBoundingClientRect();scrollTo({top:scrollY+r.bottom-innerHeight,behavior:'instant'})});await sleep(450);
  const f=await fits();
  check(`más de 24 · ${tag}: hay tramos, los botones caben, llegan al dedo y no pisan nada`,!!s.pager&&per<=24&&per>=1&&s.bottles.length===per&&f.inside&&f.size&&!f.hit&&f.free,`${s.pager?.text} · ${JSON.stringify(f)}`);
  await page.screenshot({path:path.join(OUT,`g-60-${vw}.png`)});
  for(let i=0;i<s.pager.pages;i++){seen.push(...(await st(page)).bottles.filter(b=>b.shown).map(b=>b.id));await page.locator('#cellar .bd-pages .bd-ctrl').last().click();await sleep(60)}
  check(`más de 24 · ${tag}: pasando tramos salen los 61, cada uno una vez, y se vuelve al principio`,seen.length===61&&new Set(seen).size===61&&(await st(page)).pager.page===0,`${seen.length} en ${s.pager.pages} tramos`);
  if(vw===1440){
    await page.evaluate(()=>window.RestaurantCellar.pull('w55'));await settle(page);s=await st(page);
    check('más de 24 · pedir un vino de otro tramo lo busca y lo saca (el sumiller y el pedido lo usan)',s.out==='w55'&&s.bottles.some(b=>b.id==='w55')&&await page.locator('#cellar .bd-pages').evaluate(e=>getComputedStyle(e).visibility)==='hidden',`tramo ${s.pager?.page}`);
    await page.evaluate(()=>window.RestaurantCellar.back());await settle(page);
    await page.locator('#cellar .bd-filter').filter({hasText:/blanco/i}).click();await sleep(300);await settle(page);s=await st(page);
    check('más de 24 · el filtro enseña solo ese tipo; si caben, sin flechas',s.bottles.length===14&&s.bottles.every(b=>+b.id.slice(1)>47)&&s.pager===null,`${s.bottles.length} blancos`);
    await page.evaluate(()=>{document.documentElement.lang='en'});await page.locator('#cellar .bd-filter').first().click();await sleep(300);s=await st(page);
    check('más de 24 · en inglés, en inglés',/ of 61$/.test(s.pager.text)&&await page.locator('#cellar .bd-pages .bd-ctrl').last().getAttribute('aria-label')==='More bottles',s.pager.text);
    await page.locator('#cellar .bd-pages .bd-ctrl').last().focus();await page.keyboard.press('Enter');await sleep(100);
    check('más de 24 · con el teclado también, y el foco se queda en la flecha',(await st(page)).pager.page===1&&await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))==='More bottles');
  }
  check(`más de 24 · ${tag}: sin errores de JS`,errors.length===0,errors.join(' | '));
  await ctx.close();
}
/* con 24 justos, ni flechas ni tramos: como siempre */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}}),page=await ctx.newPage();await boot(page);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.wines`,Array.from({length:24},(_,i)=>({id:'w'+i,name:'Ficticio '+i,type:'tinto'}))),KEY);await sleep(900);await ready(page);const s=await st(page);
  check('24 vinos o menos · la estantería es la de siempre, sin flechas',s.bottles.length===24&&!s.pager&&await page.locator('#cellar .bd-pages').isHidden());await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS36_CELLAR_PASS':'CLASS36_CELLAR_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

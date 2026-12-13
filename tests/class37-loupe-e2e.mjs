/* CLASS 37 — LUPA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):
     1. MODELO: platos y elementos desde la configuración (sin foto o sin elementos no se
        publican; ids únicos; rasgos), geometría de la lente, el aumento HONESTO (nunca más
        del que tiene la foto) y el grabado del aro;
     2. OFF es OFF: sin sección, sin motor, sin estilos, sin descargas;
     3. ESCRITORIO: una sección antes de «Visita»; pestañas, lista y textos de la
        configuración; el RATÓN REAL mueve la lupa y la lista, la etiqueta de la lente y la
        marca siguen al elemento que hay debajo; en un hueco la lista conserva el último;
        el CRISTAL ENSEÑA LA FOTO AUMENTADA (píxeles: el centro de la lente es la foto
        ampliada justo ×aumento); filas de la lista y teclado llevan la lupa; pestañas;
        «Ver la ficha» abre la ficha de ESE plato;
     4. la foto en alta sólo se descarga cuando la sección se acerca;
     5. MÓVIL: tocar el plato lleva la lupa; arrastrar la lupa la mueve sin desplazar la
        página; deslizar fuera de la lupa SÍ desplaza la página; nada se sale;
     6. movimiento reducido; ráfaga de cambios = UNA sección; apagar lo retira;
     7. Studio → página → Preview real → recarga (textos, elementos, «Usar la posición de
        la lupa», foto en alta subida y el aumento que permite); MAREA sin contaminación;
        LÚMINA reimportada intacta.

   Ningún id, nombre o texto está escrito aquí: todo se lee de la configuración y de la carta.

   Uso:  node tests/class37-loupe-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class37-loupe');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-LOUPE.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class37-loupe-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.loupe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const near=(a,b,t=1.5)=>Math.abs(a-b)<=t;
const f3=v=>Number(v).toFixed(3);

/* ------------------------------------------------------------------ 1 · modelo */
{
  const menu=[{id:'d1',name:'Uno',meta:'m1',image:'uno.webp'},{id:'d2',name:'Dos',enabled:false,image:'dos.webp'},{id:'d3',name:'Tres'}];
  const z=(label,x,y,extra={})=>({label,x,y,...extra});
  const s=M.normalize({enabled:true,items:[
    {id:'a',dishId:'d1',zones:[z('Costra',.2,.3,{tags:'uno, dos, uno, tres, cuatro, cinco'}),z('',.5,.5),z('Sin sitio','x',.5),z('Costra',.9,.9,{id:'zona-1'}),z('Ancha',.5,.5,{r:2})]},
    {id:'a',dishId:'d2',image:'propia.webp',zones:[z('Uno',.1,.1)]},
    {id:'b',dishId:'d3',zones:[z('Sin foto',.1,.1)]},
    {id:'c',image:{ref:'project/x'},zones:[]},
    {label:'Suelto',image:'s.webp',zones:[z('Uno',.4,.4)]}]},menu);
  check('modelo · sólo se publican platos con foto (propia o de la carta) y algún elemento; ids únicos',
    s.items.map(i=>i.id).join()==='a,a-2,plato-5'&&s.items[0].image.src==='uno.webp'&&s.items[1].image.src==='propia.webp',
    s.items.map(i=>`${i.id}:${i.image?.src}`).join(' '));
  check('modelo · el plato toma nombre y texto de la carta; un plato apagado de la carta no enlaza',
    s.items[0].label==='Uno'&&s.items[0].caption==='m1'&&s.items[0].dishId==='d1'&&s.items[1].dishId===''&&s.items[2].label==='Suelto');
  const zs=s.items[0].zones;
  check('modelo · elementos: sin nombre o sin sitio fuera; ids únicos; radio acotado; rasgos sin repetir y como mucho cuatro',
    zs.length===3&&zs.map(x=>x.id).join()==='zona-1,zona-1-2,zona-5'&&zs[2].r===.3&&zs[0].r===.07&&zs[0].tags.join()==='uno,dos,tres,cuatro',
    zs.map(x=>`${x.id}/${x.r}`).join(' '));
  check('modelo · hace falta un plato publicable y estar encendida',M.ready(s)&&!M.ready({...s,enabled:false})&&!M.ready(M.normalize({enabled:true,items:[{image:'x.webp',zones:[]}]},[])));
  const d=M.normalize({lens:{zoom:9,size:0,rim:'rojo'},title:'  '},[]);
  check('modelo · lente saneada (aumento ×1,5–×4, tamaño, color) y textos por defecto',
    d.lens.zoom===4&&d.lens.size===.18&&d.lens.rim===M.DEFAULTS.lens.rim&&d.title===''&&M.normalize({},[]).title===M.DEFAULTS.title,JSON.stringify(d.lens));
  check('modelo · radio de la lente: fracción del lado corto, con un mínimo táctil',M.radius(600,400,.5)===100&&M.radius(100,100,.34)===36);
  const zo=M.zoomFor(2.4,850,629),zh=M.zoomFor(2.4,2000,629),zl=M.zoomFor(2.4,300,629);
  check('modelo · aumento honesto: nunca más que los píxeles de la foto (mínimo ×1,5)',
    near(zo.effective,1.5,1e-9)&&zo.limited&&zh.effective===2.4&&!zh.limited&&zl.effective===1.5&&zl.limited,`${f3(zo.effective)} · ${zh.effective} · ${zl.effective}`);
  const g=M.glass(150,80,600,400,100,2);
  check('modelo · el cristal centra el punto mirado: fondo ×aumento desplazado',g.w===1200&&g.h===800&&g.x===100-300&&g.y===100-160);
  const zz=[{id:'a',x:.5,y:.5,r:.1},{id:'b',x:.56,y:.5,r:.1}];
  check('modelo · bajo la lente: el elemento más cercano (en proporción a su radio); en un hueco, ninguno',
    M.pick(zz,600*.55,400*.5,600,400)?.id==='b'&&M.pick(zz,600*.51,400*.5,600,400)?.id==='a'&&M.pick(zz,10,10,600,400)===null);
  check('modelo · el centro de la lente no se sale de la foto ni se pega al borde (margen = EDGE × radio)',
    JSON.stringify(M.inside({x:-5,y:900},600,400))===JSON.stringify({x:0,y:400})&&JSON.stringify(M.inside({x:-5,y:900},600,400,45))===JSON.stringify({x:45,y:355})&&M.inside({x:9,y:9},60,60,45).x===30);
  let c={x:0,y:0},n=0;while(!(c=M.follow(c,{x:100,y:0},.24)).settled&&n<200)n++;
  check('modelo · el muelle llega y se para',c.settled&&c.x===100&&n>5&&n<60,`${n} fotogramas`);
  check('modelo · grabado: el texto en mayúsculas da la vuelta al aro; en lentes pequeñas, nada',
    M.engraving('Marea',100).startsWith('MAREA · MAREA')&&M.engraving('Marea',59)===''&&M.engraving('',100)==='');
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true}={}){
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  /* esperar a que el proyecto guardado termine de cargarse: lo que se cambia antes (activar el motor,
     importar MAREA) lo borra la restauración tardía del proyecto (deuda conocida, ESTADO §13). En la CI
     del #92 la importación de MAREA se perdió así */
  await page.waitForFunction(()=>{const s=document.querySelector('#studio-status');return !!s&&!!s.textContent&&!/Cargando proyecto/.test(s.textContent)},null,{timeout:45000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.loupe==='ready'&&window.RestaurantLoupe?.state().mounted&&!!window.RestaurantLoupe.state().photo,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantLoupe.state());
/* la lente quieta (el muelle ha llegado) */
const settle=page=>page.waitForFunction(()=>window.RestaurantLoupe.state().lens.settled,null,{timeout:8000}).catch(()=>{});
/* la configuración y la carta, leídas sin el motor, normalizadas con el modelo */
const expected=async page=>{
  const raw=await page.evaluate(k=>{
    const C=window.RestaurantStudioConfig,lang=(document.documentElement.lang||'').slice(0,2),tr=C.get('i18n')?.[lang]?.dishes||{};
    return {cfg:C.get(k)||{},brand:C.get('brand.name')||'',
      dishes:(C.get('dishes')||[]).map(d=>d&&tr[d.id]?{...d,name:tr[d.id].name||d.name,meta:tr[d.id].meta||d.meta}:d)};
  },KEY);
  return {...M.normalize(raw.cfg,raw.dishes),brand:raw.brand,raw:raw.cfg};
};
async function toLoupe(page){
  await page.evaluate(()=>{const s=document.querySelector('#loupe');scrollTo({top:scrollY+s.getBoundingClientRect().top,behavior:'instant'})});
  await page.waitForFunction(()=>window.RestaurantLoupe.state().inView,null,{timeout:8000}).catch(()=>{});
  /* la entrada (escala y opacidad) termina antes de medir */
  await page.evaluate(()=>Promise.race([Promise.all(document.querySelector('#loupe').getAnimations({subtree:true})
    .filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]));
}
/* un punto de la foto (fracciones) en la pantalla */
const screen=(s,fx,fy)=>({x:s.stage.left+fx*s.stage.w,y:s.stage.top+fy*s.stage.h});
/* un hueco de la foto: ningún elemento debajo y lejos de los bordes */
function gap(zones,w,h){
  for(let fy=.15;fy<=.85;fy+=.05)for(let fx=.15;fx<=.85;fx+=.05)
    if(!M.pick(zones,fx*w,fy*h,w,h)&&zones.every(z=>Math.hypot((fx-z.x)*w,(fy-z.y)*h)>z.r*Math.min(w,h)*1.6))return {fx,fy};
  return null;
}
/* EL CRISTAL ENSEÑA LA FOTO AUMENTADA: el centro de la lente (sin brillo) contra la foto
   de debajo (sin lente) recortada 1/aumento y contra la misma foto sin aumentar */
async function magnification(page){
  const s=await st(page),k=s.stage.w/s.zoom.shown.w;
  const c=screen(s,s.lens.fx,s.lens.fy),R=s.lens.r*k,a=Math.round(R*.9),z=s.zoom.effective;
  const clip=side=>({x:Math.round(c.x-side/2),y:Math.round(c.y-side/2),width:Math.max(4,Math.round(side)),height:Math.max(4,Math.round(side))});
  await page.evaluate(()=>{document.querySelector('#loupe .lp-sheen').style.visibility='hidden'});
  const A=await page.screenshot({clip:clip(a)});
  await page.evaluate(()=>{for(const q of ['.lp-lens','.lp-marks'])document.querySelector('#loupe '+q).style.visibility='hidden'});
  const B=await page.screenshot({clip:clip(a/z)}),C=await page.screenshot({clip:clip(a)});
  await page.evaluate(()=>{for(const q of ['.lp-lens','.lp-marks','.lp-sheen'])document.querySelector('#loupe '+q).style.visibility=''});
  const diff=await page.evaluate(async([a,b,c])=>{
    const px=async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();
      const cv=document.createElement('canvas');cv.width=cv.height=24;const g=cv.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,24,24);return g.getImageData(0,0,24,24).data};
    const [A,B,C]=await Promise.all([px(a),px(b),px(c)]);
    const d=(x,y)=>{let t=0;for(let i=0;i<x.length;i+=4)t+=Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2]);return t/(x.length/4)/3};
    return {zoomed:d(A,B),plain:d(A,C)};
  },[A,B,C].map(b=>b.toString('base64')));
  return {...diff,z,side:a};
}

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),asked=[];
  page.on('request',r=>{if(/class37|styles-v37|assets\/loupe/.test(r.url()))asked.push(r.url())});
  const errors=await boot(page,{enable:false});
  await sleep(700);
  const off=await page.evaluate(()=>({sec:!!document.querySelector('#loupe'),engine:!!window.RestaurantLoupe,css:!!document.querySelector('link[href*="styles-v37"]')}));
  check('apagado · sin sección, sin motor, sin estilos y sin descargar nada de la Lupa',!off.sec&&!off.engine&&!off.css&&asked.length===0,JSON.stringify(off)+(asked.length?` · ${asked.join(' ')}`:''));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- 3 · escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page);
  await toLoupe(page);
  let s=await st(page);
  const place=await page.evaluate(()=>{const x=document.querySelector('#loupe'),v=document.querySelector('#visit');return {before:!!v&&x.compareDocumentPosition(v)===Node.DOCUMENT_POSITION_FOLLOWING,n:document.querySelectorAll('#loupe').length}});
  check('montaje · UNA sección, antes de «Visita»',place.n===1&&place.before,JSON.stringify(place));
  const it=E.items[0];
  check('textos · titular, pestañas (una por plato) y lista (un elemento por zona) de la configuración',
    s.title===E.title&&s.tabs.join('|')===E.items.map(i=>i.label).join('|')&&s.rows.join('|')===it.zones.map(z=>z.label).join('|')&&s.active===it.id,
    `«${s.title}» · ${s.tabs.join(' / ')} · ${s.rows.join(' / ')}`);
  check('foto · la del plato (de la configuración o de la carta), con su proporción',
    s.photo.endsWith(it.image.src||'@@')&&near(s.stage.w/s.stage.h,s.zoom.natural.w/s.zoom.natural.h,.02),`${s.photo.split('/').pop()} · ${Math.round(s.stage.w)}×${Math.round(s.stage.h)}`);
  const want=M.zoomFor(E.lens.zoom,s.zoom.natural.w,s.zoom.shown.w);
  const bg=await page.evaluate(()=>getComputedStyle(document.querySelector('#loupe .lp-glass')).backgroundSize);
  check('aumento honesto · el cristal amplía lo que dan los píxeles de la foto, ni más ni menos',
    near(s.zoom.effective,want.effective,1e-6)&&s.zoom.limited===want.limited&&near(parseFloat(bg),s.zoom.shown.w*s.zoom.effective,1),
    `pide ×${E.lens.zoom} · foto ${s.zoom.natural.w} px a ${Math.round(s.zoom.shown.w)} px → ×${s.zoom.effective.toFixed(2)}${s.zoom.limited?' (limitado)':''} · fondo ${bg}`);
  check('aro · grabado con el nombre del restaurante (grabado vacío en la configuración)',
    s.lens.r>=60?s.engraving.startsWith(`${(E.lens.engraving||E.brand).toUpperCase()} · `):s.engraving==='',`R ${Math.round(s.lens.r)} · «${s.engraving.slice(0,30)}…»`);
  await page.screenshot({path:path.join(OUT,'d-01-lupa.png')});

  /* ratón real, elemento a elemento: la lista, la marca y la etiqueta de la lente siguen */
  const seen=[];
  for(const z of it.zones){
    const p=screen(s,z.x,z.y);
    await page.mouse.move(p.x,p.y,{steps:10});await settle(page);
    /* la descripción del elemento se despliega y la del anterior se recoge (transición CSS) */
    await page.waitForFunction(id=>{const o=[...document.querySelectorAll('#loupe .lp-detail')].filter(d=>d.getBoundingClientRect().height>4);
      return o.length===1&&o[0].parentNode.dataset.lpZone===id&&!o[0].getAnimations().length},z.id,{timeout:4000}).catch(()=>{});
    const r=await page.evaluate(id=>({s:window.RestaurantLoupe.state(),pressed:[...document.querySelectorAll('#loupe .lp-row[aria-pressed="true"]')].map(b=>b.dataset.lpRow),
      open:[...document.querySelectorAll('#loupe .lp-detail')].filter(d=>d.getBoundingClientRect().height>4).map(d=>d.parentNode.dataset.lpZone),
      mark:[...document.querySelectorAll('#loupe .lp-mark.is-on')].map(m=>m.dataset.lpMark),text:document.querySelector(`#loupe .lp-item[data-lp-zone="${id}"] .lp-text`)?.textContent||''}),z.id);
    seen.push(`${z.id}:${r.s.zone}/${r.s.chip}/${r.pressed}/${r.open}`);
    if(!(r.s.zone===z.id&&r.s.current===z.id&&r.s.chip===z.label&&r.pressed.join()===z.id&&r.open.join()===z.id&&r.mark.join()===z.id&&r.text===z.text&&near(r.s.lens.fx,z.x,.01)))seen.push('✗');
  }
  check('ratón real · sobre cada elemento: la lente lo nombra, la lista lo marca y despliega SU texto, la marca de la foto se apaga',!seen.includes('✗'),seen.join(' · '));
  const pz=it.zones[1]||it.zones[0];
  await page.mouse.move(...Object.values(screen(s,pz.x,pz.y)),{steps:6});await settle(page);
  const mg=await magnification(page);
  check('EL CRISTAL ENSEÑA LA FOTO AUMENTADA · el centro de la lente es la foto de debajo ampliada ×aumento (píxeles)',
    mg.zoomed<14&&mg.zoomed<mg.plain*.6,`diferencia con la foto ×${mg.z.toFixed(2)}: ${mg.zoomed.toFixed(1)} · con la foto sin aumentar: ${mg.plain.toFixed(1)} (${mg.side} px)`);
  const hole=gap(it.zones,s.zoom.shown.w,s.zoom.shown.h);
  if(hole){
    await page.mouse.move(...Object.values(screen(s,hole.fx,hole.fy)),{steps:8});await settle(page);
    const h=await st(page);
    const ui=await page.evaluate(()=>({pressed:[...document.querySelectorAll('#loupe .lp-row[aria-pressed="true"]')].map(b=>b.dataset.lpRow),empty:document.querySelector('#loupe .lp-empty').hidden}));
    check('hueco · la etiqueta de la lente se esconde y la lista conserva el último elemento (no salta ni se vacía)',
      h.zone===''&&h.chip===''&&!!h.current&&ui.pressed.join()===h.current&&ui.empty,`(${f3(hole.fx)}, ${f3(hole.fy)}) · lista «${h.current}»`);
  }else check('hueco · el plato tiene algún hueco sin elementos',false);
  await page.screenshot({path:path.join(OUT,'d-02-raton.png')});

  /* camino de la lista, el ratón cruza el borde de la foto: la lupa se queda dentro y no
     tapa la columna de texto (ni con el aro) */
  {
    const lz0=it.zones[0],row=await page.locator(`#loupe [data-lp-row="${lz0.id}"]`).boundingBox();
    const a=screen(s,.5,.5);
    await page.mouse.move(a.x,a.y,{steps:6});await settle(page);
    await page.mouse.move(row.x+row.width/2,row.y+row.height/2,{steps:24});await settle(page);
    const e=await page.evaluate(()=>{const s=window.RestaurantLoupe.state(),c=document.querySelector('#loupe .lp-copy').getBoundingClientRect(),
      rim=document.querySelector('#loupe .lp-rim').getBoundingClientRect();return {right:rim.right,copy:c.left,fx:s.lens.fx}});
    check('ratón real · al salir de la foto hacia la lista, la lupa no invade la columna de texto',e.right<=e.copy,
      `aro hasta x ${Math.round(e.right)} · texto desde x ${Math.round(e.copy)} · lupa en fx ${f3(e.fx)}`);
  }
  /* la lista lleva la lupa: clic real en una fila */
  const lz=it.zones[it.zones.length-1];
  await page.locator(`#loupe [data-lp-row="${lz.id}"]`).click();
  await page.waitForFunction(id=>window.RestaurantLoupe.state().zone===id&&window.RestaurantLoupe.state().lens.settled,lz.id,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('lista · pulsar un elemento lleva la lupa hasta él',s.zone===lz.id&&near(s.lens.fx,lz.x,.005)&&near(s.lens.fy,lz.y,.005)&&s.chip===lz.label,`${s.zone} (${f3(s.lens.fx)}, ${f3(s.lens.fy)})`);

  /* teclado: Intro en una fila; flechas sobre la foto */
  const kz=it.zones[0];
  await page.locator(`#loupe [data-lp-row="${kz.id}"]`).focus();await page.keyboard.press('Enter');
  await page.waitForFunction(id=>window.RestaurantLoupe.state().zone===id&&window.RestaurantLoupe.state().lens.settled,kz.id,{timeout:8000}).catch(()=>{});
  const k0=await st(page);
  await page.locator('#loupe .lp-stage').focus();
  for(let i=0;i<3;i++)await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');await settle(page);
  const k1=await st(page),step=Math.max(10,Math.min(k1.zoom.shown.w,k1.zoom.shown.h)*.05),m=k1.lens.r*M.EDGE;
  check('teclado · Intro en la lista lleva la lupa; las flechas la mueven sobre la foto',
    k0.zone===kz.id&&near(k1.lens.x,Math.min(k1.zoom.shown.w-m,k0.lens.x+3*step),.6)&&near(k1.lens.y,Math.min(k1.zoom.shown.h-m,k0.lens.y+step),.6),
    `(${Math.round(k0.lens.x)}, ${Math.round(k0.lens.y)}) → (${Math.round(k1.lens.x)}, ${Math.round(k1.lens.y)}) · paso ${Math.round(step)}`);

  /* pestañas */
  if(E.items.length>1){
    const it2=E.items[1];
    await page.locator(`#loupe .lp-tab[data-lp-item="${it2.id}"]`).click();
    await page.waitForFunction(id=>{const s=window.RestaurantLoupe.state();return s.active===id&&document.querySelector('#loupe .lp-stage').dataset.item===id},it2.id,{timeout:10000}).catch(()=>{});
    s=await st(page);
    const pressed=await page.evaluate(()=>[...document.querySelectorAll('#loupe .lp-tab')].map(b=>b.getAttribute('aria-pressed')).join());
    check('pestañas · otro plato: su foto, su lista y la lupa sobre su primer elemento',
      s.active===it2.id&&s.photo.endsWith(it2.image.src||'@@')&&s.rows.join('|')===it2.zones.map(z=>z.label).join('|')&&s.current===it2.zones[0].id&&pressed===E.items.map(i=>String(i.id===it2.id)).join(),
      `${s.active} · ${s.rows.join(' / ')} · ${pressed}`);
    await page.screenshot({path:path.join(OUT,'d-03-pestana.png')});
  }
  /* «Ver la ficha» → la ficha compartida de ESE plato */
  s=await st(page);
  if(s.dishId){
    await page.locator('#loupe [data-lp-dish]').click();
    await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id,s.dishId,{timeout:15000}).catch(()=>{});
    const opened=await page.evaluate(()=>({open:document.documentElement.dataset.dishDetail,id:document.querySelector('#detail-visual .orbit-dish')?.dataset.id}));
    check('«Ver la ficha» abre la ficha compartida de ESE plato',opened.open==='open'&&opened.id===s.dishId,JSON.stringify(opened));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:5000}).catch(()=>{});
  }else check('«Ver la ficha» · el plato activo enlaza a la carta',false,'sin dishId');
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------- 4 · la foto en alta, perezosa (MAREA) */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),hd=[];
  const mc=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.loupe;
  const hires=String(mc.items[0].hires?.src||mc.items[0].hires||'');
  /* se cuentan fotos en alta distintas: con rutas activas (modo recursos locales) Chromium desactiva la
     caché HTTP y el segundo uso de la misma foto vuelve a salir a la red; con caché sale de ella */
  page.on('request',r=>{if(hires&&r.url().endsWith(hires))hd.push(r.url())});
  const errors=await boot(page,{enable:false});
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await sleep(900);
  const far=await page.evaluate(()=>document.querySelector('#loupe').getBoundingClientRect().top-innerHeight);
  let s=await st(page);
  check('alta · lejos de la pantalla, la foto en alta NO se descarga',!!hires&&far>600&&s.hires===''&&hd.length===0,`a ${Math.round(far)} px · ${hd.length} peticiones`);
  await toLoupe(page);
  await page.waitForFunction(()=>!!window.RestaurantLoupe.state().hires,null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  const want=M.zoomFor(mc.lens.zoom,s.zoom.natural.w,s.zoom.shown.w);
  const nw=await page.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();return i.naturalWidth},s.photo);
  const base=M.zoomFor(mc.lens.zoom,nw,s.zoom.shown.w);
  check('alta · al acercarse se descarga y la lente la usa: más aumento real que con la foto normal',
    s.hires.endsWith(hires)&&s.glass===s.hires&&new Set(hd).size===1&&near(s.zoom.effective,want.effective,1e-6)&&(base.limited?s.zoom.effective>base.effective:s.zoom.effective===base.effective),
    `normal ${nw} px → ×${base.effective.toFixed(2)} · alta ${s.zoom.natural.w} px → ×${s.zoom.effective.toFixed(2)} (a ${Math.round(s.zoom.shown.w)} px)`);
  const mg=await magnification(page);
  check('alta · el cristal enseña la foto en alta aumentada (píxeles)',mg.zoomed<14&&mg.zoomed<mg.plain*.6,`${mg.zoomed.toFixed(1)} frente a ${mg.plain.toFixed(1)}`);
  check('alta · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 5 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const page=await ctx.newPage(),errors=await boot(page);
  const E=await expected(page),it=E.items[0];
  await toLoupe(page);
  let s=await st(page);
  const lay=await page.evaluate(()=>({sw:document.scrollingElement.scrollWidth,cw:innerWidth}));
  check('móvil · táctil: el aviso de tocar; la foto y la página dentro de la pantalla',
    s.coarse&&s.hint===E.hint.touch&&s.stage.left>=0&&s.stage.left+s.stage.w<=390&&lay.sw<=lay.cw,`«${s.hint}» · foto ${Math.round(s.stage.left)}–${Math.round(s.stage.left+s.stage.w)} · ancho ${lay.sw}`);
  check('móvil · grabado sólo si la lente es grande (aquí R '+Math.round(s.lens.r)+')',(s.lens.r<60)===(s.engraving===''));
  await page.screenshot({path:path.join(OUT,'m-01-lupa.png')});
  /* tocar un elemento lejos de la lente: la lupa va allí */
  const far=it.zones.find(z=>Math.hypot((z.x-s.lens.fx)*s.stage.w,(z.y-s.lens.fy)*s.stage.h)>s.lens.r*1.3)||it.zones[it.zones.length-1];
  await page.touchscreen.tap(...Object.values(screen(s,far.x,far.y)));
  await page.waitForFunction(id=>window.RestaurantLoupe.state().zone===id&&window.RestaurantLoupe.state().lens.settled,far.id,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('móvil · tocar el plato lleva la lupa a ese punto y la lista a ese elemento',s.zone===far.id&&s.current===far.id&&s.chip===far.label,`${s.zone}`);
  /* arrastrar la lupa (táctil real por CDP): se mueve con el dedo y la página no se desplaza */
  const cdp=await ctx.newCDPSession(page);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  const drag=async(from,to,n=14)=>{await touch('touchStart',from.x,from.y);
    for(let i=1;i<=n;i++){await touch('touchMove',from.x+(to.x-from.x)*i/n,from.y+(to.y-from.y)*i/n);await sleep(16)}
    await touch('touchEnd');await sleep(250)};
  const y0=await page.evaluate(()=>scrollY);
  const from=screen(s,s.lens.fx,s.lens.fy),dx=(s.lens.fx>.5?-.3:.3)*s.stage.w,dy=(s.lens.fy>.5?-.2:.2)*s.stage.h;
  await drag(from,{x:from.x+dx,y:from.y+dy});await settle(page);
  const s2=await st(page),y1=await page.evaluate(()=>scrollY);
  check('móvil · arrastrar la lupa la mueve con el dedo y NO desplaza la página',
    near((s2.lens.fx-s.lens.fx)*s.stage.w,dx,3)&&near((s2.lens.fy-s.lens.fy)*s.stage.h,dy,3)&&y1===y0,`Δ (${Math.round((s2.lens.fx-s.lens.fx)*s.stage.w)}, ${Math.round((s2.lens.fy-s.lens.fy)*s.stage.h)}) de (${Math.round(dx)}, ${Math.round(dy)}) · scroll ${y0}→${y1}`);
  await page.screenshot({path:path.join(OUT,'m-02-arrastre.png')});
  /* deslizar por la foto FUERA de la lente: la página sí se desplaza (no se atrapa el dedo) */
  const hole=[[.1,.9],[.9,.9],[.1,.1],[.9,.1],[.5,.95]].map(([fx,fy])=>({fx,fy})).find(p=>Math.hypot((p.fx-s2.lens.fx)*s.stage.w,(p.fy-s2.lens.fy)*s.stage.h)>s2.lens.r*1.4);
  const p0=screen(await st(page),hole.fx,hole.fy);
  await drag(p0,{x:p0.x,y:p0.y-220},10);await sleep(400);
  const y2=await page.evaluate(()=>scrollY),s3=await st(page);
  check('móvil · deslizar por la foto fuera de la lupa desplaza la página y la lupa se queda donde estaba',
    y2>y1+60&&near(s3.lens.fx,s2.lens.fx,1e-3)&&near(s3.lens.fy,s2.lens.fy,1e-3),`scroll ${y1}→${y2} · lupa (${f3(s2.lens.fx)}, ${f3(s2.lens.fy)}) → (${f3(s3.lens.fx)}, ${f3(s3.lens.fy)})`);
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  await toLoupe(page);
  const r=await page.evaluate(async()=>{
    window.RestaurantLoupe.lensAt(.8,.25);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const s=window.RestaurantLoupe.state(),d=getComputedStyle(document.querySelector('#loupe .lp-detail')).transitionDuration;
    return {fx:s.lens.fx,fy:s.lens.fy,settled:s.lens.settled,reduced:s.reduced,d};
  });
  check('movimiento reducido · la lupa salta (sin muelle) y la lista no anima',r.reduced&&r.settled&&near(r.fx,.8,1e-3)&&near(r.fy,.25,1e-3)&&/^0s/.test(r.d),JSON.stringify(r));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ---------------------------------------- carrera: otra configuración mientras se decodifica la foto */
{
  /* Lo que fallaba en la CI de la integración (#92): una pasada se cancela a mitad porque llega otra
     configuración idéntica mientras la foto aún se decodifica; la segunda veía la misma firma y salía
     sin pintar, y la Lupa se quedaba sin foto para siempre. Las fotos se sirven con retraso para que
     la segunda configuración llegue siempre a mitad de la primera. */
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await page.route('**/*',async r=>{if(r.request().resourceType()==='image')await sleep(1500);await r.fallback()});
  const errors=await boot(page,{enable:false});
  await page.evaluate(k=>{window.RestaurantStudioConfig.set(`${k}.enabled`,true)},KEY);
  await sleep(400);
  await page.evaluate(()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied')));
  await sleep(300);
  await page.evaluate(()=>document.dispatchEvent(new CustomEvent('restaurant:config-applied')));
  const ok=await ready(page).then(()=>true,()=>false);
  const s=ok?await st(page):null;
  check('REGRESIÓN · una configuración que llega a mitad de la foto no deja la Lupa sin foto',ok&&!!s?.photo,ok?s.photo.split('/').pop():'sin foto tras 20 s');
  check('carrera · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Titular ${i}`)},KEY);
  await page.waitForFunction(()=>window.RestaurantLoupe.state().title==='Titular 11',null,{timeout:5000}).catch(()=>{});
  await sleep(300);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#loupe').length,t:document.querySelector('#loupe .lp-title').textContent,lens:document.querySelectorAll('#loupe .lp-lens').length}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último titular',storm.n===1&&storm.t==='Titular 11'&&storm.lens===1,JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForFunction(()=>!document.querySelector('#loupe'),null,{timeout:5000}).catch(()=>{});
  const off=await page.evaluate(()=>({n:document.querySelectorAll('#loupe').length,flag:document.documentElement.dataset.loupe}));
  check('apagar lo retira todo',off.n===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 7 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const TITLE='Titular escrito en el Studio',NAME='Elemento escrito en el Studio';
  const openPanel=async()=>{
    await page.locator('.studio-open').first().click();
    await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
    await page.waitForSelector('#studio .studio-nav [data-panel="loupe"]',{timeout:20000});
    await page.locator('#studio .studio-nav [data-panel="loupe"]').click();
    await page.waitForSelector('#studio section.lps-panel:not([hidden])');
  };
  const closeStudio=async()=>{await page.evaluate(()=>window.RestaurantStudioShell.close());
    await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:10000}).catch(()=>{});};
  await openPanel();
  check('Studio · la pestaña «Lupa» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="loupe"]').length===1));
  await page.locator(`#studio [data-lps-path="${KEY}.enabled"]`).check();
  await ready(page);
  const E=await expected(page),it=E.items[0];
  await page.locator(`#studio [data-lps-path="${KEY}.title"]`).fill(TITLE);
  const card=page.locator(`#studio details[data-lps-item="${it.id}"]`);
  await card.locator('summary').click();
  const nameIn=card.locator('[data-lps-zone-field="0:1:label"]');
  await nameIn.fill(NAME);await nameIn.dispatchEvent('change');
  await page.waitForFunction(n=>window.RestaurantLoupe.state().rows[1]===n,NAME,{timeout:8000}).catch(()=>{});
  let s=await st(page);
  check('Studio · titular y nombre de un elemento llegan a la página',s.title===TITLE&&s.rows[1]===NAME,`«${s.title}» · ${s.rows.join(' / ')}`);
  const n0=it.zones.length;
  await card.locator('[data-lps-zone-add="0"]').click();
  await page.waitForFunction(n=>window.RestaurantLoupe.state().rows.length===n+1,n0,{timeout:8000}).catch(()=>{});
  s=await st(page);
  check('Studio · «Añadir elemento» pone otro en la lista y en la foto',s.rows.length===n0+1&&s.zones.length===n0+1&&await page.locator('#loupe .lp-mark').count()===n0+1,`${s.rows.length} elementos`);
  await page.locator('#studio section.lps-panel').screenshot({path:path.join(OUT,'s-01-studio.png')});

  /* «Usar la posición de la lupa»: se mueve la lupa en la página y se vuelve al Studio */
  await closeStudio();
  await page.evaluate(()=>window.RestaurantLoupe.lensAt(.21,.79,{instant:true}));await settle(page);
  await openPanel();
  if(!await card.evaluate(d=>d.open))await card.locator('summary').click();
  await card.locator('[data-lps-zone-here="0:1"]').click();
  await page.waitForFunction(k=>{const z=window.RestaurantStudioConfig.get(`${k}.items`)[0].zones[1];return Math.abs(z.x-.21)<.002&&Math.abs(z.y-.79)<.002},KEY,{timeout:5000}).catch(()=>{});
  const placed=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`)[0].zones[1],KEY);
  check('Studio · «Usar la posición de la lupa» coloca el elemento donde se dejó la lupa',near(placed.x,.21,.002)&&near(placed.y,.79,.002)&&placed.label===NAME,`(${placed.x}, ${placed.y})`);

  /* la misma foto en alta, subida aquí (generada desde la foto del plato al doble) */
  const before=(await st(page)).zoom;
  const png=await page.evaluate(async src=>{const i=new Image();i.src=src;await i.decode();
    const c=document.createElement('canvas');c.width=i.naturalWidth*2;c.height=i.naturalHeight*2;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    return c.toDataURL('image/webp',.9).split(',')[1]},(await st(page)).photo);
  await card.locator('[data-lps-upload="0:hires"]').setInputFiles({name:'alta.webp',mimeType:'image/webp',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(k=>!!window.RestaurantStudioConfig.get(`${k}.items`)[0].hires?.ref,KEY,{timeout:10000}).catch(()=>{});
  const ref=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`)[0].hires?.ref||'',KEY);
  await page.waitForFunction(()=>/aumenta ×/.test(document.querySelector('#studio [data-lps-res="0"]')?.textContent||''),null,{timeout:8000}).catch(()=>{});
  const note=await page.evaluate(()=>{const n=document.querySelector('#studio [data-lps-res="0"]');return {t:n?.textContent||'',lim:n?.dataset.lpsLimited||''}});
  check('Studio · foto en alta a la Media Library del proyecto; el panel dice el aumento que permite',
    ref.startsWith(`project/loupe/`)&&/Foto en alta: \d+×\d+ px/.test(note.t)&&note.lim==='',`${ref} · «${note.t}»`);
  /* «Ver en la página» de un elemento: el Studio se cierra y la lupa va a por él */
  const zid=(await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`)[0].zones[2].id,KEY));
  await card.locator('[data-lps-zone-show="0:2"]').click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&window.RestaurantLoupe.state().zone===id&&window.RestaurantLoupe.state().lens.settled,zid,{timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>!!window.RestaurantLoupe.state().hires,null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('Studio → página · «Ver en la página» lleva la lupa a ESE elemento',s.zone===zid,s.zone);
  check('Studio → página · con la foto en alta la lupa ya no está limitada (×'+s.zoom.effective.toFixed(2)+', antes ×'+before.effective.toFixed(2)+')',
    !!s.hires&&s.zoom.natural.w===before.natural.w*2&&s.zoom.effective>before.effective&&!s.zoom.limited);
  await page.screenshot({path:path.join(OUT,'s-02-pagina-desde-el-studio.png')});
  /* pedir más aumento del que da la foto: la página se queda en lo honesto y el panel avisa */
  await openPanel();
  const zf=page.locator(`#studio [data-lps-path="${KEY}.lens.zoom"]`);
  await zf.fill('4');
  await page.waitForFunction(()=>window.RestaurantLoupe.state().zoom.want===4,null,{timeout:5000}).catch(()=>{});
  /* el cambio de aumento repinta el plato y la foto en alta vuelve a cargarse un momento después;
     el aviso del panel se lee cuando ya se ha recalculado con ella */
  await page.waitForFunction(()=>!!window.RestaurantLoupe.state().hires,null,{timeout:15000}).catch(()=>{});
  await page.waitForFunction(()=>document.querySelector('#studio [data-lps-res="0"]')?.dataset.lpsLimited==='1',null,{timeout:8000}).catch(()=>{});
  s=await st(page);
  const lim=await page.evaluate(()=>document.querySelector('#studio [data-lps-res="0"]')?.dataset.lpsLimited);
  check('Studio · pedir ×4: la lente da lo que permite la foto y el panel lo avisa',s.zoom.want===4&&s.zoom.limited&&near(s.zoom.effective,s.zoom.natural.w/s.zoom.shown.w,1e-6)&&lim==='1',
    `×${s.zoom.effective.toFixed(2)} · aviso ${lim}`);
  /* Preview real */
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(n=>window.RestaurantLoupe?.state().mounted&&window.RestaurantLoupe.state().rows.includes(n),NAME,{timeout:30000}).catch(()=>{});
    const pv=await fr.evaluate(()=>{const s=window.RestaurantLoupe?.state();return {child:document.documentElement.dataset.studioPreview||'',title:s?.title||'',rows:s?.rows||[]}});
    check('Studio → Preview real · el iframe hijo enseña la Lupa con el titular y el elemento nuevos',pv.child==='child'&&pv.title===TITLE&&pv.rows.includes(NAME),JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await closeStudio();

  await sleep(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);await toLoupe(page);
  await page.waitForFunction(()=>!!window.RestaurantLoupe.state().hires,null,{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('recarga · titular, elemento renombrado y colocado, elemento nuevo y foto en alta siguen ahí',
    s.title===TITLE&&s.rows[1]===NAME&&s.rows.length===n0+1&&!!s.hires&&s.zoom.want===4,`«${s.title}» · ${s.rows.length} · alta ${!!s.hires}`);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class37-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  const mc=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.loupe;
  await page.waitForFunction(id=>window.RestaurantLoupe?.state().active===id&&document.querySelector('#loupe .lp-stage')?.dataset.item===id,mc.items[0].id,{timeout:15000}).catch(()=>{});
  await toLoupe(page);
  const EM=await expected(page);
  let ms=await st(page);
  const rim=await page.evaluate(()=>getComputedStyle(document.querySelector('#loupe')).getPropertyValue('--lp-rim').trim());
  check('MAREA · sus arroces, sus elementos, sus textos, su aro y su grabado',
    ms.tabs.join('|')===EM.items.map(i=>i.label).join('|')&&ms.rows.join('|')===EM.items[0].zones.map(z=>z.label).join('|')&&ms.title===mc.title&&rim===mc.lens.rim&&ms.engraving.startsWith(`${mc.lens.engraving.toUpperCase()} · `),
    `${ms.tabs.join(' / ')} · «${ms.title}» · ${rim} · «${ms.engraving.slice(0,24)}…»`);
  check('MAREA · nada de LÚMINA',!JSON.stringify(await page.evaluate(k=>window.RestaurantStudioConfig.get(k),KEY)).match(new RegExp(`${NAME}|${TITLE}`)));
  const free=EM.items.find(i=>!i.dishId);
  if(free){
    await page.locator(`#loupe .lp-tab[data-lp-item="${free.id}"]`).click();
    /* `active` cambia al pulsar; la foto, la lista y el enlace se pintan tras decodificar la foto */
    await page.waitForFunction(id=>window.RestaurantLoupe.state().active===id&&document.querySelector('#loupe .lp-stage').dataset.item===id,free.id,{timeout:10000}).catch(()=>{});
    ms=await st(page);
    check('MAREA · un arroz que no está en la carta se enseña igual, sin enlace a una ficha',ms.active===free.id&&!ms.dish&&ms.rows.length===free.zones.length,
      `${ms.active} · enlace ${ms.dish} · ${ms.rows.length}/${free.zones.length}`);
  }
  await page.screenshot({path:path.join(OUT,'s-03-marea.png')});
  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await page.waitForFunction(([t,id])=>window.RestaurantLoupe?.state().title===t&&document.querySelector('#loupe .lp-stage')?.dataset.item===id&&window.RestaurantLoupe.state().active===id,[TITLE,it.id],{timeout:15000}).catch(()=>{});
  s=await st(page);
  check('LÚMINA reimportada · conserva su titular, su elemento renombrado y el nuevo',s.title===TITLE&&s.rows[1]===NAME&&s.rows.length===n0+1);
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS37_LOUPE_PASS':'CLASS37_LOUPE_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

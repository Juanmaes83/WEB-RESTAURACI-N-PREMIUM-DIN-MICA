/* CLASS 31 — CINTA · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):

     1. CINTA RÍGIDA: entre dos puntos del scroll todos los platos se desplazan lo mismo y
        las lamas avanzan exactamente igual (módulo el ancho de lama). Medido en el DOM
        (rect de cada plato y background-position de las lamas), no con la matemática del
        motor;
     2. PARADA: en cada plato la cinta se detiene un tramo; parado, el plato queda en el
        centro exacto y su píxel de captura es el de la foto original;
     3. BUCLE: la cinta cubre la banda de borde a borde sin huecos (copias de los platos);
     4. el plato activo cambia a mitad del avance; ida y vuelta da el mismo estado;
        las flechas llevan al plato siguiente/anterior con scroll nativo;
     5. reduced-motion: de plato en plato, sin desplazamiento intermedio;
     6. Studio → página → Preview real → recarga: nombre, orden de la cinta, foto subida a
        la Media Library, tipo de plato; segundo restaurante (MAREA) sin contaminación y
        LÚMINA reimportada intacta;
     7. CTA abre la reserva del sitio; OFF es OFF; ráfaga = UNA sección; scroll nativo;
        cero errores.

   Uso:  node tests/class31-conveyor-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class31-conveyor');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-CONVEYOR.json');
const UPLOAD=path.join(ROOT,'assets','conveyor','marea','pulpo.webp');      // foto con su propio plato
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.conveyor';

const LISTENER_SPY=()=>{
  const log=[];window.__cvListeners=log;
  const orig=EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener=function(type,fn,opts){
    if(/class31-conveyor/.test(new Error().stack||''))log.push({type,passive:typeof opts==='object'?!!opts.passive:false});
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
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.conveyor==='ready'&&window.RestaurantConveyor?.state().mounted,null,{timeout:20000});
async function at(page,p){
  await page.evaluate(p=>scrollTo({top:window.RestaurantConveyor.scrollYFor(p),behavior:'instant'}),p);
  await page.waitForTimeout(170);
  /* en una máquina lenta la cinta puede seguir llegando a su sitio a los 170 ms (falló 1 de 16 en la CI):
     se espera a que esté quieta antes de medir */
  await page.waitForFunction(()=>!window.RestaurantConveyor.state().moving,null,{timeout:3000}).catch(()=>{});
  return page.evaluate(()=>window.RestaurantConveyor.state());
}
/* la cinta tal y como está en pantalla: rect de cada plato y posición de las lamas */
const belt=page=>page.evaluate(()=>{
  const C=window.RestaurantConveyor,st=C.state(),sl=document.querySelector('#conveyor .cv-slats');
  return {st,plates:C.plates().sort((a,b)=>a.x-b.x),slat:parseFloat(getComputedStyle(sl).backgroundPositionX)};
});
const key=p=>`${p.i}:${p.copy}`;
const mod=(a,n)=>((a%n)+n)%n;
/* píxel real de la captura (media de un cuadrado), decodificado en la propia página */
async function pixel(page,x,y,r=4){
  const buf=await page.screenshot();
  return page.evaluate(async ([b64,x,y,r])=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();
    const k=i.width/innerWidth,c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    const d=g.getImageData(Math.round((x-r)*k),Math.round((y-r)*k),Math.max(1,Math.round(2*r*k)),Math.max(1,Math.round(2*r*k))).data,s=[0,0,0];
    for(let q=0;q<d.length;q+=4){s[0]+=d[q];s[1]+=d[q+1];s[2]+=d[q+2]}
    const n=d.length/4;return s.map(v=>Math.round(v/n))},[buf.toString('base64'),x,y,r]);
}
/* el centro de la FOTO original del plato activo, con el radio equivalente en la foto */
const sourcePixel=(page,r=4)=>page.evaluate(async r=>{
  const C=window.RestaurantConveyor,st=C.state(),p=C.plates().find(p=>p.i===st.activeIndex&&Math.abs(p.x-st.geometry.centerX)<2);
  const img=[...document.querySelectorAll('#conveyor .cv-plate')].find(n=>n.style.visibility!=='hidden'&&Math.abs(n.getBoundingClientRect().left+n.getBoundingClientRect().width/2-p.x)<1).querySelector('.cv-food');
  const W=img.naturalWidth,H=img.naturalHeight,b=img.getBoundingClientRect(),k=Math.min(b.width/W,b.height/H);
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(img,0,0);const R=Math.max(1,r/k);
  const d=g.getImageData(Math.round(W/2-R),Math.round(H/2-R),Math.round(2*R),Math.round(2*R)).data,s=[0,0,0];
  for(let q=0;q<d.length;q+=4){s[0]+=d[q];s[1]+=d[q+1];s[2]+=d[q+2]}
  return s.map(v=>Math.round(v/(d.length/4)))},r);
const near=(a,b,tol=24)=>a.every((v,i)=>Math.abs(v-b[i])<=tol);

/* ------------------------------------------------------------------ recorridos */
async function journey(label,viewport,extra={}){
  const ctx=await browser.newContext({viewport,...extra});
  await ctx.addInitScript(LISTENER_SPY);
  const page=await ctx.newPage(),errors=await boot(page);
  const tag=label==='escritorio'?'d':'m';
  const items=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`).map(s=>({id:s.id,name:s.name})),KEY);
  const n=items.length,seg=1/(n-1);
  const s0=await at(page,0);
  check(`${label} · monta ${n} platos con su ficha`,s0.count===n&&s0.number===`01 / ${String(n).padStart(2,'0')}`&&s0.name===items[0].name,`${s0.count} · ${s0.number} · ${s0.name}`);

  /* 2 · parada: en cada plato la cinta está quieta y el plato en el centro exacto */
  const rest=[],px=[];
  for(let i=0;i<n;i++){
    const a=await belt((await at(page,i*seg),page)),b=await belt((await at(page,Math.min(1,Math.max(0,i*seg+(i<n-1?.1:-.1)*seg))),page));
    const c=a.plates.find(p=>p.i===i&&Math.abs(p.x-a.st.geometry.centerX)<1);
    rest.push({i,still:a.st.pos===i&&b.st.pos===i&&!a.st.moving,centered:!!c,active:a.st.active===items[i].id&&a.st.name===items[i].name,
      dx:c?Math.abs(c.x-a.st.geometry.centerX):NaN,dy:c?Math.abs(c.y-a.st.geometry.centerY):NaN});
    if([0,n-1].includes(i)){await at(page,i*seg);px.push([await pixel(page,a.st.geometry.centerX,a.st.geometry.centerY),await sourcePixel(page)])}
  }
  check(`${label} · en cada plato la cinta se detiene (también un tramo después) con el plato en el centro`,rest.every(r=>r.still&&r.centered&&r.active&&r.dy<1),
    rest.map(r=>`${r.i}:${r.dx.toFixed(2)}px${r.still?'':' (se mueve)'}`).join(' '));
  check(`${label} · el píxel del centro de la cinta es el del centro de la foto (primero y último)`,px.every(([a,b])=>near(a,b)),px.map(([a,b])=>`${a}≈${b}`).join(' · '));

  /* 1 · cinta rígida: platos y lamas se desplazan exactamente lo mismo */
  const rigid=[];
  for(let k=0;k<n-1;k++){
    const a=await belt((await at(page,(k+.3)*seg),page)),b=await belt((await at(page,(k+.7)*seg),page));
    const B=new Map(b.plates.map(p=>[key(p),p]));
    const shared=a.plates.filter(p=>B.has(key(p))).map(p=>B.get(key(p)).x-p.x);
    const dx=shared[0],spread=Math.max(...shared)-Math.min(...shared);
    const slatErr=Math.min(mod(b.slat-a.slat-dx,a.st.geometry.slat),a.st.geometry.slat-mod(b.slat-a.slat-dx,a.st.geometry.slat));
    const gaps=b.plates.slice(1).map((p,i)=>p.x-b.plates[i].x),stepErr=Math.max(...gaps.map(g=>Math.abs(g-b.st.geometry.step)));
    rigid.push({k,dx,spread,slatErr,stepErr,count:shared.length,moved:Math.abs(dx)>b.st.geometry.step*.3});
  }
  check(`${label} · cinta rígida: todos los platos se desplazan lo mismo y a paso constante`,rigid.every(r=>r.count>=2&&r.spread<.5&&r.stepErr<.5&&r.moved),
    rigid.map(r=>`${r.dx.toFixed(1)}px±${r.spread.toFixed(2)}`).join(' '));
  check(`${label} · las lamas avanzan exactamente con los platos`,rigid.every(r=>r.slatErr<.5),rigid.map(r=>r.slatErr.toFixed(2)).join(' '));

  /* 3 · bucle: sin huecos de borde a borde, también en los extremos */
  const cover=[];
  for(const p of [0,.5*seg,1]){
    const b=await belt((await at(page,p),page)),D=b.st.geometry.D,L=b.st.belt.left,R=L+b.st.belt.w;
    const gaps=b.plates.slice(1).map((q,i)=>q.x-b.plates[i].x);
    const c=b.plates.findIndex(q=>Math.abs(q.x-b.st.geometry.centerX)<b.st.geometry.step/2);
    cover.push({p,ok:b.plates[0].x-D/2<=L&&b.plates.at(-1).x+D/2>=R&&gaps.every(g=>g<=b.st.geometry.step+.5),left:b.plates[c-1]?.i,first:b.plates[0].i,last:b.plates.at(-1).i});
  }
  check(`${label} · cinta sin fin: cubre la banda de borde a borde, también en el primer y el último plato`,cover.every(c=>c.ok)&&cover[0].left===n-1,
    cover.map(c=>`${c.p.toFixed(2)}:${c.first}…${c.last}${c.ok?'':' (hueco)'}`).join(' '));

  /* 4 · activo a mitad; ida y vuelta */
  const before=await at(page,.47*seg),after=await at(page,.53*seg);
  check(`${label} · el plato activo cambia a mitad del avance`,before.active===items[0].id&&after.active===items[1].id&&before.moving&&after.moving,`${before.active} → ${after.active}`);
  const there=(await at(page,1.4*seg),await belt(page));
  await at(page,0);const fwd=(await at(page,1.4*seg),await belt(page));
  await at(page,1);const bwd=(await at(page,1.4*seg),await belt(page));
  const same=(a,b)=>a.plates.length===b.plates.length&&a.plates.every((p,i)=>key(p)===key(b.plates[i])&&Math.abs(p.x-b.plates[i].x)<.5)&&Math.abs(a.slat-b.slat)<.5;
  check(`${label} · ida y vuelta: el mismo estado en el mismo punto del scroll`,same(fwd,bwd)&&same(there,fwd));

  /* evidencia */
  for(const [p,name] of [[0,'01-primer-plato'],[.5*seg,'02-avanza'],[seg,'03-segundo-plato'],[2.5*seg,'04-avanza'],[1,'05-ultimo-plato']]){
    await at(page,p);await page.screenshot({path:path.join(OUT,`${tag}-${name}.png`)});
  }

  /* flechas, CTA, scroll nativo */
  await at(page,seg);
  await page.locator('#conveyor .cv-next').click();
  await page.waitForFunction(id=>{const s=window.RestaurantConveyor.state();return s.active===id&&!s.moving},items[2].id,{timeout:8000}).catch(()=>{});
  const nx=await page.evaluate(()=>window.RestaurantConveyor.state().active);
  await page.locator('#conveyor .cv-prev').click();
  await page.waitForFunction(id=>{const s=window.RestaurantConveyor.state();return s.active===id&&!s.moving},items[1].id,{timeout:8000}).catch(()=>{});
  const pv=await page.evaluate(()=>window.RestaurantConveyor.state().active);
  check(`${label} · las flechas llevan al plato siguiente y al anterior con scroll nativo`,nx===items[2].id&&pv===items[1].id,`${nx} · ${pv}`);
  const edge=(await at(page,0),await page.evaluate(()=>[document.querySelector('#conveyor .cv-prev').disabled,document.querySelector('#conveyor .cv-next').disabled]));
  check(`${label} · en el primer plato no hay «anterior»`,edge[0]===true&&edge[1]===false);
  if(label==='escritorio'){
    await page.locator('#conveyor .cv-cta').click();
    const open=await page.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open,null,{timeout:5000}).then(()=>true).catch(()=>false);
    check('escritorio · sin enlace, el botón abre la reserva del sitio',open);
    await page.keyboard.press('Escape');
  }
  const lst=await page.evaluate(()=>window.__cvListeners||[]);
  const blocking=lst.filter(l=>/^(wheel|mousewheel|touchstart|touchmove)$/.test(l.type)&&!l.passive);
  check(`${label} · scroll nativo: sin listeners que bloqueen`,blocking.length===0&&lst.some(l=>l.type==='scroll'&&l.passive),lst.map(l=>`${l.type}${l.passive?'(p)':''}`).join(','));
  check(`${label} · sin errores de JS`,errors.length===0,errors.join(' | '));
  /* 29/12/2026 · parpadeo: con cuatro platos o menos hay dos copias del mismo plato en pantalla y el que se
     veía cambiaba de nodo a mitad de la cinta. Se recorre entera: ningún nodo visible salta de sitio */
  for(const k of [4,3,2]){
    await page.evaluate(k=>{const m='modules.conveyor.items',c=window.RestaurantStudioConfig;window.__cvItems??=c.get(m);const it=window.RestaurantConveyorModel.normalize(c.get('modules.conveyor')).items;c.set(m,it.slice(0,k));document.dispatchEvent(new Event('restaurant:config-applied'))},k);
    await page.waitForFunction(k=>{const s=window.RestaurantConveyor.state();return s.mounted&&s.count===k},k,{timeout:20000});
    const saltos=await page.evaluate(async()=>{const C=window.RestaurantConveyor,D=C.state().geometry.D,prev=new Map(),out=[];
      for(let q=0;q<=1.0001;q+=.01){scrollTo({top:C.scrollYFor(q),behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        for(const n of document.querySelectorAll('#conveyor .cv-plate')){const x=+n.style.transform.match(/\(([-\d.]+)/)[1]+D/2,o=prev.get(n);
          if(n.style.visibility!=='hidden'&&x>-D/2&&x<innerWidth+D/2&&o!==undefined&&Math.abs(x-o)>D)out.push(`${n.dataset.item} ${Math.round(o)}→${Math.round(x)}`);prev.set(n,x)}}
      return out});
    check(`bucle · con ${k} platos, ninguno que se ve salta de sitio (parpadeo)`,!saltos.length,saltos.slice(0,3).join(', '));
  }
  await page.evaluate(()=>{window.RestaurantStudioConfig.set('modules.conveyor.items',window.__cvItems);document.dispatchEvent(new Event('restaurant:config-applied'))});
  await ctx.close();
}

await journey('escritorio',{width:1440,height:900});
await journey('móvil',{width:390,height:844},{isMobile:true});

/* --------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=await boot(page);
  const ps=[];for(const p of [.07,.13,.3,.45,.62,.8,.93]){const s=await at(page,p);ps.push(s.pos)}
  check('reduced-motion · la cinta salta de plato en plato, nunca a medias',ps.every(x=>Number.isInteger(x)),ps.join(' '));
  const b=await belt((await at(page,.45),page));
  check('reduced-motion · el plato activo sigue en el centro',b.plates.some(p=>p.i===b.st.activeIndex&&Math.abs(p.x-b.st.geometry.centerX)<1));
  await page.screenshot({path:path.join(OUT,'r-reduced-motion.png')});
  check('reduced-motion · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------------- apagada / tormenta */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await page.waitForTimeout(800);
  const off=await page.evaluate(()=>({sec:document.querySelectorAll('#conveyor').length,engine:!!window.RestaurantConveyor,css:!!document.querySelector('link[href*="styles-v31"]')}));
  check('apagada · no hay sección ni se descarga el motor',off.sec===0&&!off.engine&&!off.css,JSON.stringify(off));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);
  await ready(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.title`,`Prueba ${i}`)},KEY);
  await page.waitForTimeout(1500);
  const storm=await page.evaluate(()=>({n:document.querySelectorAll('#conveyor').length,t:document.querySelector('#conveyor .cv-title')?.textContent}));
  check('REGRESIÓN · doce cambios seguidos dejan UNA sección con el último texto',storm.n===1&&storm.t==='Prueba 11',JSON.stringify(storm));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.motion.loop`,false),KEY);
  await page.waitForTimeout(600);await ready(page);
  const open=await belt((await at(page,0),page));
  check('sin bucle · una sola copia por plato y nada a la izquierda del primero',open.plates.every(p=>p.copy===0)&&open.plates[0].i===0&&!open.st.loop);
  await page.evaluate(k=>{const s=window.RestaurantStudioConfig.get(`${k}.items`);window.RestaurantStudioConfig.set(`${k}.items`,s.slice(0,1))},KEY);
  await page.waitForTimeout(600);
  check('con un solo plato no hay cinta: la sección no se monta',await page.evaluate(()=>document.querySelectorAll('#conveyor').length===0));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForTimeout(500);
  check('apagarla la retira',await page.evaluate(()=>document.querySelectorAll('#conveyor').length===0&&document.documentElement.dataset.conveyor==='off'));
  check('apagada/tormenta · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const NEW_NAME='Alcachofa del Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="conveyor"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="conveyor"]').click();
  await page.waitForSelector('#studio section.cv-panel:not([hidden])');
  check('Studio · la pestaña «Cinta» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="conveyor"]').length===1));
  await page.locator(`#studio [data-cv-path="${KEY}.enabled"]`).check();
  await ready(page);
  const ids0=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`).map(s=>s.id),KEY);
  const T=ids0[2];                                                     // el tercer plato, sea cual sea
  const card=()=>page.locator(`#studio details[data-cv-item="${T}"]`);
  await card().locator('summary').click();
  await card().locator(`[data-cv-path="${KEY}.items.2.name"]`).fill(NEW_NAME);
  await page.waitForFunction(([k,t])=>window.RestaurantStudioConfig.get(`${k}.items`)[2].name===t,[KEY,NEW_NAME]);

  /* foto nueva (ya trae su plato) → «Sin plato»; luego se adelanta un puesto en la cinta */
  await card().locator(`input[data-cv-upload="${T}"]`).setInputFiles(UPLOAD);
  await page.waitForFunction(([k])=>window.RestaurantStudioConfig.get(`${k}.items`)[2]?.image?.ref,[KEY],{timeout:15000});
  if(!await card().evaluate(d=>d.open))await card().locator('summary').click();
  await card().locator(`[data-cv-path="${KEY}.items.2.plate"]`).selectOption('none');
  await page.waitForFunction(([k])=>window.RestaurantStudioConfig.get(`${k}.items`)[2].plate==='none',[KEY]);
  await page.locator('#studio section.cv-panel').screenshot({path:path.join(OUT,'06-studio-control.png')});
  await card().locator(`[data-cv-move="${T}:-1"]`).click();
  await page.waitForFunction(([k,t])=>window.RestaurantStudioConfig.get(`${k}.items`)[1].id===t,[KEY,T]);
  const ref=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.items`)[1].image.ref,KEY);
  check('Studio · nombre, foto a la Media Library, «sin plato» y orden de la cinta',/^project\/conveyor\/[a-z0-9-]+\//.test(ref)&&ref.includes(`/${T}/`),ref);

  /* «Ver en la cinta» cierra el Studio y lleva a ese plato */
  await page.waitForTimeout(700);await ready(page);
  await page.locator(`#studio [data-cv-show="${T}"]`).click();
  await page.waitForFunction(t=>{const s=window.RestaurantConveyor.state();return !document.body.classList.contains('studio-open')&&s.active===t&&!s.moving},T,{timeout:10000}).catch(()=>{});
  const shown=await page.evaluate(()=>{const C=window.RestaurantConveyor,s=C.state(),p=C.plates().find(p=>p.i===s.activeIndex&&Math.abs(p.x-s.geometry.centerX)<1);
    return {active:s.active,index:s.activeIndex,name:s.name,src:p?.src||'',ready:!!p?.ready,ceramic:p?.ceramic,studio:document.body.classList.contains('studio-open')}});
  await page.screenshot({path:path.join(OUT,'07-foto-subida-en-la-cinta.png')});
  check('Studio → página · «Ver en la cinta» lleva al plato: 2.º puesto, su nombre, su foto subida y sin cerámica',
    !shown.studio&&shown.active===T&&shown.index===1&&shown.name===NEW_NAME&&/^blob:|^data:/.test(shown.src)&&shown.ready&&shown.ceramic===false,JSON.stringify(shown));

  const pageState=pg=>pg.evaluate(k=>{const it=window.RestaurantStudioConfig.get(`${k}.items`);
    return {ids:it.map(s=>s.id).join(),name:it[1].name,ref:it[1].image.ref||'',plate:it[1].plate,
      shown:[...document.querySelectorAll('#conveyor .cv-name')].map(n=>n.textContent).join(''),child:document.documentElement.dataset.studioPreview||''}},KEY);
  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(r=>window.RestaurantConveyor?.state().mounted&&window.RestaurantStudioConfig.get('modules.conveyor.items')[1]?.image?.ref===r,ref,{timeout:30000});
    await fr.evaluate(()=>scrollTo({top:window.RestaurantConveyor.scrollYFor(.2),behavior:'instant'}));
    await fr.waitForFunction(t=>document.querySelector('#conveyor .cv-name')?.textContent===t,NEW_NAME,{timeout:10000}).catch(()=>{});
    const pv=await pageState(fr);
    check('Studio → Preview real · orden, nombre, foto y plato en el iframe hijo',pv.child==='child'&&pv.shown===NEW_NAME&&pv.ref===ref&&pv.plate==='none'&&pv.ids.split(',')[1]===T,JSON.stringify(pv));
    await page.locator('#studio .studio-nav [data-panel="conveyor"]').click();
    await page.waitForTimeout(700);
    await page.screenshot({path:path.join(OUT,'06-studio-control-full.png')});
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  await page.waitForTimeout(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await at(page,.2);
  const after=await pageState(page);
  check('recarga · orden, nombre, foto de la Media Library y plato siguen ahí',after.name===NEW_NAME&&after.shown===NEW_NAME&&after.ref===ref&&after.plate==='none'&&after.ids.split(',')[1]===T,JSON.stringify(after));

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class31-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await page.waitForTimeout(500);
  const marea=await page.evaluate(()=>{const C=window.RestaurantConveyor,c=window.RestaurantStudioConfig.get('modules.conveyor');
    return {ids:c.items.map(s=>s.id),text:document.querySelector('#conveyor').innerText,refs:c.items.map(s=>s.image.ref).filter(Boolean),ns:C.mediaNamespace(),
      ceramic:C.plates().some(p=>p.ceramic),table:getComputedStyle(document.querySelector('#conveyor')).backgroundColor}});
  check('MAREA · su carta en la cinta',marea.ids.join()==='almejas,calamar,pulpo,tartar-atun,pescado',marea.ids.join());
  check('MAREA · nada de LÚMINA (nombre, platos, foto subida)',!marea.text.includes(NEW_NAME)&&!/gamba|alcachofa/i.test(marea.text)&&marea.refs.length===0);
  check('MAREA · su espacio de medios es otro',/\/marea$/.test(marea.ns)&&!ref.startsWith(marea.ns+'/'),marea.ns);
  check('MAREA · sus platos ya traen su cuenco (sin cerámica) y su mesa es otra',!marea.ceramic&&marea.table==='rgb(11, 20, 22)',`${marea.ceramic} · ${marea.table}`);
  {const b=await belt((await at(page,.5),page));check('MAREA · cinta rígida también con su paso',b.plates.slice(1).every((p,i)=>Math.abs(p.x-b.plates[i].x-b.st.geometry.step)<.5),`${b.st.geometry.step.toFixed(1)}px`)}
  for(const [p,name] of [[0,'08-marea-almejas'],[.125,'09-marea-avanza'],[.5,'10-marea-pulpo'],[1,'11-marea-pescado']]){await at(page,p);await page.screenshot({path:path.join(OUT,`${name}.png`)})}

  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);await at(page,.2);
  await page.waitForFunction(t=>document.querySelector('#conveyor .cv-name')?.textContent===t,NEW_NAME,{timeout:10000}).catch(()=>{});
  const back=await pageState(page);
  check('LÚMINA reimportada · conserva su orden, su nombre, su foto y su plato',back.name===NEW_NAME&&back.ref===ref&&back.plate==='none'&&back.ids.split(',')[1]===T,JSON.stringify(back));
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS31_CONVEYOR_PASS':'CLASS31_CONVEYOR_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

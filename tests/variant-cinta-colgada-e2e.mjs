/* Variante 5.1 · Cinta «Modo colgado» (Class 31, `modules.conveyor.style: 'hang'`).

   Qué demuestra, sobre el producto real:
     1. la barra sustituye a la cinta (sin lamas ni raíles) y cada pieza cuelga de un gancho con
        su cordel, debajo de la barra;
     2. al moverse la barra las piezas se balancean: primero se quedan atrás (ángulo negativo al
        avanzar), nunca pasan del máximo y, al parar, van y vuelven y se quedan quietas;
     3. la etiqueta sólo se ve en la pieza que pasa por el centro;
     4. la parada sigue siendo exacta (la pieza activa queda centrada) y la ficha es la del plato;
     5. el Studio guarda el estilo; volver a «cinta» deja la cinta de siempre;
     6. móvil sin desbordamiento; con movimiento reducido no hay balanceo; cero errores.

   Uso:  node tests/variant-cinta-colgada-e2e.mjs
*/
import {chromium} from 'playwright';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

const {server,url}=await startServer(0);
const browser=await chromium.launch();
let pass=0,fail=0;
const ok=(c,n,d)=>{if(c){pass++;console.log('  ✓',n)}else{fail++;console.log('  ✗',n,d===undefined?'':JSON.stringify(d))}};
const KEY='modules.conveyor';

async function open({width=1440,height=900,reduced=false}={}){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;C.set(`${k}.style`,'hang');C.set(`${k}.enabled`,true)},KEY);
  await page.waitForFunction(()=>document.documentElement.dataset.conveyor==='ready'&&window.RestaurantConveyor?.state().mounted&&window.RestaurantConveyor.state().style==='hang',null,{timeout:20000});
  /* la página termina de asentarse (fuentes, fotos de otras secciones): un cambio de maquetación
     a mitad de un scroll suave lo cancela, y entonces la barra no llega a moverse */
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1200);
  await page.evaluate(()=>scrollTo({top:window.RestaurantConveyor.scrollYFor(0),behavior:'instant'}));
  await still(page);
  return {context,page,errors};
}
const S=page=>page.evaluate(()=>window.RestaurantConveyor.state());
/* espera a que la barra esté parada y las piezas quietas */
const still=page=>page.waitForFunction(()=>{const s=window.RestaurantConveyor.state();return !s.moving&&!s.swinging},null,{timeout:12000}).catch(()=>{});
/* muestrea el balanceo mientras la barra va al plato i y hasta que todo se queda quieto */
async function travel(page,i){
  return page.evaluate(i=>new Promise(done=>{
    const C=window.RestaurantConveyor,log=[],t0=performance.now(),n=C.state().count;
    const goal=C.scrollYFor(window.RestaurantConveyorModel.restAt(i,n));
    C.goTo(i);
    let lastY=scrollY,stall=0,retried=false;
    /* termina cuando el scroll llegó, la barra está parada y las piezas quietas (la barra no se
       mueve durante la pausa de cada plato, así que no basta con contar fotogramas) */
    const tick=()=>{const s=C.state();log.push({t:performance.now()-t0,moving:s.moving,pos:s.pos,a:s.swing,y:Math.round(scrollY),goal:Math.round(goal)});
      if(performance.now()-t0>12000||(Math.abs(scrollY-goal)<2&&!s.moving&&!s.swinging))return done(log);
      /* si el scroll suave se quedó a medias (la página aún se estaba maquetando), se pide otra vez */
      stall=scrollY===lastY&&Math.abs(scrollY-goal)>=2?stall+1:0;lastY=scrollY;
      if(stall>30&&!retried){retried=true;C.goTo(i)}
      requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
  }),i);
}
const geometry=page=>page.evaluate(()=>{
  const sec=document.querySelector('#conveyor'),bar=sec.querySelector('.cv-bar').getBoundingClientRect();
  const vis=e=>getComputedStyle(e).display!=='none';
  const pieces=[...sec.querySelectorAll('.cv-plate')].filter(n=>n.style.visibility!=='hidden').map(n=>{
    const p=n.querySelector('.cv-piece').getBoundingClientRect(),c=n.querySelector('.cv-cord').getBoundingClientRect(),h=n.querySelector('.cv-hook').getBoundingClientRect();
    return {pieceTop:p.top,pieceBottom:p.bottom,cx:p.left+p.width/2,cordTop:c.top,cordBottom:c.bottom,hookTop:h.top,hookBottom:h.bottom};
  });
  const copy=sec.querySelector('.cv-copy').getBoundingClientRect(),st=sec.querySelector('.cv-stage').getBoundingClientRect();
  return {bar:{top:bar.top,bottom:bar.bottom,display:vis(sec.querySelector('.cv-bar'))},
    slats:vis(sec.querySelector('.cv-slats')),rails:[...sec.querySelectorAll('.cv-rail')].some(vis),
    hang:sec.classList.contains('cv-hang'),pieces,copyTop:copy.top,copyBottom:copy.bottom,stageH:st.height,
    overflow:document.documentElement.scrollWidth-innerWidth};
});

/* 1 · escritorio */
{
  const {context,page,errors}=await open();
  console.log('escritorio 1440×900');
  let g=await geometry(page);
  ok(g.hang&&g.bar.display&&!g.slats&&!g.rails,'la barra sustituye a la cinta: sin lamas ni raíles',{hang:g.hang,bar:g.bar.display,slats:g.slats,rails:g.rails});
  ok(g.pieces.length>=3&&g.pieces.every(p=>p.hookTop<=g.bar.bottom&&p.hookBottom>=g.bar.top),'cada pieza tiene su gancho sobre la barra',g.pieces.length);
  ok(g.pieces.every(p=>p.cordTop<=g.bar.bottom+1&&p.cordBottom>=p.pieceTop-1&&p.pieceTop>g.bar.bottom),'el cordel va de la barra a la pieza, que cuelga por debajo',g.pieces[0]);
  const a=await S(page);
  ok(a.swing.every(v=>v===0)&&!a.swinging,'parada en el primer plato, nada se balancea',a.swing);
  const plates=await page.evaluate(()=>window.RestaurantConveyor.plates());
  const act=plates.filter(p=>p.id===a.active),far=plates.filter(p=>Math.abs(p.x-720)>360);
  ok(act.length&&act.every(p=>p.tag>.95)&&Math.abs(act[0].x-720)<2,'la pieza activa queda centrada y enseña su etiqueta',act.map(p=>[p.x,p.tag]));
  ok(far.length&&far.every(p=>p.tag<.05),'las piezas lejos del centro no enseñan etiqueta',far.map(p=>p.tag));
  const tagText=await page.evaluate(id=>document.querySelector(`#conveyor .cv-plate[data-item="${id}"] .cv-tag-p`)?.textContent,a.active);
  const price=await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.conveyor.items.0.price'));
  ok(tagText===price&&a.price===price,'la etiqueta lleva el precio del plato (el de la ficha)',{tagText,price});

  const log=await travel(page,1);
  const peak=Math.max(...log.flatMap(f=>f.a.map(Math.abs)));
  const sway=await page.evaluate(()=>window.RestaurantConveyorModel.normalize(window.RestaurantStudioConfig.get('modules.conveyor')).hang.sway);
  ok(peak>2,'al moverse la barra, las piezas se balancean',peak.toFixed(2));
  ok(peak<=sway+.001,'el balanceo nunca pasa del máximo',{peak,sway});
  const first=log.find(f=>Math.abs(f.a[0])>.5);
  ok(first&&first.a[0]<0,'al avanzar, la pieza se queda atrás (ángulo negativo)',first?.a[0]);
  const iMin=log.reduce((k,f,j)=>f.a[0]<log[k].a[0]?j:k,0),after=log.slice(iMin).map(f=>f.a[0]);
  ok(after.some(v=>v>.3),'al parar, la pieza se pasa de largo y vuelve (cambia de lado)',Math.max(...after).toFixed(2));
  const end=log[log.length-1];
  ok(end.a.every(v=>v===0),'al final todas las piezas se quedan quietas',end.a);
  ok(new Set(log.find(f=>f.a.some(v=>Math.abs(v)>1))?.a.map(v=>v.toFixed(1))).size>1,'cada pieza tiene su ritmo: no se mueven en bloque');
  const b=await S(page);
  ok(b.activeIndex===1&&b.name===(await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.conveyor.items.1.name'))),'termina en el plato siguiente con su ficha',{i:b.activeIndex,name:b.name});
  g=await geometry(page);
  ok(g.pieces.every(p=>p.pieceBottom<=g.copyTop+2),'las piezas no tapan la ficha',{pieces:Math.max(...g.pieces.map(p=>p.pieceBottom)),copy:g.copyTop});
  ok(g.copyBottom<=g.stageH+1,'la ficha y los botones caben en la pantalla',{copyBottom:g.copyBottom,h:g.stageH});

  /* Studio: selector de estilo */
  await page.locator('.studio-open').first().click();
  await page.waitForSelector('#studio .studio-nav [data-panel="conveyor"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="conveyor"]').click();
  await page.waitForSelector('#studio section.cv-panel:not([hidden])');
  const sel=page.locator('#studio select[data-cv-path="modules.conveyor.style"]');
  ok(await sel.count()===1,'el Studio tiene el selector «Cómo desfila la carta»');
  ok(JSON.stringify(await sel.locator('option').evaluateAll(o=>o.map(x=>x.value)))==='["belt","hang"]','opciones: cinta y colgado');
  ok(await sel.inputValue()==='hang','el Studio refleja el estilo guardado');
  ok(await page.locator('#studio [data-cv-path="modules.conveyor.hang.sway"]').count()===1&&await page.locator('#studio [data-cv-path="modules.conveyor.hang.drop"]').count()===1,'el Studio deja ajustar el balanceo y el largo del cordel');
  await sel.selectOption('belt');
  await page.waitForFunction(()=>window.RestaurantConveyor.state().style==='belt',null,{timeout:8000});
  await page.evaluate(()=>window.RestaurantConveyor.refresh());   /* el estilo cambia antes de que acabe el montaje: mientras cargan las fotos la sección no está */
  await page.evaluate(()=>window.RestaurantStudioShell?.close?.());
  g=await page.evaluate(()=>{const sec=document.querySelector('#conveyor');return {hang:sec.classList.contains('cv-hang'),slats:getComputedStyle(sec.querySelector('.cv-slats')).display,
    bar:getComputedStyle(sec.querySelector('.cv-bar')).display,swing:sec.querySelectorAll('.cv-swing').length,swingState:window.RestaurantConveyor.state().swing}});
  ok(!g.hang&&g.slats!=='none'&&g.bar==='none'&&g.swing===0&&g.swingState===null,'al volver a «cinta» queda la cinta de siempre',g);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

/* 2 · móvil */
{
  const {context,page,errors}=await open({width:390,height:844});
  console.log('móvil 390×844');
  const log=await travel(page,1);
  ok(Math.max(...log.flatMap(f=>f.a.map(Math.abs)))>2&&log[log.length-1].a.every(v=>v===0),'en móvil se balancea y se queda quieta',{peak:Math.max(...log.flatMap(f=>f.a.map(Math.abs))),end:log[log.length-1],frames:log.length,ys:log.filter((f,k)=>k%40===0).map(f=>f.y)});
  const g=await geometry(page);
  ok(g.overflow<=0,'sin desbordamiento horizontal',g.overflow);
  ok(g.pieces.every(p=>p.pieceBottom<=g.copyTop+2)&&g.copyBottom<=g.stageH+1,'la pieza, la ficha y los botones caben sin taparse',{copyTop:g.copyTop,copyBottom:g.copyBottom,h:g.stageH});
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

/* 3 · movimiento reducido */
{
  const {context,page,errors}=await open({reduced:true});
  console.log('movimiento reducido');
  const log=await travel(page,1);
  ok(log.every(f=>f.a.every(v=>v===0)),'con movimiento reducido no hay balanceo');
  const s=await S(page);
  ok(s.activeIndex===1,'y salta al plato siguiente',s.activeIndex);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

/* 4 · presets de demostración: charcutería y obrador con fotos de piezas colgadas (Nano Banana 2,
   DEMO, ver assets/conveyor/colgado/PROVENANCE.json), importados con el flujo real del Studio */
for(const [file,ids] of [['CINTA-COLGADA-CHARCUTERIA','jamon-iberico,chorizo-herradura,salchichon,lomo-embuchado,queso-oveja,morcilla'],['CINTA-COLGADA-OBRADOR','rosca-masa-madre,rosquillas,trenza-aceite,hogaza-payes']])
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport:vp});const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  console.log(`${file} ${vp.width}×${vp.height}`);
  await page.goto(`${url}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  /* el listener de #import-config se engancha en la misma línea que #undo-btn.onclick (app-v4.js);
     antes de eso un cambio en el input se pierde sin avisar (en la CI pasó: la Cinta nunca se montó) */
  await page.waitForFunction(()=>typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:30000});
  await page.locator('#import-config').setInputFiles(path.join(ROOT,'presets',`${file}.json`));
  await page.waitForFunction(()=>window.RestaurantConveyor?.state().mounted&&window.RestaurantConveyor.state().style==='hang',null,{timeout:20000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);
  await page.evaluate(()=>scrollTo({top:window.RestaurantConveyor.scrollYFor(0),behavior:'instant'}));await still(page);
  const c=await page.evaluate(()=>window.RestaurantStudioConfig.get('modules.conveyor'));
  ok(c.items.map(x=>x.id).join()===ids&&c.items.every(x=>x.plate==='none'),'el preset trae sus piezas, sin plato de cerámica',c.items.map(x=>x.id).join());
  await page.waitForFunction(()=>window.RestaurantConveyor.plates().every(p=>p.ready),null,{timeout:15000}).catch(()=>{});
  const pl=await page.evaluate(()=>window.RestaurantConveyor.plates());
  ok(pl.length&&pl.every(p=>p.ready&&/assets\/conveyor\/colgado\//.test(p.src)),'todas las fotos colgadas cargan',pl.filter(p=>!p.ready).map(p=>p.id));
  const fit=await page.evaluate(()=>{const sec=document.querySelector('#conveyor');
    const rows=[...sec.querySelectorAll('.cv-plate')].filter(n=>n.style.visibility!=='hidden').map(n=>{
      const piece=n.querySelector('.cv-piece').getBoundingClientRect(),img=n.querySelector('.cv-food').getBoundingClientRect(),cord=n.querySelector('.cv-cord').getBoundingClientRect();
      return {imgTop:img.top,imgBottom:img.bottom,pieceTop:piece.top,cordBottom:cord.bottom,cx:img.left+img.width/2,px:piece.left+piece.width/2}});
    return {rows,copyTop:sec.querySelector('.cv-copy').getBoundingClientRect().top,copyBottom:sec.querySelector('.cv-copy').getBoundingClientRect().bottom,h:innerHeight,ow:document.documentElement.scrollWidth-innerWidth}});
  ok(fit.rows.every(r=>Math.abs(r.imgTop-r.pieceTop)<1.5&&r.cordBottom>=r.imgTop-1),'cada foto empieza donde acaba el cordel (su propio cordel sigue hacia abajo)',fit.rows[0]);
  ok(fit.rows.every(r=>Math.abs(r.cx-r.px)<1.5),'cada pieza cuelga centrada bajo su gancho',fit.rows.map(r=>(r.cx-r.px).toFixed(1)));
  ok(fit.rows.every(r=>r.imgBottom<=fit.copyTop+2)&&fit.copyBottom<=fit.h+1&&fit.ow<=0,'las piezas largas no tapan la ficha, todo cabe y sin desbordamiento',{bottom:Math.max(...fit.rows.map(r=>r.imgBottom)),copyTop:fit.copyTop,copyBottom:fit.copyBottom,h:fit.h});
  const log=await travel(page,1);
  ok(Math.max(...log.flatMap(f=>f.a.map(Math.abs)))>2&&log[log.length-1].a.every(v=>v===0),'las piezas se balancean y se quedan quietas');
  const s=await S(page);
  ok(s.name===c.items[1].name&&s.price===c.items[1].price,'la ficha es la de la segunda pieza',{name:s.name,price:s.price});
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();server.close();
console.log(`\nvariante 5.1 cinta colgada: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

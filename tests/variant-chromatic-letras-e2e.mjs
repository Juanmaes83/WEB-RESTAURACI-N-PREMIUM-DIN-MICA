/* Variantes 5.3 y 5.11 · Chromatic: «Nombre letra a letra y color interpolado» y «Pincelada».
   5.3: el color del mundo se interpola de forma continua, el nombre gigante cambia letra a letra y el
   producto se inclina hacia el cursor. 5.11: el mundo nuevo entra bajo una pincelada.
   El estilo vive en el Project State (`motion.chromaticWipeStyle`); por defecto sigue el barrido de ingrediente.
   Uso: node tests/variant-chromatic-letras-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference'}={}){
  const context=await browser.newContext({viewport,reducedMotion});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  await page.goto(`${BASE}/?review=chromatic-wipe`,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantChromaticWipe?.state?.().ready===true,null,{timeout:40000});
  await page.waitForTimeout(500);
  await page.locator('.cw-stage').scrollIntoViewIfNeeded();await page.waitForTimeout(150);
  return {context,page,errors};
}
const S=page=>page.evaluate(()=>window.RestaurantChromaticWipe.state());
async function settled(page){
  await page.waitForFunction(()=>{const s=window.RestaurantChromaticWipe.state();return !s.transition&&!s.dragging},null,{timeout:6000}).catch(()=>{});
  await page.waitForTimeout(120);
}
async function setStyle(page,v){
  await page.evaluate(v=>window.RestaurantStudioConfig.set('motion.chromaticWipeStyle',v),v);
  await page.waitForFunction(v=>window.RestaurantChromaticWipe.state().style===v,v,{timeout:5000});
  await settled(page);
}
const goTo=async(page,i)=>{await page.evaluate(n=>window.RestaurantChromaticWipe.goTo(n),i);await settled(page)};
/* lanza «siguiente» y muestrea la transición DENTRO de la página, un fotograma por requestAnimationFrame.
   Antes se muestreaba con page.evaluate cada 25 ms: en un CI cargado cada ida y vuelta tarda mucho más y en la
   mitad de la transición podía caer una sola muestra (falso «no se interpola», #129). */
async function sample(page){
  const frames=await page.evaluate(()=>new Promise(done=>{
    const grab=()=>{
      const s=window.RestaurantChromaticWipe.state(),st=document.querySelector('.cw-stage');
      const giants=[...document.querySelectorAll('.cw-giant')].filter(g=>parseFloat(getComputedStyle(g).opacity)>.5);
      const worlds=[...document.querySelectorAll('.cw-world')].map(w=>({op:parseFloat(getComputedStyle(w).opacity),clip:w.style.clipPath,bg:w.style.getPropertyValue('--cw-bg').trim()}));
      return {p:s.progress,t:s.transition,run:s.runStyle,style:st.dataset.cwStyle,
        text:giants.map(g=>g.textContent.replace(/\u00a0/g,' ')).join('|'),chars:document.querySelectorAll('.cw-giant .cw-ch').length,
        ing:parseFloat(getComputedStyle(document.querySelector('.cw-ingredient')).opacity),worlds};
    };
    const frames=[];
    window.RestaurantChromaticWipe.step(1);
    const tick=()=>{const f=grab();frames.push(f);if((!f.t&&frames.length>3)||frames.length>=900)done(frames);else requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
  }));
  await settled(page);
  return frames;
}
const mid=fr=>fr.filter(f=>f.t&&f.p>.3&&f.p<.7);
const visibleGiant=page=>page.evaluate(()=>[...document.querySelectorAll('.cw-giant')].filter(g=>parseFloat(getComputedStyle(g).opacity)>.5).map(g=>g.textContent).join('|'));

/* 1 · escritorio: por defecto, letra a letra, pincelada, Studio */
{
  const {context,page,errors}=await open();
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.chromaticWipeDuration',1300));await settled(page);
  console.log('escritorio 1440×1000');
  const s0=await S(page);
  ok(s0.style==='ingredient','por defecto el estilo es el barrido de ingrediente de siempre',s0.style);
  await goTo(page,0);
  const def=await sample(page);
  ok(mid(def).some(f=>f.ing>.3)&&def.every(f=>f.chars===0),'con el estilo por defecto el ingrediente cruza y el nombre no se parte en letras',{ing:Math.max(...def.map(f=>f.ing)),chars:Math.max(...def.map(f=>f.chars))});

  /* 5.3 letra a letra */
  await setStyle(page,'letters');
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='letters','el estilo se guarda en el Project State');
  await goTo(page,0);
  const a=await S(page);const fromName=await visibleGiant(page);
  const fr=await sample(page);const b=await S(page);const toName=await visibleGiant(page);
  const m=mid(fr);
  ok(fr.some(f=>f.run==='letters'&&f.style==='letters'),'la transición corre con el estilo «letras»',fr.map(f=>f.run).slice(0,3));
  ok(m.length>0&&m.every(f=>f.chars>0),'a mitad de la transición el nombre gigante está partido en letras',m.map(f=>f.chars).slice(0,4));
  const mixed=m.find(f=>f.text&&f.text!==fromName&&f.text!==toName);
  ok(!!mixed,'a mitad, el nombre mezcla letras del producto saliente y del entrante',{from:fromName,to:toName,mid:m.map(f=>f.text).slice(0,4)});
  ok(fr.every(f=>!f.t||f.ing<.01),'con «letras» el ingrediente gigante no aparece',Math.max(...fr.map(f=>f.ing)));
  const bgs=[...new Set(m.map(f=>f.worlds.find(w=>w.op>.5)?.bg).filter(Boolean))];
  ok(bgs.length>=2,'el color del mundo se interpola de forma continua (varios tonos intermedios)',bgs.slice(0,5));
  ok(b.activeIndex===(a.activeIndex+1)%a.count&&toName!==fromName,'la transición termina en el producto siguiente con su nombre',{from:fromName,to:toName,idx:[a.activeIndex,b.activeIndex]});
  ok(await page.evaluate(()=>document.querySelectorAll('.cw-giant .cw-ch').length===0||[...document.querySelectorAll('.cw-giant')].every(g=>parseFloat(getComputedStyle(g).opacity)<.5||!g.querySelector('.cw-ch'))),'en reposo el nombre visible vuelve a ser texto normal');

  /* inclinación hacia el cursor (ratón) */
  const bb=await page.locator('.cw-stage').boundingBox();
  const tilt=async(x,y)=>{await page.mouse.move(bb.x+bb.width*x,bb.y+bb.height*y,{steps:4});await page.waitForTimeout(450);
    return page.evaluate(()=>{const m=new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.cw-hero')).transform);return {is2D:m.is2D,m13:+m.m13.toFixed(3),m23:+m.m23.toFixed(3)}})};
  const tl=await tilt(.15,.3),tr=await tilt(.85,.3);
  ok(!tl.is2D&&!tr.is2D&&Math.sign(tl.m13)!==Math.sign(tr.m13),'el producto se inclina hacia el cursor (izquierda ≠ derecha)',{tl,tr});
  await page.mouse.move(bb.x+bb.width*.5,bb.y-60);await page.waitForTimeout(450);
  const out=await page.evaluate(()=>{const r=document.querySelector('.cw-stage').getBoundingClientRect();return r.top});
  await page.dispatchEvent('.cw-stage','pointerleave');await page.waitForTimeout(450);
  const rest=await page.evaluate(()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.cw-hero')).transform));
  ok(Math.abs(rest.m13)<.01&&Math.abs(rest.m23)<.01,'al salir el cursor el producto vuelve a su sitio',{m13:rest.m13,m23:rest.m23,top:out});

  /* 5.11 pincelada */
  await setStyle(page,'brush');
  await goTo(page,1);
  const fb=await sample(page);const mb=mid(fb);
  ok(mb.length>0&&mb.every(f=>f.worlds.some(w=>/polygon/.test(w.clip))),'con «pincelada» el mundo nuevo entra recortado por un borde de pincel',mb.map(f=>f.worlds.map(w=>w.clip.slice(0,20))).slice(0,2));
  const cov=mb.map(f=>{const w=f.worlds.find(w=>/polygon/.test(w.clip));return w?w.clip:''});
  ok(new Set(cov).size>=2,'la pincelada avanza con la transición',cov.length);
  ok(mb.every(f=>f.chars>0),'la pincelada también cambia el nombre letra a letra');
  ok(await page.evaluate(()=>[...document.querySelectorAll('.cw-world')].every(w=>!w.style.clipPath)),'al terminar no queda ningún recorte en los mundos');
  /* «siguiente» entra por la derecha, como el ingrediente: el polígono arranca en el borde derecho (100%) */
  const firstClip=mb.map(f=>f.worlds.find(w=>/polygon/.test(w.clip))?.clip).find(Boolean)||'';
  ok(/^polygon\(100% 0%/.test(firstClip),'en «siguiente» la pincelada entra por la derecha, como el ingrediente',firstClip.slice(0,40));

  /* idioma: la página está en español → nombre, descripción y palabra gigante en español; EN y vuelta */
  await setStyle(page,'letters');await goTo(page,1);
  const es=await page.evaluate(()=>({giant:[...document.querySelectorAll('.cw-giant')].filter(g=>parseFloat(getComputedStyle(g).opacity)>.5).map(g=>g.textContent).join(''),
    name:document.querySelector('.cw-name')?.textContent,meta:document.querySelector('.cw-meta')?.textContent,idx:window.RestaurantChromaticWipe.state().activeIndex}));
  ok(es.giant==='ATÚN'&&es.name==='Atún rojo / Naranja sanguina'&&/Mediterráneo/.test(es.meta),'en la página en español el producto se muestra en español',es);
  await page.evaluate(()=>scrollTo(0,0));await page.click('button[data-lang="en"]');await page.waitForTimeout(400);
  const en=await page.evaluate(()=>({giant:[...document.querySelectorAll('.cw-giant')].filter(g=>parseFloat(getComputedStyle(g).opacity)>.5).map(g=>g.textContent).join(''),
    name:document.querySelector('.cw-name')?.textContent,idx:window.RestaurantChromaticWipe.state().activeIndex}));
  ok(en.giant==='BLUEFIN'&&en.name==='Bluefin / Blood Orange'&&en.idx===es.idx,'al pasar a inglés cambia el texto sin cambiar de producto',en);
  await page.click('button[data-lang="es"]');await page.waitForTimeout(400);
  const esBack=await page.evaluate(()=>document.querySelector('.cw-name')?.textContent);
  ok(esBack==='Atún rojo / Naranja sanguina','y al volver a español regresa el texto en español',esBack);
  await page.locator('.cw-stage').scrollIntoViewIfNeeded();await page.waitForTimeout(150);

  /* volver al estilo por defecto */
  await setStyle(page,'ingredient');
  await goTo(page,0);const back=await sample(page);
  ok(mid(back).some(f=>f.ing>.3)&&back.every(f=>f.chars===0),'al volver a «ingrediente» todo es como antes');

  /* Studio: el selector existe y escribe el Project State */
  await page.evaluate(()=>scrollTo(0,0));
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('.studio-nav [data-panel="motion"]'),{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  const sel=await page.waitForSelector('.cw-studio .cw-style-select',{timeout:10000}).catch(()=>null);
  ok(!!sel,'el Studio muestra el selector «Transición» en la tarjeta de Chromatic');
  if(sel){
    const opts=await page.$$eval('.cw-style-select option',o=>o.map(x=>x.value));
    ok(JSON.stringify(opts.slice(0,4))===JSON.stringify(['ingredient','letters','brush','pour']),'el selector ofrece ingrediente, letra a letra, pincelada y verter (5.7); los estilos posteriores van detrás (5.14 vapor)',opts);
    await page.selectOption('.cw-style-select','letters');
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle')==='letters',null,{timeout:4000}).catch(()=>{});
    ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='letters','elegir en el Studio guarda el estilo');
    ok(/letra a letra/.test(await page.textContent('.cw-studio-state')),'el resumen de la tarjeta nombra el estilo elegido',await page.textContent('.cw-studio-state'));
  }
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 2 · móvil 390: letra a letra sin inclinación ni desbordes */
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  console.log('móvil 390×844');
  await setStyle(page,'letters');await goTo(page,0);
  const n0=await visibleGiant(page);const fr=await sample(page);const n1=await visibleGiant(page);
  ok(mid(fr).some(f=>f.chars>0)&&n1!==n0,'en móvil el nombre cambia letra a letra y termina en el siguiente',{n0,n1});
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal',ow);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 3 · movimiento reducido: fundido simple, sin letras ni pincelada */
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  console.log('movimiento reducido');
  await setStyle(page,'brush');await goTo(page,0);
  const n0=await visibleGiant(page);const fr=await sample(page);const n1=await visibleGiant(page);
  ok(fr.every(f=>f.chars===0&&f.worlds.every(w=>!/polygon/.test(w.clip))),'con movimiento reducido no hay letras ni pincelada: sólo fundido');
  ok(n1!==n0,'y el producto cambia igual',{n0,n1});
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

await browser.close();local?.close?.();
console.log(`\nvariantes 5.3 letra a letra y 5.11 pincelada: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

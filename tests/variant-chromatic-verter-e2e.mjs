/* Variante 5.7 · Chromatic «Verter, cuajar y romper».
   El color del producto nuevo se vierte desde arriba con un borde que gotea, cuaja cubriendo la escena y
   se rompe en trozos que caen y descubren el producto nuevo. Estilo `motion.chromaticWipeStyle: pour`.
   Uso: node tests/variant-chromatic-verter-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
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
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.chromaticWipeDuration',1300));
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
/* Cada cambio de fase queda registrado dentro de la página (MutationObserver), así el orden
   verter → cuajar → romper no depende de la latencia de page.evaluate: con la máquina cargada
   un muestreo desde fuera puede saltarse la fase «cuajar», que dura sólo ~14 % de la transición. */
async function sample(page){
  await page.evaluate(()=>{
    const pour=document.querySelector('.cw-pour');window.__pourLog=[];
    window.__pourObs?.disconnect();
    if(!pour)return;
    window.__pourObs=new MutationObserver(()=>{
      const ph=pour.dataset.phase||'',log=window.__pourLog,last=log[log.length-1];
      if(!ph||last?.phase===ph)return;
      const fallen=[...pour.querySelectorAll('.cw-shard')].filter(e=>e.style.transform&&e.style.transform!=='none').length;
      log.push({phase:ph,clip:pour.style.clipPath||'none',op:pour.style.opacity,fallen});
    });
    window.__pourObs.observe(pour,{attributes:true,attributeFilter:['data-phase','style']});
  });
  await page.evaluate(()=>window.RestaurantChromaticWipe.step(1));
  const frames=[];
  for(let i=0;i<90;i++){
    const f=await page.evaluate(()=>{
      const s=window.RestaurantChromaticWipe.state(),pour=document.querySelector('.cw-pour'),cs=pour&&getComputedStyle(pour);
      const shards=[...document.querySelectorAll('.cw-shard')].map(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return {ty:m.m42,op:parseFloat(getComputedStyle(e).opacity)}});
      const r=pour?.getBoundingClientRect(),st=document.querySelector('.cw-stage').getBoundingClientRect();
      return {p:s.progress,t:s.transition,run:s.runStyle,phase:pour?.dataset.phase||'',op:cs?parseFloat(cs.opacity):0,disp:cs?.display,
        clip:pour?.style.clipPath||'',color:pour?.style.getPropertyValue('--cw-pour').trim()||'',
        covers:!!r&&Math.abs(r.width-st.width)<2&&Math.abs(r.height-st.height)<2,
        fallen:shards.filter(x=>x.ty>20).length,maxTy:Math.max(0,...shards.map(x=>x.ty)),n:shards.length,
        chars:document.querySelectorAll('.cw-giant .cw-ch').length};
    });
    frames.push(f);if(!f.t&&i>3)break;await page.waitForTimeout(20);
  }
  await settled(page);
  frames.log=await page.evaluate(()=>{window.__pourObs?.disconnect();return window.__pourLog||[]});
  return frames;
}

/* 1 · escritorio */
{
  const {context,page,errors}=await open();
  console.log('escritorio 1440×1000');
  await setStyle(page,'pour');
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='pour','el estilo «pour» se guarda en el Project State');
  await goTo(page,0);
  const a=await S(page);
  const fr=await sample(page);const b=await S(page);
  const T=fr.filter(f=>f.t);
  ok(T.some(f=>f.run==='pour'),'la transición corre con el estilo «verter»',T.map(f=>f.run).slice(0,2));
  ok(T.length&&T[0].n===24&&T.every(f=>f.covers),'la capa de color cubre todo el escenario y tiene 24 trozos',{n:T[0]?.n});
  const order=fr.log.map(f=>f.phase);
  ok(JSON.stringify(order)==='["pour","set","break"]','las fases van en orden: verter → cuajar → romper',order);
  const pourF=T.filter(f=>f.phase==='pour');
  ok(pourF.length>=2&&pourF.every(f=>/^polygon\(0% 0%,\s*100% 0%/.test(f.clip)&&f.op===1),'al verter, el color cae desde arriba con un borde recortado',pourF.map(f=>f.clip.slice(0,30)).slice(0,2));
  ok(new Set(pourF.map(f=>f.clip)).size>=2,'el vertido avanza (el borde baja con la transición)',pourF.length);
  const setF=[...fr.log.filter(f=>f.phase==='set').map(f=>({...f,op:+f.op})),...T.filter(f=>f.phase==='set')];
  ok(setF.length>0&&setF.every(f=>f.clip==='none'&&f.op===1&&f.fallen===0),'al cuajar cubre la escena entera y ningún trozo se ha movido',setF.slice(0,2));
  const brk=T.filter(f=>f.phase==='break');
  ok(brk.some(f=>f.fallen>0)&&brk.some(f=>f.fallen>=12),'al romper, los trozos caen (más de la mitad en algún momento)',brk.map(f=>f.fallen));
  const tys=brk.map(f=>f.maxTy);
  ok(tys.every((v,i)=>i===0||v>=tys[i-1]-1),'los trozos caen hacia abajo sin volver a subir',tys.slice(0,8));
  ok(T.filter(f=>f.p>.3&&f.p<.7).every(f=>f.chars>0),'el nombre gigante también cambia letra a letra');
  ok(b.activeIndex===(a.activeIndex+1)%a.count,'la transición termina en el producto siguiente',{from:a.activeIndex,to:b.activeIndex});
  const colorUsed=[...new Set(T.map(f=>f.color).filter(Boolean))];
  ok(colorUsed.length===1&&colorUsed[0].toLowerCase()===String(b.accent).toLowerCase(),'el color que se vierte es el del producto nuevo',{colorUsed,accent:b.accent});
  const end=fr[fr.length-1];
  ok(!end.t&&end.op===0&&end.fallen===0,'al terminar no queda capa de color ni trozos desplazados',end);

  /* «anterior» también funciona y deja todo limpio */
  await page.evaluate(()=>window.RestaurantChromaticWipe.step(-1));await settled(page);
  ok((await S(page)).activeIndex===a.activeIndex&&await page.evaluate(()=>getComputedStyle(document.querySelector('.cw-pour')).opacity==='0'),'«anterior» vuelve al producto de antes y no deja restos');

  /* volver al estilo por defecto: la capa no aparece */
  await setStyle(page,'ingredient');await goTo(page,0);
  const def=await sample(page);
  ok(def.every(f=>f.op===0),'con el estilo por defecto la capa de verter no aparece nunca');

  /* Studio */
  await page.evaluate(()=>scrollTo(0,0));
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('.studio-nav [data-panel="motion"]'),{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  const sel=await page.waitForSelector('.cw-studio .cw-style-select',{timeout:10000}).catch(()=>null);
  ok(!!sel,'el Studio muestra el selector de transición');
  if(sel){
    await page.selectOption('.cw-style-select','pour');
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle')==='pour',null,{timeout:4000}).catch(()=>{});
    ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='pour','elegir «Verter, cuajar y romper» en el Studio guarda el estilo');
    ok(/verter/.test(await page.textContent('.cw-studio-state')),'el resumen de la tarjeta nombra el estilo',await page.textContent('.cw-studio-state'));
  }
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 2 · móvil 390 */
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  console.log('móvil 390×844');
  await setStyle(page,'pour');await goTo(page,0);
  const a=await S(page);const fr=await sample(page);const b=await S(page);
  ok(fr.some(f=>f.phase==='break'&&f.fallen>0)&&b.activeIndex===(a.activeIndex+1)%a.count,'en móvil se vierte, se rompe y termina en el siguiente');
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal (los trozos que caen no ensanchan la página)',ow);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 3 · movimiento reducido: fundido simple, nunca la capa de color */
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  console.log('movimiento reducido');
  await setStyle(page,'pour');await goTo(page,0);
  const a=await S(page);const fr=await sample(page);const b=await S(page);
  ok(fr.every(f=>f.disp==='none'||f.op===0),'con movimiento reducido no se vierte ni se rompe nada: sólo fundido');
  ok(b.activeIndex!==a.activeIndex,'y el producto cambia igual');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 4 · equipo lento: el hilo principal se bloquea ~240 ms una y otra vez. La fase «cuajar» dura ~180 ms con 1300 ms de transición,
   así que dos fotogramas seguidos pueden caer antes y después; aun así tiene que verse. */
{
  const {context,page,errors}=await open();
  console.log('equipo lento (bloqueos de 240 ms)');
  await setStyle(page,'pour');await goTo(page,0);
  const a=await S(page);
  const log=await page.evaluate(()=>new Promise(done=>{
    const pour=document.querySelector('.cw-pour'),log=[];
    const mo=new MutationObserver(()=>{const ph=pour.dataset.phase;if(ph&&log[log.length-1]!==ph)log.push(ph)});
    mo.observe(pour,{attributes:true,attributeFilter:['data-phase']});
    /* el hilo principal se bloquea ~240 ms una y otra vez: GSAP y el navegador sólo pintan entre bloqueos */
    const busy=setInterval(()=>{const e=performance.now()+240;while(performance.now()<e);},0);
    window.RestaurantChromaticWipe.step(1);
    const wait=()=>window.RestaurantChromaticWipe.state().transition?setTimeout(wait,50):(clearInterval(busy),mo.disconnect(),done(log));
    setTimeout(wait,300);
  }));
  ok(JSON.stringify(log)==='["pour","set","break"]','con fotogramas lentos no se salta «cuajar»',log);
  await settled(page);
  const b=await S(page);
  ok(b.activeIndex===(a.activeIndex+1)%a.count,'y termina en el producto siguiente',{from:a.activeIndex,to:b.activeIndex});
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* El primer fotograma de GSAP llega después del intervalo de vertido. */
{
  const {context,page}=await open();
  await setStyle(page,'pour');await goTo(page,0);
  const phase=await page.evaluate(()=>new Promise((resolve,reject)=>{
    const original=gsap.to;
    const timer=setTimeout(()=>{gsap.to=original;reject(new Error('No arrancó la transición'));},3500);
    gsap.to=function(target,vars){
      if(target?.p===0&&vars?.p===1&&typeof vars.onUpdate==='function'){
        gsap.to=original;
        clearTimeout(timer);
        target.p=.5;
        vars.onUpdate();
        resolve(document.querySelector('.cw-pour').dataset.phase);
      }
      return original.call(this,target,vars);
    };
    window.RestaurantChromaticWipe.step(1);
  }));
  ok(phase==='pour','el primer fotograma tardío pinta el vertido antes de cuajar',phase);
  await settled(page);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nvariante 5.7 verter, cuajar y romper: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

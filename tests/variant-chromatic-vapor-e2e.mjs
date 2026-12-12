/* Variante 5.14 · Chromatic «Vapor».
   Una nube de vapor sube y tapa la escena; con la escena tapada cambia el mundo, y al disiparse deja ver el producto
   siguiente. Estilo `motion.chromaticWipeStyle: steam`, dibujado en un canvas (sin vídeo).
   Uso: node tests/variant-chromatic-vapor-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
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

/* Cada fotograma del vapor queda registrado DENTRO de la página (MutationObserver sobre data-density): la fase, la
   densidad, la opacidad del mundo que entra y, al cambiar de fase, cuánto tapa el canvas en el centro del escenario.
   Así el orden de las fases no depende de la latencia de page.evaluate. */
async function run(page,d=1){
  const fromId=(await S(page)).activeId;
  await page.evaluate(fromId=>{
    const st=document.querySelector('.cw-steam');window.__steamLog=[];window.__steamObs?.disconnect();if(!st)return;
    const pix=()=>{try{const c=st.getContext('2d'),x=st.width>>1,y=st.height>>1;return c.getImageData(x,y,1,1).data[3]}catch{return -1}};
    window.__steamObs=new MutationObserver(()=>{
      const log=window.__steamLog,last=log[log.length-1],ph=st.dataset.phase||'';
      const worlds=[...document.querySelectorAll('.cw-world')];
      const inc=worlds.find(w=>w.dataset.item&&w.dataset.item!==fromId);
      log.push({ph,d:+(st.dataset.density||0),op:st.style.opacity,inc:inc?+inc.style.opacity:-1,
        alpha:(!last||last.ph!==ph)?pix():null,ing:+getComputedStyle(document.querySelector('.cw-ingredient')).opacity,decor:document.querySelector('.cw-decor').dataset.item||''});
    });
    window.__steamObs.observe(st,{attributes:true,attributeFilter:['data-density','data-phase']});
  },fromId);
  await page.evaluate(d=>window.RestaurantChromaticWipe.step(d),d);
  const frames=[];
  for(let i=0;i<90;i++){
    const f=await page.evaluate(()=>{
      const s=window.RestaurantChromaticWipe.state(),st=document.querySelector('.cw-steam'),cs=st&&getComputedStyle(st);
      const r=st?.getBoundingClientRect(),sg=document.querySelector('.cw-stage').getBoundingClientRect();
      return {p:s.progress,t:s.transition,run:s.runStyle,ph:st?.dataset.phase||'',op:cs?parseFloat(cs.opacity):0,disp:cs?.display,
        covers:!!r&&Math.abs(r.width-sg.width)<2&&Math.abs(r.height-sg.height)<2,cw:st?.width||0,
        chars:document.querySelectorAll('.cw-giant .cw-ch').length};
    });
    frames.push(f);if(!f.t&&i>3)break;await page.waitForTimeout(20);
  }
  await settled(page);
  frames.log=await page.evaluate(()=>{window.__steamObs?.disconnect();return window.__steamLog||[]});
  return frames;
}
const phases=log=>log.map(f=>f.ph).filter(Boolean).filter((p,i,a)=>p!==a[i-1]);

/* 1 · escritorio */
{
  const {context,page,errors}=await open();
  console.log('escritorio 1440×1000');
  await setStyle(page,'steam');
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='steam','el estilo «steam» se guarda en el Project State');
  await goTo(page,0);
  const a=await S(page);
  const fr=await run(page);const b=await S(page);const L=fr.log;
  const T=fr.filter(f=>f.t);
  ok(T.some(f=>f.run==='steam'),'la transición corre con el estilo «vapor»',T.map(f=>f.run).slice(0,2));
  ok(T.length&&T.every(f=>f.covers),'el canvas del vapor cubre todo el escenario');
  ok(JSON.stringify(phases(L))==='["rise","veil","clear"]','las fases van en orden: sube → tapa → se disipa',phases(L));
  const rise=L.filter(f=>f.ph==='rise').map(f=>f.d);
  ok(rise.length>=3&&rise.every((v,i)=>i===0||v>=rise[i-1]-1e-3),'al subir, el vapor se espesa sin retroceder',rise.slice(0,8));
  const veil=L.filter(f=>f.ph==='veil');
  ok(veil.length>0&&veil.every(f=>f.d===1),'al tapar, la densidad es completa',veil.map(f=>f.d));
  const firstVeil=veil.find(f=>f.alpha!==null);
  ok(firstVeil&&firstVeil.alpha>=240,'con la escena tapada el canvas es casi opaco en el centro (alfa ≥ 240 de 255)',firstVeil?.alpha);
  const clr=L.filter(f=>f.ph==='clear').map(f=>f.d);
  ok(clr.length>=3&&clr.every((v,i)=>i===0||v<=clr[i-1]+1e-3)&&Math.min(...clr)<.2,'al disiparse, la densidad baja hasta casi cero',clr.slice(-4));
  ok(L.filter(f=>f.ph==='rise').every(f=>f.inc===0),'mientras sube, el mundo nuevo sigue oculto (el cambio no se ve)');
  ok(L.filter(f=>f.ph==='veil'||f.ph==='clear').every(f=>f.inc===1),'el mundo nuevo aparece sólo con la escena tapada');
  ok(L.every(f=>f.ing===0),'el ingrediente gigante no aparece en este estilo');
  ok(L.filter(f=>f.ph==='rise').every(f=>f.decor===a.activeId)&&L.filter(f=>f.ph==='clear').every(f=>f.decor===b.activeId),'los adornos del plato nuevo sólo aparecen tras tapar; al disiparse ya no quedan los del anterior',[...new Set(L.map(f=>f.ph+':'+f.decor))]);
  ok(T.filter(f=>f.p>.3&&f.p<.7).every(f=>f.chars===0),'el nombre gigante no se parte letra a letra: se difumina en el vapor');
  ok(b.activeIndex===(a.activeIndex+1)%a.count,'la transición termina en el producto siguiente',{from:a.activeIndex,to:b.activeIndex});
  const end=await page.evaluate(()=>{const st=document.querySelector('.cw-steam');return {op:getComputedStyle(st).opacity,ph:st.dataset.phase||''}});
  ok(end.op==='0'&&end.ph==='','al terminar no queda vapor',end);
  ok(T.filter(f=>f.ph).length&&T.filter(f=>f.ph).every(f=>f.cw>2&&f.cw<=1440*.5+1),'el canvas va a media resolución (el vapor es blando)',T.find(f=>f.ph)?.cw);

  /* «anterior» también funciona y deja todo limpio */
  const fr2=await run(page,-1);
  ok((await S(page)).activeIndex===a.activeIndex&&JSON.stringify(phases(fr2.log))==='["rise","veil","clear"]','«anterior» vuelve al producto de antes con el mismo vapor');

  /* los demás estilos no tocan el vapor */
  for(const sty of ['ingredient','pour']){
    await setStyle(page,sty);await goTo(page,0);
    const o=await run(page);
    ok(o.every(f=>f.op===0)&&!o.log.length,`con el estilo «${sty}» el vapor no aparece nunca`);
  }

  /* Studio */
  await page.evaluate(()=>scrollTo(0,0));
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('.studio-nav [data-panel="motion"]'),{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  const sel=await page.waitForSelector('.cw-studio .cw-style-select',{timeout:10000}).catch(()=>null);
  ok(!!sel,'el Studio muestra el selector de transición');
  if(sel){
    ok(await page.evaluate(()=>[...document.querySelectorAll('.cw-style-select option')].map(o=>o.value).join(','))==='ingredient,letters,brush,pour,steam','el selector conserva los cuatro estilos de antes y añade «Vapor» al final');
    await page.selectOption('.cw-style-select','steam');
    await page.waitForFunction(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle')==='steam',null,{timeout:4000}).catch(()=>{});
    ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticWipeStyle'))==='steam','elegir «Vapor» en el Studio guarda el estilo');
    ok(/vapor/.test(await page.textContent('.cw-studio-state')),'el resumen de la tarjeta nombra el estilo',await page.textContent('.cw-studio-state'));
  }
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 2 · móvil 390 */
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  console.log('móvil 390×844');
  await setStyle(page,'steam');await goTo(page,0);
  const a=await S(page);const fr=await run(page);const b=await S(page);
  ok(JSON.stringify(phases(fr.log))==='["rise","veil","clear"]'&&b.activeIndex===(a.activeIndex+1)%a.count,'en móvil el vapor sube, tapa, se disipa y termina en el siguiente');
  const cw=fr.filter(f=>f.t&&f.ph).map(f=>f.cw);
  ok(cw.length&&Math.max(...cw)<=Math.ceil(390*.35)+1,'en móvil el canvas es aún más pequeño (35 %)',cw[0]);
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal',ow);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 3 · movimiento reducido: fundido simple, nunca el vapor */
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  console.log('movimiento reducido');
  await setStyle(page,'steam');await goTo(page,0);
  const a=await S(page);const fr=await run(page);const b=await S(page);
  ok(fr.every(f=>f.disp==='none'||f.op===0)&&!fr.log.some(f=>f.ph),'con movimiento reducido no hay vapor: sólo fundido');
  ok(b.activeIndex!==a.activeIndex,'y el producto cambia igual');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 4 · equipo lento: el hilo principal se bloquea ~240 ms una y otra vez. «Tapar» dura ~160 ms con 1300 ms de transición,
   así que dos fotogramas seguidos pueden caer antes y después; aun así el mundo tiene que cambiar con la escena tapada. */
{
  const {context,page,errors}=await open();
  console.log('equipo lento (bloqueos de 240 ms)');
  await setStyle(page,'steam');await goTo(page,0);
  const a=await S(page);
  const log=await page.evaluate(fromId=>new Promise(done=>{
    const st=document.querySelector('.cw-steam'),log=[];
    const mo=new MutationObserver(()=>{const ph=st.dataset.phase;if(!ph)return;
      const inc=[...document.querySelectorAll('.cw-world')].find(w=>w.dataset.item&&w.dataset.item!==fromId);
      log.push({ph,inc:inc?+inc.style.opacity:-1})});
    mo.observe(st,{attributes:true,attributeFilter:['data-phase','data-density']});
    const busy=setInterval(()=>{const e=performance.now()+240;while(performance.now()<e);},0);
    window.RestaurantChromaticWipe.step(1);
    const wait=()=>window.RestaurantChromaticWipe.state().transition?setTimeout(wait,50):(clearInterval(busy),mo.disconnect(),done(log));
    setTimeout(wait,300);
  }),a.activeId);
  ok(JSON.stringify(phases(log))==='["rise","veil","clear"]','con fotogramas lentos no se salta «tapar»',phases(log));
  const firstSwap=log.find(f=>f.inc===1);
  ok(firstSwap&&firstSwap.ph==='veil','el mundo nuevo aparece por primera vez con la escena tapada',firstSwap);
  await settled(page);
  const b=await S(page);
  ok(b.activeIndex===(a.activeIndex+1)%a.count,'y termina en el producto siguiente',{from:a.activeIndex,to:b.activeIndex});
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nvariante 5.14 vapor: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

/* Fase G · C2 Performance: el hero no salta al llegar su texto (CLS).
   Mide el CLS de carga en frío en Chromium 390 y 1440 y en WebKit 390 (3 cargas, mediana) y comprueba
   que el hero se ve, que un hero con sólo el título vacío sigue visible y que, antes de que llegue el
   texto (página sin JS), el bloque no se pinta. Uso: node tests/hero-cls-e2e.mjs */
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';

let pass=0,fail=0;
const ok=(c,label,extra)=>{if(c){pass++;console.log('  ✓ '+label)}else{fail++;console.log('  ✗ '+label,extra===undefined?'':JSON.stringify(extra))}};
const {server,url}=await startServer(0);
const LIMIT=0.1;

for(const [eng,w,h] of [[chromium,390,844],[chromium,1440,900],[webkit,390,844]]){
  console.log(`${eng.name()} ${w}×${h}`);
  const browser=await eng.launch();
  const vals=[];let errors=[];
  for(let k=0;k<3;k++){
    const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'no-preference'});
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(()=>{window.__cls=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}});
    await page.goto(url,{waitUntil:'load'});
    await page.waitForFunction(()=>window.RestaurantStudioConfig&&document.querySelectorAll('.orbit-dish').length>2,{timeout:30000});
    await page.waitForTimeout(1000);
    vals.push(await page.evaluate(()=>window.__cls));
    if(k===0){
      /* con diagnóstico: qué cuatro textos ve vacíos el navegador y qué estilo lleva el bloque (falló en CI con el título puesto) */
      const hero=await page.evaluate(()=>{const g=document.querySelector('.hero-grid'),ids=['hero-kicker','hero-line1','hero-line2','hero-body'];
        return{vis:getComputedStyle(g).visibility,line1:document.getElementById('hero-line1').textContent.trim(),
          empty:ids.map(i=>i+':'+(document.getElementById(i)?.matches(':empty')??'x')).join(' '),hasRule:g.matches(':has(#hero-kicker:empty):has(#hero-line1:empty):has(#hero-line2:empty):has(#hero-body:empty)'),
          inline:g.getAttribute('style')||'',parentVis:getComputedStyle(g.parentElement).visibility,
          transition:getComputedStyle(g).transition,anims:g.getAnimations().map(a=>(a.animationName||a.transitionProperty||'?')+'@'+Math.round(a.currentTime||0)),
          rules:[...document.styleSheets].flatMap(sh=>{try{return [...sh.cssRules].flatMap(function walk(r){return r.cssRules?[...r.cssRules].flatMap(walk):[r]})}catch{return []}})
            .filter(r=>r.style?.visibility&&(()=>{try{return g.matches(r.selectorText)}catch{return false}})()).map(r=>r.selectorText.slice(0,120)+' → '+r.style.visibility)}});
      ok(hero.vis==='visible'&&hero.line1.length>0,'el hero se ve con su texto',hero);
      /* sólo el título vacío: el resto del hero sigue visible */
      const partial=await page.evaluate(()=>{const l=document.getElementById('hero-line1'),keep=l.textContent;l.textContent='';const v=getComputedStyle(document.querySelector('.hero-grid')).visibility;l.textContent=keep;return v});
      ok(partial==='visible','con sólo el título vacío el hero sigue visible',partial);
    }
    await ctx.close();
  }
  /* el instante antes de que llegue el texto (la página sin JS): el bloque del hero no se pinta */
  {const ctx=await browser.newContext({viewport:{width:w,height:h},javaScriptEnabled:false});const page=await ctx.newPage();
   await page.goto(url,{waitUntil:'load'});
   const v=await page.evaluate(()=>getComputedStyle(document.querySelector('.hero-grid')).visibility);
   ok(v==='hidden','antes de que llegue el texto el bloque del hero no se pinta',v);await ctx.close()}
  const med=[...vals].sort((a,b)=>a-b)[1];
  ok(med<LIMIT,`CLS de carga por debajo de ${LIMIT} (mediana ${med.toFixed(4)})`,vals.map(v=>+v.toFixed(4)));
  ok(errors.length===0,'sin errores de JavaScript',errors);
  await browser.close();
}
server.close();
console.log(`\nhero CLS: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

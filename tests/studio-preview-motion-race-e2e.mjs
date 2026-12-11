/* PREVIEW REAL DEL STUDIO · carrera «el guardado pisa la elección en vivo»

   Lo que reproduce (visto en CI con recursos locales, 7 de 18 ejecuciones, y en el volcado
   de la rama diag/studio-half-orbit): en el iframe de la Preview, un motor de coreografía
   que se carga tarde (Depth Carousel, Anchor Scenes, Editorial Flow…) arranca, ESPERA al
   almacén (`RestaurantStore.loadProject`) y, si el proyecto GUARDADO dice su modo, pone el
   selector en su modo y publica. Si mientras esperaba el Studio ya ha elegido otro motor
   (Half Orbit), ese guardado está obsoleto y devuelve la Preview al motor anterior: la
   configuración del iframe dice «half-orbit» y el motor montado es el anterior.

   Cómo lo hace determinista: dentro del iframe, `loadProject` lee el almacén en el momento
   de la llamada (como hace IndexedDB) pero tarda en responder. Para cada motor M:
     1. el Studio elige M y lo guarda;
     2. en cuanto el iframe muestra M, el Studio elige Half Orbit;
     3. tras la respuesta lenta del almacén, Half Orbit tiene que seguir montado.

   Uso:  node tests/studio-preview-motion-race-e2e.mjs
         node --import ./tests/support/local-resources.mjs tests/studio-preview-motion-race-e2e.mjs
   Marca de éxito: STUDIO_PREVIEW_MOTION_RACE_PASS */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const MODE=process.execArgv.join(' ').includes('local-resources')?'recursos locales':'red';
const SLOW=1800;                               // respuesta lenta del almacén, ms
const ENGINES=['depth-carousel','anchor-scenes','editorial-flow','orbital-food','pizza-slice-orbit'];
const {server,url:BASE}=await startServer(0);
const browser=await chromium.launch();
let pass=0,fail=0,raced=0;const failures=[];
const check=(ok,label,detail='')=>{if(ok){pass++;console.log('PASS',label)}else{fail++;failures.push(label);console.log('FAIL',label,detail)}};

async function openPreview(){
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig,null,{timeout:30000});
  await page.locator('.studio-open').click();
  await page.waitForFunction(()=>window.RestaurantStudioPreview,null,{timeout:30000});
  await page.waitForSelector('#studio-preview-frame');
  const frame=await (await page.locator('#studio-preview-frame').elementHandle()).contentFrame();
  await frame.waitForFunction(()=>document.documentElement.dataset.previewState==='parent',null,{timeout:30000});
  await frame.waitForFunction(()=>window.RestaurantStore?.loadProject&&window.RestaurantMotionStudio?.publish,null,{timeout:30000});
  /* almacén lento SÓLO en el iframe: lee ahora, responde después */
  await frame.evaluate(ms=>{
    const store=window.RestaurantStore,orig=store.loadProject.bind(store);
    window.__slowReads=0;window.__restoreReads=0;
    store.loadProject=async(...a)=>{
      /* la lectura con la que un motor restaura su modo guardado */
      if(/restore(StudioMode|SavedChoice)/.test(new Error().stack||''))window.__restoreReads++;
      const v=await orig(...a);window.__slowReads++;await new Promise(r=>setTimeout(r,ms));return v;
    };
  },SLOW);
  return {page,frame,errors};
}
const motionOf=frame=>frame.evaluate(()=>({
  config:window.RestaurantStudioConfig?.get('motion.orbitalStyle'),
  select:document.getElementById('motion-orbital-style')?.value,
  runtime:document.documentElement.dataset.orbitalMotion,
  half:window.RestaurantHalfOrbit?.state?.().ready===true&&document.querySelector('.hos-stage')?.hidden===false,
  reads:window.__slowReads
}));

try{
  for(const engine of ENGINES){
    const {page,frame,errors}=await openPreview();
    await page.evaluate(m=>{window.RestaurantStudioConfig.set('motion.orbitalStyle',m);return window.RestaurantStudioConfig.flush()},engine);
    await frame.waitForFunction(m=>document.documentElement.dataset.orbitalMotion===m,engine,{timeout:30000});
    /* el motor ya ha empezado a leer el guardado (que dice M) y aún no tiene respuesta.
       Un motor que ya consulta la configuración en vivo antes que el almacén (Depth Carousel
       tras 813408c) no llega a leerlo: no hay lectura obsoleta que esperar y la carrera no
       existe para él; se sigue comprobando que Half Orbit queda montado. */
    const read=await frame.waitForFunction(()=>window.__restoreReads>0,null,{timeout:6000}).then(()=>true,()=>false);
    if(read)raced++;else console.log(`INFO ${engine} · no lee el guardado al restaurar (usa la configuración en vivo)`);
    await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.orbitalStyle','half-orbit'));
    await frame.waitForFunction(()=>window.RestaurantHalfOrbit?.state?.().ready===true,null,{timeout:30000}).catch(()=>{});
    /* el motor que se cargó tarde termina de esperar al almacén */
    await page.waitForTimeout(SLOW+1500);
    const s=await motionOf(frame);
    check(s.config==='half-orbit'&&s.select==='half-orbit'&&s.runtime==='half-orbit'&&s.half,
      `${engine} → half-orbit · Half Orbit sigue montado tras la respuesta lenta del almacén (lecturas lentas: ${s.reads})`,JSON.stringify(s));
    check(errors.length===0,`${engine} → half-orbit · sin errores de JS`,errors.join(' | '));
    await page.close();
  }

  /* la prueba sólo vale si al menos un motor ha llegado a la lectura obsoleta */
  check(raced>=1,`la carrera se ha provocado en ${raced} de ${ENGINES.length} motores`);

  /* lo que el arreglo NO debe romper: un proyecto guardado en un motor que se carga tarde
     se sigue restaurando cuando nadie elige otra cosa mientras tanto (web pública) */
  {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    await page.goto(BASE,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantStore,null,{timeout:30000});
    await page.evaluate(()=>{window.RestaurantStudioConfig.set('motion.orbitalStyle','depth-carousel');return window.RestaurantStudioConfig.flush()});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.documentElement.dataset.depthCarousel==='ready'&&document.documentElement.dataset.orbitalMotion==='depth-carousel',null,{timeout:30000})
      .then(()=>check(true,'web pública · un proyecto guardado en Depth Carousel se sigue restaurando'),
            e=>check(false,'web pública · un proyecto guardado en Depth Carousel se sigue restaurando',String(e).split('\n')[0]));
    await page.close();
  }
}finally{
  await browser.close();
  await Promise.race([new Promise(r=>server.close(r)),new Promise(r=>setTimeout(r,5000))]);
}
console.log(`\n${pass}/${pass+fail} · modo: ${MODE}`);
if(fail){console.log('Fallos:\n - '+failures.join('\n - '));process.exit(1)}
console.log('STUDIO_PREVIEW_MOTION_RACE_PASS');

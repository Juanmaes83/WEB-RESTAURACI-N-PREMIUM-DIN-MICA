import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
import fs from 'node:fs';
import path from 'node:path';

const assert=(ok,message)=>{if(!ok)throw new Error(message)};
const {server,url:BASE}=await startServer(0);
let browser;

try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const pageErrors=[];
  const badResources=[];
  page.on('pageerror',error=>pageErrors.push(String(error)));
  page.on('response',response=>{
    if(response.url().startsWith(BASE)&&response.status()>=400)badResources.push(`${response.status()} ${response.url()}`);
  });

  /* DIAGNÓSTICO (rama diag/studio-half-orbit). No cambia ninguna aserción ni ningún
     tiempo de espera: sólo registra, y si un paso de Motion falla vuelca la configuración
     del padre y del iframe, el motor activo, la línea de tiempo del iframe, las peticiones
     fallidas y la consola, y vuelve a lanzar el mismo error. */
  const MODE=process.execArgv.join(' ').includes('local-resources')?'local':'red';
  const T0=Date.now();
  const diag={mode:MODE,cpu:Number(process.env.DIAG_CPU||1),console:[],requestFailed:[],badResponses:[],steps:[]};
  const short=u=>String(u||'').replace(BASE,'');
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')diag.console.push({t:Date.now()-T0,type:m.type(),text:m.text().slice(0,400),url:short(m.location()?.url)})});
  page.on('pageerror',e=>diag.console.push({t:Date.now()-T0,type:'pageerror',text:String(e).slice(0,400)}));
  page.on('requestfailed',r=>diag.requestFailed.push({t:Date.now()-T0,url:short(r.url()),failure:r.failure()?.errorText,frame:short(r.frame()?.url())}));
  page.on('response',r=>{if(r.status()>=400)diag.badResponses.push({t:Date.now()-T0,status:r.status(),url:short(r.url()),frame:short(r.frame()?.url())})});
  if(diag.cpu>1){const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:diag.cpu})}
  const PROBE=()=>{
    const root=document.documentElement,sel=document.getElementById('motion-orbital-style');
    const ds={};for(const k of ['orbitalMotion','orbitalChoreography','halfOrbit','depthCarousel','orbitalFood','previewState','studioPreview'])ds[k]=root.dataset[k]??null;
    let half=null;try{half=window.RestaurantHalfOrbit?.state?.()??null;if(half)half={ready:half.ready,mode:half.mode,activeId:half.activeId}}catch(e){half={error:String(e)}}
    return {
      config:{orbitalStyle:window.RestaurantStudioConfig?.get?.('motion.orbitalStyle')??null},
      select:sel?{value:sel.value,hasHalfOrbit:[...sel.options].some(o=>o.value==='half-orbit'),options:sel.options.length}:null,
      dataset:ds,
      engine:{motionStudioPublish:typeof window.RestaurantMotionStudio?.publish,halfOrbitApi:!!window.RestaurantHalfOrbit,halfOrbitState:half,
        halfOrbitScript:!!document.querySelector('script[src*="class24-half-orbit"]'),motionLibrary:!!window.RestaurantMotionLibrary,
        progressive:!!window.RestaurantProgressiveRuntime,hosStage:(()=>{const e=document.querySelector('.hos-stage');return e?{hidden:e.hidden}:null})()},
      timeline:window.__diagTimeline?window.__diagTimeline.slice(-60):null
    };
  };
  const snapshot=async label=>({label,t:Date.now()-T0,parent:await page.evaluate(PROBE).catch(e=>({error:String(e)})),iframe:await (async()=>{try{const f=(await page.locator('#studio-preview-frame').elementHandle())?.contentFrame?await (await page.locator('#studio-preview-frame').elementHandle()).contentFrame():null;return f?await f.evaluate(PROBE):{error:'sin iframe'}}catch(e){return {error:String(e)}}})()});
  const dump=async(label,error)=>{
    const out={...diag,failedStep:label,error:String(error?.message||error).split('\n')[0],state:await snapshot(label)};
    const dir=path.join('output','diag');fs.mkdirSync(dir,{recursive:true});
    const file=path.join(dir,`studio-half-orbit-${MODE}-cpu${diag.cpu}${process.env.DIAG_TAG?'-'+process.env.DIAG_TAG:''}.json`);fs.writeFileSync(file,JSON.stringify(out,null,2));
    console.log('DIAG_STUDIO_HALF_ORBIT '+JSON.stringify(out));
    /* quién escribió el selector del iframe (valor, ms, pila corta), en una línea aparte que cabe en el registro */
    try{const f=await (await page.locator('#studio-preview-frame').elementHandle())?.contentFrame();
      const w=f?await f.evaluate(()=>window.__diagWrites||[]):[];console.log('DIAG_STUDIO_HALF_ORBIT_WRITES '+JSON.stringify(w.slice(-8)))}catch(e){console.log('DIAG_STUDIO_HALF_ORBIT_WRITES error '+e.message)}
    console.log('diagnóstico escrito en',file);
  };
  const step=async(label,fn)=>{const t=Date.now();try{const v=await fn();diag.steps.push({label,ms:Date.now()-t,ok:true});return v}catch(e){diag.steps.push({label,ms:Date.now()-t,ok:false});await dump(label,e);throw e}};

  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig,{timeout:30000});
  await page.locator('.studio-open').click();
  await page.waitForFunction(()=>window.RestaurantStudioPreview,{timeout:30000});
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'));
  await page.waitForSelector('#studio-preview-frame');

  const frameHandle=await page.locator('#studio-preview-frame').elementHandle();
  const frame=await frameHandle.contentFrame();
  assert(frame,'C1 preview iframe did not create a content frame');
  await frame.waitForFunction(()=>document.documentElement.dataset.previewState==='parent',{timeout:30000});
  await frame.evaluate(T=>{
    const root=document.documentElement,t0=performance.now(),log=window.__diagTimeline=[];
    const push=(k,v)=>log.push({t:Math.round(performance.now()-t0),k,v});
    new MutationObserver(ms=>ms.forEach(m=>push(m.attributeName,root.getAttribute(m.attributeName)))).observe(root,{attributes:true,attributeFilter:['data-orbital-motion','data-half-orbit','data-depth-carousel','data-orbital-food']});
    addEventListener('restaurant:motion-change',e=>push('motion-change',`${e.detail?.orbital}${e.detail?.progressiveReplay?' (replay)':''}`));
    document.addEventListener('restaurant:config-applied',()=>push('config-applied',window.RestaurantStudioConfig?.get?.('motion.orbitalStyle')));
    const sel=document.getElementById('motion-orbital-style');if(sel){sel.addEventListener('change',()=>push('select-change',sel.value));new MutationObserver(()=>push('select-options',[...sel.options].some(o=>o.value==='half-orbit')?'con half-orbit':'sin half-orbit')).observe(sel,{childList:true})}
    push('diag-start',root.dataset.orbitalMotion);
    /* pila de cada escritura del selector #motion-orbital-style (sin eventos no hay otra forma de verla) */
    const W=window.__diagWrites=[],D=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
    Object.defineProperty(HTMLSelectElement.prototype,'value',{configurable:true,get(){return D.get.call(this)},set(v){
      if(this.id==='motion-orbital-style'&&D.get.call(this)!==v)W.push({t:Math.round(performance.now()-t0),from:D.get.call(this),to:v,
        stack:String(new Error().stack).split('\n').slice(2,7).map(l=>l.trim().replace(/https?:\/\/[^/]+\//,'').slice(0,90))});
      D.set.call(this,v)}});
  });

  const mobile=await frame.evaluate(()=>({
    width:innerWidth,height:innerHeight,
    mobileQuery:matchMedia('(max-width:980px)').matches,
    mobileNav:getComputedStyle(document.querySelector('.mobile-actions')).display,
    desktopNav:getComputedStyle(document.querySelector('.desktop-nav')).display,
    persistence:document.documentElement.dataset.previewPersistence,
    child:document.documentElement.dataset.studioPreview
  }));
  assert(mobile.width===390&&mobile.height===844,`Mobile M viewport is ${mobile.width}x${mobile.height}, expected 390x844`);
  assert(mobile.mobileQuery,'Mobile media query does not evaluate inside iframe');
  assert(mobile.mobileNav!=='none','Mobile navigation is hidden in Mobile M preview');
  assert(mobile.desktopNav==='none','Desktop navigation is visible in Mobile M preview');
  assert(mobile.child==='child','Preview renderer is not marked as child');
  assert(mobile.persistence==='readonly','Preview renderer is not read-only');

  /* Preserve the original C1 proof that parent Project State re-renders the child. */
  const testName=`C1 PREVIEW ${Date.now()}`;
  await page.evaluate(name=>window.RestaurantStudioConfig.set('brand.name',name),testName);
  await frame.waitForFunction(name=>window.RestaurantStudioConfig?.get('brand.name')===name,testName);
  await frame.waitForFunction(name=>document.title.startsWith(name),testName);

  /* C1 must replay the canonical Motion side effects, not only hydrate Project State.
     The original regression left motion.orbitalStyle updated while data-orbital-motion
     and the mounted engine stayed on the previous choreography. */
  const setMotion=mode=>step(`setMotion(${mode})`,async()=>{
    await page.evaluate(value=>window.RestaurantStudioConfig.set('motion.orbitalStyle',value),mode);
    await frame.waitForFunction(value=>window.RestaurantStudioConfig?.get('motion.orbitalStyle')===value,mode,{timeout:30000});
    await frame.waitForFunction(value=>document.documentElement.dataset.orbitalMotion===value,mode,{timeout:30000});
    return frame.evaluate(()=>({
      config:window.RestaurantStudioConfig?.get('motion.orbitalStyle'),
      select:document.getElementById('motion-orbital-style')?.value,
      runtime:document.documentElement.dataset.orbitalMotion,
      choreography:document.documentElement.dataset.orbitalChoreography||''
    }));
  });

  const elegant=await setMotion('elegant');
  assert(elegant.config==='elegant'&&elegant.select==='elegant'&&elegant.runtime==='elegant',
    `Elegant did not reach runtime: ${JSON.stringify(elegant)}`);

  const depth=await setMotion('depth-carousel');
  await step('depth-carousel ready',()=>frame.waitForFunction(()=>document.documentElement.dataset.depthCarousel==='ready'&&document.querySelector('.dc-scene')?.hidden===false,{timeout:30000}));
  assert(depth.config==='depth-carousel'&&depth.select==='depth-carousel'&&depth.runtime==='depth-carousel',
    `Depth Carousel did not reach runtime: ${JSON.stringify(depth)}`);

  const half=await setMotion('half-orbit');
  await step('half-orbit ready',()=>frame.waitForFunction(()=>window.RestaurantHalfOrbit?.state?.().ready===true&&document.querySelector('.hos-stage')?.hidden===false,{timeout:30000}));
  if(process.env.DIAG_ALWAYS)await dump('half-orbit ok (DIAG_ALWAYS)',new Error('sin fallo: volcado de referencia'));
  assert(half.config==='half-orbit'&&half.select==='half-orbit'&&half.runtime==='half-orbit',
    `Half Orbit did not reach runtime: ${JSON.stringify(half)}`);

  const orbital=await setMotion('orbital-food');
  assert(orbital.config==='orbital-food'&&orbital.select==='orbital-food'&&orbital.runtime==='orbital-food',
    `Orbital Food did not reach runtime: ${JSON.stringify(orbital)}`);

  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.text.hero','mask'));
  await frame.waitForFunction(()=>document.documentElement.dataset.textHero==='mask',{timeout:10000});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.media.hero','slowZoom'));
  await frame.waitForFunction(()=>document.documentElement.dataset.mediaHero==='slowZoom',{timeout:10000});
  const motionDerived=await frame.evaluate(()=>({
    text:document.documentElement.dataset.textHero,
    media:document.documentElement.dataset.mediaHero,
    orbital:document.documentElement.dataset.orbitalMotion
  }));
  assert(motionDerived.text==='mask'&&motionDerived.media==='slowZoom'&&motionDerived.orbital==='orbital-food',
    `Derived Motion datasets are stale: ${JSON.stringify(motionDerived)}`);

  const backToElegant=await setMotion('elegant');
  assert(backToElegant.runtime==='elegant','Preview did not return to the baseline engine after Motion switching');

  await page.evaluate(()=>window.RestaurantStudioPreview.setPreset('desktop'));
  await frame.waitForFunction(()=>innerWidth===1440&&innerHeight===900,{timeout:10000});
  const desktop=await frame.evaluate(()=>({
    width:innerWidth,height:innerHeight,
    mobileQuery:matchMedia('(max-width:980px)').matches,
    mobileNav:getComputedStyle(document.querySelector('.mobile-actions')).display,
    desktopNav:getComputedStyle(document.querySelector('.desktop-nav')).display,
    name:window.RestaurantStudioConfig?.get('brand.name')
  }));
  assert(!desktop.mobileQuery,'Desktop preview still matches mobile media query');
  assert(desktop.mobileNav==='none','Mobile navigation is visible in desktop preview');
  assert(desktop.desktopNav!=='none','Desktop navigation is hidden in desktop preview');
  assert(desktop.name===testName,'Project State was lost when switching viewport');

  await page.evaluate(()=>window.RestaurantStudioPreview.setPreset('landscape'));
  await frame.waitForFunction(()=>innerWidth===844&&innerHeight===390);
  const landscapeName=await frame.evaluate(()=>window.RestaurantStudioConfig?.get('brand.name'));
  assert(landscapeName===testName,'Project State was lost in landscape preview');

  await page.evaluate(()=>window.RestaurantStudioPreview.setPreset('mobile-m'));
  await frame.waitForFunction(()=>innerWidth===390&&innerHeight===844);
  await frame.locator('#explore-dish').click();
  await frame.waitForFunction(()=>document.querySelector('#dish-detail')?.classList.contains('is-open'));
  await frame.locator('#detail-close').click();
  await frame.waitForFunction(()=>!document.querySelector('#dish-detail')?.classList.contains('is-open'));
  await frame.locator('.mobile-actions .reserve-open').click();
  await frame.waitForFunction(()=>document.querySelector('#reserve-dialog')?.open===true);
  await frame.locator('#reserve-dialog .modal-close').click();

  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.location.enabled',true));
  await frame.waitForFunction(()=>window.RestaurantStudioConfig?.get('modules.location.enabled')===true);
  await frame.waitForFunction(()=>document.querySelector('[data-mobile-visit]')?.getAttribute('href')==='#module-location');
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.location.enabled',false));
  await frame.waitForFunction(()=>window.RestaurantStudioConfig?.get('modules.location.enabled')===false);
  await frame.waitForFunction(()=>document.querySelector('[data-mobile-visit]')?.getAttribute('href')==='#visit');

  const overflow=await frame.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
  assert(overflow===0,`Preview has ${overflow}px horizontal overflow at 390px`);
  assert(pageErrors.length===0,`Fatal JS errors: ${pageErrors.join(' | ')}`);
  assert(badResources.length===0,`Same-origin failed resources: ${badResources.join(' | ')}`);

  console.log('STUDIO_REAL_PREVIEW_PASS');
  console.log(JSON.stringify({mobile,motion:{elegant,depth,half,orbital,derived:motionDerived,backToElegant},desktop,landscape:{width:844,height:390},overflow},null,2));
} finally {
  if(browser)await browser.close();
  server.close();
}
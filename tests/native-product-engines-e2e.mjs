/* MOTION 16 — FOUR NATIVE PRODUCT ENGINES gate
   Usage: node tests/native-product-engines-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';
const target=process.argv[2];const local=target?null:await startServer(0);const BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();const results=[];const check=(name,ok,detail='')=>{results.push({name,ok});console.log(`${ok?'PASS':'FAIL'} ${name}${detail?` — ${detail}`:''}`)};
const MODES=['circular-product','circular-radial-product','dish-stage-product','cinematic-rail-product'];
async function boot(viewport={width:1440,height:960},mobile=false){const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile});const page=await context.newPage();const errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{try{const u=new URL(r.url()),b=new URL(BASE);if(u.origin===b.origin&&r.status()>=400)bad.push(`${r.status()} ${u.pathname}`)}catch{}});await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:45000});/* esperar a que app-v4 termine de restaurar el proyecto guardado: si no, en una máquina lenta su config-applied llega después de elegir el motor y devuelve el selector a «elegant» */await page.waitForFunction(()=>{const s=document.querySelector('#studio-status');return !!s&&!!s.textContent&&!/Cargando proyecto/.test(s.textContent)},null,{timeout:45000});await openStudioCapabilities(page);await page.waitForFunction(()=>window.RestaurantMotionLibrary?.state?.().count===18,null,{timeout:35000});await closeStudioIfOpen(page);await page.waitForFunction(()=>document.querySelectorAll('#orbit-stage .orbit-dish').length>=3,null,{timeout:30000});return {context,page,errors,bad}}
/* HARDENING C — the Motion Library is a Studio capability, so it is not on the cold
   public page: it loads when the Studio is actually requested. The visitor asks for
   it through the visible Studio control, which is the topbar button on the desktop
   layout; the approved mobile layout does not offer Studio at all, so there the test
   asks the runtime for the same capability through its published contract — the very
   call the button's handler makes. Either way this is OPEN → LOAD → READY, never a
   forced click on a control the layout is hiding on purpose. */
async function openStudioCapabilities(page){
  const control=page.locator('.studio-open:visible').first();
  if(await control.count()){await control.click();return 'control'}
  await page.waitForFunction(()=>!!window.RestaurantProgressiveRuntime?.loadStudioCapabilities,null,{timeout:30000});
  await page.evaluate(()=>window.RestaurantProgressiveRuntime.loadStudioCapabilities());
  return 'contract';
}
async function closeStudioIfOpen(page){
  if(await page.locator('#studio').getAttribute('aria-hidden')!=='false')return;
  await page.locator('#studio-close').click();
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='true');
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'));
}
async function activate(page,mode){await page.evaluate(value=>{const s=document.getElementById('motion-orbital-style');s.value=value;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));window.RestaurantMotionStudio?.publish?.()},mode);await page.waitForFunction(value=>document.documentElement.dataset.orbitalMotion===value&&window.RestaurantNativeProductEngines?.state?.().active===true&&window.RestaurantNativeProductEngines?.state?.().mode===value,mode,{timeout:25000});await page.waitForTimeout(500)}
{
 const {context,page,errors,bad}=await boot();
 const catalogue=await page.evaluate(()=>({state:window.RestaurantMotionLibrary.state(),engines:window.RestaurantMotionLibrary.engines(),options:[...document.querySelectorAll('#motion-orbital-style option')].map(o=>o.value),labels:[...document.querySelectorAll('#motion-orbital-style option')].map(o=>o.textContent.trim()),lazyBefore:!!document.querySelector('script[data-native-product-engines-runtime]')}));
 check('Motion Library has 18 elements',catalogue.state.count===18,`${catalogue.state.count}`);
 check('catalogue is 13 Product Engines + 1 Page Motion + 4 Experiences',catalogue.engines.filter(e=>e.kind==='preset').length===13&&catalogue.engines.filter(e=>e.kind==='page').length===1&&catalogue.engines.filter(e=>e.kind==='experience').length===4);
 check('four native modes are real selector options',MODES.every(m=>catalogue.options.includes(m)),catalogue.options.filter(v=>MODES.includes(v)).join(', '));
 check('Full Pizza and Radial have separate Studio labels',catalogue.labels.includes('Full Pizza Rotator · Engine')&&catalogue.labels.includes('Circular Dish Rotator · Radial'),catalogue.labels.filter(x=>/Pizza Rotator|Circular Dish Rotator/.test(x)).join(' | '));
 check('native runtime is lazy before first native selection',catalogue.lazyBefore===false,String(catalogue.lazyBefore));
 check('three original Experiences remain separate',['circular-dish-rotator','dish-stage','cinematic-product-rail'].every(id=>catalogue.engines.some(e=>e.id===id&&e.kind==='experience')));
 check('Kinetic Product Selector is the fourth Experience',catalogue.engines.some(e=>e.id==='kinetic-product-selector'&&e.kind==='experience'));
 for(const mode of MODES){
  await activate(page,mode);
  const state=await page.evaluate(value=>{const s=window.RestaurantNativeProductEngines.state(),h=document.querySelector('.npe-stage'),activeCard=document.querySelector('.npe-stage [data-active="1"]'),image=h?.querySelector('img[src]');return {state:s,root:document.documentElement.dataset.orbitalMotion,native:document.documentElement.dataset.nativeProductEngine,section:document.querySelector('.orbital-section').dataset.nativeEngine,hidden:h?.hidden,inert:h?.inert,activeCard:!!activeCard,imageSrc:image?.getAttribute('src')||'',overflow:document.documentElement.scrollWidth-innerWidth,fullPizza:document.querySelector('[data-npe-disc]')?.getAttribute('src')||'',sector:!!document.querySelector('.npe-cdr-sector-window'),selected:document.querySelector('[data-npe-selected]')?.textContent.trim()||'',radial:!!document.querySelector('.npe-circular'),radialLabels:document.querySelectorAll('.npe-circular-label').length,radialHero:document.querySelector('[data-npe-radial-hero]')?.getAttribute('src')||''}},mode);
  check(`${mode} · mounts as native Product Engine`,state.root===mode&&state.native===mode&&state.section===mode&&!state.hidden&&!state.inert,JSON.stringify(state.state));
  check(`${mode} · has live product data`,state.state.count>=3&&state.state.activeIndex>=0,`${state.state.count} products`);
  check(`${mode} · visible product media exists`,!!state.imageSrc,state.imageSrc||'missing src');check(`${mode} · no horizontal page overflow`,state.overflow<=1,`${state.overflow}px`);
  if(mode==='circular-product'){
   check('full-pizza · uses exactly eight pizza sectors',state.state.count===8,`${state.state.count}`);
   check('full-pizza · uses canonical runtime full-pizza asset',/assets\/pizza-motion\/runtime\/full-pizza\/full-pizza\.png$/.test(state.fullPizza),state.fullPizza);
   check('full-pizza · has lifted selected-sector layer',state.sector===true,String(state.sector));
   check('full-pizza · selected pizza copy is visible',state.selected.length>0,state.selected);
  }
  if(mode==='circular-radial-product'){
   check('radial · restored circular selector exists',state.radial===true&&state.radialLabels===state.state.count,`${state.radialLabels}/${state.state.count} labels`);
   check('radial · restored engine uses dish media, not full pizza',!!state.radialHero&&!state.fullPizza,state.radialHero||'missing hero');
  }
  const before=state.state.activeIndex;await page.click('.npe-stage [data-npe-next]');await page.waitForFunction(i=>window.RestaurantNativeProductEngines.state().activeIndex!==i,before,{timeout:4000});const after=await page.evaluate(()=>window.RestaurantNativeProductEngines.state().activeIndex);check(`${mode} · controls change active product`,after!==before,`${before} → ${after}`);
  await page.click('.npe-stage [data-npe-detail]');await page.waitForTimeout(350);const detail=await page.evaluate(()=>({open:window.RestaurantProductDetail?.isOpen?.()===true||document.querySelector('#dish-detail')?.getAttribute('aria-hidden')==='false'||document.querySelector('.npe-pizza-dialog')?.classList.contains('is-open')===true,title:document.querySelector('.npe-pizza-dialog.is-open [data-npe-dialog-title]')?.textContent.trim()||document.querySelector('#detail-title')?.textContent.trim()||document.querySelector('[data-upd="name"]')?.textContent.trim()||''}));check(`${mode} · product detail opens`,detail.open&&detail.title.length>0,detail.title||'no title');
  if(mode==='circular-product')await page.click('[data-npe-dialog-close]');else await page.evaluate(()=>window.RestaurantProductDetail?.close?.());await page.waitForTimeout(180);
 }
 await page.evaluate(()=>{const s=document.getElementById('motion-orbital-style');s.value='elegant';s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));window.RestaurantMotionStudio?.publish?.()});await page.waitForTimeout(400);
 const off=await page.evaluate(()=>({mode:document.documentElement.dataset.orbitalMotion,native:document.documentElement.dataset.nativeProductEngine||'',hidden:document.querySelector('.npe-stage')?.hidden,inert:document.querySelector('.npe-stage')?.inert,section:document.querySelector('.orbital-section')?.classList.contains('npe-active')}));check('switching back to Elegant gives true OFF',off.mode==='elegant'&&!off.native&&off.hidden===true&&off.inert===true&&!off.section,JSON.stringify(off));
 for(const id of ['circular-dish-rotator','dish-stage','cinematic-product-rail']){await page.evaluate(exp=>window.RestaurantExperienceShell.open(exp,{history:false}),id);await page.waitForFunction(exp=>window.RestaurantExperienceShell?.getActive?.()?.id===exp&&document.querySelectorAll('.xs-frame').length===1,id,{timeout:12000});const preserved=await page.evaluate(exp=>({id:window.RestaurantExperienceShell.getActive()?.id,frame:document.querySelector('.xs-frame')?.getAttribute('src')||''}),id);check(`${id} · original Experience still opens`,preserved.id===id&&preserved.frame.includes(`experiences/${id}/index.html`),preserved.frame);await page.evaluate(()=>window.RestaurantExperienceShell.close({reason:'test'}));await page.waitForTimeout(120)}
 check('desktop · no JS errors',errors.length===0,errors.slice(0,3).join(' | ')||'clean');check('desktop · no same-origin failed resources',bad.length===0,bad.slice(0,5).join(' | ')||'clean');await context.close();
}
for(const spec of [{name:'mobile 390×844',viewport:{width:390,height:844},mobile:true},{name:'landscape 844×390',viewport:{width:844,height:390},mobile:false}]){const {context,page,errors,bad}=await boot(spec.viewport,spec.mobile);for(const mode of MODES){await activate(page,mode);await page.evaluate(()=>document.querySelector('#signature')?.scrollIntoView({block:'start'}));await page.waitForTimeout(180);const m=await page.evaluate(()=>{const host=document.querySelector('.npe-stage')?.getBoundingClientRect(),detail=document.querySelector('.npe-detail')?.getBoundingClientRect(),controls=document.querySelector('.npe-controls')?.getBoundingClientRect();return {scrollWidth:document.documentElement.scrollWidth,innerWidth,host,detail,controls}});check(`${spec.name} · ${mode} no horizontal overflow`,m.scrollWidth<=m.innerWidth+1,`${m.scrollWidth}/${m.innerWidth}`);check(`${spec.name} · ${mode} controls reachable`,!!m.detail&&!!m.controls&&m.detail.width>=48&&m.controls.width>100,`detail ${Math.round(m.detail?.width||0)}px`)}check(`${spec.name} · no JS errors`,errors.length===0,errors.slice(0,2).join(' | ')||'clean');check(`${spec.name} · no same-origin failed resources`,bad.length===0,bad.slice(0,3).join(' | ')||'clean');await context.close()}
await browser.close();if(local)await new Promise(resolve=>local.server.close(resolve));const failed=results.filter(r=>!r.ok);console.log(`\n${results.length-failed.length}/${results.length} ${failed.length?'NATIVE_PRODUCT_ENGINES_FAIL':'NATIVE_PRODUCT_ENGINES_PASS'}`);if(failed.length){console.error(failed.map(f=>f.name).join(' | '));process.exit(1)}
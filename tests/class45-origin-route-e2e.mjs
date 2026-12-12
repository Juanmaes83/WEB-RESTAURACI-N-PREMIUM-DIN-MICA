/* Class 45 · Variante 5.13 «Ruta dorada» en la sección Origen.
   Uso: node tests/class45-origin-route-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'')+'/';
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference',context=null}={}){
  context??=await browser.newContext({viewport,reducedMotion});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('#orbit-stage .orbit-dish').length>=6,{timeout:30000});
  await page.waitForTimeout(400);
  return {context,page,errors};
}
async function openMotion(page){
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('[data-panel="motion"]')&&document.getElementById('motion-orbital-style'),{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  await page.waitForFunction(()=>!document.querySelector('.studio-panel[data-panel="motion"]')?.hidden,{timeout:3000});
}
async function closeStudio(page){
  if(await page.locator('#studio').getAttribute('aria-hidden')!=='false')return;
  await page.click('#studio-close');
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),{timeout:4000});
}
const state=page=>page.evaluate(()=>window.RestaurantOriginRoute?.state?.()||null);
/* coloca la parte superior de la sección Origen en la fracción f de la pantalla (1 = abajo del todo) */
async function placeSection(page,f){
  await page.evaluate(f=>{const r=document.getElementById('experience').getBoundingClientRect();scrollTo({top:scrollY+r.top-innerHeight*f,behavior:'instant'})},f);
  await page.waitForTimeout(1100);
}
/* lo que debe verse: nombre y procedencia en el idioma de la página (i18n del proyecto), como en la ficha */
const dishes=page=>page.evaluate(()=>{const C=window.RestaurantStudioConfig,names=C.get('i18n')?.[(document.documentElement.lang||'').slice(0,2)]?.dishes||{};
  return C.get('dishes').map(d=>names[d.id]?{...d,name:names[d.id].name||d.name,origin:names[d.id].origin||d.origin}:d).filter(d=>d.enabled!==false&&String(d.origin||'').trim()).map(d=>({id:d.id,name:d.name,origin:d.origin}))});

console.log('1 · Escritorio');
{
  const {context,page,errors}=await open();
  ok(await page.evaluate(()=>!window.RestaurantOriginRoute&&!document.querySelector('script[src$="class45-origin-route.js"]')&&!document.querySelector('.origin-route')),'desactivada por defecto: no se descarga nada');
  await openMotion(page);
  const opt=await page.evaluate(()=>{const s=document.querySelector('[data-path="motion.originRoute"]');return s?{value:s.value,opts:[...s.options].map(o=>o.value)}:null});
  ok(opt&&opt.value==='off'&&opt.opts.join()==='off,on','Studio › Motion › Origin: «Ruta dorada» desactivada por defecto',opt);
  await page.selectOption('[data-path="motion.originRoute"]','on');
  await page.waitForFunction(()=>window.RestaurantOriginRoute?.state().mounted,{timeout:15000}).catch(()=>{});
  await closeStudio(page);
  const list=await dishes(page);
  let st=await state(page);
  ok(st?.mounted,'al activarla aparece en la sección Origen',st);
  const ui=await page.evaluate(()=>[...document.querySelectorAll('#experience .produce-sticky .origin-route .origin-route-stop')].map(b=>({id:b.dataset.dish,place:b.querySelector('.origin-route-place').textContent,dish:b.querySelector('.origin-route-dish').textContent})));
  ok(ui.length===list.length&&ui.length>=3,`una parada por plato con origen (${list.length})`,ui.length);
  ok(ui.every((u,i)=>u.id===list[i].id&&u.place===list[i].origin&&u.dish===list[i].name),'cada parada muestra el origen y el nombre del plato, sin datos inventados',{ui,list});
  ok(await page.evaluate(()=>{const ol=document.querySelector('.origin-route-stops');return ol.tagName==='OL'&&!!ol.getAttribute('aria-label')&&document.querySelector('.origin-route-line').getAttribute('aria-hidden')==='true'}),'accesible: lista ordenada con etiqueta; la línea es decorativa');

  /* la línea pasa por cada parada */
  const through=await page.evaluate(()=>{const svg=document.querySelector('.origin-route-line'),p=svg.querySelector('.origin-route-gold'),tr=svg.getBoundingClientRect();const L=p.getTotalLength();const pts=[];for(let i=0;i<=400;i++){const q=p.getPointAtLength(L*i/400);pts.push([q.x+tr.left,q.y+tr.top])}return [...document.querySelectorAll('.origin-route-dot')].map(d=>{const r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;return Math.min(...pts.map(([x,y])=>Math.hypot(x-cx,y-cy)))})});
  ok(through.every(d=>d<3),'la línea pasa por el punto de cada parada',through.map(d=>+d.toFixed(1)));

  /* scroll: la línea se dibuja y las paradas se encienden en orden */
  const steps=[];
  for(const f of [1.05,.7,.35,0,-.35,-.7]){await placeSection(page,f);steps.push(await state(page))}
  const offs=steps.map(s=>s.dashoffset),lits=steps.map(s=>s.stops.filter(x=>x.lit).length);
  ok(offs.every((v,i)=>i===0||v<=offs[i-1]+.5),'con el scroll la línea dorada avanza sin retroceder',offs);
  ok(lits[0]<=1&&lits[lits.length-1]===list.length,'las paradas se encienden según llega la línea (al principio ninguna o una, al final todas)',lits);
  ok(lits.some(n=>n>1&&n<list.length),'hay un momento intermedio con unas encendidas y otras no',lits);
  ok(steps.every(s=>s.stops.every((x,i)=>!x.lit||s.stops.slice(0,i).every(y=>y.lit))),'se encienden en orden');
  ok(Math.abs(steps[steps.length-1].dashoffset)<1,'al final la línea está completa',steps[steps.length-1].dashoffset);
  /* volver arriba la recoge */
  await placeSection(page,1.05);
  ok((await state(page)).dashoffset>offs[offs.length-1]+50,'al volver arriba la línea se recoge');

  /* una parada abre la ficha de su plato */
  await placeSection(page,0);
  const pick=list[Math.min(2,list.length-1)];
  await page.click(`.origin-route-stop[data-dish="${pick.id}"]`);
  const opened=await page.waitForFunction(()=>document.getElementById('dish-detail')?.classList.contains('is-open')||document.body.classList.contains('detail-open')||document.querySelector('[data-class6-detail-open="true"],.product-detail.is-open'),null,{timeout:8000}).then(()=>true,()=>false);
  const title=await page.evaluate(()=>(document.querySelector('#dish-detail.is-open #detail-title,.is-open [id*="detail-title"],#detail-title')?.textContent||'').trim());
  ok(opened&&title===pick.name,'la parada abre la ficha de su plato',{opened,title,expected:pick.name});
  await page.keyboard.press('Escape');await page.waitForTimeout(600);
  /* cambiar de idioma cambia los nombres de la ruta, igual que la ficha */
  const esNames=ui.map(u=>u.dish);
  await page.click('button[data-lang="en"]');
  await page.waitForFunction(()=>document.documentElement.lang.startsWith('en'),null,{timeout:4000}).catch(()=>{});
  await page.waitForTimeout(400);
  const enList=await dishes(page);
  const enUi=await page.evaluate(()=>[...document.querySelectorAll('.origin-route-stop .origin-route-dish')].map(e=>e.textContent));
  ok(enUi.length===enList.length&&enUi.every((n,i)=>n===enList[i].name)&&enUi.some((n,i)=>n!==esNames[i]),'en inglés la ruta muestra los nombres en inglés',{enUi,esNames});
  await page.click('button[data-lang="es"]');await page.waitForTimeout(400);
  ok(JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.origin-route-stop .origin-route-dish')].map(e=>e.textContent)))===JSON.stringify(esNames),'al volver al español vuelven los nombres en español');

  /* persiste con el proyecto */
  await page.waitForTimeout(900);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantOriginRoute?.state().mounted,{timeout:20000}).catch(()=>{});
  ok((await state(page))?.mounted,'la elección se guarda con el proyecto y sobrevive a la recarga');

  /* desactivar la quita */
  await openMotion(page);
  await page.selectOption('[data-path="motion.originRoute"]','off');
  await page.waitForTimeout(500);
  await closeStudio(page);
  ok(await page.evaluate(()=>!document.querySelector('.origin-route')&&!window.RestaurantOriginRoute.state().mounted),'al desactivarla desaparece');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('2 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.originRoute','on'));
  await page.waitForFunction(()=>window.RestaurantOriginRoute?.state().mounted,{timeout:15000}).catch(()=>{});
  await placeSection(page,1.05);
  const st=await state(page);
  ok(st?.mounted&&st.stops.every(s=>s.lit)&&Math.abs(st.dashoffset)<1,'línea completa y todas las paradas encendidas, sin animación',st);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('3 · Móvil (390×844)');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.originRoute','on'));
  await page.waitForFunction(()=>window.RestaurantOriginRoute?.state().mounted,{timeout:15000}).catch(()=>{});
  await placeSection(page,-.2);
  const st=await state(page);
  ok(st?.mounted&&st.stops.filter(s=>s.lit).length>=1,'se ve y se enciende en móvil',st?.stops);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  const tap=await page.evaluate(()=>[...document.querySelectorAll('.origin-route-stop')].every(b=>b.getBoundingClientRect().height>=32));
  ok(tap,'las paradas tienen altura táctil suficiente (≥ 32 px)');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nclass45 ruta dorada: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

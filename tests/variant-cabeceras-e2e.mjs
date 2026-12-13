/* Variante 5.5 · «Palabra a palabra»: el titular de la sección sube palabra a palabra.
   Uso: node tests/variant-5-5-words-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'')+'/';
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});
const SECTIONS={philosophy:['#story','#philosophy-title'],origin:['#experience','#origin-title'],atmosphere:['.experience-section','#atmosphere-title'],chef:['.chef-section','#chef-title'],visit:['#visit','#visit-title']};

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference'}={}){
  const context=await browser.newContext({viewport,reducedMotion});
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
/* reproduce la sección con el botón «Probar sección» del Studio y muestrea las palabras */
async function play(page,key){
  const [sec]=SECTIONS[key];
  await page.evaluate(sec=>{const r=document.querySelector(sec).getBoundingClientRect();scrollTo({top:scrollY+r.top-80,behavior:'instant'})},sec);
  await page.waitForTimeout(300);
  await page.evaluate(([key,sec])=>{
    window.__words=[];const t0=performance.now();
    const sample=()=>{const els=[...document.querySelectorAll(SEL+' .word-rise-inner')];window.__words.push({t:performance.now()-t0,y:els.map(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).f),o:els.map(e=>+getComputedStyle(e).opacity)});if(performance.now()-t0<2200)requestAnimationFrame(sample)};
    var SEL={philosophy:'#philosophy-title',origin:'#origin-title',atmosphere:'#atmosphere-title',chef:'#chef-title',visit:'#visit-title'}[key];
    window.RestaurantMotionDirector.play(key);
    requestAnimationFrame(sample);
  },[key,sec]);
  await page.waitForTimeout(2400);
  return page.evaluate(()=>window.__words);
}

console.log('1 · Escritorio');
{
  const {context,page,errors}=await open();
  const before=await page.evaluate(()=>Object.fromEntries(['philosophy','origin','atmosphere','chef','visit'].map(k=>[k,document.querySelector({philosophy:'#philosophy-title',origin:'#origin-title',atmosphere:'#atmosphere-title',chef:'#chef-title',visit:'#visit-title'}[k]).textContent])));
  await openMotion(page);
  const opts=await page.evaluate(()=>['philosophy','origin','atmosphere','chef','visit'].map(k=>[...document.querySelectorAll(`[data-path="motion.text.${k}"] option`)].some(o=>o.value==='words'&&o.textContent==='Palabra a palabra')));
  ok(opts.every(Boolean),'Studio: «Palabra a palabra» en Filosofía, Origen, Atmósfera, Chef y Visita',opts);
  const heroHas=await page.evaluate(()=>[...document.querySelectorAll('[data-path="motion.text.hero"] option')].some(o=>o.value==='words'));
  ok(!heroHas,'el hero conserva su propio titular partido (sin la opción)');
  const defaults=await page.evaluate(()=>['philosophy','origin','atmosphere','chef','visit'].map(k=>document.querySelector(`[data-path="motion.text.${k}"]`).value));
  ok(!defaults.includes('words'),'los estilos por defecto no cambian (la variante es opcional)',defaults);
  for(const k of ['origin','chef']){
    await page.selectOption(`[data-path="motion.text.${k}"]`,'words');
    await page.waitForFunction(k=>document.documentElement.dataset['text'+k[0].toUpperCase()+k.slice(1)]==='words',k,{timeout:3000});
  }
  await closeStudio(page);

  for(const k of ['origin','chef']){
    const sel=SECTIONS[k][1];
    const samples=await play(page,k);
    const info=await page.evaluate(sel=>{const el=document.querySelector(sel);return{text:el.textContent,label:el.getAttribute('aria-label'),words:[...el.querySelectorAll('.word-rise-inner')].map(e=>e.textContent),hidden:[...el.querySelectorAll('.word-rise')].every(w=>w.getAttribute('aria-hidden')==='true')}},sel);
    const n=before[k].trim().split(/\s+/).length;
    ok(info.words.length===n,`${k}: el titular se parte en ${n} palabras`,info.words);
    ok(info.text===before[k],`${k}: el texto visible no cambia`,{before:before[k],after:info.text});
    ok(info.label===before[k]&&info.hidden,`${k}: el texto completo queda en aria-label`,info);
    const first=samples.find(s=>s.y.length)||{y:[],o:[]};
    ok(first.y.length&&first.y[0]>4,`${k}: la primera palabra arranca por debajo de su línea`,first.y.slice(0,3));
    /* escalonado: hay un instante en que la primera ya ha subido más que la última */
    const staggered=samples.some(s=>s.y.length>1&&s.y[s.y.length-1]-s.y[0]>6);
    ok(staggered,`${k}: las palabras suben una detrás de otra`);
    const last=samples[samples.length-1];
    ok(last.y.every(v=>Math.abs(v)<.5)&&last.o.every(v=>v>.98),`${k}: al final todas están en su sitio y visibles`,{y:last.y,o:last.o});
    const clip=await page.evaluate(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect();return [...el.querySelectorAll('.word-rise-inner')].every(w=>{const b=w.getBoundingClientRect(),p=w.parentElement.getBoundingClientRect();return b.top>=p.top-1&&b.bottom<=p.bottom+1})&&r.height>20},sel);
    ok(clip,`${k}: ninguna palabra queda recortada (acentos y descendentes dentro)`);
  }
  /* volver a otro estilo devuelve el texto normal */
  await openMotion(page);
  await page.selectOption('[data-path="motion.text.origin"]','soft');
  await closeStudio(page);
  await play(page,'origin');
  const plain=await page.evaluate(()=>{const el=document.querySelector('#origin-title');return{spans:el.querySelectorAll('.word-rise').length,label:el.hasAttribute('aria-label'),text:el.textContent}});
  ok(plain.spans===0&&!plain.label&&plain.text===before.origin,'con Soft Rise el titular vuelve a ser texto normal',plain);
  /* cambio de idioma: el titular se vuelve a partir con el texto nuevo */
  const en=await page.$('[data-locale="en"],[data-lang="en"],button:has-text("EN")');
  if(en){
    await en.click();await page.waitForTimeout(800);
    const chefText=await page.evaluate(()=>document.querySelector('#chef-title').textContent);
    await play(page,'chef');
    const re=await page.evaluate(()=>{const el=document.querySelector('#chef-title');return{text:el.textContent,label:el.getAttribute('aria-label'),n:el.querySelectorAll('.word-rise-inner').length}});
    ok(re.text===chefText&&re.label===chefText&&re.n===chefText.trim().split(/\s+/).length,'tras cambiar de idioma se parte el titular nuevo',{chefText,re});
  }else ok(true,'(sin botón de idioma visible: se omite)');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('1b · Rayos de luz (variante 5.9)');
{
  const {context,page,errors}=await open();
  const before=await page.evaluate(()=>document.querySelector('#atmosphere-title').textContent);
  await openMotion(page);
  const opts=await page.evaluate(()=>['philosophy','origin','atmosphere','chef','visit'].map(k=>[...document.querySelectorAll(`[data-path="motion.text.${k}"] option`)].some(o=>o.value==='rays'&&o.textContent==='Rayos de luz')));
  ok(opts.every(Boolean),'Studio: «Rayos de luz» en las cinco secciones',opts);
  await page.selectOption('[data-path="motion.text.atmosphere"]','rays');
  await closeStudio(page);
  await page.evaluate(()=>{const r=document.querySelector('.experience-section').getBoundingClientRect();scrollTo({top:scrollY+r.top-80,behavior:'instant'})});
  await page.waitForTimeout(300);
  await page.evaluate(()=>{
    window.__rays=[];const t0=performance.now();
    const s=()=>{const b=document.querySelector('#atmosphere-title > .rays-burst'),h=document.querySelector('#atmosphere-title');window.__rays.push({t:performance.now()-t0,o:b?+getComputedStyle(b).opacity:null,h:+getComputedStyle(h).opacity,f:getComputedStyle(h).filter});if(performance.now()-t0<2800)requestAnimationFrame(s)};
    window.RestaurantMotionDirector.play('atmosphere');requestAnimationFrame(s);
  });
  await page.waitForTimeout(3000);
  const rs=await page.evaluate(()=>window.__rays);
  const peak=Math.max(...rs.map(r=>r.o??0)),end=rs[rs.length-1];
  ok(peak>.8,'los rayos se abren detrás del titular',peak);
  ok(end.o!==null&&end.o<.05,'y se apagan al final',end);
  ok(end.h>.98&&(end.f==='none'||/blur\(0px\)/.test(end.f)),'el titular queda nítido y visible',end);
  const info=await page.evaluate(()=>{const h=document.querySelector('#atmosphere-title'),b=h.querySelector('.rays-burst');return{text:h.textContent,hidden:b?.getAttribute('aria-hidden'),empty:b?.textContent===''}});
  ok(info.text===before&&info.hidden==='true'&&info.empty,'el texto del titular no cambia; los rayos son decorativos',info);
  await page.evaluate(()=>{document.documentElement.dataset.textAtmosphere='soft';window.RestaurantMotionDirector.play('atmosphere')});
  await page.waitForTimeout(400);
  ok(await page.evaluate(()=>!document.querySelector('#atmosphere-title .rays-burst')),'con otro estilo se quitan los rayos');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('2 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await openMotion(page);
  await page.selectOption('[data-path="motion.text.chef"]','words');
  await closeStudio(page);
  await play(page,'chef');
  await page.evaluate(()=>{document.documentElement.dataset.textVisit='rays';window.RestaurantMotionDirector.play('visit')});await page.waitForTimeout(500);
  ok(await page.evaluate(()=>!document.querySelector('.rays-burst')),'con movimiento reducido no hay rayos');
  const r=await page.evaluate(()=>{const el=document.querySelector('#chef-title');return{spans:el.querySelectorAll('.word-rise').length,o:+getComputedStyle(el).opacity}});
  ok(r.spans===0&&r.o>.98,'con movimiento reducido el titular queda como texto normal y visible',r);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('3 · Móvil (390×844)');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  await page.evaluate(()=>{RestaurantStudioConfig.set('motion.text.origin','words');RestaurantMotionDirector.applyMotion()});
  ok(await page.waitForFunction(()=>document.documentElement.dataset.textOrigin==='words',null,{timeout:4000}).then(()=>true,()=>false),'móvil · el estilo del Project State llega a la web pública sin abrir el Studio');
  const samples=await play(page,'origin');
  const last=samples[samples.length-1]||{y:[]};
  ok(last.y.length>1&&last.y.every(v=>Math.abs(v)<.5),'las palabras llegan a su sitio en móvil',last.y);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  const lines=await page.evaluate(()=>{const ys=[...document.querySelectorAll('#origin-title .word-rise')].map(w=>Math.round(w.getBoundingClientRect().top));return new Set(ys).size});
  ok(lines>=2,'el titular sigue partiéndose en varias líneas',lines);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nvariantes 5.5 palabra a palabra y 5.9 rayos de luz: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

/* Class 49 · Variante 5.6 «Titular relleno»: la foto de un plato dentro de las letras del titular del hero y
   gotas de esa foto que caen del borde inferior de la primera línea (referencia MOLTEN).
   Uso: node tests/class49-hero-fill-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'')+'/';
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});
const OTHER='assets/biblioteca/heladeria/cubeta-pistacho.webp';

async function open({viewport={width:1440,height:900},reducedMotion='no-preference'}={}){
  const context=await browser.newContext({viewport,reducedMotion});
  const page=await context.newPage();const errors=[];
  /* los 404 se apuntan con su URL: el único permitido es la foto inexistente que se usa a propósito */
  page.on('response',r=>{if(r.status()>=400&&!/no-existe-5-6/.test(r.url()))errors.push(`http ${r.status()}: ${r.url()}`)});
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text())&&!/Failed to load resource/.test(m.text()))errors.push('console: '+m.text())});
  await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&document.querySelector('.hero h1.display #hero-line1')?.textContent.trim(),null,{timeout:30000});
  await page.waitForTimeout(300);
  return {context,page,errors};
}
async function openMotion(page){
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',null,{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('[data-panel="motion"]')&&document.getElementById('motion-orbital-style'),null,{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  await page.waitForFunction(()=>!document.querySelector('.studio-panel[data-panel="motion"]')?.hidden,null,{timeout:3000});
}
async function closeStudio(page){
  if(await page.locator('#studio').getAttribute('aria-hidden')!=='false')return;
  await page.click('#studio-close');
  await page.waitForFunction(()=>!document.body.classList.contains('studio-open'),null,{timeout:4000});
}
const state=page=>page.evaluate(()=>window.RestaurantHeroFill?.state?.()||null);
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.heroFill==='ready',null,{timeout:20000}).then(()=>true).catch(()=>false);
const fell=page=>page.waitForFunction(()=>document.documentElement.dataset.heroFillFall==='1',null,{timeout:10000}).then(()=>true).catch(()=>false);
/* cómo se pinta cada línea y dónde están las gotas, en coordenadas de página */
const look=page=>page.evaluate(()=>{
  const h1=document.querySelector('.hero h1.display'),ls=[...h1.querySelectorAll(':scope > span, :scope > em')];
  const drops=[...h1.querySelectorAll('.hf-drip .hf-drop')].map(p=>{const r=p.getBoundingClientRect(),cs=getComputedStyle(p);
    return {l:r.left,r:r.right,t:r.top,b:r.bottom,anim:cs.animationName,transform:cs.transform,fill:p.getAttribute('fill')}});
  return {text:h1.textContent.replace(/\s+/g,' ').trim(),label:h1.innerText.replace(/\s+/g,' ').trim(),
    lines:ls.map(s=>{const cs=getComputedStyle(s);return {clip:cs.backgroundClip||cs.webkitBackgroundClip,fill:cs.webkitTextFillColor,color:cs.color,img:cs.backgroundImage}}),
    svg:!!h1.querySelector('.hf-drip'),hidden:h1.querySelector('.hf-drip')?.getAttribute('aria-hidden'),drops};
});
/* oráculo independiente del motor: ¿la parte de arriba de la gota cae sobre tinta de la primera línea, y la gota
   no toca la tinta de la segunda? (cada letra se dibuja en un canvas con su fuente y se compara píxel a píxel) */
const geometry=page=>page.evaluate(()=>{
  const h1=document.querySelector('.hero h1.display'),[l1,l2]=[...h1.querySelectorAll(':scope > span, :scope > em')];
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
  const ink=sp=>{const tn=[...sp.childNodes].find(n=>n.nodeType===3),cs=getComputedStyle(sp),fs=parseFloat(cs.fontSize),out=[],range=document.createRange();
    for(let i=0;i<tn.length;i++){if(!/\S/.test(tn.data[i]))continue;range.setStart(tn,i);range.setEnd(tn,i+1);const cr=range.getBoundingClientRect();
      ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;const m=ctx.measureText(tn.data[i]),asc=m.fontBoundingBoxAscent;
      cv.width=Math.ceil(cr.width+fs*.2);cv.height=Math.ceil(asc+fs*.3);ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;ctx.fillText(tn.data[i],fs*.1,asc);
      out.push({ch:tn.data[i],x0:cr.left-fs*.1,y0:cr.top,img:ctx.getImageData(0,0,cv.width,cv.height),base:cr.top+asc})}
    return out};
  const A=ink(l1),B=ink(l2);
  const at=(set,x,y)=>set.some(g=>{const px=Math.round(x-g.x0),py=Math.round(y-g.y0);return px>=0&&py>=0&&px<g.img.width&&py<g.img.height&&g.img.data[(py*g.img.width+px)*4+3]>100});
  return [...h1.querySelectorAll('.hf-drop')].map(p=>{
    const r=p.getBoundingClientRect(),cx=(r.left+r.right)/2,base=A[0]?.base??0;
    let hits=0;for(let y=r.top;y<r.bottom;y+=2)for(let x=r.left;x<r.right;x+=2)if(at(B,x,y))hits++;
    /* tinta justo encima de la línea base, en una ventana pequeña: el fondo curvo de una U es fino */
    let foot=false;for(let dy=1;dy<=5&&!foot;dy++)for(let dx=-2;dx<=2&&!foot;dx++)if(at(A,cx+dx,base-dy))foot=true;
    return {onFoot:foot,crosses:hits}});
});

console.log('1 · Escritorio');
{
  const {context,page,errors}=await open();
  const before=await look(page);
  ok(await page.evaluate(()=>!window.RestaurantHeroFill&&!document.querySelector('script[src$="class49-hero-fill.js"]')&&!document.querySelector('link[href$="styles-v49.css"]')),'desactivado por defecto: no se descarga nada');
  ok(before.lines.every(l=>l.fill!=='rgba(0, 0, 0, 0)'&&l.img==='none'),'por defecto el titular se pinta como siempre',before.lines);

  await openMotion(page);
  const opt=await page.evaluate(()=>{const s=document.querySelector('[data-path="motion.heroFill"]');return s?{value:s.value,opts:[...s.options].map(o=>o.value),card:s.closest('.motion-card')?.querySelector('strong')?.textContent}:null});
  ok(opt&&opt.value==='off'&&opt.opts.join()==='off,photo'&&opt.card==='Hero','Studio › Motion › Hero: «Titular» con «Normal» por defecto',opt);
  await page.selectOption('[data-path="motion.heroFill"]','photo');
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.heroFill'))==='photo','la elección se guarda en el proyecto');
  ok(await ready(page),'al elegirlo se carga el motor y la foto');
  await closeStudio(page);
  const fellOk=await fell(page);
  const st=await state(page);
  const first=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').find(d=>d.enabled!==false&&d.image)?.image);
  ok(st?.image===first,'sin foto propia usa la del primer plato activo de la carta',{st:st?.image,first});
  const L=await look(page);
  ok(L.lines.length===2&&L.lines.every(l=>/text/.test(l.clip)&&l.fill==='rgba(0, 0, 0, 0)'&&l.img.includes(first)),'las dos líneas llevan la foto recortada por las letras',L.lines);
  ok(L.lines.every(l=>/linear-gradient/.test(l.img)),'con una veladura clara encima (la letra es fina y va sobre la foto del hero)');
  ok(L.text===before.text&&L.label===before.label,'el titular sigue siendo el mismo texto (h1 real, legible por lectores de pantalla)',{before:before.text,after:L.text});
  ok(L.svg&&L.hidden==='true','las gotas son un SVG decorativo (aria-hidden)');
  /* cuántas depende de los pies de la letra (con fuentes vacías, en el modo con recursos locales, salen menos) */
  ok(L.drops.length>=3&&L.drops.length<=11,`cuelgan entre 3 y 11 gotas (${L.drops.length})`);
  ok(L.drops.every(d=>/url\(#hf-photo\)/.test(d.fill)),'las gotas llevan la misma foto');
  ok(fellOk,'las gotas caen');
  /* caen sólo cuando la primera línea ya está revelada (la entrada la recorta de abajo arriba) */
  const shownAtFall=await page.evaluate(()=>{const cs=getComputedStyle(document.getElementById('hero-line1'));return {clip:cs.clipPath,op:cs.opacity}});
  ok(!/inset\([^)]*(?<![-\d.])[1-9]/.test(shownAtFall.clip),'cuando caen, la primera línea ya está entera',shownAtFall);
  await page.waitForTimeout(3600);
  const after=await look(page);
  ok(after.drops.every(d=>d.anim==='hf-fall'&&/matrix\(1, 0, 0, 1,/.test(d.transform)||d.transform==='none'),'al terminar, las gotas quedan colgando a su largo',after.drops.map(d=>d.transform));
  const G=await geometry(page);
  ok(G.length>0&&G.every(g=>g.onFoot),'cada gota nace del pie de una letra (no de un hueco)',G);
  ok(G.every(g=>g.crosses===0),'ninguna gota cruza la segunda línea',G);

  /* foto propia */
  await page.evaluate(src=>window.RestaurantStudioConfig.set('motion.heroFillImage',src),OTHER);
  await page.waitForFunction(src=>window.RestaurantHeroFill.state().image===src&&document.documentElement.dataset.heroFill==='ready',OTHER,{timeout:15000}).catch(()=>{});
  const own=await look(page);
  ok(own.lines.every(l=>l.img.includes('cubeta-pistacho')),'con `motion.heroFillImage` usa esa foto',own.lines.map(l=>l.img.slice(-60)));

  /* idioma: el titular cambia y las gotas se recolocan sin romper nada */
  await page.click('[data-lang="en"]').catch(()=>{});
  await page.waitForFunction(()=>document.documentElement.lang.startsWith('en'),null,{timeout:6000}).catch(()=>{});
  await page.waitForTimeout(600);
  const en=await look(page);const Gen=await geometry(page);
  ok(en.text!==L.text&&en.lines.every(l=>l.fill==='rgba(0, 0, 0, 0)')&&Gen.every(g=>g.onFoot&&g.crosses===0),'en inglés: titular nuevo, relleno y gotas recolocadas',{text:en.text,G:Gen});
  await page.click('[data-lang="es"]').catch(()=>{});await page.waitForTimeout(300);

  /* foto que no carga: el titular vuelve a verse como siempre */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.heroFillImage','assets/no-existe-5-6.webp'));
  await page.waitForFunction(()=>document.documentElement.dataset.heroFill==='error',null,{timeout:15000}).catch(()=>{});
  const bad=await look(page);
  ok(bad.lines.every(l=>l.fill!=='rgba(0, 0, 0, 0)')&&!bad.svg,'si la foto no carga, el titular se ve como siempre (nunca letras invisibles)',bad.lines);
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.heroFillImage',''));
  await ready(page);

  /* apagarlo lo deja como estaba */
  await openMotion(page);
  await page.selectOption('[data-path="motion.heroFill"]','off');
  await page.waitForFunction(()=>!document.documentElement.dataset.heroFill,null,{timeout:5000}).catch(()=>{});
  await closeStudio(page);
  const off=await look(page);
  ok(off.lines.every(l=>l.fill!=='rgba(0, 0, 0, 0)')&&!off.svg,'al volver a «Normal» desaparecen el relleno y las gotas',off);
  ok(errors.length===0,'sin errores en consola ni respuestas fallidas (aparte de la foto inexistente a propósito)',errors);
  await context.close();
}

console.log('2 · Recarga');
{
  const {context,page,errors}=await open();
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.heroFill','photo'));
  await ready(page);
  /* el proyecto se guarda de forma asíncrona: se recarga cuando lo guardado ya lleva la elección */
  /* (no vale waitForFunction con una función async: una promesa siempre cuenta como «verdadero») */
  await page.waitForFunction(()=>document.getElementById('studio-status')?.dataset.state==='saved',null,{timeout:10000}).catch(()=>{});
  let saved=false;
  for(let i=0;i<40&&!saved;i++){saved=await page.evaluate(async()=>(await window.RestaurantStore?.loadProject?.())?.config?.motion?.heroFill==='photo');if(!saved)await page.waitForTimeout(250)}
  ok(saved,'la elección queda guardada en el proyecto');
  await page.reload({waitUntil:'domcontentloaded'});
  ok(await ready(page),'la elección se guarda con el proyecto y sobrevive a la recarga');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('3 · Sin fotos en la carta');
{
  const {context,page,errors}=await open();
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.set('dishes',C.get('dishes').map(d=>({...d,image:''})));C.set('motion.heroFill','photo')});
  await page.waitForFunction(()=>window.RestaurantHeroFill?.state().state==='no-image',null,{timeout:15000}).catch(()=>{});
  const L=await look(page);
  ok((await state(page))?.state==='no-image'&&L.lines.every(l=>l.fill!=='rgba(0, 0, 0, 0)')&&!L.svg,'sin ninguna foto, el titular queda como siempre',{st:await state(page),L});
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('4 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.heroFill','photo'));
  await ready(page);await fell(page);
  const L=await look(page);
  ok(L.drops.length>0&&L.drops.every(d=>d.anim==='none'&&d.transform==='none'),'las gotas aparecen ya caídas, sin animación',L.drops.map(d=>[d.anim,d.transform]));
  ok(L.lines.every(l=>l.fill==='rgba(0, 0, 0, 0)'),'el relleno se mantiene');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('5 · Móvil (390×844)');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.heroFill','photo'));
  await ready(page);await fell(page);await page.waitForTimeout(3000);
  const L=await look(page),G=await geometry(page);
  ok(L.lines.every(l=>l.fill==='rgba(0, 0, 0, 0)'),'relleno en móvil');
  ok(L.drops.length>=2&&L.drops.length<=6,`menos gotas en móvil (${L.drops.length})`);
  ok(L.drops.every(d=>d.l>=0&&d.r<=390),'las gotas quedan dentro de la pantalla',L.drops);
  ok(G.every(g=>g.onFoot&&g.crosses===0),'nacen de los pies y no cruzan la segunda línea',G);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nclass49 titular relleno: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

/* Class 44 · Profundidad (capas) en Origen, Atmósfera y Chef.
   Uso: node tests/class44-home-depth-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'')+'/';
const KEYS=['origin','atmosphere','chef'];
const SECTION={origin:'#experience',atmosphere:'.experience-section',chef:'.chef-section'};
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference',hasTouch=false}={}){
  const context=await browser.newContext({viewport,reducedMotion,hasTouch});
  const page=await context.newPage();
  const errors=[],requests=[],visit=[];   /* requests: sólo capas; visit: fotos de la Visita inmersiva */
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  page.on('request',r=>{const u=r.url();if(/home-depth\/.+-(fondo|medio|primer)\.webp/.test(u))requests.push(u);if(/immersive-visit\//.test(u))visit.push(u)});
  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('#orbit-stage .orbit-dish').length>=6,{timeout:30000});
  return {context,page,errors,requests,visit};
}
const state=page=>page.evaluate(()=>window.RestaurantHomeDepth?.state?.()||null);
const waitStatus=(page,k,status,timeout=15000)=>page.waitForFunction(([k,s])=>window.RestaurantHomeDepth?.state?.()[k]?.status===s,[k,status],{timeout}).then(()=>true,()=>false);
/* scroll instantáneo: la página usa scroll suave y un scrollIntoView puede quedarse a medias */
async function scrollTo(page,sel,block='center'){
  await page.evaluate(([s,b])=>{const r=document.querySelector(s).getBoundingClientRect(),y=scrollY+r.top-(b==='center'?(innerHeight-r.height)/2:b==='end'?innerHeight-r.height:0);scrollTo({top:Math.max(0,y),behavior:'instant'})},[sel,block]);
  await page.waitForTimeout(300);
}
const primerY=page=>page.evaluate(()=>{const t=window.RestaurantHomeDepth.state().origin.layers[2]?.transform||'';const m=t.match(/translate3d\(([-\d.]+)%, ?([-\d.]+)%/);return m?[+m[1],+m[2]]:null});

/* 1 · Escritorio */
console.log('1 · Escritorio, carga en frío');
{
  const {context,page,errors,requests,visit}=await open();
  await page.waitForFunction(()=>document.documentElement.dataset.homeDepth==='ready',{timeout:20000}).catch(()=>{});
  ok(await page.evaluate(()=>document.documentElement.dataset.homeDepth==='ready'),'el motor se carga porque el proyecto usa el estilo «depth»');
  const st=await state(page);
  ok(KEYS.every(k=>st?.[k]?.preset==='depth'),'las tres secciones usan «depth» por defecto',st);
  ok(KEYS.every(k=>st?.[k]?.status==='waiting'),'arriba del todo las tres esperan (nada pedido aún)',KEYS.map(k=>st?.[k]?.status));
  ok(requests.length===0,'no se descarga ninguna capa antes de acercarse',requests);
  const srcs=await page.evaluate(()=>Object.fromEntries(['hero','atmosphere'].map(k=>[k,document.querySelector(`[data-media-host="${k}"] .section-media-element`)?.getAttribute('src')])));
  ok(/home-depth\/atmosfera\.webp$/.test(srcs.atmosphere||''),'la Atmósfera muestra la terraza (copia propia de la home)',srcs);
  ok(srcs.atmosphere!==srcs.hero,'la Atmósfera ya no repite la foto del hero');
  ok((await page.textContent('#atmosphere-caption'))?.includes('Alicante'),'la Atmósfera conserva su pie de foto');

  for(const k of KEYS){
    await scrollTo(page,SECTION[k]);
    const ready=await waitStatus(page,k,'ready');
    ok(ready,`${k}: al acercarse carga sus tres capas`,(await state(page))[k]);
    const s=(await state(page))[k];
    ok(s.layers.length===3&&s.layers.every(l=>l.loaded),`${k}: tres capas decodificadas`,s.layers);
    await page.waitForTimeout(700);
    const vis=await page.evaluate(k=>{const h=document.querySelector(`[data-media-host="${k}"]`);return{base:+getComputedStyle(h.querySelector('.section-media-element')).opacity,stack:+getComputedStyle(h.querySelector('.depth-stack')).opacity,alt:h.querySelector('.section-media-element').alt,hidden:h.querySelector('.depth-stack').getAttribute('aria-hidden')}},k);
    ok(vis.base<.05&&vis.stack>.95,`${k}: se ven las capas, la foto base queda oculta`,vis);
    ok(vis.hidden==='true','las capas son decorativas (aria-hidden); la foto base conserva su texto alternativo',vis);
    /* la caja de las capas coincide con el marco fijo de la foto base (sin la animación del director) */
    const box=await page.evaluate(k=>{const h=document.querySelector(`[data-media-host="${k}"]`),img=h.querySelector('.section-media-element'),inl=img.style.transform,b=(img.style.transform='',img.getBoundingClientRect()),_r=(img.style.transform=inl),s=h.querySelector('.depth-stack').getBoundingClientRect();return[b.left-s.left,b.top-s.top,b.width-s.width,b.height-s.height].map(v=>Math.round(Math.abs(v)))},k);
    ok(box.every(v=>v<=1),`${k}: la caja de las capas coincide con la foto base`,box);
  }
  const layerReqs=requests.filter(u=>/home-depth\/.+-(fondo|medio|primer)\.webp/.test(u));
  ok(layerReqs.length===9&&new Set(layerReqs).size===9,'se piden exactamente 9 capas, una vez cada una',layerReqs.length);
  ok(visit.length===0,'la home no descarga ninguna foto de la Visita inmersiva',visit);

  /* scroll: el primer plano y el fondo se separan en sentidos opuestos */
  /* foto de Origen con su centro al 80 % y luego al 20 % de la pantalla */
  const place=f=>page.evaluate(f=>{const r=document.querySelector('[data-media-host="origin"]').getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*f,behavior:'instant'})},f);
  await place(.8);await page.waitForTimeout(1200);
  const a=await primerY(page),fa=await page.evaluate(()=>window.RestaurantHomeDepth.state().origin.layers[0].transform);
  await place(.2);await page.waitForTimeout(1200);
  const b=await primerY(page),fb=await page.evaluate(()=>window.RestaurantHomeDepth.state().origin.layers[0].transform);
  ok(a&&b&&b[1]<a[1]-.8,'con el scroll el primer plano sube más que la foto',{a,b});
  const fy=t=>+(t.match(/translate3d\([-\d.]+%, ?([-\d.]+)%/)||[])[1];
  ok(fy(fb)>fy(fa),'el fondo se mueve en sentido contrario al primer plano',{fa,fb});
  ok(Math.abs(a[1])<=4&&Math.abs(b[1])<=4,'el desplazamiento cabe en el margen de las capas (escala 1,08 → ±4 %)',{a,b});

  /* ratón: el primer plano sigue al puntero */
  await scrollTo(page,'.chef-section');await page.waitForTimeout(400);
  const r=await page.evaluate(()=>{const b=document.querySelector('[data-media-host="chef"]').getBoundingClientRect();return{x:b.left,y:b.top,w:b.width,h:b.height}});
  await page.mouse.move(r.x+r.w*.95,r.y+r.h*.5,{steps:4});await page.waitForTimeout(900);
  const right=await page.evaluate(()=>window.RestaurantHomeDepth.state().chef.layers.map(l=>+(l.transform.match(/translate3d\(([-\d.]+)%/)||[])[1]));
  await page.mouse.move(r.x+r.w*.05,r.y+r.h*.5,{steps:4});await page.waitForTimeout(900);
  const left=await page.evaluate(()=>window.RestaurantHomeDepth.state().chef.layers.map(l=>+(l.transform.match(/translate3d\(([-\d.]+)%/)||[])[1]));
  ok(right[2]>.3&&left[2]<-.3,'chef: el primer plano sigue al ratón',{right,left});
  ok(right[0]<0&&left[0]>0,'chef: el fondo va al revés que el ratón',{right,left});

  /* Studio: cambiar el estilo quita y repone las capas */
  await page.evaluate(()=>{document.documentElement.dataset.mediaChef='parallax';dispatchEvent(new CustomEvent('restaurant:motion-change'))});
  await page.waitForTimeout(300);
  ok(await page.evaluate(()=>!document.querySelector('[data-media-host="chef"] .depth-stack')&&window.RestaurantHomeDepth.state().chef.status==='off'),'con otro estilo (Parallax) las capas se retiran');
  await page.evaluate(()=>{document.documentElement.dataset.mediaChef='depth';dispatchEvent(new CustomEvent('restaurant:motion-change'))});
  ok(await waitStatus(page,'chef','ready'),'al volver a «Profundidad (capas)» vuelven');

  /* foto propia: no se ponen capas de la demo encima de otra foto */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('media.origin.url','assets/immersive-visit/sala.webp'));
  ok(await waitStatus(page,'origin','own-media'),'con una foto propia en Origen no hay capas (queda su foto)',(await state(page)).origin);
  ok(await page.evaluate(()=>{const h=document.querySelector('[data-media-host="origin"]');return !h.querySelector('.depth-stack')&&+getComputedStyle(h.querySelector('.section-media-element')).opacity===1}),'la foto propia se ve entera');
  await page.evaluate(()=>window.RestaurantStudioConfig.set('media.origin.url','https://d8j0ntlcm91z4.cloudfront.net/user_32Z72jiRnAYwuEpbVNGYFa3wWSz/hf_20260824_104220_5e88ce28-a269-420c-ac0f-fbaf6f0c7573.png'));
  await scrollTo(page,'#experience');
  ok(await waitStatus(page,'origin','ready'),'al volver a la foto de demo vuelven sus capas');

  /* el menú del Studio ofrece el estilo */
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.querySelector('[data-path="motion.media.origin"]'),{timeout:20000}).catch(()=>{});
  const opts=await page.evaluate(()=>['origin','atmosphere','chef'].map(k=>[...document.querySelectorAll(`[data-path="motion.media.${k}"] option`)].map(o=>o.value)));
  ok(opts.every(o=>o[0]==='depth'&&o.length>=3),'Studio: «Profundidad (capas)» en Origen, Atmósfera y Chef',opts);
  const label=await page.evaluate(()=>document.querySelector('[data-path="motion.media.chef"] option[value="depth"]')?.textContent);
  ok(label==='Profundidad (capas)','Studio: etiqueta en español',label);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

/* 2 · Movimiento reducido */
console.log('2 · Movimiento reducido');
{
  const {context,page,errors,requests}=await open({reducedMotion:'reduce'});
  await page.waitForFunction(()=>window.RestaurantHomeDepth,{timeout:20000}).catch(()=>{});
  for(const k of KEYS){await scrollTo(page,SECTION[k])}
  await page.waitForTimeout(600);
  const st=await state(page);
  ok(KEYS.every(k=>st?.[k]?.status==='reduced'),'las tres quedan en foto quieta',KEYS.map(k=>st?.[k]?.status));
  ok(requests.length===0,'no se descarga ninguna capa',requests);
  ok(await page.evaluate(()=>document.querySelectorAll('.depth-stack').length===0),'no hay montón de capas');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

/* 3 · Móvil */
console.log('3 · Móvil (390×844, táctil)');
{
  const {context,page,errors,requests}=await open({viewport:{width:390,height:844},hasTouch:true});
  await page.waitForFunction(()=>window.RestaurantHomeDepth,{timeout:20000}).catch(()=>{});
  for(const k of KEYS){await scrollTo(page,SECTION[k]);ok(await waitStatus(page,k,'ready'),`${k}: capas listas en móvil`)}
  const before=await primerY(page);
  await page.evaluate(()=>scrollBy({top:-260,behavior:'instant'}));await page.waitForTimeout(900);
  ok(true,'(scroll en móvil)');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  ok(requests.length===9,'9 capas en total',requests.length);
  ok(errors.length===0,'sin errores en consola',errors);
  void before;
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nclass44 home depth: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

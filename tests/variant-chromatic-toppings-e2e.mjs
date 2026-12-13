/* Variante 5.15 · Chromatic «Toppings al cursor».
   Con el ratón, el cursor deja caer los toppings del producto activo; caen, rebotan en el suelo del escenario y se
   desvanecen. En el móvil se disparan al tocar. Con «reducir movimiento» no cae nada. Apagado por defecto: el archivo
   class25-chromatic-toppings.js ni se descarga hasta que se enciende `motion.chromaticToppings`.
   Uso: node tests/variant-chromatic-toppings-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference',mobile=false}={}){
  const context=await browser.newContext({viewport,reducedMotion,...(mobile?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})});
  const page=await context.newPage();const errors=[],requests=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  page.on('request',r=>requests.push(r.url()));
  await page.goto(`${BASE}/?review=chromatic-wipe`,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantChromaticWipe?.state?.().ready===true,null,{timeout:40000});
  await page.waitForTimeout(500);
  await page.locator('.cw-stage').scrollIntoViewIfNeeded();await page.waitForTimeout(200);
  return {context,page,errors,requests};
}
const T=page=>page.evaluate(()=>window.RestaurantChromaticToppings?.state?.()||null);
async function enable(page,v=true){
  await page.evaluate(v=>window.RestaurantStudioConfig.set('motion.chromaticToppings',v),v);
  if(v)await page.waitForFunction(()=>window.RestaurantChromaticToppings?.state?.().on===true,null,{timeout:8000}).catch(()=>{});
  else await page.waitForFunction(()=>!window.RestaurantChromaticToppings||window.RestaurantChromaticToppings.state().on===false,null,{timeout:8000}).catch(()=>{});
}
async function box(page){return page.evaluate(()=>{const r=document.querySelector('.cw-stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}})}
/* pasa el ratón por la zona del producto (centro-arriba del escenario, lejos de los textos y las flechas) */
async function sweep(page,steps=30){
  const b=await box(page),y=b.y+b.h*.3,x0=b.x+b.w*.35,x1=b.x+b.w*.65;
  await page.mouse.move(x0,y);
  for(let i=1;i<=steps;i++){await page.mouse.move(x0+(x1-x0)*i/steps,y+Math.sin(i/3)*20);await page.waitForTimeout(12)}
}

/* 1 · escritorio */
{
  const {context,page,errors,requests}=await open();
  console.log('escritorio 1440×1000');
  ok(!requests.some(u=>u.includes('class25-chromatic-toppings.js'))&&!(await page.$('.cw-toppings')),'apagado por defecto: el archivo de toppings ni se descarga');
  await sweep(page,10);
  ok(!(await T(page)),'con el ajuste apagado el cursor no suelta nada');

  await enable(page);
  let s=await T(page);
  ok(s?.on===true&&!!(await page.$('.cw-stage canvas.cw-toppings')),'al encenderlo se carga el módulo y pone su canvas en el escenario',s);
  ok(await page.evaluate(()=>{const c=document.querySelector('.cw-toppings'),cs=getComputedStyle(c);return cs.pointerEvents==='none'&&+cs.zIndex<+getComputedStyle(document.querySelector('.cw-copy')).zIndex}),'el canvas no captura el ratón y queda bajo los textos');
  const a=await page.evaluate(()=>window.RestaurantChromaticWipe.state());
  const item=await page.evaluate(()=>{const s=window.RestaurantChromaticWipe.state();return window.RestaurantChromaticWipe.items()[s.activeIndex]});
  const expectAuto=await page.evaluate(it=>window.RestaurantChromaticToppings.autoKind(it),item);
  ok(s.kind===expectAuto&&s.auto===true,'sin topping definido, se deduce de los ingredientes del plato',{kind:s.kind,expectAuto,name:item.name});

  await sweep(page,30);
  s=await T(page);
  ok(s.spawned>=8&&s.alive>0&&s.running,'al pasar el ratón el cursor suelta toppings',s);
  const y0=s.avgY;await page.waitForTimeout(150);const s1=await T(page);
  ok(s1.avgY>y0+5,'los toppings caen (su altura media baja)',{y0,y1:s1.avgY});
  await page.waitForTimeout(700);
  const s2=await T(page);
  ok(s2.bounces>0,'rebotan en el suelo del escenario',s2.bounces);
  const H=(await box(page)).h;
  ok(s2.maxY<=H,'no caen por debajo del escenario',{maxY:s2.maxY,H});
  await page.waitForTimeout(2200);
  const s3=await T(page);
  ok(s3.alive===0&&!s3.running,'se desvanecen y el bucle de dibujo se para (no gasta batería en reposo)',s3);
  const blank=await page.evaluate(()=>{const c=document.querySelector('.cw-toppings'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4*97)if(d[i])n++;return n});
  ok(blank===0,'al terminar el canvas queda limpio',blank);

  /* encima de los textos y las flechas no cae nada */
  const before=(await T(page)).spawned;
  const arrow=await page.locator('.cw-next').boundingBox();
  await page.mouse.move(arrow.x+4,arrow.y+arrow.height/2);for(let i=0;i<8;i++){await page.mouse.move(arrow.x+4+i*4,arrow.y+arrow.height/2);await page.waitForTimeout(10)}
  ok((await T(page)).spawned===before,'encima de las flechas no cae nada');

  /* cada producto define los suyos: elegir «fideos de colores» en el plato activo */
  await page.evaluate(i=>window.RestaurantStudioConfig.set(`dishes.${i}.toppings`,'sprinkles'),a.activeIndex);
  await page.waitForFunction(()=>window.RestaurantChromaticToppings.state().kind==='sprinkles',null,{timeout:5000}).catch(()=>{});
  s=await T(page);
  ok(s.kind==='sprinkles'&&s.auto===false&&s.colors.length>=5,'un plato puede definir su topping (fideos de colores)',s);
  await page.evaluate(i=>window.RestaurantStudioConfig.set(`dishes.${i}.toppings`,{kind:'nuts',colors:['#123456','#abcdef']}),a.activeIndex);
  await page.waitForFunction(()=>window.RestaurantChromaticToppings.state().kind==='nuts',null,{timeout:5000}).catch(()=>{});
  s=await T(page);
  ok(s.kind==='nuts'&&JSON.stringify(s.colors)==='["#123456","#abcdef"]','y también sus colores',s);

  /* al cambiar de producto cambia el topping */
  await page.evaluate(()=>window.RestaurantChromaticWipe.step(1));
  await page.waitForFunction(()=>!window.RestaurantChromaticWipe.state().transition,null,{timeout:6000});await page.waitForTimeout(150);
  const nextItem=await page.evaluate(()=>{const s=window.RestaurantChromaticWipe.state();return window.RestaurantChromaticWipe.items()[s.activeIndex]});
  s=await T(page);
  ok(s.kind===await page.evaluate(it=>window.RestaurantChromaticToppings.autoKind(it),nextItem),'al pasar al producto siguiente, el topping es el suyo',{kind:s.kind,name:nextItem.name});

  /* arrastrar sigue navegando */
  const b=await box(page),ai=(await page.evaluate(()=>window.RestaurantChromaticWipe.state())).activeIndex;
  await page.mouse.move(b.x+b.w*.7,b.y+b.h*.35);await page.mouse.down();
  for(let i=1;i<=12;i++){await page.mouse.move(b.x+b.w*(.7-.4*i/12),b.y+b.h*.35);await page.waitForTimeout(16)}
  await page.mouse.up();
  await page.waitForFunction(ai=>{const s=window.RestaurantChromaticWipe.state();return !s.transition&&s.activeIndex!==ai},ai,{timeout:6000}).catch(()=>{});
  ok((await page.evaluate(()=>window.RestaurantChromaticWipe.state())).activeIndex!==ai,'arrastrar en horizontal sigue cambiando de producto');

  /* Studio */
  await page.evaluate(()=>scrollTo(0,0));
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  await page.waitForFunction(()=>document.querySelector('.studio-nav [data-panel="motion"]'),{timeout:20000});
  await page.click('.studio-nav [data-panel="motion"]');
  const tg=await page.waitForSelector('.cw-studio .cw-toppings-toggle',{timeout:10000}).catch(()=>null);
  ok(!!tg&&await tg.isChecked(),'el Studio muestra «Toppings al cursor» marcado');
  ok(/toppings al cursor/.test(await page.textContent('.cw-studio-state')),'el resumen de la tarjeta lo nombra');
  const opts=await page.$$eval('.cw-toppings-kind option',o=>o.map(x=>x.value));
  ok(JSON.stringify(opts)===JSON.stringify(['auto','sprinkles','sesame','nuts','herbs','flakes','pepper','cocoa']),'el selector ofrece automático y los siete toppings',opts);
  const idx=(await page.evaluate(()=>window.RestaurantChromaticWipe.state())).activeIndex;
  await page.selectOption('.cw-toppings-kind','cocoa');
  await page.waitForTimeout(300);
  ok(await page.evaluate(i=>window.RestaurantStudioConfig.get(`dishes.${i}.toppings`),idx)==='cocoa','elegir «Cacao» guarda el topping en el plato activo');
  ok((await page.evaluate(()=>window.RestaurantChromaticWipe.state())).activeIndex===idx&&await page.inputValue('.cw-toppings-kind')==='cocoa','tras el cambio el escenario sigue en el mismo plato y el selector muestra «Cacao» (antes volvía al primero)');
  await page.selectOption('.cw-toppings-kind','auto');await page.waitForTimeout(300);
  ok(await page.evaluate(i=>(window.RestaurantStudioConfig.get(`dishes.${i}.toppings`)??'')==='',idx),'«Automático» lo deja vacío (se deduce)',await page.evaluate(i=>({v:window.RestaurantStudioConfig.get(`dishes.${i}.toppings`),sel:document.querySelector('.cw-toppings-kind').value,i}),idx));
  await tg.uncheck();await page.waitForTimeout(300);
  ok(await page.evaluate(()=>window.RestaurantStudioConfig.get('motion.chromaticToppings'))===false&&(await T(page)).on===false,'desmarcarlo apaga los toppings');
  await page.keyboard.press('Escape').catch(()=>{});
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 2 · apagar con el escenario activo: deja de soltar y limpia */
{
  const {context,page,errors}=await open();
  console.log('apagar en marcha');
  await enable(page);await sweep(page,20);
  ok((await T(page)).alive>0,'hay toppings cayendo');
  await enable(page,false);
  const s=await T(page);
  ok(s.on===false&&s.alive===0&&!s.running,'al apagar se quitan los que caían y se para el bucle',s);
  await sweep(page,15);
  ok((await T(page)).spawned===s.spawned,'apagado, el cursor ya no suelta nada');
  /* otro motor: tampoco */
  await enable(page);
  await page.evaluate(()=>{const sel=document.querySelector('#motion-orbital-style');sel.value='elegant';sel.dispatchEvent(new Event('change',{bubbles:true}));window.RestaurantMotionStudio?.publish?.()});
  await page.waitForFunction(()=>document.documentElement.dataset.orbitalMotion!=='chromatic-ingredient-wipe',null,{timeout:5000}).catch(()=>{});
  await page.waitForTimeout(200);
  ok((await T(page)).on===false,'con otro motor de carta los toppings se apagan solos');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 3 · móvil 390: al tocar cae un puñado; arrastrar no suelta nada */
{
  const {context,page,errors}=await open({viewport:{width:390,height:844},mobile:true});
  console.log('móvil 390×844 (táctil)');
  await enable(page);
  const b=await box(page);
  await page.touchscreen.tap(b.x+b.w*.5,b.y+b.h*.3);await page.waitForTimeout(60);
  const s=await T(page);
  ok(s.spawned>=10&&s.alive>0,'al tocar el producto cae un puñado de toppings',s);
  await page.waitForTimeout(2600);
  ok((await T(page)).alive===0,'y se desvanecen');
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal',ow);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 4 · movimiento reducido: no cae nada */
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  console.log('movimiento reducido');
  await page.evaluate(()=>window.RestaurantStudioConfig.set('motion.chromaticToppings',true));
  await page.waitForFunction(()=>!!window.RestaurantChromaticToppings,null,{timeout:8000}).catch(()=>{});
  await page.waitForTimeout(200);
  await sweep(page,25);
  const s=await T(page);
  ok(s&&s.on===false&&s.spawned===0,'con movimiento reducido el cursor no suelta nada',s);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nvariante 5.15 toppings al cursor: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

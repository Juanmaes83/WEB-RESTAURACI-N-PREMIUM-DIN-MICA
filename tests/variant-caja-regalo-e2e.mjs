/* Variante 5.10 · Caja de regalo completa (Class 35 Caja mixta + Class 32 Pedido).
   Tras elegir el tamaño y llenar la caja, dos pasos más: «Envolver» (papel y lazo) y «Nota» (tarjeta).
   El papel y la tarjeta viajan al Pedido como nota. Todo vive en `modules.composer.box` (`sizes`, `gift`);
   sin ellos la caja es la de siempre.
   Uso: node tests/variant-caja-regalo-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});
const KEY='modules.composer';

async function open({viewport={width:1440,height:1000},reducedMotion='no-preference',gift=true}={}){
  const context=await browser.newContext({viewport,reducedMotion});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push('console: '+m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await page.evaluate(([k,gift])=>{const C=window.RestaurantStudioConfig;C.set(`${k}.mode`,'box');
    if(gift){C.set(`${k}.box.sizes`,[4,6,9]);C.set(`${k}.box.gift.enabled`,true)}C.set(`${k}.enabled`,true)},[KEY,gift]);
  await page.waitForFunction(()=>document.documentElement.dataset.composer==='ready'&&window.RestaurantComposer?.state().mounted&&window.RestaurantComposer.state().mode==='box',null,{timeout:20000});
  await page.evaluate(()=>document.querySelector('#composer .cp-stage').scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForTimeout(300);
  return {context,page,errors};
}
const S=page=>page.evaluate(()=>window.RestaurantComposer.state());
async function withOrder(page){
  await page.evaluate(async()=>{window.RestaurantStudioConfig.set('modules.order.enabled',true);await window.RestaurantProgressiveRuntime.loadOrder()});
  await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:15000});
  await page.evaluate(()=>window.RestaurantOrder.clear());
  await page.waitForFunction(()=>window.RestaurantComposer.state().add.visible,null,{timeout:5000}).catch(()=>{});
}
const vis=(page,sel)=>page.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'},sel);

/* 0 · sin opciones de regalo la caja es la de siempre */
{
  const {context,page,errors}=await open({gift:false});
  console.log('caja de siempre');
  const s=await S(page);
  ok(!s.box.gift.enabled&&s.box.sizes.length===0&&s.box.size===6,'sin `sizes` ni `gift` la caja es de tamaño fijo y sin regalo',s.box);
  ok(!(await vis(page,'#composer .cp-steps'))&&!(await vis(page,'#composer .cp-gift'))&&await vis(page,'#composer .cp-picker'),'no hay pasos ni panel de regalo; los platos se ven como siempre');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 1 · escritorio: tamaño → llenar → envolver → nota → pedido */
{
  const {context,page,errors}=await open();
  console.log('escritorio 1440×1000');
  await withOrder(page);
  let s=await S(page);
  ok(JSON.stringify(s.box.gift.steps)==='["size","fill","wrap","note"]'&&s.box.gift.step==='size','cuatro pasos: Tamaño, Llenar, Envolver y Nota; empieza en Tamaño',s.box.gift);
  ok(await page.evaluate(()=>[...document.querySelectorAll('.cp-step')].filter(b=>b.disabled).map(b=>b.dataset.cpStep).join())==='wrap,note','Envolver y Nota están bloqueados con la caja vacía');
  ok(!(await vis(page,'#composer .cp-picker'))&&await vis(page,'#composer .cp-sizes'),'en Tamaño se ven los tamaños y no los platos');

  await page.click('.cp-size[data-cp-size="4"]');
  s=await S(page);
  const cells=await page.locator('#composer .cp-cell').count();
  ok(s.box.size===4&&cells===4&&s.box.columns===2,'elegir 4 piezas deja una caja de 4 huecos en 2 columnas',{size:s.box.size,cells,cols:s.box.columns});

  await page.click('.cp-step[data-cp-step="fill"]');
  ok(await vis(page,'#composer .cp-picker'),'en Llenar aparecen los platos');
  const picks=await page.locator('#composer .cp-pick').count();
  for(let i=0;i<4;i++){await page.locator('#composer .cp-pick').nth(i%picks).click();await page.waitForTimeout(120)}
  s=await S(page);
  ok(s.box.fill.length===4,'cuatro clics reales llenan la caja',s.box.fill);
  ok(await page.evaluate(()=>[...document.querySelectorAll('.cp-step')].every(b=>!b.disabled)),'con la caja llena se desbloquean Envolver y Nota');

  await page.click('.cp-step[data-cp-step="wrap"]');
  const opts=await page.$$eval('#composer .cp-wrap-opt',b=>b.map(x=>x.dataset.cpWrap));
  ok(opts.length===4&&opts[0]==='','en Envolver: «Sin envolver» y tres papeles',opts);
  await page.click('.cp-wrap-opt[data-cp-wrap="noche"]');await page.waitForTimeout(800);
  const paper=await page.evaluate(()=>{const p=document.querySelector('#composer .cp-paper');return {op:getComputedStyle(p).opacity,bg:getComputedStyle(p).backgroundColor}});
  s=await S(page);
  ok(s.box.gift.wrap==='noche'&&s.box.gift.wrapped&&paper.op==='1'&&paper.bg==='rgb(29, 28, 26)','el papel «Noche» cubre la caja con su color',{paper,wrap:s.box.gift.wrap});
  ok(await page.evaluate(()=>getComputedStyle(document.querySelector('#composer .cp-ribbon-v')).backgroundColor)==='rgb(201, 165, 92)','el lazo lleva el color del papel elegido');

  await page.click('.cp-step[data-cp-step="note"]');
  ok(await vis(page,'#composer .cp-note-text'),'en Nota aparece la tarjeta para escribir');
  await page.click('#composer .cp-note-text');await page.keyboard.type('Feliz cumpleaños, Marta');
  s=await S(page);
  const left=await page.textContent('#composer .cp-note-left');
  ok(s.box.gift.note==='Feliz cumpleaños, Marta'&&s.box.gift.card==='Feliz cumpleaños, Marta'&&/137/.test(left),'lo escrito aparece en la tarjeta sobre la caja y el contador baja',{card:s.box.gift.card,left});
  ok(await vis(page,'#composer .cp-card'),'la tarjeta se ve encima de la caja');
  await page.fill('#composer .cp-note-text','x'.repeat(220));
  ok((await S(page)).box.gift.note.length===160,'la tarjeta no pasa del límite (160)',(await S(page)).box.gift.note.length);
  await page.fill('#composer .cp-note-text','Feliz cumpleaños, Marta');

  await page.click('#composer .cp-add');await page.waitForTimeout(300);
  const ord=await page.evaluate(()=>({count:window.RestaurantOrder.state().count,note:window.RestaurantOrder.note?.()}));
  ok(ord.count===4,'el Pedido recibe las cuatro piezas',ord.count);
  ok(ord.note==='Regalo · Envoltorio: Noche · Tarjeta: «Feliz cumpleaños, Marta»','el papel y la tarjeta llegan al Pedido como nota',ord.note);
  ok(/Regalo/.test(await page.textContent('#composer .cp-status')),'el aviso confirma que va como regalo',await page.textContent('#composer .cp-status'));
  await page.evaluate(()=>window.RestaurantComposer.add());
  ok(await page.evaluate(()=>window.RestaurantOrder.note().split('Regalo').length-1)===1,'añadirla otra vez no repite la nota');

  /* quitar una pieza devuelve a Llenar y bloquea Envolver y Nota */
  await page.click('.cp-step[data-cp-step="fill"]');await page.locator('#composer .cp-cell').first().click();
  await page.evaluate(()=>window.RestaurantComposer.setStep('wrap'));
  s=await S(page);
  ok(s.box.gift.step==='fill'&&s.box.fill.length===3,'con la caja incompleta no se puede volver a Envolver',s.box.gift);
  /* cambiar a 6 conserva las piezas */
  await page.click('.cp-step[data-cp-step="size"]');await page.click('.cp-size[data-cp-size="6"]');
  s=await S(page);
  ok(s.box.size===6&&s.box.fill.length===3&&await page.locator('#composer .cp-cell').count()===6,'pasar a 6 piezas conserva lo que había dentro',{size:s.box.size,fill:s.box.fill.length});
  /* «Sin envolver» quita el papel */
  await page.evaluate(()=>{window.RestaurantComposer.boxRandom();window.RestaurantComposer.setStep('wrap')});
  await page.click('.cp-wrap-opt[data-cp-wrap=""]');
  ok(!(await S(page)).box.gift.wrapped,'«Sin envolver» quita el papel');

  /* teclado: los pasos son botones alcanzables con Tab y Enter */
  await page.focus('.cp-step[data-cp-step="note"]');await page.keyboard.press('Enter');
  ok((await S(page)).box.gift.step==='note','los pasos se manejan con teclado');

  /* Studio: las opciones existen y escriben el Project State */
  await page.evaluate(()=>scrollTo(0,0));
  await page.click('.studio-open');
  await page.waitForFunction(()=>document.getElementById('studio')?.getAttribute('aria-hidden')==='false',{timeout:6000});
  const nav=await page.waitForSelector('.studio-nav [data-panel="composer"]',{timeout:15000}).catch(()=>null);
  if(nav){await nav.click()}
  const chk=await page.waitForSelector(`[data-cps-path="${KEY}.box.gift.enabled"]`,{state:'attached',timeout:10000}).catch(()=>null);
  ok(!!chk&&await page.$eval(`[data-cps-path="${KEY}.box.gift.enabled"]`,c=>c.checked),'el Studio tiene «Pasos Envolver y Nota» y refleja el estado');
  ok(await page.$eval(`[data-cps-path="${KEY}.box.sizes"]`,c=>c.value).catch(()=>'')==='4, 6, 9','el Studio muestra los tamaños a elegir');
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 2 · móvil 390 */
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  console.log('móvil 390×844');
  await page.click('.cp-size[data-cp-size="4"]');
  await page.evaluate(()=>window.RestaurantComposer.boxRandom());
  await page.click('.cp-step[data-cp-step="wrap"]');await page.click('.cp-wrap-opt[data-cp-wrap="granate"]');
  await page.click('.cp-step[data-cp-step="note"]');await page.click('#composer .cp-note-text');await page.keyboard.type('Para ti');
  const s=await S(page);
  ok(s.box.gift.wrap==='granate'&&s.box.gift.card==='Para ti','en móvil se elige tamaño, papel y tarjeta con toques reales',s.box.gift);
  const stepsFit=await page.evaluate(()=>[...document.querySelectorAll('#composer .cp-step')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>=60}));
  ok(stepsFit,'los cuatro pasos caben enteros en la pantalla (ninguno queda cortado)');
  const ow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(ow<=1,'sin desborde horizontal',ow);
  const fs=await page.$eval('#composer .cp-note-text',e=>parseFloat(getComputedStyle(e).fontSize));
  ok(fs>=16,'la tarjeta usa letra de 16 px (iOS no hace zoom al escribir)',fs);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

/* 3 · movimiento reducido: el papel aparece sin animación de pliegue */
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  console.log('movimiento reducido');
  await page.evaluate(()=>{const C=window.RestaurantComposer;C.setSize(4);C.boxRandom();C.setStep('wrap');C.setWrap('kraft')});
  const anim=await page.evaluate(()=>document.querySelector('#composer .cp-paper').getAnimations().length);
  ok((await S(page)).box.gift.wrapped&&anim===0,'con movimiento reducido el papel aparece sin pliegue animado',anim);
  ok(errors.length===0,'sin errores de JavaScript',errors.slice(0,3));
  await context.close();
}

await browser.close();local?.close?.();
console.log(`\nvariante 5.10 caja de regalo: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

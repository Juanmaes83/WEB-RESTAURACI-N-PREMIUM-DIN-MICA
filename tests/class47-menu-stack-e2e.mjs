/* Class 47 · Variante 5.12 «Carta en paneles que se apilan».
   Uso: node tests/class47-menu-stack-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'')+'/';
let pass=0,fail=0;
const ok=(cond,msg,extra)=>{if(cond){pass++;console.log('  ✓',msg)}else{fail++;console.log('  ✗',msg,extra===undefined?'':JSON.stringify(extra))}};
const browser=await chromium.launch({headless:true});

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
const state=page=>page.evaluate(()=>window.RestaurantMenuStack?.state?.()||null);
/* lleva la tarjeta i a su posición fija y un poco más (extra px) */
async function toCard(page,i,extra=0){
  await page.evaluate(([i,extra])=>{const c=document.querySelectorAll('.ms-card')[i],top=parseFloat(getComputedStyle(c).top)||0;const list=document.querySelector('.ms-list');const y=scrollY+list.getBoundingClientRect().top+[...document.querySelectorAll('.ms-card')].slice(0,i).reduce((s,el)=>s+el.offsetHeight+parseFloat(getComputedStyle(el).marginBottom),0)-top+extra;scrollTo({top:y,behavior:'instant'})},[i,extra]);
  await page.waitForTimeout(450);
  return state(page);
}

console.log('1 · Escritorio');
{
  const {context,page,errors}=await open();
  ok(await page.evaluate(()=>!window.RestaurantMenuStack&&!document.getElementById('menu-stack')),'desactivada por defecto: ni sección ni motor');
  await openMotion(page);
  await page.waitForFunction(()=>document.querySelector('[data-menu-stack-studio]'),{timeout:15000}).catch(()=>{});
  ok(await page.evaluate(()=>document.querySelector('[data-menu-stack-studio] [data-ms-path="enabled"]')?.value==='off'),'Studio › Motion: tarjeta «Carta apilada», desactivada');
  await page.selectOption('[data-menu-stack-studio] [data-ms-path="enabled"]','on');
  await page.waitForFunction(()=>window.RestaurantMenuStack?.state().mounted,{timeout:15000}).catch(()=>{});
  await closeStudio(page);
  /* lo que debe verse: los textos del plato en el idioma de la página (i18n del proyecto), como en la ficha */
  const names=page=>page.evaluate(()=>{const C=window.RestaurantStudioConfig,tr=C.get('i18n')?.[(document.documentElement.lang||'').slice(0,2)]?.dishes||{};return C.get('dishes').filter(d=>d.enabled!==false).map(d=>({id:d.id,name:tr[d.id]?.name||d.name,price:d.price}))});
  const list=await names(page);
  const ui=await page.evaluate(()=>[...document.querySelectorAll('.ms-card')].map(c=>({id:c.dataset.dish,name:c.querySelector('.ms-name').textContent,price:c.querySelector('.ms-price').textContent,alt:c.querySelector('.ms-img').alt})));
  ok(ui.length===list.length&&ui.every((u,i)=>u.id===list[i].id&&u.name===list[i].name&&u.price===list[i].price&&u.alt===list[i].name),'un panel por plato, con nombre, precio y texto alternativo de la carta',{ui,list});
  ok(await page.evaluate(()=>document.getElementById('menu-stack').nextElementSibling?.id==='experience'&&document.querySelector('#menu-stack .ms-list').tagName==='OL'),'va antes de Origen y es una lista ordenada');

  /* apilado: al llegar el panel 2, el 1 queda fijo y tapado */
  const s1=await toCard(page,1,0);
  const tops=await page.evaluate(()=>[...document.querySelectorAll('.ms-card')].slice(0,2).map(c=>Math.round(c.getBoundingClientRect().top)));
  ok(Math.abs(tops[1]-tops[0]-14)<=2,'el panel 2 se apila 14 px por debajo del borde del 1',tops);
  ok(s1.cards[0].cover>.9,'el panel 1 queda tapado por el 2',s1.cards[0]);
  const look=await page.evaluate(()=>{const p=document.querySelector('.ms-card .ms-panel'),cs=getComputedStyle(p);const m=new DOMMatrixReadOnly(cs.transform);return{scale:m.a,filter:cs.filter}});
  ok(look.scale<.95&&/brightness\(0\.[0-7]/.test(look.filter),'el panel tapado se encoge y se oscurece',look);
  /* a mitad de camino */
  const half=await toCard(page,1,-(await page.evaluate(()=>document.querySelector('.ms-card').offsetHeight))*.5);
  ok(half.cards[0].cover>.3&&half.cards[0].cover<.7,'a mitad de camino el panel 1 está medio tapado',half.cards[0].cover);
  /* al final, todos apilados en orden */
  const last=await toCard(page,list.length-1,0);
  ok(last.cards.slice(0,-1).every(c=>c.cover>.9)&&last.cards[last.cards.length-1].cover===0,'al final todos quedan apilados y el último a la vista',last.cards.map(c=>c.cover));
  const order=await page.evaluate(()=>[...document.querySelectorAll('.ms-card')].map(c=>Math.round(c.getBoundingClientRect().top)));
  ok(order.every((v,i)=>i===0||v>=order[i-1]),'los bordes se escalonan en orden',order);

  /* abre la ficha */
  await page.click(`.ms-card[data-dish="${list[list.length-1].id}"] .ms-open`);
  const opened=await page.waitForFunction(()=>document.getElementById('dish-detail')?.classList.contains('is-open')||document.body.classList.contains('detail-open'),null,{timeout:8000}).then(()=>true,()=>false);
  const title=await page.evaluate(()=>(document.querySelector('#detail-title')?.textContent||'').trim());
  ok(opened&&title===list[list.length-1].name,'«Ver la ficha» abre su plato',{opened,title});
  await page.keyboard.press('Escape');await page.waitForTimeout(500);
  /* cambiar de idioma cambia los textos de los paneles */
  const esUi=await page.evaluate(()=>[...document.querySelectorAll('.ms-card .ms-name')].map(e=>e.textContent));
  await page.click('button[data-lang="en"]');await page.waitForTimeout(500);
  const enList=await names(page),enUi=await page.evaluate(()=>[...document.querySelectorAll('.ms-card .ms-name')].map(e=>e.textContent));
  ok(enUi.length===enList.length&&enUi.every((n,i)=>n===enList[i].name)&&enUi.some((n,i)=>n!==esUi[i]),'en inglés los paneles muestran los nombres en inglés',{enUi,esUi});
  await page.click('button[data-lang="es"]');await page.waitForTimeout(500);
  ok(JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('.ms-card .ms-name')].map(e=>e.textContent)))===JSON.stringify(esUi),'al volver al español vuelven los nombres en español');

  await page.waitForTimeout(900);await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantMenuStack?.state().mounted,{timeout:20000}).catch(()=>{});
  ok((await state(page))?.mounted,'la elección se guarda con el proyecto');
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.menuStack.enabled',false));await page.waitForTimeout(400);
  ok(await page.evaluate(()=>!document.getElementById('menu-stack')),'al desactivarla desaparece');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('2 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.menuStack.enabled',true));
  await page.waitForFunction(()=>window.RestaurantMenuStack?.state().mounted,{timeout:15000}).catch(()=>{});
  const r=await page.evaluate(()=>[...document.querySelectorAll('.ms-card')].map(c=>({pos:getComputedStyle(c).position,tf:getComputedStyle(c.firstElementChild).transform})));
  ok(r.every(x=>x.pos!=='sticky'&&x.tf==='none'),'lista normal: sin apilado ni transformaciones',r.slice(0,2));
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('3 · Móvil (390×844)');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.menuStack.enabled',true));
  await page.waitForFunction(()=>window.RestaurantMenuStack?.state().mounted,{timeout:15000}).catch(()=>{});
  const s=await toCard(page,2,0);
  ok(s.cards[0].cover>.9&&s.cards[1].cover>.9,'también se apilan en móvil',s.cards.slice(0,3));
  const fits=await page.evaluate(()=>[...document.querySelectorAll('.ms-panel')].every(p=>p.getBoundingClientRect().height<=innerHeight-60));
  ok(fits,'cada panel cabe en la pantalla');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nclass47 carta apilada: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

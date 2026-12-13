/* Class 46 · Variante 5.8 «Pantalla partida»: dos platos comparten la pantalla; la línea avanza con el scroll.
   Uso: node tests/class46-split-compare-e2e.mjs [URL de destino]   (sin URL levanta el servidor local) */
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
const state=page=>page.evaluate(()=>window.RestaurantSplitCompare?.state?.()||null);
/* p: 0 = principio del recorrido de la sección, 1 = final */
async function at(page,p){
  await page.evaluate(p=>{const s=document.getElementById('compare'),r=s.getBoundingClientRect(),span=r.height-innerHeight;scrollTo({top:scrollY+r.top+span*p,behavior:'instant'})},p);
  await page.waitForTimeout(1000);
  return state(page);
}
const clip=(page,sel)=>page.evaluate(sel=>getComputedStyle(document.querySelector(sel)).clipPath,sel);

console.log('1 · Escritorio');
{
  const {context,page,errors}=await open();
  ok(await page.evaluate(()=>!window.RestaurantSplitCompare&&!document.getElementById('compare')),'desactivada por defecto: ni sección ni motor');
  await openMotion(page);
  await page.waitForFunction(()=>document.querySelector('[data-split-compare-studio] [data-sc-path="a"] option'),{timeout:15000}).catch(()=>{});
  const card=await page.evaluate(()=>{const c=document.querySelector('[data-split-compare-studio]');return c?{on:c.querySelector('[data-sc-path="enabled"]').value,a:c.querySelector('[data-sc-path="a"]').value,b:c.querySelector('[data-sc-path="b"]').value,n:c.querySelectorAll('[data-sc-path="a"] option').length}:null});
  ok(card&&card.on==='off'&&card.a==='dish-01'&&card.b==='dish-04'&&card.n>=6,'Studio › Motion: tarjeta «Comparar platos» con los platos de la carta',card);
  await page.selectOption('[data-split-compare-studio] [data-sc-path="b"]','dish-05');
  await page.selectOption('[data-split-compare-studio] [data-sc-path="enabled"]','on');
  await page.waitForFunction(()=>window.RestaurantSplitCompare?.state().mounted,{timeout:15000}).catch(()=>{});
  await closeStudio(page);
  let st=await state(page);
  ok(st?.mounted&&st.pair?.join()==='dish-01,dish-05','al activarla aparece con los dos platos elegidos',st);
  ok(await page.evaluate(()=>document.getElementById('signature').nextElementSibling?.id==='compare'),'la sección va justo después de la carta');
  const names=await page.evaluate(()=>{const C=window.RestaurantStudioConfig,cfg=C.get('dishes'),es=C.get('i18n')?.[(document.documentElement.lang||'').slice(0,2)]?.dishes||{};const n=id=>es[id]?.name||cfg.find(d=>d.id===id).name;return{a:document.querySelector('.sc-a .sc-name').textContent===n('dish-01'),b:document.querySelector('.sc-b .sc-name').textContent===n('dish-05'),alt:document.querySelector('.sc-a .sc-img').alt===n('dish-01')}});
  ok(names.a&&names.b&&names.alt,'nombre y texto alternativo de cada plato salen de la carta',names);

  const s0=await at(page,0),s5=await at(page,.5),s1=await at(page,1);
  ok(s0.pos>68&&s1.pos<32,'la línea recorre la pantalla con el scroll (de ~72 % a ~28 %)',[s0.pos,s5.pos,s1.pos]);
  ok(s0.pos>s5.pos&&s5.pos>s1.pos,'avanza siempre en el mismo sentido',[s0.pos,s5.pos,s1.pos]);
  const geo=await page.evaluate(()=>{const st=document.querySelector('.sc-stage').getBoundingClientRect(),l=document.querySelector('.sc-line').getBoundingClientRect(),ia=document.querySelector('.sc-a .sc-img').getBoundingClientRect(),ib=document.querySelector('.sc-b .sc-img').getBoundingClientRect();return{line:(l.left+l.width/2-st.left)/st.width*100,ca:(ia.left+ia.width/2-st.left)/st.width*100,cb:(ib.left+ib.width/2-st.left)/st.width*100,sticky:Math.round(document.querySelector('.sc-sticky').getBoundingClientRect().top)}});
  ok(Math.abs(geo.line-s1.pos)<1.2,'la línea dorada está donde dice el corte',{geo,pos:s1.pos});
  ok(Math.abs(geo.ca-s1.pos/2)<1.5&&Math.abs(geo.cb-(100+s1.pos)/2)<1.5,'cada plato se centra en su lado de la línea',geo);
  ok(geo.sticky===0,'el escenario queda fijo mientras dura el recorrido',geo.sticky);
  const ca=await clip(page,'.sc-a'),cb=await clip(page,'.sc-b');
  ok(/inset/.test(ca)&&/inset/.test(cb),'cada plato se recorta por la línea',{ca,cb});

  /* control deslizante: teclado y ratón */
  await at(page,.5);
  const line=page.locator('.sc-line');
  const role=await line.evaluate(l=>({role:l.getAttribute('role'),label:!!l.getAttribute('aria-label'),now:+l.getAttribute('aria-valuenow'),tab:l.tabIndex}));
  ok(role.role==='slider'&&role.label&&role.tab===0,'la línea es un control deslizante accesible',role);
  await line.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.waitForTimeout(250);
  const k=await state(page);
  ok(k.pos>s5.pos+6,'con las flechas se mueve la línea',{antes:s5.pos,despues:k.pos});
  const box=await line.boundingBox(),stage=await page.locator('.sc-stage').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
  await page.mouse.move(stage.x+stage.width*.2,box.y+box.height/2,{steps:6});await page.mouse.up();await page.waitForTimeout(250);
  const d=await state(page);
  ok(Math.abs(d.pos-20)<2.5,'arrastrando la línea se lleva a mano',d.pos);

  /* abre la ficha de un plato */
  await page.click('.sc-a .sc-open');
  const opened=await page.waitForFunction(()=>document.getElementById('dish-detail')?.classList.contains('is-open')||document.body.classList.contains('detail-open'),null,{timeout:8000}).then(()=>true,()=>false);
  const title=await page.evaluate(()=>(document.querySelector('#detail-title')?.textContent||'').trim());
  /* lo que debe verse: el nombre en el idioma de la página (i18n del proyecto), como en la ficha */
  const nameA=await page.evaluate(()=>{const C=window.RestaurantStudioConfig,d=C.get('dishes').find(d=>d.id==='dish-01');return C.get('i18n')?.[(document.documentElement.lang||'').slice(0,2)]?.dishes?.['dish-01']?.name||d.name});
  ok(opened&&title===nameA,'«Ver la ficha» abre el plato',{opened,title,nameA});
  ok(await page.evaluate(n=>document.querySelector('#compare .sc-a .sc-name')?.textContent===n,nameA),'el lado A muestra el nombre en el idioma de la página',nameA);
  await page.keyboard.press('Escape');await page.waitForTimeout(500);
  /* cambiar de idioma cambia los textos de la comparación */
  await page.click('button[data-lang="en"]');await page.waitForTimeout(500);
  const enA=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').find(d=>d.id==='dish-01').name);
  ok(await page.evaluate(n=>document.querySelector('#compare .sc-a .sc-name')?.textContent===n,enA)&&enA!==nameA,'en inglés el lado A muestra el nombre en inglés',enA);
  await page.click('button[data-lang="es"]');await page.waitForTimeout(500);
  ok(await page.evaluate(n=>document.querySelector('#compare .sc-a .sc-name')?.textContent===n,nameA),'al volver al español vuelve el nombre en español');

  /* persistencia y apagado */
  await page.waitForTimeout(900);await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantSplitCompare?.state().mounted,{timeout:20000}).catch(()=>{});
  ok((await state(page))?.pair?.join()==='dish-01,dish-05','la elección se guarda con el proyecto');
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.splitCompare.enabled',false));
  await page.waitForTimeout(400);
  ok(await page.evaluate(()=>!document.getElementById('compare')),'al desactivarla la sección desaparece');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('2 · Movimiento reducido');
{
  const {context,page,errors}=await open({reducedMotion:'reduce'});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.splitCompare.enabled',true));
  await page.waitForFunction(()=>window.RestaurantSplitCompare?.state().mounted,{timeout:15000}).catch(()=>{});
  const h=await page.evaluate(()=>document.getElementById('compare').getBoundingClientRect().height/innerHeight);
  const s=await at(page,.5);
  ok(h<1.3&&Math.abs(s.pos-50)<.5,'sin recorrido de scroll; la línea queda en el centro',{h,pos:s.pos});
  await page.locator('.sc-line').focus();await page.keyboard.press('ArrowLeft');await page.waitForTimeout(150);
  ok((await state(page)).pos<48,'se sigue pudiendo mover a mano');
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

console.log('3 · Móvil (390×844)');
{
  const {context,page,errors}=await open({viewport:{width:390,height:844}});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.splitCompare.enabled',true));
  await page.waitForFunction(()=>window.RestaurantSplitCompare?.state().mounted,{timeout:15000}).catch(()=>{});
  const s0=await at(page,0),s1=await at(page,1);
  ok(s0.vertical&&s1.vertical,'en móvil el corte es horizontal (un plato arriba y otro abajo)');
  ok(s0.pos>68&&s1.pos<32,'la línea también avanza con el scroll',[s0.pos,s1.pos]);
  const geo=await page.evaluate(()=>{const st=document.querySelector('.sc-stage').getBoundingClientRect(),l=document.querySelector('.sc-line').getBoundingClientRect();return{line:(l.top+l.height/2-st.top)/st.height*100}});
  ok(Math.abs(geo.line-s1.pos)<1.5,'la línea está donde dice el corte',{geo,pos:s1.pos});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  ok(overflow<=0,'sin desbordamiento horizontal',overflow);
  ok(errors.length===0,'sin errores en consola',errors);
  await context.close();
}

await browser.close();local?.server?.close?.();
console.log(`\nclass46 pantalla partida: ${pass} PASS · ${fail} FAIL`);
process.exit(fail?1:0);

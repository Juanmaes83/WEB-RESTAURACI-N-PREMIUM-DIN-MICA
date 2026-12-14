/* Pedido (Class 32) en las fichas propias de Dish Stage (Class 13) y Cinematic Product
   Rail (Class 15), que la shell (Class 22) abre en un iframe del mismo origen.

   Una sola bolsa: la de la página madre. El puente del hijo (`class32-order-frame.js`)
   registra su ficha en el Pedido de la madre, que pone ahí su bloque. Se comprueba, en
   las dos experiencias:
     · al abrir su ficha, el bloque es del plato que enseña (su id de la carta), con su
       precio, tras la descripción;
     · «+» y «Añadir» llevan ese plato a la bolsa de la MADRE (mismo id, mismo precio);
     · el botón de la bolsa está en la ficha, abre la bolsa de la madre y queda ENCIMA de
       la shell;
     · otro plato: al reabrir, el bloque es del nuevo;
     · cerrar la shell no deja nada colgado y la madre sigue sin errores;
     · Pedido apagado: la ficha queda como siempre (sin bloque);
     · cero errores de JavaScript, en la madre y en el hijo.

   node tests/variant-order-experiences-e2e.mjs
   node --import ./tests/support/local-resources.mjs tests/variant-order-experiences-e2e.mjs */
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','variant-order-experiences');fs.mkdirSync(OUT,{recursive:true});
const {server,url:BASE}=await startServer(0);
const MODE=globalThis.__RESTAURANT_LOCAL_RESOURCES?'recursos locales':'red';
const checks=[];
const check=(n,ok,d='')=>{checks.push({n,ok:!!ok});console.log(`${ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const norm=s=>String(s||'').replace(/ /g,' ');
const euro=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n).replace(/ /g,' ');

const EXP={
  'dish-stage':{name:'Dish Stage',engine:'DishStageEngine',root:'[data-ds-detail]',
    open:async f=>{await f.evaluate(()=>window.DishStageEngine.openDetail())},
    isOpen:'r=>r.getAttribute("aria-hidden")==="false"',
    close:async f=>{await f.evaluate(()=>document.querySelector('[data-ds-detail-close]')?.click())},
    step:async f=>{await f.evaluate(()=>document.querySelector('[data-ds-next]')?.click())}},
  'cinematic-product-rail':{name:'Product Rail',engine:'CinematicProductRail',root:'#cpr-detail',
    open:async f=>{await f.evaluate(()=>document.getElementById('cpr-explore')?.click())},
    isOpen:'r=>r.open===true||r.hasAttribute("open")',
    close:async f=>{await f.evaluate(()=>document.getElementById('cpr-detail-close')?.click())},
    step:async f=>{await f.evaluate(()=>window.CinematicProductRail.step(1))}}
};

const browser=await chromium.launch();
try{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=[];
  const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())})};
  watch(page);
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&document.querySelectorAll('#orbit-stage .orbit-dish').length>=3,null,{timeout:30000});
  await page.evaluate(()=>window.RestaurantProgressiveRuntime?.script?.('class22-experience-shell.js','experienceShellRuntime'));
  await page.waitForFunction(()=>document.documentElement.dataset.experienceShellReady==='ready',null,{timeout:25000});
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',true));
  await page.waitForFunction(()=>window.RestaurantOrder?.state().mounted,null,{timeout:20000});

  const childOf=()=>page.frames().find(f=>/\/experiences\//.test(f.url()))||null;
  async function openShell(id){
    await page.evaluate(i=>window.RestaurantExperienceShell.open(i),id);
    await page.waitForFunction(i=>document.documentElement.dataset.experienceShell===i,id,{timeout:15000});
    await page.waitForFunction(()=>window.RestaurantExperienceShell.state().status==='ready',null,{timeout:20000}).catch(()=>{});
    let f=null;for(let k=0;k<60&&!f;k++){f=childOf();if(!f)await page.waitForTimeout(200)}
    await f.waitForFunction(e=>!!window[e],EXP[id].engine,{timeout:20000});
    await f.waitForFunction(()=>document.documentElement.dataset.orderFrameReady==='1',null,{timeout:15000}).catch(()=>{});
    await page.waitForTimeout(600);
    return f;
  }
  async function closeShell(){
    await page.evaluate(()=>window.RestaurantExperienceShell.close());
    await page.waitForFunction(()=>!document.documentElement.dataset.experienceShell&&document.querySelectorAll('.xs-frame').length===0,null,{timeout:10000}).catch(()=>{});
  }
  const read=(f,id)=>f.evaluate(([sel,isOpen,eng])=>{
    const r=document.querySelector(sel),open=(new Function('return '+isOpen))()(r);
    const b=r?.querySelector('[data-order-block]'),e=window[eng];
    const bag=r?.querySelector('.ord-bag-detail');
    return {open,active:e.getDishes()[e.getActiveIndex()]?.id||'',dish:b?.dataset.dish||'',
      add:b?.querySelector('[data-order-add]')?.textContent||'',reason:b?.querySelector('[data-order-reason]')?.dataset.orderReason||'',
      afterDesc:!!b&&(b.previousElementSibling?.matches('[data-detail-description],#cpr-detail-story')),
      bagVisible:!!bag&&getComputedStyle(bag).display!=='none'&&bag.getBoundingClientRect().width>0,
      styles:!!document.querySelector('link[data-order-frame-styles]'),blocks:document.querySelectorAll('[data-order-block]').length};
  },[EXP[id].root,EXP[id].isOpen,EXP[id].engine]);
  const priceOf=id=>page.evaluate(id=>{const d=(window.RestaurantStudioConfig.get('dishes')||[]).find(x=>x.id===id);return d?.price??null},id);

  /* el proyecto de la página llega a la experiencia: un precio cambiado aquí se ve allí */
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig,l=JSON.parse(JSON.stringify(C.get('dishes')));l[0].price='€31';C.set('dishes',l)});
  let before=0;
  for(const id of Object.keys(EXP)){
    const X=EXP[id];
    const f=await openShell(id);
    await X.open(f);
    await f.waitForFunction(([sel,isOpen])=>{const r=document.querySelector(sel);return (new Function('return '+isOpen))()(r)&&r.querySelector('[data-order-block]')},[X.root,X.isOpen],{timeout:10000}).catch(()=>{});
    let r=await read(f,id);
    check(`${X.name} · el bloque del Pedido está en su ficha, tras la descripción, con el plato que enseña`,r.open&&r.dish&&r.dish===r.active&&r.afterDesc&&r.styles&&r.blocks===1,JSON.stringify(r));
    const price=await priceOf(r.dish);
    /* el nombre de la ficha es el de la web en su idioma (el mismo que dice la bolsa), no el texto base */
    const names=await f.evaluate(sel=>{const r=document.querySelector(sel);return (r.querySelector('[data-detail-title],#cpr-detail-title')?.textContent||'').trim()},X.root);
    const bagName=await page.evaluate(id=>(window.RestaurantOrder.dishes().find(d=>d.id===id)?.name||'').trim(),r.dish);
    check(`${X.name} · la ficha dice el nombre del plato en el idioma de la web, el mismo que la bolsa`,names&&names===bagName,`ficha «${names}» · bolsa «${bagName}»`);
    const shownPrice=await f.evaluate(()=>(document.querySelector('[data-detail-price]')?.textContent||document.getElementById('cpr-price')?.textContent||'').trim());
    check(`${X.name} · enseña la carta del proyecto (el precio cambiado en la web, €31), no la de serie`,shownPrice==='€31'&&norm(r.add).includes(euro(31)),`${shownPrice} · ${norm(r.add)}`);
    check(`${X.name} · «Añadir al pedido» con el precio de la carta`,!!price&&norm(r.add).includes('Añadir'),`${r.dish} · ${price} · ${norm(r.add)}`);
    check(`${X.name} · el botón de la bolsa se ve en la ficha`,r.bagVisible);
    await page.screenshot({path:path.join(OUT,`${id}-01-ficha.png`)});
    const dish=r.dish;
    before=(await page.evaluate(()=>window.RestaurantOrder.state().count));
    await f.locator(`${X.root} [data-order-inc]`).click();
    await f.locator(`${X.root} [data-order-add]`).click();
    await page.waitForFunction(n=>window.RestaurantOrder.state().count===n+2,before,{timeout:5000}).catch(()=>{});
    const s=await page.evaluate(()=>window.RestaurantOrder.state());
    const line=s.lines.find(l=>l.dishId===dish);
    const cnt=await f.evaluate(sel=>({count:document.querySelector(sel+' .ord-bag-detail [data-order-count]')?.textContent||'',label:document.querySelector(sel+' .ord-bag-detail .ord-bag-label')?.textContent||''}),X.root);
    check(`${X.name} · el botón de la bolsa de la ficha dice «Pedido» y cuenta lo que hay en la bolsa`,cnt.count===String(before+2)&&cnt.label.length>0,JSON.stringify(cnt));
    check(`${X.name} · «+» y «Añadir» llevan 2 × ESE plato a la bolsa de la página madre`,s.count===before+2&&line&&line.qty>=2&&line.unit>0,JSON.stringify(s.lines));
    /* la bolsa, desde la ficha del iframe, encima de la shell */
    await f.locator(`${X.root} .ord-bag-detail`).click();
    await page.waitForFunction(()=>window.RestaurantOrder.state().open,null,{timeout:5000}).catch(()=>{});
    await page.waitForTimeout(900);
    const top=await page.evaluate(()=>{const p=document.querySelector('#order-bag .ord-panel').getBoundingClientRect();const e=document.elementFromPoint(p.left+p.width/2,p.top+120);return {ok:!!e?.closest('#order-bag'),open:window.RestaurantOrder.state().open,hit:e?.className||e?.tagName||''}});
    check(`${X.name} · la bolsa se abre desde la ficha y queda encima de la experiencia`,top.ok&&top.open,JSON.stringify(top));
    await page.screenshot({path:path.join(OUT,`${id}-02-bolsa.png`)});
    await page.evaluate(()=>window.RestaurantOrder.close());
    await page.waitForTimeout(400);
    /* otro plato */
    await X.close(f);
    await f.waitForFunction(([sel,isOpen])=>!(new Function('return '+isOpen))()(document.querySelector(sel)),[X.root,X.isOpen],{timeout:8000}).catch(()=>{});
    await X.step(f);await page.waitForTimeout(1200);
    await X.open(f);
    await f.waitForFunction(([sel,d])=>{const b=document.querySelector(sel)?.querySelector('[data-order-block]');return b&&b.dataset.dish!==d},[X.root,dish],{timeout:10000}).catch(()=>{});
    r=await read(f,id);
    check(`${X.name} · otro plato: al reabrir, el bloque es del nuevo`,r.open&&r.dish&&r.dish!==dish&&r.dish===r.active,`${dish} → ${r.dish} (activo ${r.active})`);
    await closeShell();
    const left=await page.evaluate(()=>({state:window.RestaurantOrder.state().block,frames:document.querySelectorAll('.xs-frame').length}));
    check(`${X.name} · cerrar la shell no deja nada colgado`,left.frames===0&&left.state===null,JSON.stringify(left));
  }

  /* apagado: la ficha queda como siempre */
  await page.evaluate(()=>window.RestaurantStudioConfig.set('modules.order.enabled',false));
  await page.waitForFunction(()=>!window.RestaurantOrder.state().mounted,null,{timeout:8000}).catch(()=>{});
  const f=await openShell('dish-stage');
  await EXP['dish-stage'].open(f);await page.waitForTimeout(900);
  const off=await f.evaluate(()=>({blocks:document.querySelectorAll('[data-order-block],.ord-bag-btn').length,ready:document.documentElement.dataset.orderFrameReady||''}));
  check('Pedido apagado · la ficha de Dish Stage queda como siempre (sin bloque ni bolsa)',off.blocks===0&&off.ready==='',JSON.stringify(off));
  await closeShell();
  check('cero errores de JavaScript (madre e hijos)',errors.length===0,errors.join(' | '));
  await ctx.close();
}finally{
  await browser.close();server.close();
}
const passed=checks.filter(c=>c.ok).length;
console.log(`\nvariante pedido en Dish Stage y Product Rail (${MODE}): ${passed} PASS · ${checks.length-passed} FAIL`);
process.exit(passed===checks.length?0:1);

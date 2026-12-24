/* CLASS 32 — PEDIDO · Playwright gate

   Qué demuestra, sobre el producto real (index.html + Restaurant Studio actual):

     1. MODELO: precios tal y como los escribe un restaurante, líneas que se agrupan,
        lo que sale de la carta sale de la bolsa, objetivo, texto y enlaces;
     2. OFF es OFF: sin botón, sin bloque en la ficha, sin estilos ni motor;
     3. la ficha compartida ofrece los extras DE ESE PLATO (leídos de la configuración),
        cantidad y «Añadir» con el total correcto; al añadir, la foto vuela a la bolsa;
     4. la bolsa: líneas, cantidades, quitar, total, objetivo; se guarda y sobrevive a
        la recarga; Escape cierra la bolsa y deja la ficha;
     5. tres niveles: PRUEBA registra con referencia sin enviar nada; WHATSAPP sólo con
        teléfono válido y con el pedido escrito en el enlace; ENLACE sólo https;
     6. plato no disponible o sin precio legible: no se puede añadir;
     7. móvil y movimiento reducido (sin vuelo); ráfaga de cambios = UNA bolsa;
     8. Studio → página → Preview real → recarga; MAREA sin contaminación y LÚMINA
        reimportada intacta; cero errores.

   Uso:  node tests/class32-order-e2e.mjs [baseUrl]
*/
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {startServer} from './static-server.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'tests','screenshots','class32-order');fs.mkdirSync(OUT,{recursive:true});
const PRESET=path.join(ROOT,'presets','MAREA-ORDER.json');
const M=createRequire(import.meta.url)(path.join(ROOT,'class32-order-model.js'));
const target=process.argv[2],local=target?null:await startServer(0),BASE=(target||local.url).replace(/\/$/,'');
const browser=await chromium.launch();
const checks=[];
const check=(n,ok,d='')=>{const row={name:n,ok:!!ok,detail:d||''};checks.push(row);console.log(`${row.ok?'PASS':'FAIL'} ${n}${d?` — ${d}`:''}`)};
const KEY='modules.order';
const euro=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
/* el precio de la carta, leído aquí sin el modelo: «€28» → 28 */
const priceOf=s=>Number(String(s).replace(/[^0-9,.]/g,'').replace(',','.'));

/* ------------------------------------------------------------------ 1 · modelo */
{
  const cases=[['€28',28],['28 €',28],['28,50 €',28.5],['1.250,00 €',1250],['$12.5',12.5],['1,250.00',1250],['Según mercado',null],['',null]];
  const bad=cases.filter(([v,e])=>M.parsePrice(v)!==e);
  check('modelo · precios escritos como los escribe un restaurante',bad.length===0,bad.map(([v,e])=>`${v}→${M.parsePrice(v)}≠${e}`).join(' '));
  const cfg=M.normalize({commonExtras:[{id:'pan',label:'Pan',price:'3,50'}],dishExtras:[{dishId:'a',extras:[{id:'x',label:'Extra',price:9}]}],goal:{enabled:true,amount:60},unavailable:['c']});
  const cat=M.catalog([{id:'a',name:'Plato A',price:'€28'},{id:'b',name:'Plato B',price:'a consultar'},{id:'c',name:'Plato C',price:'€10'},{id:'d',name:'Apagado',price:'€5',enabled:false}],cfg);
  let bag=M.add([],{dishId:'a',qty:2,extras:['x']});bag=M.add(bag,{dishId:'a',extras:['x']});bag=M.add(bag,{dishId:'a'});
  bag.push({key:'b',dishId:'b',extras:[],qty:1},{key:'c',dishId:'c',extras:[],qty:1},{key:'zz',dishId:'zz',extras:[],qty:1},{key:'a|fake',dishId:'a',extras:['fake'],qty:1});
  const t=M.totals(bag,cat,cfg);
  check('modelo · las líneas iguales se agrupan y lo que no se puede pedir sale de la bolsa',
    t.lines.length===2&&t.lines[0].qty===3&&t.lines[0].unit===37&&t.lines[1].qty===2&&t.subtotal===167&&t.count===5,
    JSON.stringify(t.lines.map(l=>[l.key,l.qty,l.unit])));
  check('modelo · «a consultar», no disponible y apagado no se pueden pedir',!cat.get('b').orderable&&cat.get('b').reason==='ask'&&!cat.get('c').orderable&&cat.get('c').reason==='unavailable'&&!cat.has('d'));
  check('modelo · disponibilidad manual sin duplicados y separada de hornada',
    JSON.stringify(M.withUnavailable(['a','a','b'],'a',true))==='["b","a"]'
    &&JSON.stringify(M.withUnavailable(['a','b'],'a',false))==='["b"]');
  check('modelo · objetivo alcanzado y texto',t.goal.reached&&/postre/.test(t.goal.text)&&M.totals([{key:'a',dishId:'a',extras:[],qty:1}],cat,cfg).goal.text.includes(euro(32)));
  const txt=M.orderText(t,cfg,{name:'Ana',note:'Sin cebolla',ref:'P-0001'});
  check('modelo · el texto del pedido lleva líneas, extras, total, nombre y nota',/3 × Plato A/.test(txt)&&/\+ Extra/.test(txt)&&txt.includes(euro(167))&&/Ana/.test(txt)&&/Sin cebolla/.test(txt));
  check('modelo · WhatsApp sólo con teléfono válido; enlace sólo https',
    M.whatsappUrl('+34 600 11 22 33','hola')==='https://wa.me/34600112233?text=hola'&&M.whatsappUrl('123','x')===''&&M.validLink('http://x.com')===''&&M.validLink('https://x.com/p')==='https://x.com/p');
  check('modelo · referencia de prueba legible',/^P-[0-9A-Z]{4}$/.test(M.reference()));
  /* Bodega (Class 36): cada vino por copa y por botella, sólo con la Bodega publicada */
  const cellar={enabled:true,labels:{glass:'Copa'},wines:[{id:'v1',name:'Albariño',glass:'6 €',bottle:'32 €'},{id:'v2',name:'Fino',glass:'4,50 €'},{name:'Sin id',bottle:'según añada'}]};
  const dr=M.drinks(cellar);
  check('modelo · bebidas: copa y botella de cada vino con su precio, sin id se numera como en la Bodega',
    dr.map(d=>d.id).join()==='bodega:v1:copa,bodega:v1:botella,bodega:v2:copa,bodega:vino-3:botella'&&dr[0].name==='Albariño · Copa'&&dr[1].name==='Albariño · Botella'&&M.drinks({...cellar,enabled:false}).length===0,
    dr.map(d=>`${d.id}=${d.price}`).join(' '));
  const cfgD=M.normalize({unavailable:['bodega:v2:copa']}),catD=M.catalog([{id:'a',name:'Plato A',price:'€28'}],cfgD,dr);
  check('modelo · el catálogo suma las bebidas: sin extras, «a consultar» y no disponibles como los platos',
    catD.get('bodega:v1:copa').orderable&&catD.get('bodega:v1:copa').price===6&&catD.get('bodega:v1:copa').extras.length===0
    &&!catD.get('bodega:vino-3:botella').orderable&&catD.get('bodega:vino-3:botella').reason==='ask'
    &&!catD.get('bodega:v2:copa').orderable&&catD.get('bodega:v2:copa').reason==='unavailable'&&catD.get('a').orderable);
  const tD=M.totals(M.add(M.add([],{dishId:'a'}),{dishId:'bodega:v1:botella',qty:2}),catD,cfgD);
  check('modelo · plato y botella en la misma bolsa: total y texto del pedido',tD.subtotal===92&&M.orderText(tD,cfgD).includes('2 × Albariño · Botella'),`${tD.subtotal}`);
  const off=M.catalog([],M.normalize({drinks:{enabled:false}}),dr);
  check('modelo · sin bebidas en el pedido (Studio) o sin Bodega: salen del catálogo y de la bolsa',
    off.size===0&&M.sanitize([{key:'bodega:v1:copa',dishId:'bodega:v1:copa',extras:[],qty:1}],off).length===0&&M.normalize({}).drinks.enabled===true);
  /* VARIANTES DE PRECIO: media / entera con precio propio; los extras se suman encima */
  const cfgV=M.normalize({variants:[{dishId:'p',options:[{id:'media',label:'Media',price:'9 €'},{id:'entera',label:'Entera',price:16},{label:'',price:3},{id:'media',label:'Repetida',price:1}]}],
    dishExtras:[{dishId:'p',extras:[{id:'bur',label:'Burrata',price:3}]}]});
  const catV=M.catalog([{id:'p',name:'Pizza',price:'según tamaño'},{id:'a',name:'Plato A',price:10}],cfgV);
  check('modelo · variantes: se quedan las válidas, sin repetir id, y con variantes se puede pedir aunque la carta no tenga precio legible',
    cfgV.variants.p.map(v=>v.id).join()==='media,entera'&&catV.get('p').orderable&&catV.get('p').variants.length===2&&catV.get('a').variants.length===0,JSON.stringify(cfgV.variants));
  let bagV=M.add([],{dishId:'p',variant:'entera',extras:['bur']});bagV=M.add(bagV,{dishId:'p'});bagV=M.add(bagV,{dishId:'a',variant:'zz'});bagV=M.add(bagV,{dishId:'p',variant:'entera',extras:['bur']});
  const tV=M.totals(bagV,catV,cfgV);
  check('modelo · variantes: precio de la variante + extras, una línea por variante, sin variante → la primera, variante falsa en un plato sin variantes → fuera',
    JSON.stringify(tV.lines.map(l=>[l.key,l.variant||'',l.unit,l.qty]))===JSON.stringify([['p@entera|bur','entera',19,2],['p@media','media',9,1],['a','',10,1]])&&tV.subtotal===57,
    JSON.stringify(tV.lines.map(l=>[l.key,l.unit,l.qty])));
  check('modelo · variantes: el texto del pedido dice cuál y una bolsa guardada sin variantes sigue igual',
    M.orderText(tV,cfgV).includes('2 × Pizza (Entera)')&&M.lineKey('a',['x'])==='a|x'&&M.sanitize([{key:'a',dishId:'a',extras:[],qty:2}],catV)[0].key==='a');
  check('modelo · variantes: la lista guardada se edita plato a plato y vacía quita el plato',
    JSON.stringify(M.withDishVariants([{dishId:'p',options:[{id:'m'}]},{dishId:'q',options:[{id:'n'}]}],'p',[]))==='[{"dishId":"q","options":[{"id":"n"}]}]'
    &&M.rawDishVariants([{dishId:'q',options:[{id:'n'}]}],'q')[0].id==='n'&&M.withDishVariants(null,'r',[{id:'x'}]).length===1);
  check('modelo · un plato cuyo id empieza por «bodega:» no se cuela como bebida',!M.catalog([{id:'bodega:x:copa',name:'x',price:5}],M.normalize({}),[]).has('bodega:x:copa'));
}

/* ------------------------------------------------------------------ utilidades */
async function boot(page,{enable=true}={}){
  // Solo sustituimos dependencias visuales externas. Los errores locales siguen fallando.
  await page.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@3\.13\.0\/dist\/(gsap|ScrollTrigger|Observer|Flip)\.min\.js$/,route=>{
    const file=new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({path:createRequire(import.meta.url).resolve('gsap/dist/'+file),contentType:'application/javascript'});
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:'/* system fonts */'}));
  await page.route('https://d8j0ntlcm91z4.cloudfront.net/**',r=>r.request().resourceType()==='image'
    ? r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"/>'})
    : r.continue());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});
  await page.goto(`${BASE}/`,{waitUntil:'load',timeout:45000});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get&&window.RestaurantProductDetail,null,{timeout:30000});
  if(enable){await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,true),KEY);await ready(page)}
  return errors;
}
const ready=page=>page.waitForFunction(()=>document.documentElement.dataset.order==='ready'&&window.RestaurantOrder?.state().mounted,null,{timeout:20000});
const st=page=>page.evaluate(()=>window.RestaurantOrder.state());
/* tras importar un restaurante, `brand.name` cambia antes de que el motor cambie de
   bolsa: se espera a que la bolsa activa sea la de ESE restaurante (su clave) */
const brandSlug=s=>String(s||'restaurant').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'restaurant';
const bagFor=(page,file)=>page.waitForFunction(k=>window.RestaurantOrder?.storageKey?.()===k,
  `restaurant-order:${brandSlug(JSON.parse(fs.readFileSync(file,'utf8')).config?.brand?.name)}`,{timeout:15000}).catch(()=>{});
/* abre la ficha compartida del plato `id` (o del activo) y espera al bloque */
async function openDetail(page,id=null){
  await page.waitForFunction(()=>window.RestaurantProductDetail?.open,null,{timeout:20000});
  await page.evaluate(id=>window.RestaurantProductDetail.open(id||undefined),id);
  const ok=await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&(!id||document.querySelector('#detail-visual .orbit-dish')?.dataset.id===id),id,{timeout:15000}).then(()=>true).catch(()=>false);
  if(!ok){
    /* si no llega, que diga en qué estado estaba (antes sólo daba «Timeout 15000ms») */
    const why=await page.evaluate(()=>({detail:document.documentElement.dataset.dishDetail,class6:document.documentElement.dataset.class6||null,
      visual:document.querySelector('#detail-visual .orbit-dish')?.dataset.id||null,adapter:window.RestaurantProductDetail?.activeAdapter?.(),
      active:window.RestaurantProductDetail?.activeProduct?.()?.id||null,dishes:document.querySelectorAll('#orbit-stage .orbit-dish').length,
      trace:document.documentElement.dataset.class6OpenTrace||null}));
    throw new Error(`la ficha${id?' de '+id:''} no llegó: ${JSON.stringify(why)}`);
  }
  return page.evaluate(()=>document.querySelector('#detail-visual .orbit-dish').dataset.id);
}
async function closeDetail(page){
  await page.evaluate(()=>window.RestaurantProductDetail.close());
  await page.waitForFunction(()=>document.documentElement.dataset.dishDetail!=='open',null,{timeout:8000}).catch(()=>{});
}
/* lo que la configuración dice de un plato, leído sin el motor */
const expectFor=(page,id)=>page.evaluate(([k,id])=>{
  const o=window.RestaurantStudioConfig.get(k),d=window.RestaurantStudioConfig.get('dishes').find(d=>d.id===id);
  return {price:d.price,extras:[...(o.commonExtras||[]),...window.RestaurantOrderModel.rawDishExtras(o.dishExtras,id)].map(x=>({id:x.id,label:x.label,price:x.price}))};
},[KEY,id]);
const block=page=>page.evaluate(()=>{const b=document.querySelector('[data-order-block]');if(!b)return null;
  return {dish:b.dataset.dish,hidden:b.hidden,extras:[...b.querySelectorAll('[data-order-extra]')].map(i=>i.closest('label').querySelector('span').textContent),
    add:b.querySelector('[data-order-add]')?.textContent||'',reason:b.querySelector('[data-order-reason]')?.dataset.orderReason||''}});

/* --------------------------------------------------------------- 2 · apagado */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await page.waitForTimeout(600);
  await openDetail(page);
  const off=await page.evaluate(()=>({btn:document.querySelectorAll('[data-order-open]').length,block:document.querySelectorAll('[data-order-block]').length,
    engine:!!window.RestaurantOrder,css:!!document.querySelector('link[href*="styles-v32"]')}));
  check('apagado · sin botón, sin bloque en la ficha, sin estilos ni motor',off.btn===0&&off.block===0&&!off.engine&&!off.css,JSON.stringify(off));
  check('apagado · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* --------------------------------------------------- 3-6 · recorrido de escritorio */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  const external=[];page.on('request',r=>{if(/wa\.me|whatsapp/.test(r.url()))external.push(r.url())});
  check('escritorio · un botón «Pedido» en la barra, a cero',await page.evaluate(()=>{const b=document.querySelectorAll('.topbar [data-order-open]');return b.length===1&&b[0].querySelector('[data-order-count]').textContent==='0'}));

  const id=await openDetail(page);
  const exp=await expectFor(page,id),b0=await block(page);
  check('ficha · el bloque es de ESTE plato y trae sus extras (comunes + propios, de la configuración)',
    b0&&b0.dish===id&&!b0.hidden&&b0.extras.join('|')===exp.extras.map(x=>x.label).join('|')&&exp.extras.length>=2,`${id} · ${b0?.extras.join(', ')}`);
  /* el extra propio del plato (el último) y cantidad 2 */
  const ex=exp.extras.at(-1);
  await page.locator(`[data-order-block] [data-order-extra="${ex.id}"]`).check();
  await page.locator('[data-order-block] [data-order-inc]').click();
  const unit=priceOf(exp.price)+ex.price;
  const label=await page.locator('[data-order-block] [data-order-add]').textContent();
  check('ficha · «Añadir» muestra (precio + extra) × cantidad',label.includes(euro(unit*2)),`${label} · esperado ${euro(unit*2)}`);
  await page.screenshot({path:path.join(OUT,'d-01-ficha-con-pedido.png')});
  const ghost=page.waitForSelector('.ord-ghost',{state:'attached',timeout:1500}).then(()=>true).catch(()=>false);
  await page.locator('[data-order-block] [data-order-add]').click();
  const flew=await ghost;
  await page.waitForFunction(()=>!document.querySelector('.ord-ghost'),null,{timeout:3000}).catch(()=>{});
  const s1=await st(page);
  const live=await page.evaluate(()=>document.querySelector('[data-order-live]').textContent);
  check('añadir · la foto vuela a la bolsa y el contador sube a 2',flew&&s1.count===2&&await page.evaluate(()=>document.querySelector('.ord-bag-detail [data-order-count]').textContent)==='2',`vuelo:${flew} · ${s1.count}`);
  check('añadir · se anuncia a los lectores de pantalla',/Añadido: 2 ×/.test(live),live);
  check('añadir · el bloque vuelve a 1 y sin extras',await page.evaluate(()=>document.querySelector('[data-order-qty]').textContent==='1'&&!document.querySelector('[data-order-extra]:checked')));

  await page.locator(`[data-order-block] [data-order-extra="${ex.id}"]`).check();
  await page.locator('[data-order-block] [data-order-add]').click();
  await page.locator('[data-order-block] [data-order-add]').click();
  const s2=await st(page);
  check('añadir · lo mismo se agrupa en una línea; sin extra es otra línea',s2.lines.length===2&&s2.lines.find(l=>l.extras.length).qty===3&&s2.lines.find(l=>!l.extras.length).qty===1,JSON.stringify(s2.lines));

  await page.locator('.ord-bag-detail').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().open);
  await page.waitForTimeout(450);
  const total=unit*3+priceOf(exp.price);
  const dom=await page.evaluate(()=>({lines:document.querySelectorAll('[data-order-line]').length,sub:document.querySelector('[data-order-subtotal]').textContent,
    goal:document.querySelector('[data-order-goal-text]').textContent,goalShown:!document.querySelector('[data-order-goal]').hidden,mode:document.querySelector('[data-order-level]').textContent}));
  const goalCfg=await page.evaluate(k=>window.RestaurantStudioConfig.get(`${k}.goal`),KEY);
  check('bolsa · líneas y total en pantalla',dom.lines===2&&dom.sub===euro(total),`${dom.lines} · ${dom.sub} · esperado ${euro(total)}`);
  check('bolsa · el objetivo dice lo que falta o que se ha conseguido',dom.goalShown&&(total>=goalCfg.amount?/Conseguido/.test(dom.goal):dom.goal.includes(euro(goalCfg.amount-total))),dom.goal);
  check('bolsa · el nivel se ve: prueba, sin envío ni cobro',/sin envío ni cobro/i.test(dom.mode),dom.mode);
  await page.screenshot({path:path.join(OUT,'d-02-bolsa.png')});
  const key0=s2.lines.find(l=>!l.extras.length).key;
  await page.locator(`[data-order-line-inc="${key0}"]`).click();
  const s3=await st(page);
  await page.locator(`[data-order-remove="${key0}"]`).click();
  const s4=await st(page);
  check('bolsa · «+» suma uno y «Quitar» quita la línea',s3.lines.find(l=>l.key===key0)?.qty===2&&s4.lines.length===1&&s4.subtotal===unit*3,`${s3.count} → ${s4.count}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('Escape cierra la bolsa y deja la ficha abierta',await page.evaluate(()=>!window.RestaurantOrder.state().open&&document.documentElement.dataset.dishDetail==='open'));

  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  const s5=await st(page);
  check('recarga · la bolsa sigue ahí (guardado local, por restaurante)',s5.count===3&&s5.subtotal===unit*3&&/restaurant-order:lumina$/.test(await page.evaluate(()=>window.RestaurantOrder.storageKey())),`${s5.count} · ${s5.subtotal}`);

  /* PRUEBA */
  await page.evaluate(()=>window.RestaurantOrder.open());
  await page.waitForTimeout(450);
  await page.locator('[data-order-name]').fill('Ana');
  await page.locator('[data-order-checkout="simulated"]').click();
  await page.waitForSelector('[data-order-done]:not([hidden])');
  const done=await page.evaluate(()=>({text:document.querySelector('[data-order-done]').textContent,last:window.RestaurantOrder.lastOrder(),
    stored:JSON.parse(localStorage.getItem(window.RestaurantOrder.storageKey())),count:window.RestaurantOrder.state().count}));
  check('PRUEBA · registra el pedido con referencia, vacía la bolsa y dice que no se envía ni se cobra',
    /^P-[0-9A-Z]{4}$/.test(done.last?.ref)&&done.text.includes(done.last.ref)&&/no ha llegado a cocina ni se ha cobrado/i.test(done.text)&&done.count===0&&done.stored.last.ref===done.last.ref&&/Ana/.test(done.last.text),
    `${done.last?.ref} · ${done.count}`);
  await page.screenshot({path:path.join(OUT,'d-03-pedido-de-prueba.png')});
  await page.locator('[data-order-back]').click();

  /* WHATSAPP */
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;C.set(`${k}.output.mode`,'whatsapp');C.set(`${k}.output.whatsapp.phone`,'');C.set('modules.whatsapp.phone','')},KEY);
  await page.waitForTimeout(300);
  await page.evaluate(id=>window.RestaurantOrder.add(id,{qty:1}),id);
  await page.evaluate(()=>window.RestaurantOrder.open());
  await page.waitForTimeout(400);
  const noPhone=await page.evaluate(()=>{const b=document.querySelector('[data-order-checkout]');return {tag:b.tagName,disabled:b.disabled,note:document.querySelector('[data-order-mode-note]').textContent}});
  check('WHATSAPP · sin teléfono no hay envío y la bolsa dice qué falta',noPhone.tag==='BUTTON'&&noPhone.disabled&&/teléfono/i.test(noPhone.note),JSON.stringify(noPhone));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.output.whatsapp.phone`,'+34 600 000 000'),KEY);
  await page.waitForTimeout(300);
  await page.locator('[data-order-name]').fill('Luis');
  const wa=await page.evaluate(()=>{const a=document.querySelector('[data-order-checkout]');return {tag:a.tagName,href:a.href,target:a.target,rel:a.rel}});
  const msg=decodeURIComponent((wa.href.split('?text=')[1]||'').replace(/\+/g,' '));
  const dishName=await page.evaluate(id=>window.RestaurantOrder.dishes().find(d=>d.id===id).name,id);
  check('WHATSAPP · con teléfono: enlace wa.me con el pedido escrito (plato, total y nombre)',
    wa.tag==='A'&&wa.href.startsWith('https://wa.me/34600000000?text=')&&wa.target==='_blank'&&/noopener/.test(wa.rel)&&msg.includes(`1 × ${dishName}`)&&msg.includes(euro(priceOf(exp.price)))&&/Luis/.test(msg),msg.replace(/\n/g,' / '));
  await page.screenshot({path:path.join(OUT,'d-04-whatsapp.png')});
  /* se pulsa sin salir de la página: el motor muestra «WhatsApp abierto» y deja vaciar */
  await page.evaluate(()=>{const a=document.querySelector('[data-order-checkout]');a.addEventListener('click',e=>e.preventDefault());a.click()});
  await page.waitForSelector('[data-order-done]:not([hidden])');
  const sent=await page.evaluate(()=>document.querySelector('[data-order-done]').textContent);
  await page.locator('[data-order-clear]').click();
  check('WHATSAPP · tras abrirlo, la bolsa ofrece vaciarse (y se vacía)',/WhatsApp abierto/.test(sent)&&(await st(page)).count===0,sent.slice(0,60));
  check('WHATSAPP · la página no ha hecho ninguna petición a WhatsApp por su cuenta',external.length===0,external.join(' '));

  /* ENLACE */
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;C.set(`${k}.output.mode`,'link');C.set(`${k}.output.link.url`,'http://pedidos.example.com')},KEY);
  await page.waitForTimeout(300);
  await page.evaluate(id=>window.RestaurantOrder.add(id,{qty:1}),id);
  const http=(await st(page)).checkout;
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.output.link.url`,'https://pedidos.example.com/lumina'),KEY);
  await page.waitForTimeout(300);
  const https=(await st(page)).checkout;
  check('ENLACE · sólo https: con http no hay botón; con https apunta a la página de pedidos',http.disabled&&!http.href&&!https.disabled&&https.href==='https://pedidos.example.com/lumina',`${JSON.stringify(http)} · ${JSON.stringify(https)}`);
  await page.evaluate(()=>window.RestaurantOrder.close());

  /* no disponible / sin precio */
  await openDetail(page,id);
  await page.evaluate(([k,id])=>window.RestaurantStudioConfig.set(`${k}.unavailable`,[id]),[KEY,id]);
  await page.waitForTimeout(400);
  const un=await block(page),s6=await st(page);
  check('no disponible · la ficha lo dice, no hay «Añadir» y sale de la bolsa',un.reason==='unavailable'&&!un.add&&s6.count===0,JSON.stringify(un));
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.unavailable`,[]),KEY);
  const di=await page.evaluate(id=>window.RestaurantStudioConfig.get('dishes').findIndex(d=>d.id===id),id);
  await page.evaluate(([i])=>window.RestaurantStudioConfig.set(`dishes.${i}.price`,'Según mercado'),[di]);
  await page.waitForTimeout(400);
  const ask=await block(page);
  check('sin precio legible · «a consultar», nunca cero',ask.reason==='ask'&&!ask.add,JSON.stringify(ask));
  await page.evaluate(([i,p])=>window.RestaurantStudioConfig.set(`dishes.${i}.price`,p),[di,exp.price]);
  await page.evaluate(k=>{const C=window.RestaurantStudioConfig;C.set(`${k}.output.mode`,'simulated');C.set(`${k}.output.link.url`,'');C.set(`${k}.output.whatsapp.phone`,'')},KEY);
  check('escritorio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------------ 7 · móvil */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=await boot(page);
  const top=await page.evaluate(()=>{const b=document.querySelector('.topbar [data-order-open]'),r=b.getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {w:r.width,inside:r.left>=0&&r.right<=innerWidth&&r.top>=0,hit:!!hit&&b.contains(hit)}});
  check('móvil · el botón «Pedido» se ve y se puede pulsar en la barra',top.w>0&&top.inside&&top.hit,JSON.stringify(top));
  const id=await openDetail(page);
  await page.locator('[data-order-block]').scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(OUT,'m-01-ficha-con-pedido.png')});
  await page.locator('[data-order-block] [data-order-add]').click();
  await page.waitForTimeout(900);
  await page.locator('.ord-bag-detail').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().open);
  await page.waitForTimeout(500);
  const panel=await page.evaluate(()=>{const r=document.querySelector('.ord-panel').getBoundingClientRect();return {w:Math.round(r.width),vw:innerWidth,left:Math.round(r.left)}});
  check('móvil · añadir funciona y la bolsa ocupa la pantalla',(await st(page)).count===1&&panel.w===panel.vw&&panel.left===0,`${id} · ${JSON.stringify(panel)}`);
  await page.screenshot({path:path.join(OUT,'m-02-bolsa.png')});
  check('móvil · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* -------------------------------------------------------------- reduced motion */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{window.__ghosts=0;new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.classList?.contains('ord-ghost'))window.__ghosts++}))).observe(document,{childList:true,subtree:true})});
  const page=await ctx.newPage(),errors=await boot(page);
  await openDetail(page);
  await page.locator('[data-order-block] [data-order-add]').click();
  await page.waitForTimeout(800);
  const r=await page.evaluate(()=>({ghosts:window.__ghosts,count:window.RestaurantOrder.state().count}));
  check('movimiento reducido · sin vuelo, el contador sube igual',r.ghosts===0&&r.count===1,JSON.stringify(r));
  check('movimiento reducido · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------- 3b · variantes de precio (media / entera) */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.waitForSelector('#studio section.ord-s-panel:not([hidden])');
  await page.locator(`#studio [data-ord-path="${KEY}.enabled"]`).check();
  await ready(page);
  /* el estado deja de decir «Sin publicar» aunque el foco siga en la casilla (fallo visto en Preview el 16/12) */
  await page.waitForFunction(()=>/^Publicado/.test(document.querySelector('#studio [data-ord-status]')?.textContent||''),null,{timeout:8000});
  const A=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').filter(d=>d.enabled!==false)[0].id);
  const card=page.locator(`#studio details[data-ord-dish="${A}"]`);
  if(!await card.evaluate(d=>d.open))await card.locator('summary').click();
  await card.locator(`[data-ord-variant-add="${A}"]`).click();
  await page.waitForFunction(([k,id])=>window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id).length===1,[KEY,A]);
  /* el Studio se repinta en el siguiente frame (restaurant:config-applied → rAF): esperar al campo, no sólo a la configuración */
  await card.locator(`[data-ord-variant-label="${A}:0"]`).waitFor({timeout:10000});
  await card.locator(`[data-ord-variant-add="${A}"]`).click();
  await page.waitForFunction(([k,id])=>window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id).length===2,[KEY,A]);
  /* el Studio se repinta en el siguiente frame (restaurant:config-applied → rAF): esperar al campo, no sólo a la configuración */
  await card.locator(`[data-ord-variant-label="${A}:1"]`).waitFor({timeout:10000});
  /* cada cambio repinta el Studio en el siguiente frame: si el repintado sustituye el campo entre «fill» y «change», el valor se pierde.
     Se escribe un campo, se espera a verlo en la configuración y se reintenta (hasta 3 veces) antes de pasar al siguiente. */
  const variantIs=(i,field,value)=>page.waitForFunction(([k,id,i,field,value])=>window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id)[i]?.[field]===value,[KEY,A,i,field,value],{timeout:2500}).then(()=>true,()=>false);
  const commitVariant=async(attr,i,text,field,value)=>{for(let n=0;n<3;n++){const f=card.locator(`[${attr}="${A}:${i}"]`);await f.fill(text);await f.dispatchEvent('change');if(await variantIs(i,field,value))return;}};
  await commitVariant('data-ord-variant-price',0,'12,50','price',12.5);
  await commitVariant('data-ord-variant-label',1,'Entera','label','Entera');
  await commitVariant('data-ord-variant-price',1,'21','price',21);
  await page.waitForFunction(([k,id])=>{const v=window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id);return v[0]?.price===12.5&&v[1]?.label==='Entera'&&v[1]?.price===21},[KEY,A],{timeout:5000}).catch(()=>{});
  const saved=await page.evaluate(([k,id])=>window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id),[KEY,A]);
  check('variantes · Studio: «Añadir variante» dos veces, etiqueta y precio se guardan en la configuración',
    saved.length===2&&saved[0].label==='Media'&&saved[0].price===12.5&&saved[1].label==='Entera'&&saved[1].price===21,JSON.stringify(saved));
  await card.locator(`[data-ord-show="${A}"]`).click();
  await page.waitForFunction(id=>document.documentElement.dataset.dishDetail==='open'&&document.querySelector(`[data-order-block][data-dish="${id}"] [data-order-variant]`),A,{timeout:15000}).catch(()=>{});
  const vb=await page.evaluate(()=>{const b=document.querySelector('[data-order-block]');return b&&{dish:b.dataset.dish,legend:b.querySelector('.ord-variants legend')?.textContent,
    opts:[...b.querySelectorAll('[data-order-variant]')].map(i=>({id:i.value,checked:i.checked,text:i.closest('label').textContent})),total:b.querySelector('[data-order-add]')?.textContent||''}});
  check('variantes · la ficha ofrece las dos con su precio, la primera elegida y el total con su precio',
    vb&&vb.dish===A&&vb.legend===M.DEFAULTS.labels.variant&&vb.opts.length===2&&vb.opts[0].checked&&vb.opts[0].text.includes(euro(12.5))&&vb.opts[1].text.includes(euro(21))&&vb.total.includes(euro(12.5)),JSON.stringify(vb));
  await page.locator('[data-order-block] [data-order-variant]').nth(1).check();
  const t2=await page.evaluate(()=>document.querySelector('[data-order-block] [data-order-add]').textContent);
  check('variantes · elegir «Entera» cambia el total del botón',t2.includes(euro(21)),t2);
  await page.locator('[data-order-block] [data-order-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count>0,null,{timeout:5000}).catch(()=>{});
  const s1=await st(page);
  const ln=s1.lines.find(l=>l.dishId===A);
  check('variantes · «Añadir» lleva ESA variante a la bolsa con su precio',ln&&ln.variant===saved[1].id&&ln.variantLabel==='Entera'&&ln.unit===21&&s1.subtotal===21,JSON.stringify(s1.lines));
  await page.evaluate(()=>window.RestaurantOrder.open());
  await page.waitForFunction(()=>document.querySelector('.ord-drawer.is-open [data-order-line-variant]'),null,{timeout:5000}).catch(()=>{});
  const shown=await page.evaluate(()=>document.querySelector('.ord-drawer [data-order-line-variant]')?.textContent||'');
  check('variantes · la bolsa dice qué variante es',shown==='Entera',shown);
  await page.evaluate(()=>window.RestaurantOrder.close());
  await page.evaluate(()=>window.RestaurantStudioConfig.flush?.());
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  const s2=await st(page);
  check('variantes · recarga: la variante y su precio siguen en la configuración y en la bolsa',
    s2.lines.some(l=>l.dishId===A&&l.variant===saved[1].id&&l.unit===21)&&await page.evaluate(([k,id])=>window.RestaurantOrderModel.rawDishVariants(window.RestaurantStudioConfig.get(`${k}.variants`),id).length===2,[KEY,A]),
    JSON.stringify(s2.lines));
  check('variantes · cero errores',errors.length===0,errors.slice(0,3).join(' | '));
  await ctx.close();
}

/* ----------------------------------------------------------- ráfaga / apagar */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page);
  await page.evaluate(k=>{for(let i=0;i<12;i++)window.RestaurantStudioConfig.set(`${k}.labels.bag`,`Bolsa ${i}`)},KEY);
  await page.waitForTimeout(800);
  const storm=await page.evaluate(()=>({top:document.querySelectorAll('.topbar [data-order-open]').length,drawers:document.querySelectorAll('#order-bag').length,label:document.querySelector('.topbar .ord-bag-label').textContent}));
  check('REGRESIÓN · doce cambios seguidos dejan UN botón y UNA bolsa con el último texto',storm.top===1&&storm.drawers===1&&storm.label==='Bolsa 11',JSON.stringify(storm));
  await openDetail(page);
  await page.evaluate(k=>window.RestaurantStudioConfig.set(`${k}.enabled`,false),KEY);
  await page.waitForTimeout(500);
  const off=await page.evaluate(()=>({nodes:document.querySelectorAll('[data-order-open],#order-bag,[data-order-block],[data-order-live]').length,flag:document.documentElement.dataset.order}));
  check('apagar con la ficha abierta lo retira todo',off.nodes===0&&off.flag==='off',JSON.stringify(off));
  check('ráfaga/apagar · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------- 8 · Studio → página → Preview → recarga */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage(),errors=await boot(page,{enable:false});
  page.on('dialog',d=>d.accept().catch(()=>{}));   // un aviso que llega con el contexto ya cerrado no tumba la prueba
  const NEW='Extra del Studio';
  await page.locator('.studio-open').first().click();
  await page.waitForFunction(()=>document.body.classList.contains('studio-open'),null,{timeout:20000});
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.waitForSelector('#studio section.ord-s-panel:not([hidden])');
  check('Studio · la pestaña «Pedido» existe una sola vez',await page.evaluate(()=>document.querySelectorAll('#studio .studio-nav [data-panel="order"]').length===1));
  await page.locator(`#studio [data-ord-path="${KEY}.enabled"]`).check();
  await ready(page);
  const ids=await page.evaluate(()=>window.RestaurantStudioConfig.get('dishes').filter(d=>d.enabled!==false).map(d=>d.id));
  const [, A, B]=ids;                                         // segundo y tercer plato, sean cuales sean
  const commonBefore=await page.evaluate(k=>(window.RestaurantStudioConfig.get(`${k}.commonExtras`)||[]).length,KEY);
  await page.locator('#studio [data-ord-extra-add="common"]').click();
  await page.waitForFunction(([k,n])=>(window.RestaurantStudioConfig.get(`${k}.commonExtras`)||[]).length===n+1,[KEY,commonBefore]);
  const card=page.locator(`#studio details[data-ord-dish="${B}"]`);
  await card.locator('summary').click();
  const nB=await page.evaluate(([k,id])=>window.RestaurantOrderModel.rawDishExtras(window.RestaurantStudioConfig.get(`${k}.dishExtras`),id).length,[KEY,B]);
  await card.locator(`[data-ord-extra-add="${B}"]`).click();
  await page.waitForFunction(([k,id,n])=>window.RestaurantOrderModel.rawDishExtras(window.RestaurantStudioConfig.get(`${k}.dishExtras`),id).length===n+1,[KEY,B,nB]);
  if(!await card.evaluate(d=>d.open))await card.locator('summary').click();
  await card.locator(`[data-ord-extra-label="${B}:${nB}"]`).fill(NEW);
  await card.locator(`[data-ord-extra-label="${B}:${nB}"]`).dispatchEvent('change');
  await page.waitForFunction(([k,id,t])=>window.RestaurantOrderModel.rawDishExtras(window.RestaurantStudioConfig.get(`${k}.dishExtras`),id).some(x=>x.label===t),[KEY,B,NEW]);
  if(!await card.evaluate(d=>d.open))await card.locator('summary').click();
  await card.locator(`[data-ord-extra-price="${B}:${nB}"]`).fill('4,5');
  await card.locator(`[data-ord-extra-price="${B}:${nB}"]`).dispatchEvent('change');
  await page.waitForFunction(([k,id,t])=>window.RestaurantOrderModel.rawDishExtras(window.RestaurantStudioConfig.get(`${k}.dishExtras`),id).some(x=>x.label===t&&x.price===4.5),[KEY,B,NEW]);
  await page.evaluate(id=>window.RestaurantOrder.add(id),A);
  check('Studio · preparación: el plato disponible entra en la bolsa',(await st(page)).count===1,A);
  await page.locator(`#studio [data-ord-availability="${A}"]`).click();
  await page.waitForFunction(([k,id])=>(window.RestaurantStudioConfig.get(`${k}.unavailable`)||[]).includes(id)&&window.RestaurantOrder.state().count===0,[KEY,A]);
  await page.evaluate(()=>{
    const C=window.RestaurantStudioConfig,current=C.get('modules.cellar')||{};
    C.set('modules.cellar',{...current,enabled:true,wines:[{id:'qa-vino',name:'Vino QA',glass:'6 €',bottle:'24 €'}]});
  });
  const wine='bodega:qa-vino:copa';
  await page.locator(`#studio [data-ord-availability="${wine}"]`).waitFor();
  await page.locator(`#studio [data-ord-availability="${wine}"]`).click();
  await page.waitForFunction(([k,id])=>(window.RestaurantStudioConfig.get(`${k}.unavailable`)||[]).includes(id),[KEY,wine]);
  await page.locator('#studio section.ord-s-panel').screenshot({path:path.join(OUT,'s-01-studio-control.png')});
  check('Studio · un toque retira plato y vino; una cesta abierta se limpia',
    await page.locator(`#studio [data-ord-availability="${A}"][aria-pressed="true"]`).isVisible()
    &&await page.locator(`#studio [data-ord-availability="${wine}"][aria-pressed="true"]`).isVisible(),
    `${A} y ${wine} no disponibles · ${B} + «${NEW}»`);

  await page.locator(`#studio [data-ord-show="${B}"]`).click();
  await page.waitForFunction(id=>!document.body.classList.contains('studio-open')&&document.documentElement.dataset.dishDetail==='open'&&document.querySelector('[data-order-block]')?.dataset.dish===id,B,{timeout:15000}).catch(()=>{});
  const seen=await block(page);
  await page.screenshot({path:path.join(OUT,'s-02-ficha-desde-el-studio.png')});
  check('Studio → página · «Ver la ficha» abre ESE plato con el extra nuevo',seen?.dish===B&&seen.extras.includes(NEW),JSON.stringify(seen));
  await closeDetail(page);

  await page.evaluate(()=>window.RestaurantStudioShell.open());
  const fh=await page.locator('#studio-preview-frame').elementHandle({timeout:20000}).catch(()=>null);
  const fr=fh&&await fh.contentFrame();
  if(fr){
    await fr.waitForFunction(([k,id,t])=>window.RestaurantOrder?.state().mounted&&window.RestaurantOrderModel.rawDishExtras(window.RestaurantStudioConfig.get(`${k}.dishExtras`),id).some(x=>x.label===t),[KEY,B,NEW],{timeout:30000});
    await fr.evaluate(id=>window.RestaurantProductDetail.open(id),B);
    await fr.waitForFunction(id=>document.querySelector('[data-order-block]')?.dataset.dish===id,B,{timeout:15000}).catch(()=>{});
    const pv=await fr.evaluate(()=>({child:document.documentElement.dataset.studioPreview||'',extras:[...document.querySelectorAll('[data-order-extra]')].map(i=>i.closest('label').querySelector('span').textContent)}));
    check('Studio → Preview real · el iframe hijo muestra el extra nuevo en la ficha',pv.child==='child'&&pv.extras.includes(NEW),JSON.stringify(pv));
  }else check('Studio → Preview real · iframe disponible',false);
  await page.evaluate(()=>window.RestaurantStudioShell.close());

  await page.waitForTimeout(1200);
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get,null,{timeout:30000});
  await ready(page);
  await openDetail(page,B);
  const after=await block(page),unA=await page.evaluate(([k,id])=>(window.RestaurantStudioConfig.get(`${k}.unavailable`)||[]).includes(id),[KEY,A]);
  check('recarga · el extra nuevo y el plato no disponible siguen ahí',after?.extras.includes(NEW)&&unA,JSON.stringify(after));
  await closeDetail(page);

  const lumina=await page.evaluate(()=>JSON.stringify({config:window.RestaurantStudioConfig.snapshot()}));
  const luminaFile=path.join(ROOT,'tests','.class32-lumina-export.json');
  fs.writeFileSync(luminaFile,lumina);
  await page.locator('#import-config').setInputFiles(PRESET);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await ready(page);await bagFor(page,PRESET);
  const marea=await page.evaluate(k=>({o:window.RestaurantStudioConfig.get(k),key:window.RestaurantOrder.storageKey(),count:window.RestaurantOrder.state().count}),KEY);
  const mareaFile=JSON.parse(fs.readFileSync(PRESET,'utf8')).config.modules.order;
  check('MAREA · su pedido: salida WhatsApp, sus extras y su bolsa (otra clave, vacía)',
    marea.o.output.mode==='whatsapp'&&JSON.stringify(marea.o.dishExtras)===JSON.stringify(mareaFile.dishExtras)&&/:marea$/.test(marea.key)&&marea.count===0,`${marea.key} · ${Object.keys(marea.o.dishExtras).join(',')}`);
  check('MAREA · nada de LÚMINA (ni el extra nuevo ni el plato no disponible)',!JSON.stringify(marea.o).includes(NEW)&&!(marea.o.unavailable||[]).length);
  const mid=await openDetail(page);
  const mb=await block(page);
  const mexp=[...(mareaFile.commonExtras||[]),...M.rawDishExtras(mareaFile.dishExtras,mid)].map(x=>x.label);
  check('MAREA · la ficha ofrece SUS extras',mb.extras.join('|')===mexp.join('|'),`${mid} · ${mb.extras.join(', ')}`);
  await page.locator('[data-order-block] [data-order-add]').click();
  await page.waitForTimeout(900);
  await page.locator('.ord-bag-detail').click();
  await page.waitForTimeout(500);
  const mc=await page.evaluate(()=>({b:document.querySelector('[data-order-checkout]').disabled,title:document.querySelector('[data-order-title]').textContent,note:document.querySelector('[data-order-mode-note]').textContent}));
  check('MAREA · sin teléfono configurado, el envío por WhatsApp queda bloqueado y lo explica',mc.b&&/MAREA/.test(mc.title)&&/teléfono/i.test(mc.note),JSON.stringify(mc));
  await page.screenshot({path:path.join(OUT,'s-03-marea-bolsa.png')});
  await page.evaluate(()=>window.RestaurantOrder.close());
  await closeDetail(page);

  await page.locator('#import-config').setInputFiles(luminaFile);
  await page.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')!=='MAREA',null,{timeout:15000});
  await ready(page);await bagFor(page,luminaFile);
  const back=await page.evaluate(([k,A,B,t])=>{const o=window.RestaurantStudioConfig.get(k);return {extra:window.RestaurantOrderModel.rawDishExtras(o.dishExtras,B).some(x=>x.label===t),un:(o.unavailable||[]).includes(A),key:window.RestaurantOrder.storageKey()}},[KEY,A,B,NEW]);
  check('LÚMINA reimportada · conserva su extra, su plato no disponible y su propia bolsa',back.extra&&back.un&&/:lumina$/.test(back.key),JSON.stringify(back));
  fs.rmSync(luminaFile,{force:true});
  check('Studio · sin errores de JS',errors.length===0,errors.join(' | '));
  await ctx.close();
}

await browser.close();
if(local)await Promise.race([new Promise(r=>local.server.close(r)),new Promise(r=>setTimeout(r,5000))]);
const passed=checks.filter(x=>x.ok).length;
fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify({passed,total:checks.length,status:passed===checks.length?'PASS':'FAIL',checks},null,2));
console.log(`\n${passed}/${checks.length} ${passed===checks.length?'CLASS32_ORDER_PASS':'CLASS32_ORDER_FAIL'}`);
if(passed!==checks.length)process.exitCode=1;

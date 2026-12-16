/* FS05 · Menú combinado (?tienda=ensayo) — Chromium, datos ficticios.
   node tests/fs05-combo-e2e.mjs · FS05_MODE=local (solo servidor local) · QA_DIR=<fuera de Git> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';

const {server,url}=await startServer(0);
const out=process.env.QA_DIR||'';
const local=process.env.FS05_MODE==='local';
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const shot=async(t,path)=>{try{await t.screenshot({path,timeout:30000})}catch(e){console.log('· captura omitida:',e.message.split('\n')[0])}};
const PRICES={'dish-01':'15','dish-02':'14','dish-03':'3,50','dish-04':'6','dish-05':'3,50','dish-06':'4'};
const OFFER={id:'menu-1',revision:2,name:'Menú del día',baseMinor:1990,groups:[
  {id:'principal',label:'Principal',min:1,max:1,options:[{itemId:'dish-01',deltaMinor:0},{itemId:'dish-02',deltaMinor:0}]},
  {id:'lado',label:'Acompañamiento',min:1,max:1,options:[{itemId:'dish-03',deltaMinor:0},{itemId:'dish-04',deltaMinor:200}]},
  {id:'bebida',label:'Bebida',min:1,max:1,options:[{itemId:'dish-05',deltaMinor:0},{itemId:'dish-06',deltaMinor:0}]}]};

async function boot(ctx,q,{blocks=true}={}){
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/'+q,{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantProductDetail);
  /* CI: en una ejecución el documento se sustituyó justo al arrancar («Execution context was
     destroyed»); se reintenta una vez sobre el documento nuevo */
  /* 16/12: con un solo reintento volvió a fallar en CI (FS05_MODE=local). Hasta tres intentos, y se
     registra la URL de cada navegación inesperada para diagnosticar quién sustituye el documento */
  page.on('framenavigated',f=>{if(f===page.mainFrame())console.log('· navegación inesperada:',f.url())});
  const setup=async fn=>{for(let i=0;;i++){try{return await page.evaluate(fn,[PRICES,OFFER,blocks])}catch(e){
    if(i>=2||!/Execution context was destroyed/.test(e.message))throw e;
    await page.waitForTimeout(400);await page.waitForLoadState('load');await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantProductDetail);
  }}};
  await setup(async([P,O,blocks])=>{
    const C=window.RestaurantStudioConfig;
    const ds=C.get('dishes').map(d=>P[d.id]?{...d,price:P[d.id],enabled:true}:d);
    const patch={dishes:ds,'modules.order.enabled':true,'modules.order.variants':[],'modules.order.unavailable':[],'modules.order.commonExtras':[],
      'modules.order.batch':{enabled:true,items:[{dishId:'dish-05',units:1}]},'modules.composer.combo':{enabled:true,offers:[O]}};
    if(blocks){const B=await import('/commerce/blocks.mjs');patch['modules.storefront.blocks']=B.addBlock(B.starterBlocks(),'combo').map(b=>b.type==='combo'?{...b,visible:true}:b)}
    C.patch(patch,{immediate:true});
  });
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled,null,{timeout:15000});
  return page;
}
const st=p=>p.evaluate(()=>window.RestaurantOrder.state());
const choose=async(D,g,item)=>{await D.locator(`fieldset[data-group="${g}"] input[value="${item}"]`).check()};

try{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await boot(ctx,'?tienda=ensayo');
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.waitForFunction(()=>!!window.RestaurantOrderModel.lineType('combo'));
  const open=page.locator('[data-fs-combo-open="menu-1"]');
  await open.waitFor();
  assert.match(await page.locator('#fs-tienda .fs-combo-offer').innerText(),/Menú del día[\s\S]*Desde 19,90/);
  ok('el bloque «Menú combinado» enseña la oferta vigente');

  /* constructor accesible: diálogo, foco, alternativa textual, total anunciado */
  await open.focus();await page.keyboard.press('Enter');
  const D=page.locator('.fs-combo');
  await D.waitFor();
  assert.equal(await D.getAttribute('role'),'dialog');assert.equal(await D.getAttribute('aria-modal'),'true');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.group),'principal');
  assert.equal(await D.locator('fieldset').count(),3);
  assert.equal(await D.locator('input[type="radio"]').count(),6);
  assert.match(await D.locator('[data-fs-combo-total]').innerText(),/Falta elegir: Principal, Acompañamiento, Bebida/);
  await D.locator('[data-fs-combo-add]').click({force:true});
  assert.equal((await st(page)).count,0);
  ok('constructor accesible: diálogo modal, un grupo por fieldset, falta elegir no añade');

  await choose(D,'principal','dish-01');await choose(D,'lado','dish-04');await choose(D,'bebida','dish-06');
  assert.equal(await D.locator('[data-fs-combo-total]').getAttribute('aria-live'),'polite');
  assert.match(await D.locator('[data-fs-combo-total]').innerText(),/Total: 21,90\s€ · Ahorras 3,10\s€/);
  assert.equal(await D.locator('.fs-tray-item').count(),3);
  await D.locator('[data-fs-combo-inc]').click();
  assert.match(await D.locator('[data-fs-combo-total]').innerText(),/Total: 43,80\s€ · Ahorras 6,20\s€/);
  ok('regla de precio: 21,90 € uno, 43,80 € dos; ahorro solo frente al precio por separado');
  if(out)await shot(page,out+'/fs05-constructor.png');

  await page.keyboard.press('Escape');
  await D.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.fsComboOpen),'menu-1');
  ok('Escape cierra y devuelve el foco al botón');

  /* añadir: menú A ×1 (bebida dish-06) */
  await open.click();await choose(D,'principal','dish-01');await choose(D,'lado','dish-04');await choose(D,'bebida','dish-06');
  await D.locator('[data-fs-combo-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===1);
  let s=await st(page);
  assert.equal(s.lines[0].type,'combo');assert.equal(s.lines[0].unit,21.9);assert.equal(s.subtotal,21.9);
  ok('el menú entra en el pedido como una línea, sin volver a sumar los platos');

  /* bebida agotada: dos menús con dish-05 (queda 1) → sustitución que hay que aceptar */
  await open.click();await choose(D,'principal','dish-02');await choose(D,'lado','dish-03');await choose(D,'bebida','dish-05');
  await D.locator('[data-fs-combo-inc]').click();
  await D.locator('[data-fs-combo-add]').click();
  await D.locator('[data-fs-combo-sub][role="alert"]').waitFor();
  assert.equal((await st(page)).count,1,'no entra medio menú');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.fsComboSwap),'dish-06');
  await page.keyboard.press('Enter');
  assert.equal(await D.locator('fieldset[data-group="bebida"] input[value="dish-06"]').isChecked(),true);
  await D.locator('[data-fs-combo-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===3);
  ok('bebida que no llega: no entra medio menú; se propone sustitución y hay que aceptarla');

  /* dos composiciones distintas no se fusionan; la misma sí suma */
  s=await st(page);
  assert.equal(s.lines.filter(l=>l.type==='combo').length,2);
  await open.click();await choose(D,'principal','dish-01');await choose(D,'lado','dish-04');await choose(D,'bebida','dish-06');
  await D.locator('[data-fs-combo-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===4);
  s=await st(page);
  assert.deepEqual(s.lines.filter(l=>l.type==='combo').map(l=>l.qty).sort(),[2,2]);
  ok('dos composiciones no se fusionan; la misma composición suma unidades');

  /* editar un menú entero desde la bolsa */
  await page.evaluate(()=>window.RestaurantOrder.open());
  const line=page.locator('[data-order-line^="combo:menu-1@2|principal=dish-02"]');
  await line.locator('[data-order-line-edit]').click();
  await D.waitFor();
  assert.equal(await D.locator('fieldset[data-group="principal"] input[value="dish-02"]').isChecked(),true);
  await choose(D,'lado','dish-04');
  assert.match(await D.locator('[data-fs-combo-add]').innerText(),/Guardar cambios/);
  await D.locator('[data-fs-combo-add]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().lines.some(l=>l.key==='combo:menu-1@2|principal=dish-02|lado=dish-04|bebida=dish-06'));
  s=await st(page);
  assert.equal(s.count,4);assert.equal(s.lines.filter(l=>l.type==='combo').length,2);
  ok('«Cambiar menú» edita el conjunto entero sin duplicarlo');
  if(out)await shot(page,out+'/fs05-bolsa.png');

  /* lo vendido descuenta por componente (y la hornada ve los menús) */
  const b5=await page.evaluate(()=>window.RestaurantOrder.batch('dish-05'));
  assert.equal(b5.inBag,0,'ningún menú lleva ya dish-05');
  assert.equal(await page.evaluate(()=>window.RestaurantOrderModel.consumes({type:'combo',choices:[{itemId:'a'},{itemId:'a'},{itemId:'b'}],qty:2}).find(x=>x.dishId==='a').qty),4);
  ok('cada componente cuenta para existencias, también las unidades repetidas');

  /* quitar el conjunto de una vez */
  await page.locator('[data-order-line^="combo:menu-1@2|principal=dish-02"] [data-order-remove]').click();
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===2);
  ok('«Quitar» retira el menú entero');

  /* un componente deja de poder pedirse → el menú sale entero */
  await page.evaluate(()=>{const C=window.RestaurantStudioConfig;C.patch({dishes:C.get('dishes').map(d=>d.id==='dish-04'?{...d,enabled:false}:d)},{immediate:true})});
  await page.waitForFunction(()=>window.RestaurantOrder.state().count===0,null,{timeout:15000});
  ok('si un plato del menú deja de poder pedirse, el menú sale entero (nunca medio)');
  await ctx.close();

  /* fuera del ensayo: una bolsa con menú no se descarta (no hay adaptador) */
  const ctx2=await browser.newContext({viewport:{width:1280,height:900}});
  if(local)await ctx2.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const line0={type:'combo',v:1,key:'combo:menu-1@2|principal=dish-01|lado=dish-04|bebida=dish-06',offerId:'menu-1',revision:2,qty:1,
    choices:[{groupId:'principal',itemId:'dish-01'},{groupId:'lado',itemId:'dish-04'},{groupId:'bebida',itemId:'dish-06'}]};
  await ctx2.addInitScript(l=>{if(!sessionStorage.getItem('fs05-seeded')){sessionStorage.setItem('fs05-seeded','1');localStorage.setItem('restaurant-order:lumina',JSON.stringify({bag:[l,{key:'dish-02',dishId:'dish-02',extras:[],qty:1}],last:null}))}},line0);
  const p2=await boot(ctx2,'',{blocks:false});
  await p2.waitForFunction(()=>window.RestaurantOrder.state().mounted);
  const bag=await p2.evaluate(()=>window.RestaurantOrder.bag());
  assert.equal(bag.some(l=>l.type==='combo'),true,'la línea de menú se conserva');
  const s2=await st(p2);
  assert.equal(s2.count,1);assert.equal(s2.subtotal,14);
  assert.equal(await p2.locator('[data-fs-combo-open]').count(),0);
  ok('sin ?tienda=ensayo: el pedido de siempre; una línea de menú guardada se conserva sin cobrarse');
  await ctx2.close();

  assert.deepEqual(errors,[]);
  ok('sin errores de consola');
  console.log(`PASS FS05 · menú combinado e2e (${local?'recursos locales':'con red'}) · ${n}/${n}`);
}finally{await browser.close();server.close()}

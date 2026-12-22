/* M13 · editor de plantillas en el Studio real (panel Pedido, ?tienda=ensayo) — Chromium 390 y 1280 px, datos ficticios.
   Dormido: fuera de localhost decide el servidor («configurador-status»); aquí se simula su respuesta.
   Recorrido de un local sin ayuda técnica: plantilla nueva → errores en español → pasos, opciones, alérgenos,
   «no combina con» y sugerencia → guardar → la tienda de ensayo la pone en la bolsa con su precio.
     node tests/m13-editor-e2e.mjs · QA_DIR=<capturas, opcional> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {startServer} from './static-server.mjs';
import * as K from '../commerce/configurator.mjs';

const {server,url:local}=await startServer(0);
const url=local.replace(/\/\/(127\.0\.0\.1|localhost)/,'//ensayo.test');
const out=process.env.QA_DIR||'';if(out)mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())})};

async function studio(viewport,{serverOn=true,path='/?tienda=ensayo',calls=[]}={}){
  const ctx=await browser.newContext({viewport});
  await ctx.route('**/*',async r=>{
    const u=r.request().url();
    if(u.startsWith(url+'/api/quotes')&&r.request().method()==='POST'){
      const b=JSON.parse(r.request().postData()||'{}');calls.push(b.action);
      return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:b.action==='configurador-status'?serverOn:false})});
    }
    return u.startsWith(url)?r.continue():r.abort();
  });
  const page=await ctx.newPage();watch(page);page.setDefaultTimeout(9000);
  await page.goto(url+path,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  if(path.includes('tienda=ensayo'))await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready',null,{timeout:20000});
  await page.evaluate(()=>{const c=window.RestaurantStudioConfig;c.patch({'brand.name':'Local Editor','modules.order.enabled':true,'modules.configurator':{enabled:false,templates:[]}},{immediate:true})});
  await page.evaluate(()=>document.querySelector('.studio-open').click());
  await page.waitForSelector('#studio .studio-nav [data-panel="order"]',{timeout:20000});
  await page.locator('#studio .studio-nav [data-panel="order"]').click();
  await page.waitForTimeout(1200);
  return {ctx,page,B:page.locator('.fs-m13-admin')};
}
const cfg=p=>p.evaluate(()=>window.RestaurantStudioConfig.get('modules.configurator'));

try{
  {
    const {ctx,page,B}=await studio({width:1280,height:900},{serverOn:false});
    assert.equal(await B.count(),0);await ctx.close();
    ok('dormido: fuera de localhost, si el servidor dice que no, el editor no aparece');
  }
  /* Muse 23/12 00:10: la entrada en el Studio no depende de ?tienda=ensayo (como M04) */
  {
    const calls=[];const {ctx,page,B}=await studio({width:1280,height:900},{serverOn:false,path:'/',calls});
    assert.equal(await B.count(),0);assert.equal(calls.filter(a=>a==='configurador-status').length,1);
    assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/configurator-studio|configurador-demo/.test(r.name))),false,'apagado no se descarga el editor');
    await ctx.close();
  }
  {
    const calls=[];const {ctx,page,B}=await studio({width:390,height:844},{path:'/',calls});
    await B.waitFor({timeout:20000});
    assert.equal(await page.evaluate(()=>new URLSearchParams(location.search).get('tienda')),null);
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.storefront||''),'','sin la tienda de ensayo');
    await B.locator('[data-m13-demo]').click();await B.locator('[data-m13-save]').click();
    assert.match(await B.locator('[role=status]').innerText(),/«Monta tu pasta» guardada \(revisión 1\)/);
    assert.equal((await cfg(page)).templates[0].id,'monta-tu-pasta');
    if(out){await B.scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/m13-editor-studio-normal-390.png`})}
    await ctx.close();
    ok('Studio normal, sin ?tienda=ensayo: apagado ni se descarga; encendido aparece en Pedido y guarda en el borrador');
  }
  for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
    const w=viewport.width;
    const {ctx,page,B}=await studio(viewport);
    await B.waitFor({timeout:20000});
    await B.locator('[data-m13-new]').click();
    await B.locator('[data-m13-save]').click();
    assert.match(await B.locator('[data-m13-errors]').innerText(),/En «Base», la opción 1 no tiene nombre\./);
    assert.equal((await cfg(page)).templates.length,0,'con errores no se guarda nada');
    ok(`${w}px · plantilla nueva: «Guardar» dice en español qué falta y no guarda`);

    await B.getByLabel('Nombre del plato',{exact:true}).fill('Monta tu bowl');
    const fill=async(label,v)=>{const i=B.getByLabel(label,{exact:true});await i.fill(v);await i.press('Tab')};
    await fill('Precio base del plato','8');
    await fill('Paso 1, opción 1 · nombre','Arroz');
    assert.equal(await B.locator('[data-m13-errors] li').count(),0,'el error arreglado deja de verse al momento');
    assert.match(await B.locator('[role=status]').innerText(),/Ya se puede guardar/);
    await B.locator('[data-m13-add-option]').first().click();
    await fill('Paso 1, opción 2 · nombre','Quinoa');
    await fill('Paso 1, opción 2 · suplemento','1,50');
    await B.locator('[data-m13-add-step]').click();
    await fill('Paso 2 · nombre','Proteína');
    await fill('Paso 2, opción 1 · nombre','Salmón');
    await fill('Paso 2, opción 1 · suplemento','3');
    /* alérgenos del salmón: pescado, confirmados por el local */
    const sal=B.locator('.fs-m13-step').nth(1).locator('.fs-m13-option').first();
    await sal.locator('details.fs-m13-allergens summary').click();
    await B.getByLabel('Paso 2, opción 1 · Pescado',{exact:true}).check();
    await B.getByLabel('Paso 2, opción 1 · alérgenos confirmados por el local',{exact:true}).check();
    await B.locator('[data-m13-sug-on]').check();
    await fill('Sugerencia · nombre','Agua con gas');
    await fill('Sugerencia · precio','2');
    assert.match(await B.locator('[data-m13-preview]').innerText(),/desde 11,00\s€.*Pescado.*Alérgenos sin confirmar en: Arroz, Quinoa, Agua con gas.*Cambios sin guardar/s);
    if(out){/* el editor vive en el panel del Studio, con su propio scroll: capturas de la pantalla visible */
      await B.locator('.fs-m13-step').nth(1).scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/m13-editor-paso-${w}.png`});
      await B.locator('[data-m13-preview]').scrollIntoViewIfNeeded();await page.screenshot({path:`${out}/m13-editor-resumen-${w}.png`})}
    await B.locator('[data-m13-save]').click();
    assert.match(await B.locator('[role=status]').innerText(),/«Monta tu bowl» guardada \(revisión 1\)/);
    let c=await cfg(page);assert.equal(c.enabled,true);
    const t=c.templates[0];
    assert.deepEqual(t.steps.map(s=>[s.id,s.min,s.max,s.options.map(o=>[o.id,o.deltaMinor])]),[['base',1,1,[['arroz',0],['quinoa',150]]],['proteina',1,1,[['salmon',300]]]]);
    assert.deepEqual(t.steps[1].options[0].allergens,['pescado']);assert.equal(t.steps[1].options[0].confirmed,true);
    assert.equal(t.suggestion.label,'Agua con gas');assert.equal(t.suggestion.deltaMinor,200);
    ok(`${w}px · pasos, opciones, suplementos, alérgenos y sugerencia sin JSON; ids desde el texto`);

    /* «no combina con» y un cambio de precio: revisión 2; el id del salmón no cambia aunque se renombre */
    const quinoa=B.locator('.fs-m13-step').first().locator('.fs-m13-option').nth(1);
    await quinoa.locator('details.fs-m13-excludes summary').click();
    await B.getByLabel('Paso 1, opción 2 · no combina con Salmón',{exact:true}).check();
    await B.getByLabel('Paso 2, opción 1 · nombre',{exact:true}).fill('Salmón ahumado');
    await B.locator('[data-m13-save]').click();
    c=await cfg(page);const t2=K.normalizeTemplate(c.templates[0]);
    assert.equal(t2.revision,2);assert.equal(t2.steps[1].options[0].id,'salmon');assert.equal(t2.steps[1].options[0].label,'Salmón ahumado');
    assert.deepEqual(K.available(t2,[{stepId:'base',optionId:'quinoa'}],'proteina'),[]);
    ok(`${w}px · «no combina con» en los dos sentidos; renombrar no cambia el id; guardar sube la revisión`);

    /* la tienda de ensayo lee la plantilla guardada: la bolsa la cobra con su precio */
    await page.waitForFunction(()=>!!window.RestaurantOrderModel?.lineType?.('config'));
    const line=K.configLine(t2,[{stepId:'base',optionId:'arroz'},{stepId:'proteina',optionId:'salmon'}],1,true);
    assert.equal(await page.evaluate(l=>window.RestaurantOrder.addLine(l),line),true);
    const s=await page.evaluate(()=>window.RestaurantOrder.state());
    assert.equal(s.lines.find(l=>l.type==='config').unit,13);
    ok(`${w}px · la bolsa de la tienda de ensayo usa la plantilla guardada (8 + 3 + 2 = 13 €)`);

    /* quitar: pide confirmación con una segunda pulsación */
    await B.locator('[data-m13-remove]').click();assert.equal((await cfg(page)).templates.length,1);
    await B.locator('[data-m13-remove]').click();
    c=await cfg(page);assert.equal(c.templates.length,0);assert.equal(c.enabled,false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    ok(`${w}px · quitar una plantilla pide una segunda pulsación; sin desborde`);
    await ctx.close();
  }
  assert.deepEqual(errors,[]);ok('sin errores en la consola');
}finally{await browser.close();server.close()}
console.log(`m13-editor-e2e: ${n}/${n} PASS`);

/* M13 · segundo tramo (22/12): el plato montado en la bolsa real de la carta (?tienda=ensayo) — Chromium, datos ficticios.
   El adaptador 'config' se registra con los menús; precio y líneas de cocina salen de la plantilla publicada;
   si la plantilla cambia o se agota una opción, la línea se rehace o sale entera. node tests/m13-bolsa-e2e.mjs */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
import {PASTA_DEMO} from '../configurador-demo.mjs';
import * as K from '../commerce/configurator.mjs';

const {server,url}=await startServer(0);
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};
const errors=[];
const T=K.normalizeTemplate(PASTA_DEMO);
const LINE=K.configLine(T,[{stepId:'base',optionId:'rigatoni'},{stepId:'salsa',optionId:'carbonara'},{stepId:'extras',optionId:'parmesano'}],1,true);

try{
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.fallback():r.abort());
  const page=await ctx.newPage();page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|net::ERR_/.test(m.text()))errors.push(m.text())});
  await page.goto(url+'/?tienda=ensayo',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig&&window.RestaurantProductDetail);
  await page.evaluate(([tpl])=>{const C=window.RestaurantStudioConfig;
    C.patch({'modules.order.enabled':true,'modules.order.unavailable':[],'modules.configurator':{enabled:true,templates:[tpl]}},{immediate:true})},[PASTA_DEMO]);
  await page.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled,null,{timeout:15000});
  await page.waitForFunction(()=>document.documentElement.dataset.storefront==='ready');
  await page.waitForFunction(()=>!!window.RestaurantOrderModel.lineType('config'));
  ok('la carta de ensayo registra el tipo de línea «config» junto a los menús');

  assert.equal(await page.evaluate(l=>window.RestaurantOrder.addLine({...l,unit:0.01}),LINE),true);
  let s=await page.evaluate(()=>window.RestaurantOrder.state());
  const line=s.lines.find(l=>l.type==='config');
  assert.ok(line,JSON.stringify(s.lines));
  assert.equal(line.unit,15.5);assert.equal(line.name,'Monta tu pasta');assert.equal(line.templateId,'monta-tu-pasta');
  assert.deepEqual(line.picks.map(p=>p.optionId),['rigatoni','carbonara','parmesano']);
  assert.equal(s.subtotal,15.5);
  ok('el plato montado entra con el precio de la plantilla (15,50 €), no con el que trae la línea');

  await page.evaluate(l=>window.RestaurantOrder.addLine(l),LINE);
  s=await page.evaluate(()=>window.RestaurantOrder.state());
  assert.equal(s.lines.filter(l=>l.type==='config').length,1);assert.equal(s.count,2);
  ok('la misma elección suma cantidad en una sola línea');

  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem(window.RestaurantOrder.storageKey())).bag);
  assert.equal(stored.find(l=>l.type==='config').key,LINE.key);assert.equal('unit' in stored.find(l=>l.type==='config'),false);
  ok('la bolsa guardada lleva elecciones y clave, nunca un precio');

  /* ensayo en Preview (22/12): la línea enseñaba «Cambiar menú», que en un plato montado no hacía nada */
  await page.evaluate(()=>window.RestaurantOrder.open());
  const row=page.locator(`[data-order-line="${LINE.key}"]`);await row.waitFor();
  const ui={edit:await row.locator('[data-order-line-edit]').count()>0,text:await row.innerText()};
  assert.equal(ui.edit,false);assert.match(ui.text,/Salsa: Carbonara/);assert.match(ui.text,/Alérgenos: Gluten, Huevos, Lácteos/);
  ok('en la bolsa se leen pasos y alérgenos, y no aparece «Cambiar menú» (eso es de los menús)');

  /* el local agota la carbonara: la línea sale entera de la bolsa */
  await page.evaluate(([tpl])=>{const t=structuredClone(tpl);t.steps[1].options[1].soldOut=true;
    window.RestaurantStudioConfig.patch({'modules.configurator':{enabled:true,templates:[t]}},{immediate:true})},[PASTA_DEMO]);
  await page.waitForFunction(()=>!window.RestaurantOrder.state().lines.some(l=>l.type==='config'),null,{timeout:8000});
  ok('si se agota una opción elegida, el plato sale entero de la bolsa');

  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  ok('390 px sin desborde y sin errores en la consola');
}finally{await browser.close();server.close()}
console.log(`m13-bolsa-e2e: ${n}/${n} PASS`);

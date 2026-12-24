/* Ensayo 22/12 · M13 segundo tramo (#311) en una Preview con CONFIGURADOR_TEST encendido SOLO en la rama
   ensayo/m13-tramo2-22-12 (nunca en Producción), contra una carta FICTICIA publicada en el sandbox.
   Recorre: configurador con local → bolsa real de la carta → presupuesto del servidor. No confirma, no crea
   pedidos y no cobra nada. Los presupuestos que deja se borran al terminar (ver docs).
     node tests/ensayo-m13-tramo2-preview.mjs "<url con _vercel_share>" <restaurantId> · QA_DIR=<capturas> */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';

const [share,rid]=process.argv.slice(2);
if(!share||!rid){console.error('uso: node tests/ensayo-m13-tramo2-preview.mjs <url con _vercel_share> <restaurantId>');process.exit(2)}
const out=process.env.QA_DIR||'output/ensayo-m13-tramo2';mkdirSync(out,{recursive:true});
const origin=new URL(share).origin;
const browser=await chromium.launch();
let n=0;const ok=name=>{n++;console.log('PASS',name)};const log={origin,quotes:[]};
async function open(path,{width=390,height=844}={}){
  const ctx=await browser.newContext({viewport:{width,height}});const p=await ctx.newPage();p.setDefaultTimeout(30000);
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(share,{waitUntil:'domcontentloaded'});await p.goto(origin+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
  return {ctx,p,errs};
}
const api=(p,body)=>p.evaluate(async b=>{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  return {status:r.status,body:await r.json().catch(()=>null)}},body);
const total=async p=>(await p.locator('[data-total]').innerText()).replace(/\s/g,' ');
const PICK=async p=>{
  await p.locator('[data-option=rigatoni] input').check();await p.locator('[data-option=carbonara] input').check();
  await p.locator('[data-option=parmesano] input').check();await p.locator('[data-suggestion-check]').check();
};
try{
  {
    const {ctx,p,errs}=await open('/configurador.html');
    log.status=await api(p,{restaurantId:'00000000-0000-4000-8000-000000000000',action:'configurador-status'});
    assert.equal(log.status.body?.enabled,true,'CONFIGURADOR_TEST encendido en esta Preview');
    assert.deepEqual(errs,[]);await ctx.close();
    ok('interruptor real encendido en esta rama');
  }
  for(const width of [390,1280]){
    const {ctx,p,errs}=await open(`/configurador.html?configurador=ensayo&restaurantSite=${rid}`,{width,height:width<500?844:900});
    await p.locator('fieldset[data-step]').first().waitFor();
    assert.equal(await p.locator('h1').innerText(),'Monta tu pasta');
    assert.match(await p.locator('.tag').innerText(),/pedido de prueba/i);
    await PICK(p);assert.equal(await total(p),'15,50 €');
    await p.screenshot({path:`${out}/configurador-local-${width}.png`,fullPage:true});
    const nav=p.waitForURL(u=>u.pathname==='/'&&u.searchParams.get('restaurantSite')===rid&&u.searchParams.get('tienda')==='ensayo',{timeout:20000});
    await p.locator('[data-add]').click();await nav;
    await p.waitForFunction(()=>window.RestaurantOrder?.state?.().enabled,null,{timeout:30000});
    await p.waitForFunction(()=>!!window.RestaurantOrderModel?.lineType?.('config'),null,{timeout:30000});
    await p.waitForFunction(()=>window.RestaurantOrder.state().lines.some(l=>l.type==='config'),null,{timeout:15000});
    const s=await p.evaluate(()=>window.RestaurantOrder.state());
    const line=s.lines.find(l=>l.type==='config');log['bag'+width]={unit:line.unit,name:line.name,count:s.count,subtotal:s.subtotal};
    assert.equal(line.unit,15.5);assert.equal(line.name,'Monta tu pasta');
    assert.deepEqual(line.picks.map(x=>x.optionId),['rigatoni','carbonara','parmesano']);assert.equal(line.suggestion,true);
    const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem(window.RestaurantOrder.storageKey())).bag.find(l=>l.type==='config'));
    assert.equal('unit' in stored||'unitMinor' in stored,false);
    /* la bolsa abierta: pasos y alérgenos a la vista y sin «Cambiar menú» (eso es de los menús; fallo del primer pase) */
    await p.evaluate(()=>window.RestaurantOrder.open());await p.waitForTimeout(800);
    const row=p.locator(`[data-order-line="${stored.key}"]`);await row.waitFor();
    assert.equal(await row.locator('[data-order-line-edit]').count(),0,'sin «Cambiar menú» en un plato montado');
    assert.match(await row.innerText(),/Alérgenos: Gluten, Huevos, Lácteos/);
    await p.screenshot({path:`${out}/carta-bolsa-${width}.png`});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errs,[],errs.join('\n'));
    ok(`${width}px · configurador con la plantilla publicada → bolsa real de la carta a 15,50 €, sin precio guardado`);

    if(width===390){
      /* el servidor recalcula: la línea viaja sin precio; un precio inventado se ignora */
      const lines=[{kind:'config',id:stored.templateId,qty:2,picks:stored.picks,suggestion:true,unitMinor:1,priceMinor:1}];
      const q=await api(p,{restaurantId:rid,action:'create',mode:'pickup',lines,contact:{name:'Cliente ficticio',phone:'600000000'}});
      assert.equal(q.status,201,JSON.stringify(q.body));log.quotes.push(q.body.quote.id);
      const c=q.body.quote.lines.find(l=>l.kind==='config');log.quote={unitMinor:c.unitMinor,totalMinor:c.totalMinor,itemsMinor:q.body.quote.breakdown.itemsMinor,detail:c.detail,allergens:c.allergens};
      assert.equal(c.unitMinor,1550);assert.equal(c.totalMinor,3100);
      assert.ok(c.detail.includes('Salsa: Carbonara'));assert.deepEqual(c.allergens.list,['gluten','huevos','lacteos']);
      ok('servidor de la Preview: recalcula 1550 × 2 con la plantilla publicada e ignora el precio que manda el navegador');
      const bad=await api(p,{restaurantId:rid,action:'create',mode:'pickup',contact:{name:'Cliente ficticio',phone:'600000000'},
        lines:[{kind:'config',id:stored.templateId,qty:1,picks:[{stepId:'base',optionId:'sin-gluten'},{stepId:'salsa',optionId:'carbonara'}]}]});
      assert.equal(bad.status,422);assert.equal(bad.body.reason,'not-orderable');
      ok('servidor de la Preview: una combinación prohibida (sin gluten + carbonara) se rechaza con 422');
    }
    await ctx.close();
  }
}finally{await browser.close();writeFileSync(`${out}/registro.json`,JSON.stringify(log,null,2))}
console.log(`ensayo M13 tramo 2: ${n}/${n} PASS · presupuestos creados: ${log.quotes.length}`);

/* M13 · página de ensayo «Monta tu plato» en Chromium (390 y 1280 px). node tests/m13-configurador-ui.mjs
   Interruptor: ?configurador=ensayo; fuera de localhost decide el servidor (configurador-status). */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {startServer} from './static-server.mjs';

const {server,port}=await startServer(0);
const browser=await chromium.launch({args:['--host-resolver-rules=MAP ensayo.test 127.0.0.1']});
let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
async function open(path,{width=390,height=844,host='127.0.0.1',serverOn=false}={}){
  const p=await browser.newPage({viewport:{width,height}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.route('**/api/quotes',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,enabled:serverOn})}));
  await p.goto(`http://${host}:${port}${path}`);await p.waitForTimeout(300);return {p,errs};
}
const total=async p=>(await p.locator('[data-total]').innerText()).replace(/\s/g,' ');

try{
  await ok('apagada sin ?configurador=ensayo, y fuera de localhost si el servidor dice que no',async()=>{
    const a=await open('/configurador.html');assert.equal(await a.p.evaluate(()=>document.documentElement.dataset.ensayo),'off');
    assert.equal(await a.p.locator('fieldset').count(),0);
    const b=await open('/configurador.html?configurador=ensayo',{host:'ensayo.test',serverOn:false});
    assert.equal(await b.p.evaluate(()=>document.documentElement.dataset.ensayo),'off');assert.equal(await b.p.locator('fieldset').count(),0);
    const c=await open('/configurador.html?configurador=ensayo',{host:'ensayo.test',serverOn:true});
    assert.equal(await c.p.locator('fieldset[data-step]').count(),3);
    for(const x of [a,b,c]){assert.deepEqual(x.errs,[]);await x.p.close()}
  });

  for(const width of [390,1280])await ok(`${width}px · precio y alérgenos en vivo, combinación prohibida, sugerencia única y línea para cocina`,async()=>{
    const {p,errs}=await open('/configurador.html?configurador=ensayo',{width,height:width<500?844:900});
    assert.equal(await total(p),'9,00 €');
    assert.match(await p.locator('.allergens').innerText(),/Gluten/);
    await p.locator('[data-option=carbonara] input').check();
    assert.equal(await total(p),'11,00 €');
    assert.match(await p.locator('.allergens').innerText(),/Gluten, Huevos, Lácteos/);
    /* la pasta sin gluten no combina con la carbonara: no se puede elegir */
    assert.equal(await p.locator('[data-option=sin-gluten] input').isDisabled(),true);
    assert.match(await p.locator('[data-option=sin-gluten]').innerText(),/No combina/);
    await p.locator('[data-option=parmesano] input').check();assert.equal(await total(p),'12,50 €');
    /* extra con alérgeno sin confirmar: el conjunto avisa, nunca dice «sin alérgenos» */
    await p.locator('[data-option=pesto] input').check();
    assert.equal(await p.locator('.allergens').getAttribute('data-status'),'pending');
    assert.match(await p.locator('.allergens').innerText(),/Pendiente de confirmar por el local: Pesto de la casa/);
    await p.locator('[data-option=tomate] input').check();
    await p.locator('[data-suggestion-check]').check();assert.equal(await total(p),'13,00 €');
    await p.locator('[data-add]').click();
    const ticket=await p.locator('[data-ticket] .ticket').innerText();
    assert.match(ticket,/^1 × Monta tu pasta\nPasta: Espaguetis\nSalsa: Tomate y albahaca\nExtras: Parmesano\nAcompañamiento: Limonada de la casa\nAlérgenos: Gluten, Lácteos$/);
    assert.equal(await p.locator('[data-suggestion]').count(),0,'la sugerencia no se repite');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await p.screenshot({path:`output/m13-configurador-${width}.png`,fullPage:true});
    assert.deepEqual(errs,[]);await p.close();
  });

  await ok('un máximo de 3 extras: el cuarto no se puede marcar',async()=>{
    const {p,errs}=await open('/configurador.html?configurador=ensayo');
    for(const o of ['albahaca','parmesano','guindilla'])await p.locator(`[data-option=${o}] input`).check();
    assert.equal(await p.locator('[data-option=bacon] input').isDisabled(),true);
    assert.equal(await total(p),'12,00 €');assert.deepEqual(errs,[]);await p.close();
  });
}finally{await browser.close();server.close()}
console.log(`m13-configurador-ui: ${n}/${n} PASS`);

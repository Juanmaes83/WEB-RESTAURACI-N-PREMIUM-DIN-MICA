import {pw,url,br,fin} from '../red/base.mjs';
for(const orden of [false,true]){
const c=await br.newContext({viewport:{width:1440,height:900}}),p=await c.newPage();
await p.route('**/api/quotes',r=>{const a=(r.request().postDataJSON()||{}).action||'';r.fulfill({json:!orden?{ok:true,enabled:false}:a==='studio-orden-status'?{ok:true,enabled:true,menu:'zonas'}:{ok:true,enabled:/-status$/.test(a),services:[]}})});
await p.goto(url.replace(/127\.0\.0\.1|localhost/,'pr.test'));await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&!!document.getElementById('undo-btn')?.onclick);await p.waitForTimeout(3000);
await p.evaluate(()=>document.querySelector('.studio-open').click());await p.waitForTimeout(3000);
const k=await p.evaluate(()=>document.querySelector('[data-path="modules.location.title"]')?.closest('.studio-panel')?.dataset.panel);
await p.evaluate(k=>document.querySelector(`#studio .studio-nav [data-panel="${k||'modules'}"]`)?.click(),k);await p.waitForTimeout(1500);
const f=p.locator('[data-path="modules.location.title"]').first();console.log(orden,k,await f.count());await f.scrollIntoViewIfNeeded({timeout:5000});await f.click();await p.keyboard.press('Control+A');await p.keyboard.type('hola');
console.log(await f.inputValue(),await p.evaluate(()=>[RestaurantStudioConfig.get('modules.location.title'),document.activeElement.outerHTML.slice(0,90)]));await c.close()}
await fin();

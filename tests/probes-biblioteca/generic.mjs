// uso: node generic.mjs spec.json prefijo · spec: {sets:{ruta:valor}, ready:"js", selector:"#id", steps:[{click?:sel, js?:"...", wait?:ms, shot:"nombre"}]}
import {chromium} from '/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/node_modules/playwright/index.mjs';
import {startServer} from '/tmp/claude-0/s/783702363390/scratchpad/wt-bib/tests/static-server.mjs';
import fs from 'node:fs';
const [,,specFile,out]=process.argv;const spec=JSON.parse(fs.readFileSync(specFile,'utf8'));
const {server,url}=await startServer(0);const browser=await chromium.launch();
for(const [w,h] of (spec.viewports||[[1440,900],[390,844]])){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push(m.text())});
  await page.goto(url+'/',{waitUntil:'load'});await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(s=>{const C=window.RestaurantStudioConfig;for(const [k,v] of Object.entries(s))C.set(k,v)},spec.sets);
  if(spec.ready)await page.waitForFunction(spec.ready,null,{timeout:20000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1200);
  await page.locator(spec.selector).scrollIntoViewIfNeeded();await page.waitForTimeout(900);
  for(const st of spec.steps){
    if(st.click)await page.locator(st.click).first().click();
    if(st.js)await page.evaluate(st.js);
    if(st.hover){const b=await page.locator(st.hover.sel).first().boundingBox();await page.mouse.move(b.x+b.width*st.hover.x,b.y+b.height*st.hover.y,{steps:8})}
    await page.waitForTimeout(st.wait??900);
    if(st.shot){const el=page.locator(spec.selector);await el.screenshot({path:`${out}-${w}-${st.shot}.png`})}
  }
  console.log(w,'errores',errs);await ctx.close();
}
await browser.close();server.close();

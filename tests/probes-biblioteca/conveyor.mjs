// uso: node probes/conveyor.mjs items.json salida-prefijo
import {chromium} from '/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/node_modules/playwright/index.mjs';
import {startServer} from '/tmp/claude-0/s/783702363390/scratchpad/wt-bib/tests/static-server.mjs';
import fs from 'node:fs';
const [,,itemsFile,out]=process.argv;
const cfg=JSON.parse(fs.readFileSync(itemsFile,'utf8'));
const {server,url}=await startServer(0);
const browser=await chromium.launch();
for(const [w,h] of [[1440,900],[390,844]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});
  const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(url+'/',{waitUntil:'load'});
  await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await page.evaluate(c=>{const C=window.RestaurantStudioConfig;for(const [k,v] of Object.entries(c))C.set('modules.conveyor.'+k,v);C.set('modules.conveyor.enabled',true)},cfg);
  await page.waitForFunction(()=>document.documentElement.dataset.conveyor==='ready'&&window.RestaurantConveyor?.state().mounted,null,{timeout:20000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1500);
  for(const i of [0,2]){
    await page.evaluate(i=>scrollTo({top:window.RestaurantConveyor.scrollYFor(window.RestaurantConveyorModel.restAt(i,window.RestaurantConveyor.state().count)),behavior:'instant'}),i);
    await page.waitForTimeout(1600);
    await page.screenshot({path:`${out}-${w}-${i}.png`});
  }
  console.log(w,'errores',errs);
  await ctx.close();
}
await browser.close();server.close();

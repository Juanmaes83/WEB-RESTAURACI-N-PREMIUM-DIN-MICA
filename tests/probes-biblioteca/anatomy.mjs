import {chromium} from '/home/user/WEB-RESTAURACI-N-PREMIUM-DIN-MICA/node_modules/playwright/index.mjs';
import {startServer} from '/tmp/claude-0/s/783702363390/scratchpad/wt-bib/tests/static-server.mjs';
const out=process.argv[2];const ID=process.argv[3]||'club-sandwich';
const {server,url}=await startServer(0);const browser=await chromium.launch();
for(const [w,h] of [[1440,900],[390,844]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h}});const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await page.goto(url+'/',{waitUntil:'load'});await page.waitForFunction(()=>window.RestaurantStudioConfig?.get);await page.evaluate(()=>window.RestaurantStudioConfig.set('anatomy.enabled',true));await page.waitForFunction(()=>window.RestaurantMedia?.map&&window.RestaurantAnatomyModel,null,{timeout:30000});
  await page.evaluate(async ID=>{
    const man=await (await fetch('assets/anatomy/layers-manifest.json')).json();const d=man.dishes.find(x=>x.id===ID);
    const layers=d.layers.map((l,i)=>{const ref=`probe/anatomy/${ID}/${l.id}`;window.RestaurantMedia.map(ref,l.runtimeAsset);
      return {id:l.id,label:l.label,note:'',enabled:true,order:i,media:{id:l.id,kind:'image',ref,alt:l.label},width:l.layout.width,height:l.layout.height,top:l.layout.top,squashY:l.layout.squashY,offsetX:l.layout.offsetX,depth:l.layout.depth}});
    const dish={id:ID,name:d.name||'Club sándwich',meta:'Pollo · bacon · huevo',short:'Tres pisos de pan tostado.',enabled:true,demoContent:true,image:d.hero?.runtimeAsset||'',anatomy:{enabled:true,layers}};
    const C=window.RestaurantStudioConfig;C.set('dishes',[dish]);
    C.set('anatomy',{enabled:true,preset:'anatomy-theater',resting:'exploded',eyebrow:'Anatomía · DEMO',title:'Por dentro.',dishId:ID,idleFloat:true,pointerDepth:true,assembleControl:true,scrollDrift:true});
  },ID);
  await page.waitForFunction(()=>document.querySelector('#anatomy img'),null,{timeout:20000});
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1500);
  await page.locator('#anatomy').scrollIntoViewIfNeeded();await page.waitForTimeout(2500);
  await page.screenshot({path:`${out}-${w}.png`});
  console.log(w,'errores',errs.slice(0,3),await page.evaluate(()=>document.querySelectorAll('#anatomy img').length));
  await ctx.close();
}
await browser.close();server.close();

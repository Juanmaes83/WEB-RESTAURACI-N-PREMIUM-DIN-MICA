import {chromium} from 'playwright';
import {startServer} from '/tmp/claude-0/s/483935404854/scratchpad/lupa-wt/tests/static-server.mjs';
const srv=await startServer(0,'/tmp/claude-0/s/483935404854/scratchpad/lupa-wt');
const out='/tmp/claude-0/s/483935404854/scratchpad/smoke37';
const b=await chromium.launch();
for(const [name,opt] of [['desk',{viewport:{width:1440,height:900}}],['mob',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}]]){
  const ctx=await b.newContext(opt);const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(srv.url+'/',{waitUntil:'load'});
  await p.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await p.evaluate(()=>window.RestaurantStudioConfig.set('modules.loupe.enabled',true));
  await p.waitForFunction(()=>window.RestaurantLoupe?.state().mounted,null,{timeout:20000});
  await p.evaluate(()=>{const s=document.querySelector('#loupe');scrollTo({top:scrollY+s.getBoundingClientRect().top,behavior:'instant'})});
  await p.waitForTimeout(1500);
  await p.evaluate(()=>window.RestaurantLoupe.go('almendra'));
  await p.waitForTimeout(1500);
  console.log(name,JSON.stringify(await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {z:s.zone,cur:s.current,zoom:s.zoom,chip:s.chip,eng:s.engraving.slice(0,30),stage:s.stage,rows:s.rows}})),errs);
  await p.screenshot({path:`${out}/${name}.png`});
  await ctx.close();
}
await b.close();srv.close?.();process.exit(0);

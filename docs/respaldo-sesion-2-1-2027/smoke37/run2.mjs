import {chromium} from 'playwright';
import {startServer} from '/tmp/claude-0/s/483935404854/scratchpad/lupa-wt/tests/static-server.mjs';
const W='/tmp/claude-0/s/483935404854/scratchpad/lupa-wt';
const srv=await startServer(0);const out='/tmp/claude-0/s/483935404854/scratchpad/smoke37';
const b=await chromium.launch();const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const toLoupe=p=>p.evaluate(()=>{const s=document.querySelector('#loupe');scrollTo({top:scrollY+s.getBoundingClientRect().top,behavior:'instant'})});
{
  const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(srv.url+'/',{waitUntil:'load'});await p.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await p.evaluate(()=>window.RestaurantStudioConfig.set('modules.loupe.enabled',true));
  await p.waitForFunction(()=>window.RestaurantLoupe?.state().mounted,null,{timeout:20000});
  await toLoupe(p);await sleep(1300);
  const s=await p.evaluate(()=>window.RestaurantLoupe.state());
  await p.mouse.move(s.stage.left+s.stage.w*.30,s.stage.top+s.stage.h*.55,{steps:12});await sleep(900);
  console.log('mouse',JSON.stringify(await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {fx:s.lens.fx.toFixed(3),fy:s.lens.fy.toFixed(3),z:s.zone,cur:s.current,chip:s.chip,shown:s.zoom.shown,stage:s.stage}})));
  await p.click('#loupe .lp-tab:nth-child(2)');await sleep(1200);
  await p.click('#loupe [data-lp-row="yema"]');await sleep(1400);
  console.log('tab2',JSON.stringify(await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {a:s.active,z:s.zone,cur:s.current,chip:s.chip}})));
  await p.screenshot({path:`${out}/d2-alcachofa.png`});
  await p.click('.studio-open');await p.waitForFunction(()=>document.documentElement.dataset.loupeStudio==='ready',null,{timeout:20000});
  await p.click('#studio .studio-nav [data-panel="loupe"]');await sleep(800);
  await p.locator('#studio details[data-lps-item="gamba-roja"] summary').click();await sleep(800);
  await p.screenshot({path:`${out}/d3-studio.png`});
  await p.evaluate(()=>window.RestaurantStudioShell?.close?.());await sleep(500);
  await p.locator('#import-config').setInputFiles(W+'/presets/MAREA-LOUPE.json');
  await p.waitForFunction(()=>window.RestaurantStudioConfig.get('brand.name')==='MAREA',null,{timeout:15000});
  await p.waitForFunction(()=>window.RestaurantLoupe?.state().active==='arroz-sepia'&&window.RestaurantLoupe.state().hires,null,{timeout:20000}).catch(()=>{});
  await toLoupe(p);await sleep(1200);
  await p.evaluate(()=>window.RestaurantLoupe.go('grano'));await sleep(1400);
  console.log('marea',JSON.stringify(await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {a:s.active,z:s.zone,zoom:s.zoom,hires:s.hires,eng:s.engraving.slice(0,40),rows:s.rows}})));
  await p.screenshot({path:`${out}/d4-marea.png`});
  console.log('errs',errs);await ctx.close();
}
{
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto(srv.url+'/',{waitUntil:'load'});await p.waitForFunction(()=>window.RestaurantStudioConfig?.get);
  await p.evaluate(()=>window.RestaurantStudioConfig.set('modules.loupe.enabled',true));
  await p.waitForFunction(()=>window.RestaurantLoupe?.state().mounted,null,{timeout:20000});
  await toLoupe(p);await sleep(1300);
  const s=await p.evaluate(()=>window.RestaurantLoupe.state());
  await p.touchscreen.tap(s.stage.left+s.stage.w*.30,s.stage.top+s.stage.h*.55);await sleep(1200);
  console.log('tap',JSON.stringify(await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {fx:s.lens.fx.toFixed(3),fy:s.lens.fy.toFixed(3),z:s.zone}})));
  /* arrastre con CDP (touch) desde el centro de la lente */
  const l=await p.evaluate(()=>{const s=window.RestaurantLoupe.state();return {x:s.stage.left+s.lens.x,y:s.stage.top+s.lens.y,sy:scrollY}});
  const cdp=await ctx.newCDPSession(p);
  const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await tp('touchStart',l.x,l.y);for(let k=1;k<=10;k++){await tp('touchMove',l.x+k*8,l.y-k*6);await sleep(30)}await tp('touchEnd');await sleep(600);
  console.log('drag',JSON.stringify(await p.evaluate(sy=>{const s=window.RestaurantLoupe.state();return {fx:s.lens.fx.toFixed(3),fy:s.lens.fy.toFixed(3),z:s.zone,scrolled:scrollY-sy}},l.sy)),JSON.stringify(l));
  await p.screenshot({path:`${out}/m2-drag.png`});console.log('errs',errs);await ctx.close();
}
await b.close();process.exit(0);

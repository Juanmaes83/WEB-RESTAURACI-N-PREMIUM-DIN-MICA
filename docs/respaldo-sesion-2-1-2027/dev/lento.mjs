import {pathToFileURL} from 'node:url';import {createRequire} from 'node:module';
const dir=process.cwd(),{startServer}=await import(pathToFileURL(dir+'/tests/static-server.mjs')),pw=createRequire(dir+'/x.js')('playwright');
const {url,server}=await startServer(0),b=await pw.chromium.launch();
for(const rate of [1,6,14]){const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.goto(url+'/',{waitUntil:'load'});
 await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:60000});await p.waitForTimeout(1800);
 const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate});const out=[];
 for(let i=0;i<3;i++)out.push(await p.evaluate(async()=>{const h=document.querySelector('#origin-title');h.scrollIntoView({block:'center',behavior:'instant'});document.documentElement.dataset.textOrigin='line';RestaurantMotionDirector.play('origin');
  const t=performance.now(),op=()=>+getComputedStyle(h).opacity;let at19=null,fin=null,fr=0;await new Promise(r=>{const f=()=>{fr++;const d=performance.now()-t;if(at19===null&&d>=1900)at19=op();if(fin===null&&d>120&&op()>=.999)fin=Math.round(d);d<9000&&(fin===null||at19===null)?requestAnimationFrame(f):r()};f()});return {at19,fin,fr}}));
 console.log('x'+rate,JSON.stringify(out));await p.context().close()}
await b.close();server.close?.();process.exit(0)

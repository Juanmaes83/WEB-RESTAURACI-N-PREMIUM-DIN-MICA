import * as pw from 'playwright';
import {startServer} from '/tmp/claude-0/s/483935404854/scratchpad/d-wt/tests/static-server.mjs';
const {server,url}=await startServer(0);
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const rate of [1,4]){
const c=await b.newContext({viewport:{width:1280,height:800}}),p=await c.newPage();
if(rate>1){const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate})}
await p.route('**/api/quotes',r=>r.fulfill({json:{status:200,ok:true,enabled:true}}));
await p.goto(url.replace(/\/$/,'')+'/tu-fiesta.html');await p.waitForSelector('html[data-celebraciones=awake]');await p.waitForSelector('.fi-plano[data-quieto="1"]',{timeout:30000});
const r=await p.evaluate(async()=>{const C=CanvasRenderingContext2D.prototype,o=C.setTransform;let t0=0;const out=[];
  const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>raf(now=>{const a=performance.now();f(now);out.push(performance.now()-a)});
  for(const n of [62,200,118]){fiesta.set(n);const t=performance.now();do await new Promise(r=>setTimeout(r,50));while(!fiesta.scene().still&&performance.now()-t<20000)}
  window.requestAnimationFrame=raf;out.sort((a,b)=>a-b);return {frames:out.length,med:out[out.length>>1],p90:out[Math.floor(out.length*.9)],max:out.at(-1)}});
console.log('cpu x'+rate,JSON.stringify(r));await c.close()}
await b.close();server.close();

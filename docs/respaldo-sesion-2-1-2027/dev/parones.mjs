import {pathToFileURL} from 'node:url';import {createRequire} from 'node:module';
const dir=process.cwd(),{startServer}=await import(pathToFileURL(dir+'/tests/static-server.mjs')),pw=createRequire(dir+'/x.js')('playwright');
const {url,server}=await startServer(0),b=await pw.chromium.launch();const p=await(await b.newContext({viewport:{width:1440,height:900}})).newPage();await p.goto(url+'/',{waitUntil:'load'});
await p.waitForFunction(()=>window.RestaurantStudioConfig?.get&&typeof document.querySelector('#undo-btn')?.onclick==='function',null,{timeout:60000});await p.waitForTimeout(1800);
console.log(JSON.stringify(await p.evaluate(async()=>{const h=document.querySelector('#origin-title');h.scrollIntoView({block:'center',behavior:'instant'});document.documentElement.dataset.textOrigin='line';RestaurantMotionDirector.play('origin');
 const t=performance.now();let n=0;const parar=()=>{const x=performance.now();while(performance.now()-x<600);if(++n<3)setTimeout(parar,20)};setTimeout(parar,20);
 await new Promise(r=>setTimeout(r,1900));const a=+getComputedStyle(h).opacity,ta=Math.round(performance.now()-t);while(gsap.isTweening(h)&&performance.now()-t<9000)await new Promise(r=>setTimeout(r,30));
 return {opacidad_a_1900:a,ms:ta,opacidad_final:+getComputedStyle(h).opacity,fin:Math.round(performance.now()-t)}})));
await b.close();server.close?.();process.exit(0)

/* censo con cuenta: node cta.mjs <es|en> <m/n> */
import {launch,open,login,H,MARINA} from './nav.mjs';import {readFileSync,writeFileSync} from 'node:fs';
const [,,l,mn]=process.argv,[m,n]=mn.split('/').map(Number),src=readFileSync('despues.mjs','utf8'),i=src.indexOf('const coge=')+11,coge=src.slice(i,src.indexOf('\n return O};',i)+11).replace("raiz=document.querySelector('#studio-scroll')","raiz=document.querySelector('#studio')");
const b=await launch(),s=await open(b,{w:1440,h:900}),{p}=s,R={};
await p.goto(H+'?cloud=1&restaurant='+MARINA);await p.waitForSelector('dialog[open] input[name=email]');await p.waitForFunction(()=>window.RestaurantStudioPalabras,null,{timeout:20000}).catch(()=>console.log('sin palabras en la entrada'));
R.entrar=await p.evaluate(`(${coge.replaceAll("'#studio'","'#restaurant-cloud-dialog'")})()`);await login(p);await p.waitForTimeout(3000);
if(!await p.evaluate(()=>document.body.classList.contains('studio-open')))await p.evaluate(()=>document.querySelector('.studio-open').click());
await p.waitForFunction(()=>document.documentElement.dataset.studioOrden==='listo'&&window.RestaurantStudioPalabras,null,{timeout:30000});await p.waitForTimeout(2500);
if(l==='en'){await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='EN').click());await p.waitForTimeout(800)}
const ids=(process.argv[4]?process.argv[4].split(','):await p.evaluate(()=>[...new Set([...[...document.querySelectorAll('.sto-zonas [data-zona]')].map(x=>x.dataset.zona),...RestaurantStudioOrden.state().hay])])).filter((_,i)=>i%n===m);
for(const id of ids){await p.evaluate(i=>RestaurantStudioOrden.va(i),id);await p.waitForTimeout(500);const h=Math.max(1,await p.locator('.sto-hojas button').count());for(let k=0;k<h;k++){if(k)await p.evaluate(k=>document.querySelectorAll('.sto-hojas button')[k]?.click(),k);await p.waitForTimeout(450);await p.evaluate(()=>{for(const d of document.querySelectorAll('#studio-scroll details:not([open],.rs-switch)'))if(d.checkVisibility())d.open=true});await p.waitForTimeout(350);R[id+(k?'~'+k:'')]=await p.evaluate(`(${coge})()`)}}
writeFileSync(`cta-${l}-${m}.json`,JSON.stringify(R));console.log(Object.keys(R).length,Object.values(R).flat().length,JSON.stringify(await p.evaluate(()=>RestaurantStudioPalabras.state())),s.e.slice(0,4),s.f.slice(0,4));await b.close();

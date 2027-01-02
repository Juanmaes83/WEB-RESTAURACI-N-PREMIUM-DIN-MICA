import {createRequire} from 'node:module';const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');const b=await chromium.launch(),U='file://'+process.cwd()+'/plan-studio.html';
const p=await b.newPage({viewport:{width:1600,height:900}});await p.goto(U);await p.click('[data-v=maq]');
for(const [n,z,k] of [['a','dia'],['b','carta','traer'],['c','clientes','clientela'],['d','web'],['e','efectos','horno']]){await p.evaluate(([z,k])=>ve(z,k||null),[z,k]);await p.screenshot({path:`f-${n}.png`})}
await p.setViewportSize({width:390,height:800});await p.evaluate(()=>ve('carta'));await p.screenshot({path:'f-m1.png'});await p.evaluate(()=>ve('dia','reservas'));await p.screenshot({path:'f-m2.png'});
await p.click('[data-v=gar]');await p.screenshot({path:'f-m3.png'});await b.close();

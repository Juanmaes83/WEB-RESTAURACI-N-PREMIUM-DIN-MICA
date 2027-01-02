import {pathToFileURL} from 'node:url';
const root='/tmp/claude-0/s/483935404854/scratchpad/leg-wt/';
import fs from 'node:fs';
const src=fs.readFileSync(root+'tests/home-comercial-e2e.mjs','utf8');
const m=src.match(/import\s*\{[^}]*startServer[^}]*\}\s*from\s*'([^']+)'/);
const {startServer}=await import(pathToFileURL(root+'tests/'+m[1].replace('./','')).href);
const {createRequire}=await import('node:module');const {chromium}=createRequire(root)('playwright');
const PRICES=JSON.parse(process.env.P||'null')||{carta:29,pedidos:49,sala:79};
const {server,url}=await startServer(0),b=await chromium.launch();const fin=Date.now()+50000;
const R={fuerza:[0,0],etiqueta:[0,0]};let ej='';
while(Date.now()<fin)for(const modo of ['fuerza','etiqueta']){
 const c=await b.newContext({viewport:{width:1440,height:900},locale:'es-ES'}),p=await c.newPage();
 await p.route('**/api/quotes',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({status:200,ok:true,enabled:true,prices:PRICES})}));
 try{await p.goto(url+'/home-comercial.html');await p.waitForFunction(()=>document.documentElement.dataset.home,null,{timeout:8000});
 const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:[1,4,10][R[modo][0]%3]});
 await p.locator('#c-com').fill('300');await p.locator('#c-eur').fill('2,5');R[modo][0]++;
 try{const i=p.locator('[name=q0]').first();if(modo==='fuerza')await i.check({force:true,timeout:6000});else{await p.locator('#repaso-q fieldset').first().locator('label').first().click({timeout:6000});if(!await i.isChecked())throw Error('no marcado')}}catch(e){R[modo][1]++;ej=modo+': '+e.message.split('\n')[0]+' · y='+await p.evaluate(()=>scrollY)}}catch(e){ej='carga: '+e.message.split('\n')[0]}
 await c.close()}
console.log(JSON.stringify(R),ej);await b.close();server.close();process.exit(0);

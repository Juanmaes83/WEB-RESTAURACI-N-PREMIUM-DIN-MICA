import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {server} from './server.mjs';
const engine=process.env.MOTOR==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
const lab=await server();
try{
 const page=await browser.newPage();
 await page.route('https://example.invalid/**',r=>r.abort());
 await page.goto(lab.url);
 const result=await page.evaluate(async()=>{
   const {carta,mostrar,guard}=await import('/labs/comun/conexion.mjs');
   const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
   const safe=carta([{...dishes[0],available:false},{}, {...dishes[1],es:'<b>',image:'https://example.invalid/photo',allergens:[]},dishes[2]]);
   const host=document.createElement('div');
   document.body.append(host);
   mostrar(host,'EX01',safe,'es',{actions:[{id:'a',es:'a',en:'a'}]});
   await host.querySelector('img').decode().catch(()=>{});
   await new Promise(r=>setTimeout(r,150));
   const blocked=guard(),tap=()=>blocked({detail:2});
   const first=tap();
   await new Promise(r=>setTimeout(r,80));
   const second=tap();
   await new Promise(r=>setTimeout(r,300));
   return [safe.length,safe[0].price,host.querySelector('strong').textContent,host.querySelectorAll('img').length,
     host.querySelectorAll('button,b').length,host.textContent.includes('ninguno declarado'),
     host.textContent.includes('Pregunta al equipo'),first,second,tap()];
 });
 assert.deepEqual(result,[2,null,'<b>',1,0,true,true,false,true,false]);
 console.log('OK conexión');
}finally{await browser.close();lab.close()}

import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const page=await b.newPage({viewport:{width:390,height:844}});
 page.setDefaultTimeout(8000);
 await page.addInitScript(()=>{
   window.events=[];
   window.voices=[{localService:false,lang:'es-ES'}];
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voices,speak:u=>events.push(u.text),pause:()=>events.push('pausa'),resume:()=>events.push('continúa'),cancel:()=>events.push('fin')}});
 });
 await page.goto(url+'/?carta=lectura&voz=local');
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('Leer carta');
 await page.getByText('No hay voz local',{exact:false}).waitFor();
 assert.deepEqual(await page.evaluate(()=>events),[]);
 await page.evaluate(()=>{
   voices.push({localService:true,lang:'es-ES'});
   RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map((d,i)=>i?d:{...d,category:'Entrantes'}));
 });
 await page.locator('#reading-menu h2').nth(1).waitFor();
 await click('Leer carta');
 await click('Pausar');
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/16-pausa.png'});
 await click('Continuar');await click('Repetir');await click('Siguiente categoría');await click('Detener');
 const log=await page.evaluate(()=>events);
 assert.match(log[0],/Entrantes.*€.*Disponible.*Pendiente/);
 assert.equal(log[0],log[4]);
 assert.match(log[6],/^Platos/);
 assert.equal(log.at(-1),'fin');
 assert.deepEqual(log.slice(1,4),['pausa','continúa','fin']);
 console.log('PASS voz simulada, privacidad, pausa, repetición, salto y parada');
}finally{await b.close();server.close()}

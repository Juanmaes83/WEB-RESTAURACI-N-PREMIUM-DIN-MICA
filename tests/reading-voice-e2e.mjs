import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const out=process.env.QA_DIR;
 const ctx=await b.newContext({viewport:{width:390,height:844},...(out?{recordVideo:{dir:out,size:{width:390,height:844}}}:{})});
 const page=await ctx.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(8000);
 await page.addInitScript(()=>{
   window.events=[];
   window.voices=[{localService:false,lang:'es-ES'}];
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{value:Object.assign(new EventTarget(),{getVoices:()=>voices,speak:u=>{window.currentVoice=u;events.push(u.text)},pause:()=>events.push('pausa'),resume:()=>events.push('continúa'),cancel:()=>events.push('fin')})});
 });
 await page.goto(url+'/?carta=lectura&voz=local');
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 await click('Leer carta');
 await page.getByText('No hay voz local',{exact:false}).waitFor();
 assert.deepEqual(await page.evaluate(()=>events),[]);
 await page.evaluate(()=>{
   window.announcements=[];
   const output=document.querySelector('.reading-voice output');
   new MutationObserver(records=>records.forEach(()=>announcements.push(output.textContent))).observe(output,{childList:true});
   voices.push({localService:true,lang:'en-US'});
   speechSynthesis.dispatchEvent(new Event('voiceschanged'));
 });
 assert.match(await page.locator('.reading-voice output').innerText(),/No hay voz local en español/);
 await page.evaluate(()=>{
   voices.push({localService:true,lang:'es-ES'});
   speechSynthesis.dispatchEvent(new Event('voiceschanged'));
 });
 await page.evaluate(()=>{
   for(let i=0;i<3;i++)speechSynthesis.dispatchEvent(new Event('voiceschanged'));
 });
 const available=await page.locator('.reading-voice output').innerText();
 assert.match(available,/Voz local disponible en español/);
 assert.deepEqual(await page.evaluate(()=>announcements),[available]);
 assert.deepEqual(await page.evaluate(()=>events),[]);
 assert.ok(await page.getByRole('button',{name:'Leer carta',exact:true}).evaluate(n=>n===document.activeElement));
 if(out)await page.screenshot({path:out+'/16-voz-disponible.png'});
 await page.evaluate(()=>{
   RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map((d,i)=>i?d:{...d,category:'Entrantes'}));
 });
 await page.locator('#reading-menu h2').nth(1).waitFor();
 await click('Leer carta');
 const label=await page.locator('.reading-voice output').innerText();
 await page.evaluate(()=>speechSynthesis.dispatchEvent(new Event('voiceschanged')));
 assert.equal(await page.locator('.reading-voice output').innerText(),label);
 await click('Pausar');
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/16-pausa.png'});
 const button=name=>page.getByRole('button',{name,exact:true});
 const focused=async name=>assert.ok(await button(name).evaluate(n=>n===document.activeElement),'Foco esperado en '+name);
 const key=key=>page.keyboard.press(key);
 await button('Continuar').focus();
 await key('Enter');
 await focused('Pausar');
 await key('Tab');
 await focused('Repetir');
 await key('Enter');
 await focused('Repetir');
 if(out)await page.screenshot({path:out+'/16-repetir.png'});
 await key('Tab');
 await focused('Siguiente categoría');
 await key('Enter');
 await focused('Pausar');
 assert.ok(await button('Siguiente categoría').isDisabled());
 if(out)await page.screenshot({path:out+'/16-ultima-categoria.png'});
 await key('Tab');
 await key('Tab');
 await focused('Detener');
 await key('Enter');
 await focused('Leer carta');
 const log=await page.evaluate(()=>events);
 assert.match(log[0],/Entrantes.*€.*Disponible.*Pendiente/);
 assert.equal(log[0],log[4]);
 assert.match(log[6],/^Platos/);
 assert.equal(log.at(-1),'fin');
 assert.deepEqual(log.slice(1,4),['pausa','continúa','fin']);
 // Una actualización de la carta cancela la locución y permite reiniciar.
 await key('Enter');
 await key('Tab');
 await focused('Pausar');
 await page.evaluate(()=>{
   const c=window.RestaurantStudioConfig;
   c.set('modules.order.unavailable',[c.get('dishes')[0].id]);
 });
 await page.locator('#reading-menu summary.limited').first().waitFor();
 await focused('Leer carta');
 assert.ok(await button('Pausar').isDisabled());
 await key('Enter');
 assert.match(await page.evaluate(()=>events.at(-1)),/Agotado/);
 await page.locator('#reading-menu summary').first().focus();
 await page.evaluate(()=>window.currentVoice.onerror());
 assert.ok(await page.locator('#reading-menu summary').first().evaluate(n=>n===document.activeElement));
 // Simular el fin de todas las locuciones. No se debe reiniciar la lista.
 await button('Leer carta').focus();
 await key('Enter');
 await key('Tab');
 await focused('Pausar');
 const count=await page.locator('#reading-menu details').count();
 for(let i=0;i<count;i++)await page.evaluate(()=>window.currentVoice.onend());
 await focused('Leer carta');
 assert.ok(await button('Detener').isDisabled());
 await key('Escape');
 await page.locator('#reading-menu').waitFor({state:'hidden'});
 // El evento close se entrega después de que el diálogo deje de estar visible.
 await page.locator('#reading-open:focus').waitFor({state:'visible'});
 if(out)await page.screenshot({path:out+'/16-retorno.png'});
 assert.deepEqual(errors,[]);
 const video=page.video();
 await page.close();
 if(out)await video.saveAs(out+'/16-teclado.webm');
 await ctx.close();
 console.log('PASS voz simulada, teclado, cambio de disponibilidad y error sin robo de foco');
}finally{await b.close();server.close()}

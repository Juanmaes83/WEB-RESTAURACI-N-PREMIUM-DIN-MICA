import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const out=process.env.QA_DIR;
 const page=await b.newPage({viewport:{width:1280,height:960},...(out?{recordVideo:{dir:out,size:{width:640,height:480}}}:{})});
 page.setDefaultTimeout(7500);
 await page.addInitScript(()=>{
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   window.availableVoices=[{localService:false,lang:'en-GB'},{localService:true,lang:'es-ES'}];
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>window.availableVoices,speak:u=>window.spoken=[u.lang,u.text,u.voice.localService],cancel(){}}});
 });
 await page.goto(url+'/?idioma=en');
 await page.locator('.studio-open').first().click();
 await page.locator('#studio [data-panel=order]').click();
 const panel=page.locator('.en-editor');
 await panel.locator('summary').first().click();
 await panel.locator('textarea[name=name]').fill('Reviewed prawn');
 await panel.locator('input').check();
 assert.equal(await panel.locator("textarea[name=name]").inputValue(),"Reviewed prawn");
 await panel.locator('button').click();
 await panel.getByText('Revisada',{exact:true}).waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'/?carta=lectura&voz=local&idioma=en');
 const first=page.locator('#reading-menu details').first();
 await first.locator('summary').click();
 await first.getByText('Reviewed prawn',{exact:false}).waitFor();
 const play=page.getByRole('button',{name:'Leer carta'});
 await play.click();
 const notice=page.getByText('No hay voz local en inglés.',{exact:false});
 await notice.waitFor();
 assert.equal(await page.evaluate(()=>window.spoken),undefined);
 assert.ok(await first.locator('[data-approved="en"]').isVisible());
 assert.ok(await page.getByRole('button',{name:'Pausar',exact:true}).isDisabled());
 if(out)await page.screenshot({path:out+'/17-sin-voz-local.png'});
 await page.evaluate(()=>window.availableVoices.push({localService:true,lang:'en-GB'}));
 await play.click();
 await notice.waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>spoken[2]),true);
 assert.match((await page.evaluate(()=>spoken)).join(' '),/^en-GB Reviewed prawn/);
 await first.locator('[lang=en]').scrollIntoViewIfNeeded();
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/17-ingles.png'});
 const oldIngredients=await first.locator('p').filter({hasText:'Ingredientes ·'}).first().innerText();
 await page.evaluate(()=>RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map((d,i)=>i?d:{...d,ingredients:'Cambio'})));
 await first.getByText('English pending review.',{exact:false}).waitFor();
 await first.getByText('Receta modificada.',{exact:false}).waitFor();
 assert.ok(!(await first.innerText()).includes(oldIngredients));
 assert.ok(!(await first.innerText()).includes('Reviewed prawn'));
 await play.click();
 assert.match((await page.evaluate(()=>spoken)).join(' '),/^es-ES Texto original/);
 assert.equal(await page.evaluate(()=>spoken[2]),true);
 const original=await page.evaluate(()=>spoken[1]);
 assert.match(original,/Receta modificada/);
 assert.ok(!original.includes(oldIngredients));
 assert.doesNotMatch(original,/Reviewed prawn/);
 if(out){
   await page.screenshot({path:out+'/17-receta-cambiada.png'});
 }
 // Guardar un borrador de traducción no equivale a revisar la nueva receta.
 await page.evaluate(async()=>{
   const editor=document.createElement('div');
   const {mount}=await import('/menu-english.mjs');
   mount(editor);
   editor.querySelector('textarea[name=name]').value='Draft prawn';
   editor.querySelector('button').click();
   const c=window.RestaurantStudioConfig;
   c.set('dishes',structuredClone(c.get('dishes')));
 });
 assert.ok(await first.getByText('Receta modificada.',{exact:false}).isVisible());
 assert.ok(!(await first.innerText()).includes(oldIngredients));
 await play.click();
 assert.match(await page.evaluate(()=>spoken[1]),/Receta modificada/);
 if(out){
   await page.screenshot({path:out+'/17-borrador.png'});
   const video=page.video();
   await page.close();
   await video.saveAs(out+'/17-idiomas.webm');
 }
 console.log('PASS revisión inglesa, cambio de receta, texto y audio simulados');
}finally{await b.close();server.close()}

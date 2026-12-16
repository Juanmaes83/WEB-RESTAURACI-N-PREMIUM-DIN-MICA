import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {startServer} from './static-server.mjs';
const {server,url}=await startServer(0);
const b=await chromium.launch();
try{
 const page=await b.newPage({viewport:{width:1280,height:960}});
 page.setDefaultTimeout(7500);
 await page.addInitScript(()=>{
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>['en-GB','es-ES'].map(lang=>({localService:true,lang})),speak:u=>window.spoken=[u.lang,u.text],cancel(){}}});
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
 assert.match((await page.evaluate(()=>spoken)).join(' '),/^en-GB Reviewed prawn/);
 await first.locator('[lang=en]').scrollIntoViewIfNeeded();
 if(process.env.QA_DIR)await page.screenshot({path:process.env.QA_DIR+'/17-ingles.png'});
 await page.evaluate(()=>RestaurantStudioConfig.set('dishes',RestaurantStudioConfig.get('dishes').map((d,i)=>i?d:{...d,ingredients:'Cambio'})));
 await first.getByText('English pending review.',{exact:false}).waitFor();
 assert.ok(!(await first.innerText()).includes('Reviewed prawn'));
 await play.click();
 assert.match((await page.evaluate(()=>spoken)).join(' '),/^es-ES Texto original/);
 console.log('PASS revisión inglesa, cambio de receta, texto y audio simulados');
}finally{await b.close();server.close()}

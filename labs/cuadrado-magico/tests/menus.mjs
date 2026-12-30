import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const engine=process.env.MOTOR==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
const dest=process.env.FOTOS;
if(dest)await mkdir(dest,{recursive:true});
try{
 for(const [dir,module,fn,experience] of [
   ['oraculo','oracle','mountOracle','EX02'],
   ['numero-imposible','portal','mountPortal','EX03'],
   ['cuadrado-magico','square','mountSquare','EX04']
 ]){
  const lab=await (await import('../../'+dir+'/tests/server.mjs')).server();
  try{
   for(const width of [320,390,1200]){
    const ctx=await browser.newContext({viewport:{width,height:width===320?640:844},reducedMotion:width===320?'reduce':'no-preference',
      ...(dest&&width===390?{recordVideo:{dir:dest,size:{width,height:844}}}:{})});
    const p=await ctx.newPage(),errors=[];
    p.setDefaultTimeout(5000);
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(lab.url);
    await p.locator('h1').waitFor();
    await p.evaluate(async({dir,module,fn,experience})=>{
      const host=document.querySelector('#lab');
      host.replaceChildren();
      const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
      const mount=(await import('/labs/'+dir+'/'+module+'.mjs'))[fn];
      const grupos=['Entrante','Principal','Postre','Bebida'].slice(0,experience==='EX04'?4:3).map((es,i)=>({
        es,en:['Starter','Main','Dessert','Drink'][i],items:dishes.slice(4*i,4*i+4)
      }));
      window.events=[];
      window.closeLab=mount(host,{modo:'menu',brand:'Casa Alba',grupos,
        menu:dishes.map((d,i)=>({...d,price:'8,50 €',allergens:i%2?null:['gluten']})),
        actions:[{id:'ver',es:'Ver en la carta',en:'View on menu'}],
        onAction:e=>{events.push(e);if(events.length===1)return Promise.reject(Error('offline'))}});
    },{dir,module,fn,experience});
    await p.locator('section').waitFor({state:'visible'});
    if(experience==='EX02'){
      await p.locator('[data-key=pick]').first().waitFor({state:'visible'});
      for(let i=0;i<3;i++){
        await p.locator('[data-key=pick]').nth(i).press('Enter');
        await p.waitForTimeout(300);
        await p.locator('[data-key=reveal]').click();
      }
    }else if(experience==='EX03'){
      await p.locator('input').fill('000');
      await p.locator('input').press('Enter');
    }else await p.locator('[data-line="8"]').press('Enter');
    const action=p.locator('[data-key=menu]');
    await action.waitFor();
    if(width===320)assert.ok(await action.evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight),'acción visible '+experience);
    await p.waitForTimeout(500);
    if(dest)await p.screenshot({path:dest+'/'+experience+'-'+width+'.png',fullPage:true});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await action.click();
    await p.getByRole('status').filter({hasText:'Vuelve'}).waitFor();
    await action.click();
    const events=await p.evaluate(()=>window.events);
    assert.equal(events.length,2);
    assert.deepEqual(events[0],events[1]);
    assert.equal(events[0].experience,experience);
    assert.equal(events[0].ids.length,experience==='EX04'?4:3);
    await p.locator('[data-key=lang]').click();
    assert.equal(await action.innerText(),'View on menu');
    assert.equal(await p.evaluate(()=>{closeLab();return document.querySelector('#lab').childElementCount}),0);
    assert.deepEqual(errors,[]);
    const video=p.video();
    await ctx.close();
    if(video)await video.saveAs(dest+'/'+experience+'.webm');
    console.log(experience,width,'OK');
   }
  }finally{lab.close()}
 }
}finally{await browser.close()}

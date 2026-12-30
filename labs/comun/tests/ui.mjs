import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
export async function recorrer(server,check){
 const dest=process.env.FOTOS,engine=process.env.MOTOR==='webkit'?webkit:chromium;
 if(dest)await mkdir(dest,{recursive:true});
 const b=await engine.launch(engine===chromium&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
 const lab=await server();
 try{
  for(const width of [320,390,1200]){
   const ctx=await b.newContext({viewport:{width,height:width===320?640:844},reducedMotion:width===320?'reduce':'no-preference',
    ...(dest&&width===390?{recordVideo:{dir:dest,size:{width,height:844}}}:{})});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(4500);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   p.on('request',r=>{if(!r.url().startsWith(lab.url+'/')||r.method()!=='GET')errors.push(r.url())});
   await p.goto(lab.url);
   await p.locator('h1').waitFor();
   async function shot(name){
     await p.waitForTimeout(360);
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     assert.ok(await p.locator('button').evaluateAll(bs=>bs.every(b=>b.offsetHeight>=44)));
     if(dest&&width!==1200)await p.screenshot({path:dest+'/'+name+'-'+width+'.png',fullPage:true});
   }
   await shot('inicio');
   const press=name=>p.getByRole('button',{name,exact:true}).press('Enter');
   await check(p,press,shot);
   await press('English');
   assert.equal(await p.locator('section').getAttribute('lang'),'en');
   await shot('english');
   await press('Español');
   assert.equal(await p.evaluate(()=>{window.cerrar();return document.querySelector('#lab').childElementCount}),0);
   assert.deepEqual(errors,[]);
   const video=p.video();
   await ctx.close();
   if(video)await video.saveAs(dest+'/partida.webm');
   console.log(engine.name(),width,'OK');
  }
 }finally{await b.close();lab.close()}
}

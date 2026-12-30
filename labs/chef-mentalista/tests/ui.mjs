import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {server} from './server.mjs';
import {mkdir} from 'node:fs/promises';
const dest=process.env.FOTOS,engine=process.env.MOTOR==='webkit'?webkit:chromium;
if(dest)await mkdir(dest,{recursive:true});
const b=await engine.launch(process.env.CHROME&&engine===chromium?{executablePath:process.env.CHROME}:{}),lab=await server();
try{
  for(const width of [390,320,1200]){
    const ctx=await b.newContext({viewport:{width,height:width===320?640:844},reducedMotion:width===320?'reduce':'no-preference',
      ...(dest&&width===390?{recordVideo:{dir:dest,size:{width,height:844}}}:{})});
    const p=await ctx.newPage(),errors=[];
    p.setDefaultTimeout(5000);
    p.on('pageerror',e=>errors.push(String(e)));
    p.on('request',req=>{if(!req.url().startsWith(lab.url+'/')||req.method()!=='GET')errors.push(req.url())});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const click=async key=>{await p.waitForTimeout(260);return p.locator('[data-action='+key+']').click()};
    const shot=async label=>{
      await p.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+label+' '+width);
      if(dest)await p.screenshot({path:dest+'/'+label+'-'+width+'.png',fullPage:true});
    };
    await p.goto(lab.url);
    await p.locator('.intro').waitFor();
    await shot('inicio');
    assert.ok(await p.locator('.fan figcaption').evaluateAll(l=>l.length===3&&l.every(e=>e.clientHeight>=parseFloat(getComputedStyle(e).lineHeight))),'nombre cortado '+width);
    await click('start');
    await shot('menu');
    await click('ready');
    await shot('ronda');
    await click('yes');await click('back');
    await click('lang');
    assert.equal(await p.locator('h1').innerText(),'Is your dish here?');
    await click('lang');
    for(let i=0;i<4;i++){
      const names=await p.locator('figcaption').allTextContents();
      await p.waitForTimeout(330);
      await click(names.includes('Gyozas')?'yes':'no');
    }
    await p.waitForTimeout(800);
    assert.equal(await p.locator('figcaption').innerText(),'Gyozas');
    await shot('resultado');
    await click('again');await click('classic');await click('start');await click('ready');
    await shot('columnas');
    for(let i=0;i<3;i++){
      const columns=await p.locator('.column').allTextContents();
      await p.waitForTimeout(330);
      await click('c'+columns.findIndex(x=>x.includes('Flan')));
    }
    assert.equal(await p.locator('figcaption').innerText(),'Flan');
    await click('again');await click('quick');await click('start');await click('ready');
    for(let i=0;i<4;i++){
      await p.waitForTimeout(330);
      await p.locator('[data-action=no]').press('Enter');
    }
    assert.equal(await p.locator('h1').innerText(),'Algo no encaja');
    await click('back');await click('quit');
    assert.equal(await p.locator('.intro').count(),1);
    const custom=await p.evaluate(async()=>{
      const {mountChef}=await import('/labs/chef-mentalista/chef.mjs');
      const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
      const host=document.createElement('div');document.body.append(host);
      const rejected=[];
      for(const change of [{image:null},{id:dishes[1].id},{es:dishes[1].es},{image:dishes[1].image}]){
        try{mountChef(host,{menu:[{...dishes[0],...change},...dishes.slice(1)]})()}
        catch{rejected.push(true)}
      }
      const destroy=mountChef(host,{menu:dishes.slice(0,18),lang:'en'});
      const desc=host.firstChild.shadowRoot.querySelector('.modes').textContent;
      destroy();
      return [rejected.length,desc,host.childElementCount];
    });
    assert.deepEqual(custom,[0,'Quick18 dishes',0]);
    assert.deepEqual(errors,[]);
    await ctx.close();
    console.log('PASS',engine.name(),width,'ES/EN, quick, classic, undo, keyboard, invalid answers');
  }
}finally{await b.close();lab.close()}

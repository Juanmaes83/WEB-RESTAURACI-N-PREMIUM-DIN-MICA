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
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',req=>{if(!req.url().startsWith(lab.url+'/')||req.method()!=='GET')errors.push(req.url())});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const key=k=>p.locator('[data-key='+k+']');
  async function shot(label){
    await p.evaluate(()=>document.fonts.ready);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(dest)await p.screenshot({path:dest+'/'+label+'-'+width+'.png',fullPage:true});
  }
  await p.goto(lab.url);
  const input=p.locator('#seed');
  await input.waitFor();
  await shot('inicio');
  for(const s of ['121','1a2','1234']){
    await input.fill(s);await input.press('Enter');
    assert.equal(await input.getAttribute('aria-invalid'),'true');
  }
  await input.fill('001');await input.press('Enter');
  const board=p.locator('.board');
  assert.equal(await board.innerText(),'001 ↔ 100');
  await key('next').click();
  assert.equal(await board.innerText(),'100 − 001 = 099');
  await shot('resta');
  await key('lang').click();await key('back').click();
  assert.equal(await p.locator('h1').innerText(),'Reverse the digits');
  await key('lang').click();
  for(let i=0;i<3;i++){await p.waitForTimeout(380);await key('next').click()}
  assert.equal(await board.innerText(),'099 + 990 = ?');
  await p.waitForTimeout(380);await key('next').click();await p.waitForTimeout(720);
  assert.equal(await p.locator('.ticket span').innerText(),'099 + 990 = 1089');
  await shot('final');
  await p.locator('summary').click();
  await key('again').click();assert.equal(await input.inputValue(),'');
  await input.fill('932');await key('start').click();
  for(let i=0;i<4;i++){await p.waitForTimeout(380);await key('next').click()}
  assert.equal(await p.locator('.ticket span').innerText(),'693 + 396 = 1089');
  assert.equal(await p.evaluate(async()=>{
    const host=document.createElement('div');document.body.append(host);
    const {mountPortal}=await import('/labs/numero-imposible/portal.mjs');
    const {dishes}=await import('/labs/chef-mentalista/menu.mjs');mountPortal(host,{menu:dishes,prediccion:dishes[0].id,lang:'en'})();
    return host.childElementCount;
  }),0);
  assert.deepEqual(errors,[]);
  await ctx.close();console.log('PASS',engine.name(),width);
 }
}finally{await b.close();lab.close()}

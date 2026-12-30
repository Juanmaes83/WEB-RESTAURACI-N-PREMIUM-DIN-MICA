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
  const input=p.locator('#num');
  await input.waitFor();
  await shot('inicio');
  await input.fill('33');await input.press('Enter');
  assert.equal(await input.getAttribute('aria-invalid'),'true');
  await input.fill('34');await input.press('Enter');
  await shot('fila');
  for(let i=0;i<10;i++){
    const values=await p.locator('.lit').allTextContents();
    assert.equal(values.length,4);
    assert.equal(values.reduce((s,n)=>s+Number(n),0),34);
    assert.equal(await p.locator('[aria-pressed=true]').getAttribute('data-line'),String(i));
    await key('next').press('Enter');
  }
  await p.locator('[data-line="9"]').click();
  await key('lang').click();
  assert.equal(await p.locator('[aria-pressed=true]').getAttribute('aria-label'),'Diagonal 2');
  await shot('diagonal');
  await key('again').click();
  assert.equal(await input.inputValue(),'');
  await input.fill('9999');await key('start').click();
  await p.locator('[data-line="6"]').click();
  assert.match(await p.locator('output').innerText(),/ = 9999$/);
  await shot('max');
  assert.equal(await p.evaluate(async()=>{
    const host=document.createElement('div');document.body.append(host);
    const {mountSquare}=await import('/labs/cuadrado-magico/square.mjs');
    mountSquare(host)();return host.childElementCount;
  }),0);
  assert.deepEqual(errors,[]);
  await ctx.close();console.log('PASS',engine.name(),width);
 }
}finally{await b.close();lab.close()}

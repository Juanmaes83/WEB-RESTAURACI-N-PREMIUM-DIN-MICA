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
  const key=k=>p.locator('[data-key='+k+']');
  async function shot(label){
    await p.evaluate(()=>document.fonts.ready);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(dest)await p.screenshot({path:dest+'/'+label+'-'+width+'.png',fullPage:true});
  }
  await p.goto(lab.url);
  await key('reveal').waitFor();
  assert.ok(await key('reveal').isDisabled());
  await shot('inicio');
  await key('pick').first().click();
  await key('pick').nth(3).press('Enter');
  assert.equal(await p.locator('[aria-pressed=true]').count(),1);
  assert.match(await key('reveal').innerText(),/IV/);
  await shot('eleccion');
  await key('reveal').click();
  await p.locator('img').evaluate(i=>i.decode());await p.waitForTimeout(820);
  await shot('plato');
  const src=await p.locator('img').getAttribute('src');
  await key('lang').click();
  assert.equal(await p.locator('img').getAttribute('src'),src);
  assert.equal(await key('again').innerText(),'Play again');
  await key('again').click();
  assert.ok(await key('reveal').isDisabled());
  const counts=await p.evaluate(async()=>{
    const {mountOracle,deal}=await import('/labs/oraculo/oracle.mjs');
    const {dishes}=await import('/labs/chef-mentalista/menu.mjs');
    let rejected=0,passed=0;
    for(const bad of [dishes.slice(0,3),dishes.slice(0,13),[...dishes.slice(0,4),dishes[0]],
      [...dishes.slice(0,4),{...dishes[5],image:'https://example.invalid/x'}]]){
      try{deal(bad)}catch{rejected++}
    }
    const host=document.createElement('div');document.body.append(host);
    for(let n=4;n<=12;n++){
      const menu=dishes.slice(0,n),seen=new Set();
      const destroy=mountOracle(host,{menu,onDish:id=>seen.add(id)});
      const root=host.firstChild.shadowRoot;
      // Una sola tirada antes de volver a barajar.
      root.querySelector('[data-index="'+(n-1)+'"]').click();
      root.querySelector('[data-key=reveal]').click();
      root.querySelector('[data-key=menu]').click();
      if(menu.find(x=>x.id===[...seen][0])?.es===root.querySelector('h1').textContent)passed++;
      destroy();
    }
    return [rejected,passed,host.childElementCount];
  });
  assert.deepEqual(counts,[4,9,0]);assert.deepEqual(errors,[]);
  await ctx.close();console.log('PASS',engine.name(),width);
 }
}finally{await b.close();lab.close()}

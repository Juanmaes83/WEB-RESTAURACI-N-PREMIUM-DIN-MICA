import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {startServer} from './static-server.mjs';
import {tallerEnabled} from '../server/commerce-http.mjs';
import {mkdirSync} from 'node:fs';
const engine=process.env.MOTOR==='webkit'?webkit:chromium;
const dir='tests/screenshots/taller';
mkdirSync(dir,{recursive:true});
for(const env of ['production','preview','development',undefined]){
  assert.equal(tallerEnabled({TALLER_TEST:'1',VERCEL_ENV:env}),env==='preview');
  assert.equal(tallerEnabled({VERCEL_ENV:env}),false);
}
const {server,url}=await startServer(0);
const b=await engine.launch();
try{
  for(const width of [390,1280]){
    const ctx=await b.newContext({viewport:{width,height:900},reducedMotion:'reduce',
      ...(process.env.FILMAR?{recordVideo:{dir,size:{width,height:900}}}:{})});
    const p=await ctx.newPage(),errors=[],assets=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('biblioteca/'))assets.push(r.url())});
    let enabled=false;
    await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:enabled&&r.request().postDataJSON().action==='taller-status'}}));
    await p.goto(url+'/taller-animaciones.html');
    await p.getByText(/Preview unavailable/).waitFor();
    assert.equal(assets.length,0);
    enabled=true;await p.reload();
    const canvas=p.locator('canvas');
    for(const lang of ['es','en']){
      await p.locator('[data-idioma='+lang+']').click();
      for(const piece of ['oil','crew']){
        await p.locator('select').first().selectOption(piece);
        await canvas.waitFor({timeout:8000});
        assert.match(await canvas.getAttribute('aria-label'),lang==='es'?/Merluza/:/Hake/);
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        const first=await canvas.evaluate(c=>c.toDataURL());
        assert.ok(first.length>50000);
        await p.getByRole('button',{name:lang==='es'?'Repetir':'Replay'}).click();
        assert.equal(await canvas.evaluate((c,first)=>c.toDataURL()===first,first),true);
        await p.screenshot({path:dir+'/'+width+'-'+lang+'-'+piece+'.png'});
      }
    }
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.getByText('Replay',{exact:true}).click();
    await p.waitForTimeout(3300);
    await p.screenshot({path:dir+'/'+width+'-moving.png'});
    assert.deepEqual(errors,[]);
    console.log(width,'OK',await p.locator('[role=status]').textContent());
    await ctx.close();
  }
}finally{await b.close();server.close()}

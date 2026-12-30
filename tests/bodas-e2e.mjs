import {startServer} from './static-server.mjs';
import * as pw from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {contentFrom} from '../commerce/invitacion.mjs';
assert.equal(contentFrom({programa:{id:5}}).programa,'');
assert.equal(contentFrom({faq:'a'.repeat(800)}).faq.length,600);
const engine=process.env.MOTOR||'chromium',out=process.env.FOTOS||'tests/screenshots/bodas';
await mkdir(out,{recursive:true});
const browser=await pw[engine].launch(),{server,url}=await startServer(0);
try{
  for(const [width,height] of [[390,844],[1440,900],[320,720]]){
    const c=await browser.newContext({viewport:{width,height},locale:'es-ES'});
    const p=await c.newPage(),errors=[],log=[];
    const shot=async name=>{
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name);
      await p.screenshot({path:out+'/'+name+'-'+width+'.png'});
    };
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>log.push(m.type()+' '+m.text()));
    p.on('response',r=>log.push(r.status()+' '+new URL(r.url()).pathname));
    await p.route('**/api/quotes',r=>r.fulfill({json:{ok:true,enabled:true}}));
    const visit=async params=>{
      await p.goto(url+'/invitacion.html?'+params);
      await p.waitForFunction(()=>document.documentElement.dataset.celebraciones);
    };
    await c.tracing.start({screenshots:true,snapshots:true});
    try{
      await visit('guia&sobre');
      const dialog=p.locator('.lac-fondo');
      await dialog.waitFor();
      await shot('02-sobre');
      await p.locator('.lac-sello').focus();
      await p.keyboard.press('Enter');
      await dialog.waitFor({state:'detached'});
      await shot('02-abierta');
      await p.reload();
      const repeat=p.getByText('Volver a ver el sobre');
      await repeat.waitFor();
      assert.equal(await dialog.count(),0);
      await repeat.click();
      await p.locator('.lac-saltar').click();
      await p.evaluate(()=>localStorage.clear());
      await p.emulateMedia({reducedMotion:'reduce'});
      await visit('guia&sobre');
      await repeat.waitFor();
      assert.equal(await dialog.count(),0);
      await shot('02-reducido');
      await p.emulateMedia({reducedMotion:'no-preference'});
      await visit('guia');
      const go=p.locator('.inv-ir');
      const rect=await go.boundingBox();
      assert.ok(rect.y+rect.height<=height);
      await shot('01-invitacion');
      await p.locator('summary').first().click();
      assert.match(await p.locator('.inv-guia').first().textContent(),/Brindis/);
      await go.click();
      assert.equal(await p.evaluate(()=>document.activeElement.name),'coming');
      await p.keyboard.press('Space');
      await p.fill('[name=name]','Ensayo');
      await p.locator('[data-enviar]').click();
      await p.waitForSelector('.inv-hecho');
      await shot('01-confirmada');
      await visit('guia&estado=cerrada');
      assert.equal(await go.count(),0);
      await shot('01-cerrada');
      await visit('estado=no-existe');
      assert.equal(await p.locator('.inv-guia').count(),0);
      await shot('01-error');
      await visit('');
      assert.equal(await p.locator('.inv-guia').count(),0);
      await shot('01-sin-guia');
      assert.deepEqual(errors,[]);
      console.log('PASS',engine,width);
    }finally{
      await c.tracing.stop({path:out+'/recorrido-'+width+'.zip'});
      await writeFile(out+'/registro-'+width+'.txt',[...log,...errors].join('\n'));
      await c.close();
    }
  }
}finally{await browser.close();server.close()}

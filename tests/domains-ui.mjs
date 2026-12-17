import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {sandbox} from '../server/domains/sandbox.mjs';
const html=await readFile(new URL('domains-demo.html',import.meta.url),'utf8');
const out=process.env.QA_DIR||'qa-domains';
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try{
 for(const width of [390,1280]){
  const engine=sandbox({failOnceAt:'dns'});
  const viewport={width,height:width===390?844:900};
  const page=await browser.newPage({viewport,recordVideo:{dir:out,size:viewport}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.route('**/*',async r=>{
    const url=r.request().url();
    if(url==='https://ensayo.invalid/')return r.fulfill({contentType:'text/html',body:html});
    if(url!=='https://ensayo.invalid/demo'){errors.push('Petición externa');return r.abort()}
    const data=JSON.parse(r.request().postData());
    const json=data.id?engine.advance(data.id):data.begin?{id:engine.begin(data.begin)}:engine.quote(data.host);
    return r.fulfill({json});
  });
  await page.goto('https://ensayo.invalid/');
  const input=page.getByRole('textbox');
  for(const [host,expected] of [['www.marea.es','sin www'],['ocupado.es','ocupado'],['premium.com','excluidos'],['marea.es','205,00 €']]){
    await input.fill(host);await input.press('Enter');
    await page.getByText(expected,{exact:false}).waitFor();
    assert.equal(await page.locator('#go').isVisible(),host==='marea.es');
  }
  for(const [stage,expected] of [['precio','205,00 €'],['dns','Falló'],['final','Simulación completada']]){
    if(stage!=='precio')await page.locator('#go').click();
    await page.getByText(expected,{exact:false}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.waitForTimeout(1400); // Tiempo de lectura para el vídeo, tras validar el estado.
    await page.screenshot({path:out+'/'+width+'-'+stage+'.png',fullPage:true});
  }
  assert.equal(await page.locator('#go').isVisible(),false);
  assert.deepEqual(errors,[]);
  const video=page.video();await page.close();await video.saveAs(out+'/'+width+'.webm');
  console.log('PASS',width,'filtros, precio, DNS y recuperación');
 }
}finally{await browser.close()}

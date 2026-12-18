import {estimate,report} from '../server/domains/margin.mjs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const out=process.env.QA_DIR||'qa-domains';
await mkdir(out,{recursive:true});
assert.equal(estimate(1000,400,600).margin,10546);
assert.throws(()=>estimate(-1,0,0));
const browser=await chromium.launch();
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.setContent(report());
  const output=page.locator('output');
  assert.match(await output.innerText(),/105,46/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:out+'/margen-'+width+'.png',fullPage:true});
  await page.getByLabel('Alojamiento €/mes').fill('20');
  assert.match(await output.innerText(),/-86,54/);
  await page.getByLabel('Dominio €/año').fill('-1');
  assert.match(await output.innerText(),/Revisa/);
  await page.close();
 }
 console.log('PASS informe interno, beneficio, pérdidas e importes inválidos');
}finally{await browser.close()}

import {abre,F,fin} from './base.mjs';import fs from 'node:fs';
const p=await abre({w:1440,h:1500});await p.evaluate(()=>RestaurantStudioOrden.va('redes'));await p.waitForSelector('#studio .prs table');
const q=k=>p.locator(`#studio .prs [data-prs="${k}"]`).first(),e=()=>p.evaluate(()=>RestaurantPublicarStudio.ui.estado());
await p.evaluate(()=>document.querySelector('.prs-platos button').click());await p.waitForFunction(()=>RestaurantPublicarStudio.ui.estado().pintado,null,{timeout:15000});
await q('nombre-precio').click();await p.waitForFunction(()=>RestaurantPublicarStudio.ui.estado().pintado);await q('texto-plato').click();await q('dia').fill('2026-12-31');await q('dia').dispatchEvent('change');await q('red-facebook').click();await q('red-cliente').click();await p.waitForTimeout(600);
await p.screenshot({path:F+'edit1.png'});await p.evaluate(()=>document.querySelector('#studio-scroll').scrollTop=1100);await p.waitForTimeout(300);await p.screenshot({path:F+'edit2.png'});
await q('publicar').click();await p.waitForSelector('[data-red=instagram] [data-prs=descargar]',{timeout:20000});await p.waitForTimeout(600);await p.screenshot({path:F+'pub.png'});
const [d]=await Promise.all([p.waitForEvent('download'),q('descargar').click()]);await d.saveAs(F+d.suggestedFilename());console.log(d.suggestedFilename());
const [a]=await Promise.all([p.waitForEvent('download'),q('aviso').click()]);await a.saveAs(F+'aviso.ics');console.log(fs.readFileSync(F+'aviso.ics','utf8'));
await q('volver').click();await p.waitForTimeout(500);await p.screenshot({path:F+'cal2.png'});
/* vídeo propio */
await q('nueva').click();await p.locator('[data-prs=archivo]').setInputFiles(process.env.V||'prueba.mp4');await p.waitForFunction(()=>RestaurantPublicarStudio.ui.estado().pintado,null,{timeout:20000}).catch(async()=>console.log('no pinta',await p.locator('.prs-di').textContent()));
await q('titular').fill('Hoy, a la brasa');await q('segundos').selectOption('6');await p.waitForTimeout(700);await p.screenshot({path:F+'vid.png'});await q('publicar').click();await q('crear').click();const t=Date.now();await p.waitForFunction(()=>/Vídeo listo|No se ha|no sabe/.test(document.querySelector('.prs-di').textContent),null,{timeout:150000});console.log(await p.locator('.prs-di').textContent(),(Date.now()-t)/1000);
if(await q('descargar').count()){const [v]=await Promise.all([p.waitForEvent('download'),q('descargar').click()]);await v.saveAs(F+'video.mp4');console.log(v.suggestedFilename())}
console.log(await e(),p.bad);await fin();

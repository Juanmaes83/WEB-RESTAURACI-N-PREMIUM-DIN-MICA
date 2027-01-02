import {abre,F,fin} from './base.mjs';import fs from 'node:fs';
const p=await abre({w:1440,h:1500});await p.evaluate(()=>RestaurantStudioOrden.va('redes'));await p.waitForSelector('#studio .prs table');
const q=k=>p.locator(`#studio .prs [data-prs="${k}"]`).first(),e=()=>p.evaluate(()=>RestaurantPublicarStudio.ui.estado());
/* vídeo propio */
await q('nueva').click();await p.locator('[data-prs=archivo]').setInputFiles('/tmp/claude-0/s/483935404854/scratchpad/dev/red/prueba.mp4');await p.waitForFunction(()=>RestaurantPublicarStudio.ui.estado().pintado,null,{timeout:20000}).catch(async()=>console.log('no pinta',await p.locator('.prs-di').textContent()));
await q('titular').fill('Hoy, a la brasa');await q('segundos').selectOption('6');await p.waitForTimeout(700);await p.screenshot({path:F+'vid.png'});await q('publicar').click();await q('crear').click();const t=Date.now();await p.waitForFunction(()=>/Vídeo listo|No se ha|no sabe/.test(document.querySelector('.prs-di').textContent),null,{timeout:150000});console.log(await p.locator('.prs-di').textContent(),(Date.now()-t)/1000);
if(await q('descargar').count()){const [v]=await Promise.all([p.waitForEvent('download'),q('descargar').click()]);await v.saveAs(F+'video.mp4');console.log(v.suggestedFilename())}
console.log(await e(),p.bad);await fin();

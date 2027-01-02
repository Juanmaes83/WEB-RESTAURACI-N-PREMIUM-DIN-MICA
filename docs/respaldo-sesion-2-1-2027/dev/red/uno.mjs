import {abre,F,fin} from './base.mjs';
const p=await abre();await p.evaluate(()=>RestaurantStudioOrden.va('clientes'));await p.waitForTimeout(1200);await p.screenshot({path:F+'zona.png'});
await p.evaluate(()=>RestaurantStudioOrden.va('redes'));await p.waitForSelector('#studio .prs table',{timeout:15000}).catch(()=>console.log('sin tabla'));await p.waitForTimeout(800);await p.screenshot({path:F+'cal.png'});
console.log(await p.evaluate(()=>[RestaurantPublicarStudio.ui?.estado(),document.querySelector('.prs')?.textContent.slice(0,300)]),p.bad);await fin();

import {abre,fin} from '../red/base.mjs';
const D='/tmp/claude-0/s/483935404854/scratchpad/dev/f2/',p=await abre({w:1440,h:900}),va=async(id,ms=900)=>{await p.evaluate(i=>RestaurantStudioOrden.va(i),id);await p.waitForTimeout(ms)};
await va('extras',2500);await p.waitForFunction(()=>document.querySelector('.fs-m13-admin'));
for(const id of ['traer','montar','entrada','dia','clientes','clientela','extras']){await va(id);await p.screenshot({path:D+`b-${id}.png`})}
await va('vinos');await p.click('.sto-primero');await p.waitForTimeout(700);await p.screenshot({path:D+'b-vinos.png'});
await p.evaluate(()=>{const C=RestaurantStudioConfig;C.set('visit.address','C/ Mayor, 12, Alicante');C.set('modules.location.address.street','Calle del Mar 3');C.set('visit.service','13:00–16:00 y 20:30–23:30');C.set('modules.location.hours','Martes a domingo, 13 a 16 h');C.set('visit.contact','965 12 34 56');C.set('modules.location.phone','+34 965 12 34 56')});
await va('contacto');await p.screenshot({path:D+'b-contacto.png'});console.log('errores',p.bad);await fin();

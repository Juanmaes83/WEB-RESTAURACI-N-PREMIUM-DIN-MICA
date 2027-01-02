import {abre,fin} from '../red/base.mjs';
const p=await abre({w:1440,h:900});
for(const id of ['extras','plano']){await p.evaluate(i=>RestaurantStudioOrden.va(i),id);await p.waitForTimeout(2500)}
const r=await p.evaluate(async()=>{const o={};for(const k of ['order','reservations']){const x=document.querySelector(`#studio .studio-panel[data-panel=${k}]`);o[k]=!x?null:[...x.children].map(n=>n.tagName+'.'+n.className+(n.hidden?' [h]':'')+' | '+n.textContent.trim().slice(0,60))}return o});
console.log(JSON.stringify(r,null,1));console.log((await p.evaluate(()=>RestaurantStudioOrden.state().hay)).join());
for(const id of ['traer','alergenos','montar','entrada','pedidos','clientela','vinos','reservas']){await p.evaluate(i=>RestaurantStudioOrden.va(i),id);await p.waitForTimeout(700);await p.screenshot({path:`/tmp/claude-0/s/483935404854/scratchpad/dev/f2/a-${id}.png`})}
await fin();

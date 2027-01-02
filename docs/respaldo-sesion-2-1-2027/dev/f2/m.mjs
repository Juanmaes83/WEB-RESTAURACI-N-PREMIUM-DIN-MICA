import {abre,fin,url,br} from '../red/base.mjs';
const p=await abre({});const va=async(id,ms=700)=>{await p.evaluate(i=>RestaurantStudioOrden.va(i),id);await p.waitForTimeout(ms)};
await va('mapa',2500);
const L=()=>p.evaluate(()=>[...document.querySelectorAll('#studio .studio-panel textarea,#studio .studio-panel input')].filter(e=>e.getClientRects().length&&/^(textarea|text|search|)$/.test(e.type)).slice(0,4).map(e=>[e.outerHTML.slice(0,160),e.value,window.__e===e]));
console.log('mapa',await L());
await p.evaluate(()=>{const e=[...document.querySelectorAll('#studio .studio-panel textarea,#studio .studio-panel input')].find(e=>e.getClientRects().length&&/^(textarea|text|search|)$/.test(e.type));window.__e=e;e.focus();e.select()});await p.keyboard.type('medias mapa');console.log('tecleado',(await L())[0]);await va('contacto',50);await va('mapa',300);console.log('vuelta',(await L())[0],await p.evaluate(()=>window.__e.isConnected));
await fin();

/* B49 · Qué dice cada papel impreso de una fiesta y si sigue diciendo la verdad. Sin red ni pantalla: lo usan el Studio y las pruebas.
   El QR no entra aquí a propósito: lleva siempre a la misma dirección, cambie lo que cambie. Ver docs/INVITACIONES.md */
const txt=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',DIA=/^\d{4}-\d{2}-\d{2}$/;
/* el tarjetón de la mesa solo lleva el nombre de la fiesta: así casi nunca se queda viejo */
export const PIEZAS=Object.freeze({cartel:Object.freeze(['title','hosts','event','time','place']),mesa:Object.freeze(['title']),mano:Object.freeze(['title','hosts','event','time','place'])});
/* c: la invitación ya pasada por soloFecha. Con «Reserva la fecha», el sitio es la ciudad y no hay hora */
export const dice=(k,c,event)=>{const v={title:txt(c?.title,80),hosts:txt(c?.hosts,80),event:DIA.test(event||'')?event:'',time:c?.avance?'':txt(c?.time,5),place:txt(c?.avance?c.ciudad:c?.place,120)};return Object.fromEntries(PIEZAS[k].map(x=>[x,v[x]]))};
/* lo guardado en la invitación → {cartel:{v,f,dice}}; lo que no cuadra, fuera */
export function papelFrom(raw){const o={};if(raw&&typeof raw==='object')for(const k of Object.keys(PIEZAS)){const p=raw[k];if(!p||!Number.isInteger(p.v)||p.v<1||p.v>999||!DIA.test(p.f||''))continue;o[k]={v:p.v,f:p.f,dice:Object.fromEntries(PIEZAS[k].map(x=>[x,txt(p.dice?.[x],120)]))}}return o}
/* → [{campo,antes,ahora}] con lo que el papel dice mal; vacío si sigue valiendo o no se imprimió */
export const cambios=(p,ahora)=>p?Object.keys(p.dice).filter(x=>p.dice[x]!==ahora[x]).map(campo=>({campo,antes:p.dice[campo],ahora:ahora[campo]})):[];
/* la versión que llevará el próximo: la misma si dice lo mismo */
export const version=(p,ahora)=>!p?1:cambios(p,ahora).length?Math.min(999,p.v+1):p.v;

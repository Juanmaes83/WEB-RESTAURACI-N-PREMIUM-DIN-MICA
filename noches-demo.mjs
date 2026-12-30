/* Noches inventadas para el ensayo (noches.html?ensayo=1). Fotos de la biblioteca de la casa; las fechas salen de hoy para que nunca caduquen. */
import {revisa,publicas} from './commerce/noches.mjs';
import {carta,MARCA,modelo} from './experiencias-demo.mjs';
const dia=(n,h)=>{const d=new Date(Date.now()+n*864e5).toISOString().slice(0,10);return `${d}T${h}:00Z`};
export const noches=()=>({lista:[
  {id:'jazz',on:true,es:'Jazz a la luz de la luna',en:'Jazz by moonlight',fecha:dia(3,'19:30'),foto:'jardin',programa:[{hora:'20:30',es:'Copa de bienvenida en la terraza',en:'Welcome drink on the terrace'},{hora:'21:15',es:'Cena a la luz de las velas',en:'Candlelit dinner'},{hora:'22:30',es:'Trío de jazz en directo',en:'Live jazz trio'}],ids:['burrata','ceviche','coulant']},
  {id:'cata',on:true,es:'Tres vinos y sus quesos',en:'Three wines and their cheeses',fecha:dia(9,'18:00'),foto:'cata',programa:[{hora:'19:00',es:'Presentación de los vinos',en:'Meet the wines'},{hora:'19:30',es:'Cata guiada',en:'Guided tasting'}],ids:['manchego','croquetas']},
  {id:'brasa',on:true,es:'La noche de la brasa',en:'Night of the grill',fecha:dia(16,'20:00'),foto:'salon',completo:true,programa:[{hora:'21:00',es:'Se enciende la parrilla',en:'The grill is lit'}],ids:['chuleton']}]});
export async function demo(){const c=carta();c.modules.noches=noches();const r=revisa(c,{modelo:await modelo()});return {name:c.brand.name,noches:publicas(r),menu:r.menu,reservar:true,marca:MARCA}}

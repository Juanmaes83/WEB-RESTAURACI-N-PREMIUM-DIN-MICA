/* F3 · La caja que se abre: qué se ve en cada estado del pedido. Puro: sin reloj, sin red y sin DOM.
   La caja solo se abre con el estado «listo» que manda el servidor. Aquí no entra la hora prevista a propósito. */
export const TOTAL=72;
/* [desde, hasta]: el tramo que se ve al llegar a ese estado; se queda parada en «hasta» hasta que el servidor diga otra cosa */
const TRAMO={received:[0,0],accepted:[0,8],preparing:[8,44],ready:[45,60],out_for_delivery:[60,71],picked_up:[60,71],delivered:[71,71]};
const FIN=['picked_up','delivered'];
/* escena para un estado; null = no hay caja (pago pendiente o fallido, o un estado que no conocemos) */
export function scene(status){if(status==='cancelled')return {cut:true};const t=TRAMO[status];return t?{from:t[0],to:t[1],open:status==='ready',end:FIN.includes(status)}:null}
/* de dónde a dónde se mueve al pasar de un estado a otro. prev null = la página se acaba de abrir: solo se ve el tramo del estado actual */
export function plan(prev,status,at=0){
  const s=scene(status);if(!s||s.cut)return s;
  if(prev===status)return {...s,from:at};
  if(prev==null||!scene(prev)||scene(prev).cut)return {...s,from:FIN.includes(status)?s.to:s.from};
  return s.to>=at?{...s,from:at}:{...s,from:s.to};
}

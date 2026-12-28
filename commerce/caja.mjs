/* F3 · La caja que se abre: qué se ve en cada estado del pedido. Puro: sin reloj, sin red y sin DOM.
   La caja solo se abre con el estado «listo» que manda el servidor. Aquí no entra la hora prevista a propósito.
   La escena es una línea de pasos que solo avanza: 0-20 se llena · 20-44 se cierra · 44-68 se abre · 68-92 se cierra · 92-104 se la llevan */
const BAJANDO=30;
export const LLENO=20,CERRADA=44,TOTAL=45,FUERA=104;
const TRAMO={received:[0,0],accepted:[0,4],preparing:[4,44],ready:[44,68],out_for_delivery:[68,FUERA],picked_up:[68,FUERA],delivered:[FUERA,FUERA]};
/* paso → fotograma y cuánto se ha ido ya de la mesa (0-1) */
export function shot(u){const c=Math.max(0,Math.min(FUERA,u));return {f:c<=44?c:c<=68?88-c:c<=92?c-48:CERRADA,away:c<=92?0:(c-92)/12}}
/* escena para un estado; null = no hay caja (pago pendiente o fallido, o un estado que no conocemos).
   Cancelado: la caja se cierra y se sella; no se abre */
export function scene(status){if(status==='cancelled')return {cut:true,to:CERRADA};const t=TRAMO[status];return t?{from:t[0],to:t[1],open:status==='ready',end:t[1]===FUERA}:null}
/* de dónde a dónde al pasar de un estado a otro. prev null = la página se acaba de abrir. jump = no hay camino hacia delante: se funde a la imagen nueva */
export function plan(prev,status,at=0){
  const s=scene(status);if(!s)return s;
  if(s.cut){
    /* cancelar es cerrar la tapa desde donde esté, y luego sellar. Solo si aún se está llenando (o ya se iba) no hay camino: se funde a la tapa bajando.
       Al irse, 68-92 enseña los mismos fotogramas que 20-44: se sigue por esos */
    if(prev==null)return {...s,from:CERRADA,jump:true,quiet:true};
    if(at>=LLENO&&at<=68)return {...s,from:at,jump:false,quiet:false};
    if(at>68&&at<=92)return {...s,from:at-48,jump:false,quiet:false};
    return {...s,from:at<LLENO?BAJANDO:CERRADA,jump:true,quiet:false};
  }
  if(prev===status)return {...s,from:at};
  const p=prev==null?null:scene(prev);
  if(!p||p.cut)return {...s,from:s.end?s.to:s.from,jump:!!p};
  return s.to>=at?{...s,from:at}:{...s,from:s.from,jump:true};
}

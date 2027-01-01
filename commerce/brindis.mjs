/* B65 · el brindis a la vez: una sola hora, guardada en la base, y cada pantalla pone en hora su reloj con el servidor. Reglas puras: ni red ni página. Ver docs/WEB-VIVA-EVENTO-IMPLEMENTACION.md */
export const SALUD=12e3,MAXIMO=11*6e4,ELEGIR=Object.freeze([120,180,300]);
/* la hora del brindis si todavía importa: falta poco o acaba de ser. null: no hay */
export function brindisDe(toast,now){const at=typeof toast==='number'?toast:Date.parse(toast||'');return Number.isFinite(at)&&at-now<MAXIMO&&now<at+SALUD?at:null}
/* en qué está: una franja mientras falta, la copa a pantalla completa al final, y el «¡Salud!» */
export function paso(at,now,entera=2e4){const q=at-now;return at==null||q>=MAXIMO||q<=-SALUD?'':q<=0?'salud':q<=entera?'copa':'espera'}
/* lo que se lee: 1:05. Llega a 0:00 justo al brindar, nunca antes */
export const reloj=ms=>{const s=Math.max(0,Math.ceil(ms/1e3));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* la diferencia con el servidor. De varias preguntas, la más rápida: es la que menos puede engañar. {salio, volvio} en el reloj de aquí; {at} en el de allí */
export function diferencia(muestras){const m=muestras.filter(x=>[x?.at,x?.salio,x?.volvio].every(Number.isFinite)&&x.volvio>=x.salio).sort((a,b)=>a.volvio-a.salio-(b.volvio-b.salio))[0];return m?{off:m.at-(m.salio+m.volvio)/2,error:(m.volvio-m.salio)/2}:null}

/* F39 · Ritmo de cocina: las cuentas, sin red ni pantalla (1/1/2027). Las usan el servidor, la pantalla y las pruebas.
   · Un plato cuenta en el cuarto de hora en que tiene que salir. Lo que va tarde cuenta en el de ahora.
   · La barra no cuenta: solo lo que hace la cocina (C39).
   · Lo que no cabe en un cuarto pasa al siguiente: de ahí sale el retraso.
   · Aquí se propone; frenar lo decide siempre una persona. Ver docs/RITMO-DE-COCINA.md */
import {prepLines} from './kitchen-board.mjs';
import {localParts} from './locations.mjs';
export const TRAMO=15,TRAMOS=8,TOPE=12,MAX_TOPE=200,MINUTOS=[0,15,30,45],DURA=[30,60,120];
const CUARTO=TRAMO*60000,VIVO=['pending','accepted','preparing'];

/* platos que le quedan a la cocina de un pedido */
export function platos(o){
  if(!VIVO.includes(o.status)||o.parts?.kitchen==='ready'||o.puestos?.some(p=>p.id==='kitchen'&&p.status==='ready'))return 0;
  return deCocina(o.lines||o.prep);
}
export const deCocina=lines=>prepLines(lines).filter(p=>p.st!=='bar').reduce((n,p)=>n+(p.qty|0),0);

/* los próximos ocho cuartos de hora, con los pedidos de cada uno */
export function tramos(orders,{now,tz='Europe/Madrid'}){
  const t0=Math.floor(now/CUARTO)*CUARTO,out=Array.from({length:TRAMOS},(_,i)=>({start:new Date(t0+i*CUARTO).toISOString(),hora:hora(t0+i*CUARTO,tz),platos:0,pedidos:[]}));
  let luego=0;
  for(const o of [...(orders||[])].sort((a,b)=>String(a.promisedAt).localeCompare(String(b.promisedAt)))){
    const n=platos(o),t=Date.parse(o.promisedAt);if(!n||!Number.isFinite(t))continue;
    const i=Math.max(0,Math.floor((t-t0)/CUARTO));if(i>=TRAMOS){luego+=n;continue}
    out[i].platos+=n;out[i].pedidos.push({ref:o.ref,platos:n,tarde:t<now,hora:hora(t,tz),...(o.mesa||o.address?.mesa?{mesa:o.mesa||o.address.mesa}:{})});
  }
  return {tramos:out,luego};
}
export const hora=(t,tz)=>{const m=localParts(t,tz).minutes;return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};

/* cuánto se retrasa la cocina si no entra nada más, y qué freno se propone */
export function carga(L,tope=TOPE){
  let pasa=0,retraso=0,peor=-1;
  L.forEach((x,i)=>{pasa=Math.max(0,pasa+x.platos-tope);const m=Math.ceil(pasa/tope*TRAMO);if(m>retraso){retraso=m;peor=i}});
  const estado=retraso?'sobra':L.slice(0,2).some(x=>x.platos>=tope*.8)?'justa':'bien';
  const min=Math.ceil(retraso/TRAMO)*TRAMO;
  return {estado,retraso,peor,propone:!retraso?null:min>45?{pausa:true,minutos:0,dura:30}:{pausa:false,minutos:min,dura:60}};
}
/* lo que pide la pantalla, limpio; null si no vale */
export function freno(b){
  const dura=Number(b?.dura),minutos=Number(b?.minutos)||0,pausa=b?.pausa===true;
  if(b?.quita===true)return {quita:true};
  if(!DURA.includes(dura)||!MINUTOS.includes(minutos)||(!pausa&&!minutos))return null;
  return {pausa,minutos:pausa?0:minutos,dura,mesas:b.mesas===true};
}

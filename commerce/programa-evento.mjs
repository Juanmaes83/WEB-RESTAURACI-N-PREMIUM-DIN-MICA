// Cada bloque pertenece al día del evento (0) o a la jornada siguiente (1).
import {validTimezone,localParts} from './locations.mjs';
export const MAX_ACTOS=12;
const texto=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const lineas=s=>texto(s,600).replace(/\r/g,'');
export function guiaPublica(c){
  return {
    programa:lineas(c.programa),faq:lineas(c.faq),zona:texto(c.zona,64)||'Europe/Madrid',
    actos:Array.isArray(c.actos)?c.actos.slice(0,MAX_ACTOS).map(a=>({
      id:texto(a?.id,40),dia:a?.dia===1?1:0,inicio:texto(a?.inicio,5),fin:texto(a?.fin,5),
      titulo:texto(a?.titulo,64),lugar:texto(a?.lugar,80),nota:texto(a?.nota,120),cambio:a?.cambio===true
    })):[]
  };
}
const hora=/^([01]\d|2[0-3]):[0-5]\d$/;
const minuto=(ms,zona)=>{
  const {date,minutes}=localParts(ms,zona);
  return Date.parse(date+'T00:00Z')+minutes*60000;
};
// Probar los desplazamientos de ambos lados del cambio. Ningún resultado o dos
// resultados requieren corregir la hora en lugar de elegir por el anfitrión.
function instante(local,zona){
  const candidatos=new Set();
  for(const ms of [local-86400000,local,local+86400000]){
    const candidato=local+ms-minuto(ms,zona);
    if(minuto(candidato,zona)===local)candidatos.add(candidato);
  }
  return candidatos.size===1?[...candidatos][0]:NaN;
}
export function horario({actos=[],zona},fecha){
  if(!actos.length)return {filas:[]};
  const base=Date.parse(fecha+'T00:00Z');
  if(!Number.isFinite(base)||!validTimezone(zona)||!zona||actos.length>MAX_ACTOS)return {error:'zona',indice:0};
  const filas=[],ids=new Set();
  for(const [indice,a] of actos.entries()){
    if(!a.titulo.trim()||!hora.test(a.inicio)||(a.fin&&!hora.test(a.fin))||
       !/^[a-zA-Z0-9-]{1,40}$/.test(a.id)||ids.has(a.id))return {error:'datos',indice};
    ids.add(a.id);
    const local=h=>base+a.dia*86400000+(Number(h.slice(0,2))*60+Number(h.slice(3)))*60000;
    const desde=instante(local(a.inicio),zona);
    const hasta=a.fin?instante(local(a.fin),zona):null;
    if(!Number.isFinite(desde)||(a.fin&&!Number.isFinite(hasta)))return {error:'reloj',indice};
    const anterior=filas.at(-1);
    if((a.fin&&hasta<=desde)||(anterior&&(anterior.desde>=desde||anterior.hasta>desde)))return {error:'orden',indice};
    if(anterior&&anterior.hasta===null)anterior.hasta=desde;
    filas.push({...a,desde,hasta});
  }
  const ultimo=filas.at(-1);
  // Sin fin explícito, el último momento termina al cambiar su fecha local.
  ultimo.fecha=localParts(ultimo.desde,zona).date;
  return {filas};
}
export function fase(a,ahora,zona){
  if(ahora<a.desde)return 'previsto';
  return (a.hasta===null?localParts(ahora,zona).date!==a.fecha:ahora>=a.hasta)?'pasado':'actual';
}

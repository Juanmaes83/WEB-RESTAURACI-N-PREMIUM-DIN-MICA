/* El dueño elige día y hora de su local en un calendario; lo guardado sigue llevando el desplazamiento escrito (AR02).
   aLocal('2098-01-01T10:00+01:00','Europe/Madrid') → '2098-01-01T10:00' · aGuardar hace el camino inverso.
   La hora repetida de octubre se queda con la primera; la que no existe en marzo se devuelve sin desplazamiento y el servidor pide revisarla. */
import {localParts} from './locations.mjs';
const junta=(ms,zona)=>{const p=localParts(ms,zona),n=x=>String(x).padStart(2,'0');return p.date+'T'+n(Math.floor(p.minutes/60))+':'+n(p.minutes%60)};
export function aLocal(guardado,zona){
  const ms=Date.parse(guardado||'');
  try{return Number.isFinite(ms)?junta(ms,zona):''}catch{return ''}
}
export function aGuardar(local,zona,antes=''){
  const v=String(local||'').slice(0,16);
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v))return '';
  if(antes&&aLocal(antes,zona)===v)return antes;          // sin cambios, se respeta lo que había
  const utc=Date.parse(v+'Z');
  if(!Number.isFinite(utc))return '';
  for(let m=14*60;m>=-12*60;m-=15){                        // de mayor a menor: la primera de las dos repetidas
    try{if(junta(utc-m*60000,zona)!==v)continue}catch{return v}
    const n=x=>String(x).padStart(2,'0'),a=Math.abs(m);
    return v+(m<0?'-':'+')+n(Math.floor(a/60))+':'+n(a%60);
  }
  return v;
}
export const cuando=(guardado,zona,lang)=>{
  const ms=Date.parse(guardado||'');
  return Number.isFinite(ms)?new Date(ms).toLocaleString(lang==='en'?'en-GB':'es-ES',{timeZone:zona,day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
};

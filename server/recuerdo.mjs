/* F30 · Recuerdo de la degustación, en el servidor (1/1/2027, dormido con RECUERDO_TEST). POST /api/quotes {restaurantId, action:'recuerdo'}
   → la marca y los platos de la carta publicada, con su foto. Solo lee: lo que el cliente elige, escribe o fotografía no llega aquí. Ver docs/RECUERDO-DE-LA-DEGUSTACION.md */
import {moduleOn} from './encendido.mjs';
import {publicada} from './pedir-mesa.mjs';
import {platosDe} from './guia.mjs';
import {marcaPublicada} from './marca.mjs';
export const recuerdoEnabled=(e=process.env,id)=>moduleOn('RECUERDO_TEST',id,e);
export async function recuerdo({rpc,restaurantId,sign=async()=>({}),env=process.env}){
  if(!recuerdoEnabled(env,restaurantId))return {status:404,ok:false,reason:'recuerdo'};
  let p;try{p=await publicada({rpc,restaurantId})}catch{return {status:503,ok:false,reason:'unavailable'}}
  if(!p)return {status:404,ok:false,reason:'publicar'};
  const lo=({name,sec,short})=>({name,sec,short});
  return {status:200,ok:true,marca:await marcaPublicada(p.config,p.id,sign),
    platos:(await platosDe(p,sign)).map(d=>({id:d.id,...lo(d),foto:d.foto,orienta:!!d.foto&&!/^https:/.test(d.foto),...(d.en?{en:lo(d.en)}:{})}))};
}

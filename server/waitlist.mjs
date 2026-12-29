/* C05 · Lista de espera por QR (en rama, sin fusionar). Sin teléfono ni correo del cliente.
   POST /api/quotes {restaurantId, action:'wait', key, guest, party} → apunte (o el mismo si reintenta)
   POST /api/quotes {restaurantId, action:'waitStatus', ticket}       → estado, posición aproximada, oferta
   POST /api/quotes {restaurantId, action:'waitAnswer', ticket, answer:'confirm'|'leave'} */
import {moduleOn} from './encendido.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const KEY=/^[A-Za-z0-9_-]{16,64}$/;
const REASONS={closed:409,full:409,party:422,guest:422,key:422,state:409};

/* Dormida (Lote D, 22/12/2026): las funciones son candidatas; sin WAITLIST_TEST=1, o en Producción, ni página ni panel ni rutas. */
export const waitlistEnabled=(env=process.env,id)=>moduleOn('WAITLIST_TEST',id,env);
export function waitlistService({rpc}){
  const shape=r=>({ticket:r.ticket,status:r.status,guest:r.guest,party:r.party,ahead:r.ahead??null,table:r.table??null,graceSeconds:r.graceSeconds??null});
  const out=(r,ok)=>{
    if(!r)return {status:404,ok:false,reason:'unknown'};
    if(r.error)return {status:REASONS[r.error]||422,ok:false,reason:r.error,...(r.maxParty?{maxParty:r.maxParty}:{}),...(r.ticket?{entry:shape(r)}:{})};
    return {status:ok,ok:true,entry:shape(r)};
  };
  return {
    async join(restaurantId,{key,guest,party}){
      if(!KEY.test(String(key||'')))return {status:422,ok:false,reason:'key'};
      const n=Number(party);if(!Number.isInteger(n))return {status:422,ok:false,reason:'party'};
      const g=String(guest||'').trim();if(!g||g.length>60)return {status:422,ok:false,reason:'guest'};
      const r=await rpc('restaurant_waitlist_join',{p_restaurant:restaurantId,p_key:key,p_guest:g,p_party:n});
      return out(r,r&&r.fresh?201:200);
    },
    async status(ticket){
      if(!UUID.test(String(ticket||'')))return {status:422,ok:false,reason:'ticket'};
      return out(await rpc('restaurant_waitlist_status',{p_ticket:ticket}),200);
    },
    async answer(ticket,answer){
      if(!UUID.test(String(ticket||'')))return {status:422,ok:false,reason:'ticket'};
      if(!['confirm','leave'].includes(answer))return {status:422,ok:false,reason:'answer'};
      return out(await rpc('restaurant_waitlist_answer',{p_ticket:ticket,p_answer:answer}),200);
    }
  };
}

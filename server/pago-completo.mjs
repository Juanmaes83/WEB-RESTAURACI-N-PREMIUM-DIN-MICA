/* C10 · Pagar completo (30/12/2026): recogida o entrega, la hora, y los puntos del club al pagar online.
   POST /api/quotes {restaurantId, action:'pago-opciones'} → si está despierto, qué ofrece cada local, sus horas libres y, con sesión, los puntos.
   · Solo enseña. El precio, la tarifa, la hora y el saldo los vuelve a mirar el servidor al hacer el presupuesto y al confirmarlo (server/quotes.mjs).
   · Dormido: PAGO_COMPLETO_TEST. Sin la candidata checkout_points.sql no se ofrecen puntos; lo demás funciona. Ver docs/PAGAR-COMPLETO.md */
import {moduleOn} from './encendido.mjs';
import {rewardsService,CLUB_V1} from './rewards.mjs';
import {pricingFromSnapshot} from './quotes.mjs';
import {freeSlots,serviceDay,enPausa} from '../commerce/locations.mjs';

export const pagoCompletoOn=(id,e=process.env)=>moduleOn('PAGO_COMPLETO_TEST',id,e);
/* la página de Stripe caduca: así los puntos de un pedido sin pagar vuelven el mismo rato. Sale de la caducidad del presupuesto para que repetir pida lo mismo */
export const caducaEn=q=>Math.ceil((Date.parse(q.expiresAt)+31*60000)/1000);

/* de quién es la sesión y cuánto tiene; null sin sesión. Se mira una vez por petición */
export function clubDe({rpc,restaurantId,quien,now}){
  let v;return ()=>v??=(async()=>{const u=await quien();if(!u?.id)return null;
    const c=await rewardsService({rpc,restaurantId,...(now?{now}:{})}).sync(u.id);return {userId:u.id,program:c.program,balance:c.balance,redeem:c.redeem}})();
}
export async function pagoOpciones({rpc,restaurantId,quien=async()=>null,solo=false,cp='',now=()=>Date.now(),env=process.env}){
  if(!pagoCompletoOn(restaurantId,env))return {status:200,ok:true,enabled:false};
  if(solo)return {status:200,ok:true,enabled:true};
  const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});
  if(!c?.publication)return {status:200,ok:true,enabled:true,sites:[],club:null};
  const {sites}=pricingFromSnapshot(c.publication.snapshot,{version:c.publication.version,now:now()});
  /* ¿llegáis a este código postal? Se contesta sí o no, sin enseñar la lista */
  if(cp)return {status:200,ok:true,enabled:true,reparten:sites.filter(s=>s.delivery.enabled&&s.delivery.feeMinor!==null&&s.delivery.postcodes.has(String(cp).trim())).map(s=>s.id)};
  const booked=new Map();for(const b of c.bookings||[]){if(!booked.has(b.locationId))booked.set(b.locationId,new Map());booked.get(b.locationId).set(b.slot,b.booked)}
  const out=sites.map(s=>({id:s.id,name:s.name,address:s.address,timezone:s.timezone,currency:s.currency,today:serviceDay(s,now()),...(enPausa(s,now())?{vuelve:enPausa(s,now())}:{}),pickup:s.pickup.enabled,
    delivery:s.delivery.enabled&&s.delivery.feeMinor!==null&&s.delivery.postcodes.size?{feeMinor:s.delivery.feeMinor}:null,
    slots:freeSlots(s,now(),{booked:booked.get(s.id)}).map(x=>({start:x.start,day:x.serviceDay,time:x.localTime}))}));
  /* los puntos solo se ofrecen si la base sabe gastarlos y devolverlos */
  const u=await quien().catch(()=>null),p={p_restaurant:restaurantId,p_program:CLUB_V1.program,p_now:null};
  const listo=await rpc('rewards_release',{...p,p_user:u?.id||'00000000-0000-0000-0000-000000000000'}).then(()=>true,()=>false);
  let club=null;
  if(listo){const s=u?await rewardsService({rpc,restaurantId,now}).sync(u.id).catch(()=>null):null;club={session:!!u,balance:s?.balance??null,redeem:CLUB_V1.redeem}}
  return {status:200,ok:true,enabled:true,sites:out,club};
}

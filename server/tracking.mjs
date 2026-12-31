/* FS13 en el servidor: el cliente sigue su pedido con un enlace de invitado firmado.
   Mismo contrato que commerce/tracking.mjs: token HMAC sin datos personales (referencia, caducidad, época),
   2 h, revocable; pedido ajeno, inexistente o token inválido → la MISMA respuesta 404.
   El estado sale de cocina (FS12) y del pago (FS11), sin retroceder (advance). */
import {esDeMesa} from '../commerce/quote.mjs';   /* C9 */
import {partes} from '../commerce/puestos.mjs';   /* C39 */
import {LABELS,steps,advance,same,hmac,b64u,fromB64u} from '../commerce/tracking.mjs';

const enc=new TextEncoder();
const NOT_FOUND={status:404,ok:false,reason:'not-found'};
/* estado visible: pago pendiente o fallido, cancelado, o el paso de cocina (pending de cocina = recibido) */
export function visibleStatus(v){
  if(v.cancelled||v.kitchenStatus==='cancelled'||v.payment==='refunded')return 'cancelled';
  if(v.payment==='pending'||v.payment==='authorized')return 'awaiting_payment';
  if(v.payment==='failed')return 'payment_failed';
  const k=!v.kitchenStatus||v.kitchenStatus==='pending'?'received':v.kitchenStatus;
  return advance('received',k,v.mode);   /* un paso de otra modalidad no cuenta */
}
const EXTRA={awaiting_payment:'Pendiente de pago',payment_failed:'Pago no completado'};

export function trackingService({rpc,secret,now=()=>Date.now(),ttlMs=2*3600e3,puestos=false}){
  if(!secret)throw new Error('secret requerido');
  return {
    async token(ref){
      const v=await rpc('tracking_view',{p_ref:String(ref)});
      if(!v)return null;
      const p=b64u(enc.encode(JSON.stringify({r:v.ref,e:now()+ttlMs,v:v.epoch})));
      return `${p}.${await hmac(secret,p)}`;
    },
    async revoke(ref){return rpc('tracking_revoke',{p_ref:String(ref)})},
    async view(ref,token,{restaurantId}={}){
      const [p,sig]=String(token||'').split('.');
      if(!p||!sig||!same(sig,await hmac(secret,p)))return NOT_FOUND;
      let c;try{c=JSON.parse(fromB64u(p))}catch{return NOT_FOUND}
      if(c.r!==ref||now()>c.e)return NOT_FOUND;
      const v=await rpc('tracking_view',{p_ref:String(ref)});
      if(!v||c.v!==v.epoch||(restaurantId&&v.restaurantId!==restaurantId))return NOT_FOUND;
      const status=visibleStatus(v);
      /* C39: qué lleva la barra y qué la cocina. Si falla o falta su tabla, la página es la de siempre */
      const k=puestos&&['received','accepted','preparing'].includes(status)?await rpc('tracking_parts',{p_ref:String(ref)}).catch(()=>null):null,parts=k?partes(k):[];
      const prog=['cancelled','awaiting_payment','payment_failed'].includes(status)?null
        :{steps:steps(v.mode).map(s=>({id:s,label:LABELS[s],done:steps(v.mode).indexOf(s)<=steps(v.mode).indexOf(status)}))};
      return {status:200,ok:true,order:{ref:v.ref,createdAt:v.createdAt,mode:v.mode,...(esDeMesa(v.slot)?{mesa:true}:{}),slot:v.slot,status,label:EXTRA[status]||LABELS[status],
        progress:prog,lines:v.lines,totalMinor:v.totalMinor,refundedMinor:v.refundedMinor,currency:v.currency,updatedAt:v.updatedAt,...(parts.length?{parts}:{})}};
    }
  };
}

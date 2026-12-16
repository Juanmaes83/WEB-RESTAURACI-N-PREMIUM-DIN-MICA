/* Ficha 56 en el servidor: avisos firmados del TPV / reservas y conciliación con el cierre Z.
   Reutiliza integrations/pos-ledger.mjs (validate, mapEvent, reconcile, toReservation, verifySignature).
   El TPV del local llama a POST /api/pos?restaurant=<id> con X-Signature: sha256=<HMAC del cuerpo>. */
import {validate,mapEvent,reconcile,toReservation,verifySignature,emptyLedger} from '../integrations/pos-ledger.mjs';
import {randomBytes} from 'node:crypto';

const text=v=>String(v??'').trim();
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(text(s));

export function posService({rpc,restaurantId}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  return {
    /* aviso entrante del TPV (sin sesión: lo autentica la firma) */
    async event(raw,signature){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});
      if(!c)return {status:404,ok:false,reason:'not-connected'};
      if(!await verifySignature(c.secret,raw,signature))return {status:401,ok:false,reason:'signature'};
      let e;try{e=JSON.parse(raw)}catch{return {status:422,ok:false,reason:'json'}}
      const errors=validate(e);
      if(errors.length)return {status:422,ok:false,reason:'invalid',errors};
      const mapped=mapEvent(e,c.mapping);
      const r=await rpc('pos_ingest',{p_restaurant:restaurantId,p_raw:e,p_mapped:mapped});
      const unmapped=(mapped.lines||[]).filter(l=>!l.productId).map(l=>l.externalId);
      return {...r,...(unmapped.length?{unmapped}:{}),...(e.type==='reservation'&&r.ok?{reservation:toReservation(mapped)}:{})};
    },
    /* dueño: crear o actualizar el enlace. El secreto nuevo se devuelve UNA vez. */
    async connect({source,mapping,rotate}={}){
      if(!/^(tpv|reservas):[a-z0-9-]+$/.test(text(source)))return {status:422,ok:false,reason:'source'};
      const m=mapping&&typeof mapping==='object'?{products:mapping.products||{},restaurants:mapping.restaurants||{}}:{};
      const prev=await rpc('pos_connection',{p_restaurant:restaurantId});
      const secret=!prev||rotate?'pos_'+randomBytes(24).toString('hex'):'';
      const r=await rpc('pos_connect',{p_restaurant:restaurantId,p_source:text(source),p_secret:secret,p_mapping:m});
      return {status:200,ok:true,...r,...(secret?{secret}:{})};
    },
    async status(){
      const c=await rpc('pos_connection',{p_restaurant:restaurantId});
      return {status:200,ok:true,connected:!!c,...(c?{source:c.source,mapping:c.mapping,updatedAt:c.updated_at}:{})};
    },
    /* dueño: conciliar el día con el cierre Z del TPV; cada diferencia identificada */
    async reconcile(close={}){
      if(!isDay(close.businessDate))return {status:422,ok:false,reason:'businessDate'};
      const rows=await rpc('pos_day',{p_restaurant:restaurantId,p_date:close.businessDate})||[];
      const ledger=emptyLedger();
      for(const {raw,e} of rows)ledger.events[raw.source+'|'+raw.eventId]={raw,e};
      return {status:200,ok:true,...reconcile(ledger,{...close,restaurantId:undefined})};
    }
  };
}

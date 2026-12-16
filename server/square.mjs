/* Adaptador Square → libro del TPV (ficha 56). Square envía «payment.updated» y «refund.updated» firmados:
   cabecera x-square-hmacsha256-signature = base64(HMAC-SHA256(clave de firma, URL de notificación + cuerpo)).
   Solo cuentan los pagos y devoluciones COMPLETED. Se guarda el evento ya traducido (determinista), así que los
   avisos repetidos de Square con otra hora de actualización no crean conflictos ni duplican ventas. */
import {createHmac,timingSafeEqual} from 'node:crypto';

export function verifySquare({signatureKey,notificationUrl,body,signature}){
  if(!signatureKey||!signature)return false;
  const want=createHmac('sha256',signatureKey).update(notificationUrl+body).digest('base64');
  const a=Buffer.from(want),b=Buffer.from(String(signature));
  return a.length===b.length&&timingSafeEqual(a,b);
}
const madridDay=iso=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date(iso));

/* evento de Square → evento del libro (o null si no cuenta) */
export function toLedgerEvent(ev){
  const type=ev?.type,obj=ev?.data?.object||{};
  if(type==='payment.updated'||type==='payment.created'){
    const p=obj.payment;if(!p||p.status!=='COMPLETED')return null;
    const amount=p.amount_money?.amount|0,cur=p.amount_money?.currency||'EUR';
    return {eventId:'sq-pay-'+p.id,source:'tpv:square',type:'sale',restaurantId:p.location_id||'square',businessDate:madridDay(p.created_at),
      currency:cur,lines:[{productId:'square:venta',qty:1,amount}],total:amount,...(p.reference_id?{orderRef:String(p.reference_id)}:{})};
  }
  if(type==='refund.updated'||type==='refund.created'){
    const r=obj.refund;if(!r||r.status!=='COMPLETED')return null;
    const amount=r.amount_money?.amount|0,cur=r.amount_money?.currency||'EUR';
    return {eventId:'sq-ref-'+r.id,source:'tpv:square',type:'refund',refundOf:'sq-pay-'+r.payment_id,restaurantId:r.location_id||'square',
      businessDate:madridDay(r.created_at),currency:cur,lines:[{productId:'square:devolucion',qty:1,amount}],total:amount};
  }
  return null;
}

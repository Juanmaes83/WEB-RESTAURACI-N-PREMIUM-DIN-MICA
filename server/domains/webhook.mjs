import {testCheckout} from './checkout.mjs';
import {rpcSupabase} from '../orders.mjs';

// Solo para eventos cuya firma ya verificó billing-http.
export async function domainWebhook(event,env){
  const s=event.data?.object;
  const details=s?.parent?.subscription_details||s?.subscription_details;
  const invoice=['invoice.payment_failed','invoice.paid','invoice.voided'].includes(event.type)&&details?.metadata?.domain_order;
  const refund=['refund.created','refund.updated'].includes(event.type)&&s?.metadata?.domain_order;
  if(!refund&&!invoice&&(!s?.metadata?.domain_order||!event.type?.startsWith('checkout.session.')))return null;
  if(env.VERCEL_ENV==='production'||event.livemode!==false||(s.livemode!==false&&!(refund&&s.livemode===undefined))||event.account)
    return {status:400,error:'mode'};
  if(!refund&&!invoice&&!['checkout.session.expired','checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type))return {status:200};
  if(env.DOMAIN_STRIPE_TEST!=='1'||env.ENABLE_DOMAIN_PROVISIONING!=='1'||env.COMMERCE_ENABLED!=='1')
    return {status:503,error:'disabled'};
  if(refund){
    if(s.object!=='refund')return {status:400,error:'object'};
    if(['pending','failed','canceled','requires_action'].includes(s.status))return {status:200};
    const m=s.metadata;
    if(s.status!=='succeeded'||s.currency!=='eur'||!Number.isSafeInteger(s.amount)||s.amount<1||
      !/^re_[a-zA-Z0-9_]+$/.test(s.id)||!/^pi_[a-zA-Z0-9_]+$/.test(s.payment_intent)||
      !/^in_[a-zA-Z0-9_]+$/.test(m.domain_invoice)||!m.restaurant)return {status:409,error:'refund-review'};
    const rpc=rpcSupabase({url:env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL,secretKey:env.SUPABASE_SECRET_KEY});
    return rpc('domain_payment_receipt',{p_project:m.restaurant,p_order:refund,p_invoice:m.domain_invoice,
      p_payment:s.payment_intent,p_amount:s.amount,p_refund:s.id});
  }
  if(invoice){
    if(!['subscription_cycle','subscription_update'].includes(s.billing_reason))return {status:200};
    const voided=event.type==='invoice.voided';
    const partial=s.billing_reason==='subscription_update';
    const amount=s.amount_due;
    if(!Number.isSafeInteger(amount)||amount<1||amount>1500||(!partial&&amount!==1500)||
       (partial&&!s.lines?.data?.some(line=>line?.parent?.subscription_item_details?.proration===true||line?.proration===true))||
       (voided&&s.status!=='void')||(event.type==='invoice.payment_failed'&&(s.status!=='open'||s.amount_paid!==0)))
      return {status:409,error:'invoice-review'};
    const sub=details.subscription||s.subscription,paid=event.type==='invoice.paid';
    if(!/^in_[a-zA-Z0-9_]+$/.test(s.id)||!/^sub_/.test(sub)||s.currency!=='eur'||
       !details.metadata.restaurant||(paid&&(s.status!=='paid'||!Number.isSafeInteger(s.amount_paid)||s.amount_paid<0||s.amount_paid>amount)))return {status:409,error:'invoice'};
    const rpc=rpcSupabase({url:env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL,secretKey:env.SUPABASE_SECRET_KEY});
    const saved=await rpc('domain_invoice',{p_order:invoice,p_project:details.metadata.restaurant,p_subscription:sub,p_invoice:s.id,p_paid:paid,p_amount:amount,p_voided:voided,p_received:paid?s.amount_paid:null});
    if(saved.status!==200||!paid||!s.amount_paid)return saved;
    const entries=s.payments?.data;
    const entry=entries?.length===1&&s.payments.has_more===false?entries[0]:null;
    const payment=s.payments?(entry?.status==='paid'&&entry.amount_paid===s.amount_paid&&
      entry.payment?.type==='payment_intent'?entry.payment.payment_intent:null):s.payment_intent;
    if(typeof payment!=='string'||!/^pi_[a-zA-Z0-9_]+$/.test(payment))return saved;
    return rpc('domain_payment_receipt',{p_project:details.metadata.restaurant,p_order:invoice,
      p_invoice:s.id,p_payment:payment,p_amount:s.amount_paid});
  }
  const id=s.metadata.domain_order,projectId=s.metadata.restaurant;
  if(!/^cs_test_/.test(s.id)||!event.id||!projectId||s.client_reference_id!==id)
    return {status:400,error:'reference'};
  if(event.type==='checkout.session.completed'&&s.payment_status==='unpaid')return {status:200};
  const stripe=testCheckout(env.STRIPE_SECRET_KEY,env.PUBLIC_BASE_URL);
  const verified=await stripe.session({id,projectId,ref:s.id});
  if(event.type==='checkout.session.expired'){
    if(!verified.expired)return {status:409,error:'expiry-review'};
    const rpc=rpcSupabase({url:env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL,secretKey:env.SUPABASE_SECRET_KEY});
    return rpc('domain_checkout_expired',{p_project:projectId,p_order:id,p_session:s.id});
  }
  if(!verified.subscription||verified.subscription!==s.subscription)return {status:503,error:'unconfirmed'};
  const rpc=rpcSupabase({url:env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL,secretKey:env.SUPABASE_SECRET_KEY});
  return rpc('domain_test_event',{p_event:event.id,p_project:projectId,p_order:id,
    p_session:s.id,p_subscription:verified.subscription});
}

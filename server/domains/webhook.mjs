import {testCheckout} from './checkout.mjs';
import {rpcSupabase} from '../orders.mjs';

// Solo para eventos cuya firma ya verificó billing-http.
export async function domainWebhook(event,env){
  const s=event.data?.object;
  const details=s?.parent?.subscription_details||s?.subscription_details;
  const invoice=['invoice.payment_failed','invoice.paid','invoice.voided'].includes(event.type)&&details?.metadata?.domain_order;
  if(!invoice&&(!s?.metadata?.domain_order||!event.type?.startsWith('checkout.session.')))return null;
  if(env.VERCEL_ENV==='production'||event.livemode!==false||s.livemode!==false||event.account)
    return {status:400,error:'mode'};
  if(!invoice&&!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type))return {status:200};
  if(env.DOMAIN_STRIPE_TEST!=='1'||env.ENABLE_DOMAIN_PROVISIONING!=='1'||env.COMMERCE_ENABLED!=='1')
    return {status:503,error:'disabled'};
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
    return rpc('domain_invoice',{p_order:invoice,p_project:details.metadata.restaurant,p_subscription:sub,p_invoice:s.id,p_paid:paid,p_amount:amount,p_voided:voided,p_received:paid?s.amount_paid:null});
  }
  const id=s.metadata.domain_order,projectId=s.metadata.restaurant;
  if(!/^cs_test_/.test(s.id)||!event.id||!projectId||s.client_reference_id!==id)
    return {status:400,error:'reference'};
  if(event.type==='checkout.session.completed'&&s.payment_status==='unpaid')return {status:200};
  const stripe=testCheckout(env.STRIPE_SECRET_KEY,env.PUBLIC_BASE_URL);
  const verified=await stripe.session({id,projectId,ref:s.id});
  if(!verified.subscription||verified.subscription!==s.subscription)return {status:503,error:'unconfirmed'};
  const rpc=rpcSupabase({url:env.SUPABASE_URL||env.RESTAURANT_SANDBOX_URL,secretKey:env.SUPABASE_SECRET_KEY});
  return rpc('domain_test_event',{p_event:event.id,p_project:projectId,p_order:id,
    p_session:s.id,p_subscription:verified.subscription});
}

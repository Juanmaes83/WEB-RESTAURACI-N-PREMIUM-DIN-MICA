import {stripeRest} from '../stripe-rest.mjs';

// Solo Stripe de prueba. El retorno del navegador no acredita el pago.
export function testCheckout(secretKey,base,fetchImpl){
  if(!/^(sk|rk)_test_/.test(secretKey||'')||!/^https:\/\/[a-z0-9.-]+\/?$/i.test(base||''))return null;
  const sessions=stripeRest({secretKey,fetchImpl}).checkout.sessions;
  return {async session({id,projectId,host,ref}){
    const back=new URL('/?cloud=1&dominios=1&restaurant='+projectId,base).href;
    const metadata={domain_order:id,restaurant:projectId};
    const item=(name,unit_amount,recurring)=>({quantity:1,price_data:{currency:'eur',unit_amount,
      product_data:{name},...(recurring?{recurring:{interval:'month'}}:{})}});
    const s=ref?await sessions.retrieve(ref):await sessions.create({
      mode:'subscription',client_reference_id:id,metadata,subscription_data:{metadata},
      success_url:back,cancel_url:back,line_items:[item('Dominio · primer año · '+host,2500),item('Alojamiento mensual · '+host,1500,true)]
    },{idempotencyKey:'studio-domain-test-'+id});
    if(s.livemode!==false||!/^cs_test_/.test(s.id)||s.mode!=='subscription'||s.client_reference_id!==id||
       s.metadata?.restaurant!==projectId||s.metadata.domain_order!==id||s.currency!=='eur'||s.amount_total!==4000||
       (ref&&s.id!==ref))throw Error('Checkout no válido');
    if(s.status==='open'&&s.url&&new URL(s.url).origin==='https://checkout.stripe.com')return {id:s.id,url:s.url};
    if(s.status==='complete'&&s.payment_status==='paid'&&typeof s.subscription==='string'&&s.subscription.startsWith('sub_'))
      return {id:s.id,subscription:s.subscription};
    return {id:s.id};
  }};
}

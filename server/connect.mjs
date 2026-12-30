/* Connect: cobro de los pedidos en la cuenta de Stripe de CADA restaurante (cargos directos).
   Plan de Stripe (stripe_implementation_planner): plataforma SaaS, Accounts v2 con configuración `merchant`,
   Stripe cobra sus comisiones al restaurante y asume las pérdidas (Managed Risk), panel completo de Stripe.
   · Alta: POST /v2/core/accounts + /v2/core/account_links (formulario alojado por Stripe). Idempotente por restaurante.
   · Pago: Checkout alojado EN la cuenta del restaurante (cabecera Stripe-Account), importe del intento de FS11.
   · Avisos: webhook de «Cuentas conectadas» (firma sobre el cuerpo original); se relee el objeto en Stripe y se
     traduce al contrato FS11 (payment.captured / payment.failed / refund.succeeded) → orders_apply_event.
   Sin dependencias: fetch. Las rutas viven en server/commerce-http.mjs (apagadas por defecto). */
import {formEncode,verifyWebhook} from './stripe-rest.mjs';

const API='https://api.stripe.com';
export const V2_VERSION='2026-11-18.preview';
const text=v=>String(v??'').trim();

export function stripeConnect({secretKey,fetchImpl=globalThis.fetch}){
  if(!/^(sk|rk)_(test|live)_/.test(String(secretKey||'')))throw new Error('clave de Stripe no configurada');
  const call=async(method,path,{json,form,account,idempotencyKey,v2=false}={})=>{
    const headers={Authorization:`Bearer ${secretKey}`};
    if(v2)headers['Stripe-Version']=V2_VERSION;
    if(account)headers['Stripe-Account']=account;
    if(idempotencyKey)headers['Idempotency-Key']=idempotencyKey;
    let body;
    if(json){headers['Content-Type']='application/json';body=JSON.stringify(json)}
    else if(form){headers['Content-Type']='application/x-www-form-urlencoded';body=formEncode(form)}
    const r=await fetchImpl(API+path,{method,headers,body});
    const data=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error(data?.error?.message||`Stripe ${r.status}`);e.status=r.status;e.code=data?.error?.code;
      /* para el registro de fallos (server/stripe-errors.mjs): sin clave, cuerpo ni cabeceras */
      e.stripe=true;e.type=data?.error?.type;e.param=data?.error?.param;e.requestId=r.headers?.get?.('request-id')||null;
      e.op=`${method} ${path.split('?')[0]}`;throw e}
    return data;
  };
  return {
    createAccount:(p,key)=>call('POST','/v2/core/accounts',{json:p,idempotencyKey:key,v2:true}),
    retrieveAccount:id=>call('GET',`/v2/core/accounts/${encodeURIComponent(id)}?include=configuration.merchant&include=requirements`,{v2:true}),
    createAccountLink:p=>call('POST','/v2/core/account_links',{json:p,v2:true}),
    createCheckout:(p,{account,idempotencyKey})=>call('POST','/v1/checkout/sessions',{form:p,account,idempotencyKey}),
    retrieveCheckout:(id,account)=>call('GET',`/v1/checkout/sessions/${encodeURIComponent(id)}`,{account}),
    retrieveCharge:(id,account)=>call('GET',`/v1/charges/${encodeURIComponent(id)}?expand[]=payment_intent`,{account})
  };
}

/* ¿puede cobrar? card_payments activo en la configuración merchant */
export const canCharge=acct=>acct?.configuration?.merchant?.capabilities?.card_payments?.status==='active';

export function connectService({stripe,rpc,baseUrl}){
  if(!/^https:\/\//.test(String(baseUrl||'')))throw new Error('baseUrl https requerido');
  const studio=id=>`${baseUrl}/?cloud=1&restaurant=${encodeURIComponent(id)}`;
  return {
    /* el dueño pulsa «Conectar con Stripe»: crea la cuenta una sola vez y devuelve el formulario de Stripe */
    async onboard({restaurantId,email,name}){
      let row=await rpc('connect_get',{p_restaurant:restaurantId});
      if(!row){
        const acct=await stripe.createAccount({
          ...(email?{contact_email:email}:{}),...(name?{display_name:name}:{}),dashboard:'full',
          identity:{country:'es'},
          defaults:{currency:'eur',locales:['es-ES'],responsibilities:{fees_collector:'stripe',losses_collector:'stripe'}},
          configuration:{merchant:{capabilities:{card_payments:{requested:true}}}},
          metadata:{restaurant_id:restaurantId}
        },`connect-account:${restaurantId}`);                           /* doble pulsación: la misma cuenta */
        row=await rpc('connect_put',{p_restaurant:restaurantId,p_account:acct.id,p_enabled:canCharge(acct)});
      }
      if(row.chargesEnabled)return {status:200,ok:true,ready:true};
      const link=await stripe.createAccountLink({account:row.accountId,use_case:{type:'account_onboarding',account_onboarding:{
        /* API v2 vigente: sin `configurations` (Stripe responde 400 invalid_fields «Unknown field»); el enlace
           usa las configuraciones de la propia cuenta, que se creó con `merchant` */
        collection_options:{fields:'currently_due'},
        return_url:`${studio(restaurantId)}&cobros=vuelta`,refresh_url:`${studio(restaurantId)}&cobros=renovar`}}});
      return {status:303,ok:true,location:link.url};
    },
    /* al volver del formulario: el estado sale de Stripe, no de la URL */
    async refresh({restaurantId}){
      const row=await rpc('connect_get',{p_restaurant:restaurantId});
      if(!row)return {status:200,ok:true,connected:false,ready:false};
      const acct=await stripe.retrieveAccount(row.accountId);
      const due=(acct.requirements?.entries||[]).filter(e=>['currently_due','past_due'].includes(e?.minimum_deadline?.status)).length;
      const r=await rpc('connect_put',{p_restaurant:restaurantId,p_account:row.accountId,p_enabled:canCharge(acct),p_details:{pending:due}});
      return {status:200,ok:true,connected:true,ready:r.chargesEnabled,pending:due};
    },
    /* pago del intento de FS11 en la cuenta del restaurante; importe y moneda salen del intento */
    async checkout({attemptId,successUrl,cancelUrl,expiresAt=null}){
      const t=await rpc('orders_payment_target',{p_attempt:text(attemptId)});
      if(!t)return {status:404,ok:false,reason:'attempt'};
      if(!t.accountId||!t.chargesEnabled)return {status:409,ok:false,reason:'restaurant-not-ready'};
      if(t.payment!=='pending')return {status:409,ok:false,reason:'not-pending'};
      const s=await stripe.createCheckout({mode:'payment',locale:'es',
        line_items:[{quantity:1,price_data:{currency:t.currency.toLowerCase(),unit_amount:t.amountMinor,product_data:{name:`Pedido ${t.ref}`}}}],
        metadata:{attempt_id:attemptId,order_ref:t.ref},payment_intent_data:{metadata:{attempt_id:attemptId,order_ref:t.ref}},
        success_url:successUrl,cancel_url:cancelUrl,...(expiresAt?{expires_at:expiresAt}:{})},{account:t.accountId,idempotencyKey:`order-checkout:${attemptId}`});
      return {status:303,ok:true,location:s.url};
    },
    /* POST /api/payments/events (webhook de cuentas conectadas) → contrato FS11 */
    async handleStripeEvent(raw,signature,secret){
      let ev;try{ev=verifyWebhook(raw,signature,secret)}catch(e){return {status:400,ok:false,reason:e.code||'signature'}}
      const account=text(ev.account);if(!account)return {status:200,ok:true,ignored:true};          /* evento de la plataforma */
      const o=ev.data?.object||{};
      let attemptId,type,amountMinor,currency;
      if(['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(ev.type)){
        const s=await stripe.retrieveCheckout(o.id,account);                 /* estado fresco, no el del evento */
        attemptId=text(s.metadata?.attempt_id);currency=text(s.currency).toUpperCase();
        if(s.payment_status==='paid'&&s.status==='complete'){type='payment.captured';amountMinor=s.amount_total}
        else if(ev.type==='checkout.session.async_payment_failed'||s.status==='expired')type='payment.failed';
        else return {status:200,ok:true,ignored:true};                      /* pago diferido aún pendiente */
      }else if(ev.type==='charge.refunded'){
        const c=await stripe.retrieveCharge(o.id,account);
        attemptId=text(c.metadata?.attempt_id||c.payment_intent?.metadata?.attempt_id);currency=text(c.currency).toUpperCase();
        const t=attemptId&&await rpc('orders_payment_target',{p_attempt:attemptId});
        if(!t)return {status:200,ok:true,ignored:true};
        amountMinor=(c.amount_refunded|0)-(t.refundedMinor|0);               /* Stripe da el acumulado; FS11 suma incrementos */
        if(amountMinor<=0)return {status:200,ok:true,duplicate:true};
        type='refund.succeeded';
      }else return {status:200,ok:true,ignored:true};
      if(!attemptId)return {status:200,ok:true,ignored:true};               /* no es un pedido de Restaurant Studio */
      const t=await rpc('orders_payment_target',{p_attempt:attemptId});
      if(!t||t.accountId!==account)return {status:400,ok:false,reason:'account'};   /* aviso de otra cuenta: sin efecto */
      return rpc('orders_apply_event',{p_account:account,p_event:{account,id:ev.id,type,attemptId,amountMinor,currency}});
    }
  };
}

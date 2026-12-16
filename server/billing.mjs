/* Facturación del SaaS a los restaurantes (Stripe Billing · Checkout alojado).

   Plan de stripe_implementation_planner (16/12/2026): suscripción con Checkout alojado, prueba
   gratuita con tarjeta, portal de cliente para autoservicio, recobro automático y Stripe Tax
   (precios sin IVA, txcd_10103001). Productos en modo de prueba: rubik-plan-basico/pro/premium.

   Reglas de producción que cumple este módulo (las del plan de Stripe):
   · Cada operación se guarda ANTES de llamar a Stripe, con sus parámetros, y se reenvía igual
     con la misma Idempotency-Key en cada reintento. Repetir una petición ya completada devuelve
     el resultado original.
   · El webhook se verifica sobre el cuerpo original; el registro se busca por NUESTRA referencia
     (client_reference_id y metadata.restaurant_id); el objeto se vuelve a LEER de Stripe y se
     guarda ese, no el del evento. Si el registro aún no está listo, se responde error para que
     Stripe reintente. El evento se marca procesado en la misma operación que lo aplica.
   · Estado: el de la suscripción leída en ese momento; nunca por el orden de event.created.
   · Iniciar Checkout no es pagar: el acceso solo cambia con la suscripción confirmada.
   store: ver server/billing-store-memory.mjs (contrato) */

export const PLANS={basico:'rubik-plan-basico',pro:'rubik-plan-pro',premium:'rubik-plan-premium'};
export const ACCESS={trialing:'enabled',active:'enabled',past_due:'grace',unpaid:'disabled',canceled:'disabled',incomplete:'pending',incomplete_expired:'disabled',paused:'disabled'};
const RELEVANT=new Set(['checkout.session.completed','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted',
  'customer.subscription.trial_will_end','invoice.paid','invoice.payment_failed']);
const text=v=>String(v??'').trim();
/* marca provisional de la página de pago (Stripe la acepta en modo de prueba; logo e icono, cuando existan) */
export const BRANDING={display_name:'Restaurant Studio',button_color:'#1d1b17',background_color:'#fffdf8',border_style:'rounded'};

export function billingService({stripe,store,baseUrl,trialDays=14}){
  if(!/^https:\/\//.test(String(baseUrl||'')))throw new Error('baseUrl https requerido');

  async function applySubscription(restaurantId,subId){
    const sub=await stripe.subscriptions.retrieve(subId);              /* estado fresco, no el del evento */
    if(text(sub.metadata?.restaurant_id)!==restaurantId)return {ok:false,reason:'mismatch'};
    /* el plan sale del producto que Stripe tiene ahora (el cliente puede cambiarlo en el portal);
       los metadatos solo sirven si Stripe no devuelve el producto */
    const price=sub.items?.data?.[0]?.price;
    const product=typeof price?.product==='string'?price.product:price?.product?.id;
    const plan=product?Object.keys(PLANS).find(k=>PLANS[k]===product):text(sub.metadata?.plan);
    if(!PLANS[plan])return {ok:false,reason:'plan-mismatch'};      /* producto ajeno al catálogo del SaaS */
    return {ok:true,snapshot:{subscriptionId:sub.id,customerId:typeof sub.customer==='string'?sub.customer:sub.customer?.id,
      status:sub.status,access:ACCESS[sub.status]||'disabled',plan,priceId:price?.id||null,
      trialEnd:sub.trial_end||null,cancelAtPeriodEnd:!!sub.cancel_at_period_end}};
  }

  return {
    /* POST /api/billing/checkout · requestKey: la que manda el navegador para esta pulsación (la conserva hasta tener respuesta) */
    async startCheckout({restaurantId,plan,requestKey,email}){
      if(!PLANS[plan])return {status:422,error:'plan'};
      if(!/^[a-z0-9-]{3,64}$/.test(text(restaurantId)))return {status:422,error:'restaurant'};   /* uuid de restaurant_projects */
      if(!/^[A-Za-z0-9_-]{8,80}$/.test(text(requestKey)))return {status:400,error:'request-key'};
      const rec=await store.getRestaurant(restaurantId);
      if(!rec)return {status:404,error:'restaurant'};
      if(rec.billing?.access==='enabled')return {status:409,error:'already-subscribed'};
      const key=`checkout:${restaurantId}:${requestKey}`;
      let op=await store.getOp(key);
      if(op?.result)return {status:303,location:op.result.url,repeat:true};
      if(!op){
        const product=await stripe.products.retrieve(PLANS[plan]);
        const priceId=typeof product.default_price==='string'?product.default_price:product.default_price?.id;
        if(!priceId)return {status:503,error:'price'};
        op={key,restaurantId,params:{mode:'subscription',client_reference_id:restaurantId,
          line_items:[{price:priceId,quantity:1}],
          subscription_data:{trial_period_days:trialDays,metadata:{restaurant_id:restaurantId,plan}},
          metadata:{restaurant_id:restaurantId,plan,op:key},
          automatic_tax:{enabled:true},tax_id_collection:{enabled:true},
          /* embudo: solo los campos de dirección que el impuesto necesita, en español y con la marca del SaaS
             (custom_text y address_collection_precision no se admiten con Managed Payments activado) */
          billing_address_collection:'auto',locale:'es',branding_settings:BRANDING,
          ...(rec.billing?.customerId?{customer:rec.billing.customerId,customer_update:{address:'auto',name:'auto'}}:(email?{customer_email:email}:{})),
          /* vuelta al Studio del restaurante; la página NO da el pago por hecho: espera al webhook */
          success_url:`${baseUrl}/?cloud=1&restaurant=${encodeURIComponent(restaurantId)}&facturacion=vuelta`,
          cancel_url:`${baseUrl}/?cloud=1&restaurant=${encodeURIComponent(restaurantId)}&facturacion=cancelada`}};
        await store.putOp(op);                                             /* antes de llamar a Stripe */
      }
      const session=await stripe.checkout.sessions.create(op.params,{idempotencyKey:key});   /* mismos parámetros en cada reintento */
      await store.putOp({...op,result:{sessionId:session.id,url:session.url}});
      return {status:303,location:session.url};
    },

    /* POST /api/billing/sync · al volver de Checkout: lee el alta en Stripe sin esperar al webhook.
       Mismas comprobaciones que el webhook (sesión propia, suscripción fresca, producto del catálogo). */
    async syncCheckout({restaurantId}){
      const op=await store.latestCheckoutOp(restaurantId);
      if(!op?.result?.sessionId)return {status:404,error:'no-checkout'};
      const s=await stripe.checkout.sessions.retrieve(op.result.sessionId);
      if(text(s.client_reference_id)!==restaurantId||text(s.metadata?.op)!==op.key)return {status:409,error:'mismatch'};
      if(s.status!=='complete'||!s.subscription)return {status:202,pending:true};
      const a=await applySubscription(restaurantId,typeof s.subscription==='string'?s.subscription:s.subscription.id);
      if(!a.ok)return {status:422,error:a.reason};
      await store.applyBilling(restaurantId,a.snapshot,`sync:${s.id}:${Date.now()}`);
      return {status:200,access:a.snapshot.access};
    },

    /* POST /api/billing/portal */
    async openPortal({restaurantId}){
      const rec=await store.getRestaurant(restaurantId);
      if(!rec?.billing?.customerId)return {status:409,error:'no-customer'};
      const s=await stripe.billingPortal.sessions.create({customer:rec.billing.customerId,return_url:`${baseUrl}/?cloud=1&restaurant=${encodeURIComponent(restaurantId)}`});
      return {status:303,location:s.url};
    },

    /* POST /api/billing/webhook · event ya verificado por verifyWebhook */
    async handleEvent(event){
      if(!RELEVANT.has(event.type))return {status:200,ignored:true};
      if(await store.isProcessed(event.id))return {status:200,duplicate:true};
      const o=event.data?.object||{};
      let restaurantId,subId;
      if(event.type==='checkout.session.completed'){
        const s=await stripe.checkout.sessions.retrieve(o.id);
        restaurantId=text(s.client_reference_id);
        const op=await store.getOp(text(s.metadata?.op));
        if(!op||op.restaurantId!==restaurantId||(op.result&&op.result.sessionId!==s.id))return {status:500,error:'not-ready'};   /* Stripe reintentará */
        if(s.mode!=='subscription'||!s.subscription)return {status:200,ignored:true};
        subId=typeof s.subscription==='string'?s.subscription:s.subscription.id;
      }else if(event.type.startsWith('customer.subscription.')){
        subId=o.id;restaurantId=text(o.metadata?.restaurant_id);
      }else{
        subId=typeof o.subscription==='string'?o.subscription:o.parent?.subscription_details?.subscription||o.subscription?.id;
        if(!subId)return {status:200,ignored:true};
        const sub=await stripe.subscriptions.retrieve(subId);restaurantId=text(sub.metadata?.restaurant_id);
      }
      const rec=await store.getRestaurant(restaurantId);
      if(!rec)return {status:500,error:'not-ready'};
      if(rec.billing?.subscriptionId&&rec.billing.subscriptionId!==subId)return {status:200,ignored:true,reason:'other-subscription'};
      const a=await applySubscription(restaurantId,subId);
      if(!a.ok)return {status:422,error:a.reason};
      /* aplicar y marcar el evento en la misma operación */
      await store.applyBilling(restaurantId,a.snapshot,event.id);
      return {status:200,access:a.snapshot.access,status_:a.snapshot.status};
    }
  };
}

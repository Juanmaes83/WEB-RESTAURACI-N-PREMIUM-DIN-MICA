/* P2 · ciclo de cobro del SaaS con los estados REALES de Stripe en modo de prueba (23/12/2026).
   node tests/billing-ciclo-prueba.mjs · sin red, sin claves, sin dinero.

   Los objetos de abajo son copias recortadas de lo que devolvió la cuenta de prueba
   acct_1UnFLh5odAZluPeZ (livemode false) en el ensayo P2, con un reloj de prueba:
   · A (tarjeta 4242 · pm_card_visa): prueba de 14 días → fin de la prueba → factura pagada (49,00 €)
     → renovación → devolución de 49,00 € → cancelación.
   · B (tarjeta que falla al cobrar · pm_card_chargeCustomerFail): fin de la prueba → factura abierta,
     1 intento fallido, reintento programado → past_due → cancelación.
   Aquí se pasan esos estados por billingService.handleEvent, en el orden en que llegarían
   los webhooks, y se comprueba qué acceso queda en el Studio. Datos ficticios. */
import assert from 'node:assert/strict';
import {billingService} from '../server/billing.mjs';
import {memoryBillingStore} from '../server/billing-store-memory.mjs';

let n=0;const ok=async(name,fn)=>{await fn();n++;console.log('PASS',name)};
const RA='e5a13000-2312-4000-8000-0000000000a1',RB='e5a13000-2312-4000-8000-0000000000b2';
const SA='sub_1Upcp45odAZluPeZOJ7cTlBP',SB='sub_1Upcp65odAZluPeZgCJ30mXQ';
/* suscripción tal como la devolvió Stripe (recortada a lo que lee el servidor) */
const sub=(id,customer,rid,status,extra={})=>({id,object:'subscription',customer,status,cancel_at_period_end:false,
  trial_end:1799192979,metadata:{ensayo:'P2-23-12',plan:'basico',restaurant_id:rid},
  items:{data:[{price:{id:'price_1UnFo65odAZluPeZMlHD7pQU',product:'rubik-plan-basico',unit_amount:4900,currency:'eur'}}]},...extra});
/* factura con la forma de la API 2026 (la suscripción viene en parent.subscription_details) */
const inv=(id,subId,status,extra={})=>({id,object:'invoice',status,amount_due:4900,currency:'eur',subscription:null,
  parent:{type:'subscription_details',subscription_details:{subscription:subId}},...extra});
const ev=(id,type,object)=>({id,type,data:{object}});

/* Stripe simulado que contesta con el estado que Stripe tenía en cada momento del ensayo */
function replay(){
  const now=new Map();
  return {now,subscriptions:{retrieve:async id=>{const s=now.get(id);if(!s)throw new Error('no sub '+id);return structuredClone(s)}},
    checkout:{sessions:{retrieve:async()=>{throw new Error('no se usa')}}}};
}
const setup=()=>{const stripe=replay(),store=memoryBillingStore([{id:RA},{id:RB}]);
  return {stripe,store,svc:billingService({stripe,store,baseUrl:'https://restaurant.example.invalid'})}};
const access=async(store,id)=>(await store.getRestaurant(id)).billing?.access;

await ok('alta con prueba de 14 días: trialing → acceso al Studio',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'trialing'));
  const r=await svc.handleEvent(ev('evt_p2_a1','customer.subscription.created',sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'trialing')));
  assert.equal(r.status,200);assert.equal(await access(store,RA),'enabled');
  assert.equal((await store.getRestaurant(RA)).billing.plan,'basico');
});

await ok('fin de la prueba con tarjeta buena: factura pagada (49,00 €) → active, sigue con acceso',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'trialing'));
  await svc.handleEvent(ev('evt_p2_a1','customer.subscription.created',stripe.now.get(SA)));
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'active',{trial_end:1797983379}));
  const r=await svc.handleEvent(ev('evt_p2_a2','invoice.paid',inv('in_1Upcpc5odAZluPeZ7WCXKABx',SA,'paid',{amount_paid:4900,billing_reason:'subscription_update'})));
  assert.equal(r.status,200);assert.equal(r.status_,'active');assert.equal(await access(store,RA),'enabled');
});

await ok('renovación: otra factura pagada → active; el mismo aviso repetido no se aplica dos veces',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'active'));
  const e=ev('evt_p2_a3','invoice.paid',inv('in_p2_renovacion',SA,'paid',{billing_reason:'subscription_cycle'}));
  assert.equal((await svc.handleEvent(e)).status,200);
  const again=await svc.handleEvent(e);
  assert.equal(again.duplicate,true);assert.equal(await access(store,RA),'enabled');
});

await ok('impago al terminar la prueba: factura abierta, reintento programado → past_due → periodo de gracia',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SB,sub(SB,'cus_VrLVzmnbBoZBtd',RB,'trialing'));
  await svc.handleEvent(ev('evt_p2_b1','customer.subscription.created',stripe.now.get(SB)));
  stripe.now.set(SB,sub(SB,'cus_VrLVzmnbBoZBtd',RB,'past_due',{trial_end:1797983379}));
  const r=await svc.handleEvent(ev('evt_p2_b2','invoice.payment_failed',inv('in_1Upcpf5odAZluPeZSqD9vFQ5',SB,'open',
    {amount_paid:0,attempt_count:1,next_payment_attempt:1798142763})));
  assert.equal(r.status,200);assert.equal(r.status_,'past_due');assert.equal(await access(store,RB),'grace');
});

await ok('impago que acaba en cancelación: canceled → sin acceso; un aviso viejo de pago no lo reabre',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SB,sub(SB,'cus_VrLVzmnbBoZBtd',RB,'past_due'));
  await svc.handleEvent(ev('evt_p2_b2','invoice.payment_failed',inv('in_1Upcpf5odAZluPeZSqD9vFQ5',SB,'open')));
  stripe.now.set(SB,sub(SB,'cus_VrLVzmnbBoZBtd',RB,'canceled',{canceled_at:1797983379,ended_at:1797983379}));
  await svc.handleEvent(ev('evt_p2_b3','customer.subscription.deleted',stripe.now.get(SB)));
  assert.equal(await access(store,RB),'disabled');
  /* llega tarde un invoice.paid antiguo: el servidor relee la suscripción (cancelada) y no da acceso */
  const late=await svc.handleEvent(ev('evt_p2_b0','invoice.paid',inv('in_p2_viejo',SB,'paid')));
  assert.equal(late.status_,'canceled');assert.equal(await access(store,RB),'disabled');
});

await ok('devolución: el aviso de reembolso se ignora y el acceso no cambia (el acceso solo lo decide la suscripción)',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'active'));
  await svc.handleEvent(ev('evt_p2_a2','invoice.paid',inv('in_1Upcpc5odAZluPeZ7WCXKABx',SA,'paid')));
  const r=await svc.handleEvent(ev('evt_p2_a4','charge.refunded',{id:'ch_3Upcpc5odAZluPeZ0mRzqT4t',object:'charge',amount_refunded:4900,refunded:true}));
  assert.equal(r.ignored,true);assert.equal(await access(store,RA),'enabled');
  /* cancelar después de devolver sí quita el acceso */
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'canceled'));
  await svc.handleEvent(ev('evt_p2_a5','customer.subscription.deleted',stripe.now.get(SA)));
  assert.equal(await access(store,RA),'disabled');
});

await ok('una suscripción ajena al catálogo o de otro restaurante no toca el acceso',async()=>{
  const {stripe,store,svc}=setup();
  stripe.now.set(SA,sub(SA,'cus_VrLVW1mn9dW7Ug',RA,'active'));
  await svc.handleEvent(ev('evt_p2_a2','invoice.paid',inv('in_1',SA,'paid')));
  const otra='sub_p2_otra';
  stripe.now.set(otra,sub(otra,'cus_VrLVW1mn9dW7Ug',RA,'canceled'));
  const r=await svc.handleEvent(ev('evt_p2_x1','customer.subscription.deleted',stripe.now.get(otra)));
  assert.equal(r.reason,'other-subscription');assert.equal(await access(store,RA),'enabled');
});

console.log(`\n${n}/7 ciclo de cobro (estados reales de Stripe en prueba)`);
if(n!==7)process.exit(1);

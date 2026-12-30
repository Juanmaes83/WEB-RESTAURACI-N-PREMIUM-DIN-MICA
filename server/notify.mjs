/* Avisos por correo con Resend. Nunca bloquean el pedido: si fallan, se anota y el pedido sigue.
   · confirmation (servicio): pedido cobrado + enlace de seguimiento (FS13).
   · review: tras recoger o entregar, SOLO con contact.reviewConsent; enlace a opinion.html (Google o privado).
   Remitente: RESEND_FROM o, en pruebas, onboarding@resend.dev (Resend solo entrega a tu propio correo hasta
   verificar un dominio). */
import {createRequire} from 'node:module';
import {trackingService} from './tracking.mjs';
import {pushClient} from './webpush.mjs';
const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const money=(m,c)=>{try{return (m/100).toLocaleString('es-ES',{style:'currency',currency:c||'EUR'})}catch{return ''}};
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e||''));
function brandOf(snapshot){
  try{const c=projectModel.toRuntime(snapshot).config;return {name:c?.brand?.name||'el restaurante',placeId:c?.modules?.reviews?.googlePlaceId||''}}
  catch{return {name:'el restaurante',placeId:''}}
}
export function resendClient({apiKey,from,fetchImpl=globalThis.fetch}){
  return async({to,subject,html,text})=>{
    if(!apiKey)return {ok:false,reason:'resend-off'};
    const r=await fetchImpl('https://api.resend.com/emails',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+apiKey},
      body:JSON.stringify({from:from||'Restaurant Studio <onboarding@resend.dev>',to:[to],subject,html,text})});
    const d=await r.json().catch(()=>({}));
    return r.ok&&d.id?{ok:true,id:d.id}:{ok:false,reason:'resend-'+r.status};
  };
}
/* aviso al móvil del cliente cuando cambia su pedido (ready / out_for_delivery / picked_up / delivered / cancelled) */
const PUSH_TEXT={ready:['¡Tu pedido está listo!','Pasa a recogerlo cuando quieras.'],out_for_delivery:['Tu pedido va de camino','El repartidor ya ha salido.'],
  delivered:['Pedido entregado','¡Que aproveche!'],picked_up:['Pedido recogido','¡Que aproveche!'],cancelled:['Pedido cancelado','El restaurante ha cancelado tu pedido. Si pagaste, recibirás la devolución.']};
const PUSH_MESA={ready:['¡Tu pedido está listo!','Te lo llevamos a la mesa.'],picked_up:['Pedido servido','¡Que aproveche!']};   /* C9 */
export async function pushStatus({rpc,push,ref,status,url,mesa=false}){
  const t=(mesa&&PUSH_MESA[status])||PUSH_TEXT[status];if(!t)return {ok:true,skipped:'status'};
  const subs=await rpc('push_targets',{p_ref:ref})||[];let sent=0;
  for(const s of subs){const r=await push(s,{title:t[0],body:`${t[1]} (${ref})`,url,tag:'pedido-'+ref}).catch(()=>({ok:false}));
    if(r.ok)sent++;else if(r.gone)await rpc('push_forget',{p_ref:ref,p_endpoint:s.endpoint})}
  if(['picked_up','delivered','cancelled'].includes(status))await rpc('push_forget',{p_ref:ref,p_endpoint:''});   /* pedido terminado: se borran */
  return {ok:true,sent};
}
export {pushClient};
export function notifier({rpc,send,baseUrl,trackingSecret}){
  async function run(ref,kind,build){
    const t=await rpc('notify_claim',{p_ref:ref,p_kind:kind});
    if(!t?.claimed)return {ok:true,skipped:t?.reason||'already'};
    const fin=(status,detail='')=>rpc('notify_done',{p_ref:ref,p_kind:kind,p_status:status,p_detail:detail});
    if(!validEmail(t.email)){await fin('skipped','sin correo');return {ok:true,skipped:'no-email'}}
    const msg=await build(t,brandOf(t.snapshot));
    if(!msg){await fin('skipped','sin consentimiento');return {ok:true,skipped:'consent'}}
    let r;try{r=await send({to:t.email,...msg})}catch{r={ok:false,reason:'network'}}
    await fin(r.ok?'sent':'failed',r.ok?r.id:r.reason);
    return r.ok?{ok:true,sent:kind}:{ok:false,reason:r.reason};
  }
  return {
    confirmation:ref=>run(ref,'confirmation',async(t,b)=>{
      const token=trackingSecret?await trackingService({rpc,secret:trackingSecret}).token(t.ref):null;
      const link=token&&baseUrl?`${baseUrl}/seguimiento.html?r=${encodeURIComponent(t.restaurantId)}&pedido=${encodeURIComponent(t.ref)}#t=${token}`:'';
      const subject=`Pedido ${t.ref} confirmado · ${b.name}`;
      const text=`Hola${t.name?' '+t.name:''}:\n\nHemos recibido tu pedido ${t.ref} (${money(t.totalMinor,t.currency)}).${link?`\n\nSíguelo aquí (válido 2 horas): ${link}`:''}\n\n${b.name}`;
      const html=`<p>Hola${t.name?' '+esc(t.name):''}:</p><p>Hemos recibido tu pedido <strong>${esc(t.ref)}</strong> (${esc(money(t.totalMinor,t.currency))}).</p>${link?`<p><a href="${esc(link)}">Ver cómo va mi pedido</a> (enlace válido 2 horas)</p>`:''}<p>${esc(b.name)}</p>`;
      return {subject,text,html};
    }),
    review:ref=>run(ref,'review',async(t,b)=>{
      if(t.reviewConsent!==true||!baseUrl)return null;
      const u=new URL('/opinion.html',baseUrl);u.searchParams.set('r',t.restaurantId);u.searchParams.set('n',b.name);if(b.placeId)u.searchParams.set('g',b.placeId);
      const subject=`¿Qué tal tu pedido en ${b.name}?`;
      const text=`Hola${t.name?' '+t.name:''}:\n\nGracias por tu pedido ${t.ref}. Si te apetece, cuéntanos qué tal: ${u}\n\nPuedes dejar una reseña en Google o escribirnos en privado. No hay premios ni descuentos por opinar.\n\nRecibes este correo porque lo aceptaste al pedir. ${b.name}`;
      const html=`<p>Hola${t.name?' '+esc(t.name):''}:</p><p>Gracias por tu pedido <strong>${esc(t.ref)}</strong>. Si te apetece, cuéntanos qué tal:</p><p><a href="${esc(u.toString())}">Dar mi opinión</a></p><p style="color:#666;font-size:13px">Puedes dejar una reseña en Google o escribirnos en privado. No hay premios ni descuentos por opinar. Recibes este correo porque lo aceptaste al pedir.</p><p>${esc(b.name)}</p>`;
      return {subject,text,html};
    })
  };
}

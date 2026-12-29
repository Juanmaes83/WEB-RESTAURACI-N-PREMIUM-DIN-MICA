/* FS14 en el servidor: perfil del cliente por restaurante. Contrato: commerce/profile.mjs (tests/fs14-profile.mjs).
   El cliente entra con enlace por correo (Supabase Auth); sus pedidos se vinculan solo con el correo VERIFICADO.
   Studio: buscar exige customers.read; exportar exige customers.export (dueño, con segundo factor reciente). */
import {moduleOn} from './encendido.mjs';
import {attentionEnabled} from './attention-sync.mjs';
import {authorize} from '../commerce/access.mjs';
import {repeatOrder,PURPOSES} from '../commerce/profile.mjs';
import {rewardsService} from './rewards.mjs';

const UUID=/^[0-9a-f-]{36}$/i;
/* M06 dormida (Lote D, 22/12/2026): la función club_repeat es candidata; sin CLUB_REPEAT_TEST=1, o en Producción, ni se llama. */
export const repeatEnabled=(env=process.env,id)=>moduleOn('CLUB_REPEAT_TEST',id,env);
/* M18 dormida (Lote D, 22/12/2026): customers_reactivation es candidata; sin REACTIVATION_TEST=1, o en Producción,
   ni se ofrece en Studio ni responde la ruta. */
export const reactivationEnabled=(env=process.env,id)=>moduleOn('REACTIVATION_TEST',id,env);
export function customersService({rpc,restaurantId,now=()=>Date.now(),env=process.env}){
  if(!UUID.test(String(restaurantId)))throw new Error('restaurantId no válido');
  const who=user=>user?.id?user:null;
  /* FS15: el saldo del club acompaña al perfil (se sincroniza con los pedidos terminados al mirarlo) */
  const withClub=async(user,me)=>me?{...me,club:await rewardsService({rpc,restaurantId,now}).sync(user.id).catch(()=>null)}:me;
  return {
    async enter(user){
      if(!who(user))return {status:401,ok:false,reason:'session'};
      if(!user.emailVerified||!user.email)return {status:403,ok:false,reason:'email-unverified'};
      await rpc('customers_purge_inactive',{}).catch(()=>0);   /* 24 meses sin pedidos: se anonimiza (sin tareas programadas) */
      const e=await rpc('customer_enter',{p_restaurant:restaurantId,p_user:user.id,p_email:user.email});
      return {status:200,ok:true,linked:e.linked,me:await withClub(user,await rpc('customer_view',{p_restaurant:restaurantId,p_user:user.id}))};
    },
    async me(user){
      if(!who(user))return {status:401,ok:false,reason:'session'};
      const v=await rpc('customer_view',{p_restaurant:restaurantId,p_user:user.id});
      return v?{status:200,ok:true,me:await withClub(user,v)}:{status:404,ok:false,reason:'no-profile'};
    },
    /* rectificar y consentimientos; los favoritos solo se guardan con «sync-saved» */
    async update(user,patch={}){
      if(!who(user))return {status:401,ok:false,reason:'session'};
      const p={};
      if('name' in patch)p.name=String(patch.name||'').trim().slice(0,80);
      if('phone' in patch){const t=String(patch.phone||'').trim();if(t&&!/^\+?\d[\d\s]{7,20}$/.test(t))return {status:422,ok:false,reason:'phone'};p.phone=t}
      if(Array.isArray(patch.saved))p.saved=[...new Set(patch.saved.map(x=>String(x).slice(0,60)).filter(Boolean))].slice(0,100);
      if(patch.consents&&typeof patch.consents==='object'){p.consents={};for(const [k,v] of Object.entries(patch.consents))if(PURPOSES.includes(k))p.consents[k]=v===true}
      const ok=await rpc('customer_update',{p_restaurant:restaurantId,p_user:user.id,p_patch:p});
      return ok?this.me(user):{status:404,ok:false,reason:'no-profile'};
    },
    async exportMine(user){const r=await this.me(user);return r.ok?{status:200,ok:true,export:{...r.me,exportedAt:new Date(now()).toISOString()}}:r},
    async erase(user,{confirm}={}){
      if(!who(user))return {status:401,ok:false,reason:'session'};
      if(confirm!=='BORRAR')return {status:422,ok:false,reason:'confirm'};
      return {status:200,...await rpc('customer_erase',{p_restaurant:restaurantId,p_user:user.id})};
    },
    /* repetir un pedido: bolsa nueva con el catálogo ACTUAL (lo retirado no vuelve; cambios de precio a la vista) */
    async repeat(user,ref,catalog){
      const r=await this.me(user);if(!r.ok)return r;
      const past=r.me.orders.find(o=>o.ref===ref);if(!past)return {status:404,ok:false};
      return {status:200,ok:true,...repeatOrder(past,catalog)};
    },
    async club(actor){
      const tries=Object.keys(actor?.roles||{'*':null}).map(loc=>authorize(actor,'customers.read',{orgId:restaurantId,locationId:loc},{now:now()}));
      if(!tries.some(t=>t.ok))return {status:403,ok:false,reason:'role'};
      /* M06: clientes que vuelven (función candidata club_repeat); si aún no existe, el panel sigue sin ese dato */
      const repeat=repeatEnabled(env,restaurantId)?await rpc('club_repeat',{p_restaurant:restaurantId}).catch(()=>null):null;
      return {status:200,ok:true,club:await rewardsService({rpc,restaurantId,now}).local(),repeat:repeat||null,reactivation:reactivationEnabled(env,restaurantId)};
    },
    async staffSearch(actor,q,{full=false}={}){
      /* los clientes son del restaurante entero: vale el permiso en cualquiera de sus sedes */
      const tries=Object.keys(actor?.roles||{'*':null}).map(loc=>authorize(actor,full?'customers.export':'customers.read',{orgId:restaurantId,locationId:loc},{now:now()}));
      const a=tries.find(t=>t.ok)||tries[0]||{ok:false,reason:'anonymous'};
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      const args={p_restaurant:restaurantId,p_q:String(q||'').slice(0,60)};
      const rows=await rpc('customers_search',{...args,p_full:full});
      if(!full && attentionEnabled() && restaurantId===process.env.ATTENTION_RESTAURANT_ID){
        const extra=await rpc('attention_search',{...args,p_workspace:process.env.ATTENTION_WORKSPACE_ID});
        return {status:200,ok:true,rows:[...rows,...extra]};
      }
      return {status:200,ok:true,rows};
    },
    /* M18 · propuesta de a quién volver a invitar: solo con permiso de correo vigente; no envía nada */
    async reactivation(actor,{days=60}={}){
      const tries=Object.keys(actor?.roles||{'*':null}).map(loc=>authorize(actor,'customers.read',{orgId:restaurantId,locationId:loc},{now:now()}));
      const a=tries.find(t=>t.ok)||tries[0]||{ok:false,reason:'anonymous'};
      if(!a.ok)return {status:403,ok:false,reason:a.reason};
      if(!reactivationEnabled(env,restaurantId))return {status:404,ok:false,reason:'reactivation'};
      const d=Math.min(365,Math.max(30,Number.parseInt(days,10)||60));
      const rows=await rpc('customers_reactivation',{p_restaurant:restaurantId,p_days:d}).catch(()=>null);
      return rows?{status:200,ok:true,days:d,rows}:{status:503,ok:false,reason:'unavailable'};
    }
  };
}

/* M06 · alta al club desde el QR de la mesa (tramo 2, 26/12/2026). Dormida: sin CLUB_ALTA_QR_TEST=1, o en Producción,
   q.html no la ofrece y la ruta responde 404 sin tocar la base. La función club_qr_join es candidata
   (supabase/candidates/club_qr_join.sql). Pide un nombre y, si se quiere, un contacto; el consentimiento para
   comunicaciones va aparte, nunca marcado por defecto, y este tramo no envía nada. Reintentos sin duplicar. */
export const clubJoinEnabled=(env=process.env,id)=>moduleOn('CLUB_ALTA_QR_TEST',id,env);
/* versión del texto de la casilla que se enseña (pendiente de Juan); queda en el registro de cada consentimiento */
export const CLUB_CONSENT_VERSION='m06-qr-borrador-1';
const QR_CODE=/^[0-9a-f]{16}$/;
const JOIN_STATUS={request:422,name:422,contact:422,'consent-contact':422,unknown:404,busy:429};
export function clubJoinService({rpc,restaurantId,env=process.env}){
  return {async join(body={}){
    if(!clubJoinEnabled(env,restaurantId))return {status:404,ok:false,reason:'club-alta'};
    if(!UUID.test(String(restaurantId||'')))return {status:422,ok:false,reason:'restaurant'};
    const code=String(body.code||''),request=String(body.requestId||'');
    if(!QR_CODE.test(code))return {status:422,ok:false,reason:'code'};
    if(!UUID.test(request))return {status:422,ok:false,reason:'request'};
    const name=typeof body.name==='string'?body.name.trim():'';
    if(!name||name.length>40)return {status:422,ok:false,reason:'name'};
    const contact=typeof body.contact==='string'?body.contact.trim():'';
    if(contact.length>120)return {status:422,ok:false,reason:'contact'};
    /* solo un «sí» explícito cuenta como consentimiento: nada de valores por defecto ni de «true» en texto */
    const consent=body.consent===true;
    let r;
    try{r=await rpc('club_qr_join',{p_restaurant:restaurantId,p_code:code,p_request:request,p_name:name,p_contact:contact,
      p_consent:consent,p_text_version:CLUB_CONSENT_VERSION})}
    catch{return {status:503,ok:false,reason:'unavailable'}}
    if(!r||typeof r!=='object')return {status:503,ok:false,reason:'unavailable'};
    if(!r.ok)return {status:JOIN_STATUS[r.reason]||422,ok:false,reason:r.reason||'request'};
    /* nunca se devuelve el contacto: solo el código de socio y el nombre que acaba de escribir */
    if(!r.joined)return {status:200,ok:true,joined:false,reason:'contact-exists'};
    return {status:r.repeat?200:201,ok:true,joined:true,repeat:r.repeat===true,code:r.code,name:r.name};
  }};
}

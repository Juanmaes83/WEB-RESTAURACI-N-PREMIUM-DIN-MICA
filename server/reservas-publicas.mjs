/* M17 · Reserva pública desde la web del local (26/12/2026, en rama, sin fusionar). Candidata
   supabase/candidates/restaurant_reservations_public.sql, sobre el libro de reservas.
   POST /api/quotes {restaurantId, action:'reservaSlots', day}                         → franjas del día y si quedan
   POST /api/quotes {restaurantId, action:'reservaBook', key, day, time, party, guest, contact, consent:true}
                                                                                         → solicitud PENDIENTE (o la misma si reintenta)
   POST /api/quotes {restaurantId, action:'reservaLookup', key}                         → en qué quedó la solicitud
   Sin prepago, sin cobros, sin texto legal y SIN AVISOS: el contacto se guarda con consentimiento solo para el aviso
   de esa reserva, pero este tramo no manda nada (canal por decidir; WhatsApp, solo el oficial). */
import {moduleOn} from './encendido.mjs';
export const KEY=/^[A-Za-z0-9_-]{16,64}$/;
const DAY=/^\d{4}-\d{2}-\d{2}$/,TIME=/^([01]\d|2[0-3]):[0-5]\d$/;
const REASONS={closed:409,full:409,past:409,day:422,slot:422,party:422,guest:422,contact:422,consent:422,key:422};

/* Dormida: sin RESERVAS_PUBLICAS_TEST=1, o en Producción, ni página ni panel ni rutas. */
export const reservasPublicasEnabled=(env=process.env,id)=>moduleOn('RESERVAS_PUBLICAS_TEST',id,env);

/* un solo campo «teléfono o correo»: se decide cuál es y se normaliza; nada más se acepta */
export function parseContact(raw){
  const v=String(raw??'').trim();
  if(v.includes('@'))return v.length<=120&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)?{kind:'email',value:v.toLowerCase()}:null;
  const p=v.replace(/[\s().-]/g,'');
  return /^\+?\d{9,15}$/.test(p)?{kind:'phone',value:p}:null;
}

/* el aspecto de la entrada viene de un proyecto que escribe el local: solo pasan los campos conocidos, cortos y como texto.
   La lista de valores válidos vive en la-entrada.js, que ignora lo que no conoce. */
export function ticketLook(v){
  const s=v?.style&&typeof v.style==='object'&&!Array.isArray(v.style)?v.style:{},out={};
  for(const [k,max] of [['paper',16],['edge',16],['type',16],['fill',16],['color',16],['title',48],['message',140]])if(typeof s[k]==='string'&&s[k])out[k]=s[k].slice(0,max);
  if(s.logo===false)out.logo=false;
  if(Array.isArray(s.hide))out.hide=s.hide.filter(x=>typeof x==='string').slice(0,8).map(x=>x.slice(0,16));
  return {style:out,...(/^#[0-9a-f]{6}$/i.test(v?.accent||'')?{accent:v.accent}:{})};
}

export function reservasPublicasService({rpc}){
  const shape=r=>({ref:r.ref,day:r.day,time:r.time,party:r.party,guest:r.guest,status:r.status});
  const fail=r=>({status:REASONS[r.error]||422,ok:false,reason:r.error,...(r.maxParty?{maxParty:r.maxParty}:{})});
  return {
    async slots(restaurantId,{day}){
      if(!DAY.test(String(day||'')))return {status:422,ok:false,reason:'day'};
      const r=await rpc('restaurant_reservation_slots',{p_restaurant:restaurantId,p_day:day});
      if(!r)return {status:404,ok:false,reason:'unknown'};
      if(r.error)return {...fail(r),...(r.firstDay?{firstDay:r.firstDay,lastDay:r.lastDay}:{})};
      return {status:200,ok:true,day:r.day,firstDay:r.firstDay,lastDay:r.lastDay,maxParty:r.maxParty,slots:r.slots};
    },
    async book(restaurantId,{key,day,time,party,guest,contact,consent}){
      if(!KEY.test(String(key||'')))return {status:422,ok:false,reason:'key'};
      if(!DAY.test(String(day||'')))return {status:422,ok:false,reason:'day'};
      if(!TIME.test(String(time||'')))return {status:422,ok:false,reason:'slot'};
      const n=Number(party);if(!Number.isInteger(n))return {status:422,ok:false,reason:'party'};
      const g=String(guest||'').trim();if(!g||g.length>100)return {status:422,ok:false,reason:'guest'};
      const c=parseContact(contact);if(!c)return {status:422,ok:false,reason:'contact'};
      if(consent!==true)return {status:422,ok:false,reason:'consent'};      /* sin consentimiento no se guarda nada */
      const r=await rpc('restaurant_reservation_book',{p_restaurant:restaurantId,p_key:key,p_day:day,p_time:time,p_party:n,
        p_guest:g,p_contact_kind:c.kind,p_contact:c.value,p_consent:true});
      if(!r)return {status:404,ok:false,reason:'unknown'};
      if(r.error)return fail(r);
      return {status:r.fresh?201:200,ok:true,reservation:shape(r)};
    },
    async ticket(restaurantId,{key,expected=null}){
      if(typeof key!=='string'||!KEY.test(key)||![null,'booking','attendance'].includes(expected))
        return {ok:false,status:422,reason:'invalid'};
      const row=await rpc('restaurant_ticket',{p_restaurant:restaurantId,p_key:key,p_expected:expected});
      if(!row)return {ok:false,status:404,reason:'unknown'};
      if(row.error)return {ok:false,status:409,reason:row.error};
      return {ok:true,status:200,ticket:{ref:row.ref,mode:row.mode,ack:row.ack,status:row.status,look:ticketLook(row.look)}};
    },
    async lookup(restaurantId,{key}){
      if(!KEY.test(String(key||'')))return {status:422,ok:false,reason:'key'};
      const r=await rpc('restaurant_reservation_lookup',{p_restaurant:restaurantId,p_key:key});
      return r?{status:200,ok:true,reservation:shape(r)}:{status:404,ok:false,reason:'unknown'};
    }
  };
}

/* «Datos reales» del restaurante para el asistente de WhatsApp e Instagram (Atención 24/7, fase 2).
   Solo lectura y solo lo PUBLICADO (restaurant_preview_publications, vía quotes_context): carta activa con
   precio y alérgenos, sedes con dirección y horario, datos de visita y enlaces de pedido, reserva y contacto.
   El asistente responde únicamente con esto; lo que no esté aquí, no lo sabe (regla en `rules`).
   POST /api/quotes {restaurantId, action:'facts'} — público como la propia web; nada privado sale de aquí. */
import {createRequire} from 'node:module';
import {normalizeSites} from '../commerce/locations.mjs';

const require=createRequire(import.meta.url);
const projectModel=require('../project-model.js');
const text=(v,max=400)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,max):'';
const hhmm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const DAY_ES={mon:'lunes',tue:'martes',wed:'miércoles',thu:'jueves',fri:'viernes',sat:'sábado',sun:'domingo'};
const WEEK=['mon','tue','wed','thu','fri','sat','sun'];

export const FACTS_RULES=[
  'Responde solo con estos datos. Si algo no aparece aquí (por ejemplo un plato, un precio, un alérgeno o un horario), di que no lo sabes y ofrece el enlace de contacto.',
  'Los alérgenos son los que declara el restaurante. Ante una alergia grave, recomienda confirmar con el personal antes de pedir.',
  'No inventes ofertas, descuentos ni disponibilidad. No tomes pedidos ni reservas en el chat: da el enlace.',
  'Si el cliente se queja o pide hablar con una persona, discúlpate, deja el aviso y di que el equipo responderá.'
];

function allergenList(v){
  if(Array.isArray(v))return v.map(x=>text(String(x),40)).filter(Boolean);
  return text(v,300).split(/\s*[·,;/]\s*/).map(s=>s.trim()).filter(Boolean);
}

export function factsFromSnapshot(snapshot,{version=0,restaurantId='',baseUrl=''}={}){
  const config=projectModel.toRuntime(snapshot).config||{};
  const mods=config.modules||{},visit=config.visit||{};
  const base=String(baseUrl||'').replace(/\/+$/,'');
  const page=base&&restaurantId?`${base}/?restaurantPublication=${restaurantId}`:'';
  const menu=(config.dishes||[]).filter(d=>d&&d.enabled!==false&&text(d.name)).map(d=>({
    id:text(d.id,60),name:text(d.name,120),description:text(d.short||d.ingredients,300),
    price:text(d.price,20),allergens:allergenList(d.allergens)}));
  const locations=normalizeSites(mods.storefront?.locations).map(s=>({
    name:s.name,address:s.address,timezone:s.timezone,
    hours:WEEK.map(d=>({day:DAY_ES[d],ranges:s.hours[d].map(([a,b])=>hhmm(a)+'–'+hhmm(b))})),
    closedDates:[...s.exceptions].filter(([,r])=>!r.length).map(([date])=>date).sort(),
    pickup:s.pickup.enabled,delivery:s.delivery.enabled}));
  const bookingUrl=text(visit.bookingUrl,300);
  return {
    restaurant:{name:text(config.brand?.name,80)||'Restaurante'},
    visit:{address:text(visit.address,200),service:text(visit.service,120),contact:text(visit.contact,120)},
    locations,menu,
    links:{
      menu:page?page+'#menu':'',
      order:page?page+'#order':'',
      reserve:/^https?:\/\//.test(bookingUrl)?bookingUrl:(page?page+'#visit':''),
      contact:page?page+'#contact':''
    },
    version,rules:FACTS_RULES,language:'es'
  };
}

/* rpc(nombre,args) → jsonb. Sin carta publicada → 404: el asistente no responde con datos de ejemplo. */
export function factsService({rpc,restaurantId,baseUrl}){
  if(!/^[0-9a-f-]{36}$/i.test(String(restaurantId)))throw new Error('restaurantId no válido');
  return {async facts(){
    const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});
    if(!c?.publication?.snapshot)return {status:404,ok:false,reason:'unpublished'};
    return {status:200,ok:true,facts:factsFromSnapshot(c.publication.snapshot,{version:c.publication.version,restaurantId,baseUrl})};
  }};
}

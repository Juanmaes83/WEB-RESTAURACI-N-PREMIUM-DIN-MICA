/* F39 · Ritmo de cocina, en el servidor (1/1/2027, dormido con RITMO_COCINA_TEST). Por POST /api/kitchen.
     {action:'ritmo', locationId}                                          → la carga de las próximas dos horas, la medida y el freno
     {action:'ritmo-tope', locationId, platos}                             → cuántos platos saca la cocina en un cuarto de hora
     {action:'ritmo-freno', locationId, minutos|pausa, dura, mesas|quita}  → frena la entrada, o la suelta
   Un solo punto, como «Agotado ya» (C46): el freno se suma al local en la carta que sale de la base, y así lo saben a la vez la web, la mesa y el cobro.
   Si la lectura falla, se vende como siempre. */
import {moduleOn} from './encendido.mjs';
import {authorize} from '../commerce/access.mjs';
import {nextSlot,lastDay,isOpenAt} from '../commerce/locations.mjs';
import {TOPE,MAX_TOPE,tramos,carga,freno,deCocina,hora} from '../commerce/ritmo.mjs';

export const ritmoEnabled=(env,id)=>moduleOn('RITMO_COCINA_TEST',id,env);
const lista=v=>Array.isArray(v)?v:[],PUEDEN=['owner','manager','kitchen'];
export function conFreno(snapshot,frenos){
  const m=snapshot.modules||{},s=m.storefront||{},de=new Map(frenos.map(({locationId,...f})=>[locationId,f]));
  return {...snapshot,modules:{...m,storefront:{...s,locations:lista(s.locations).map(l=>de.has(String(l?.id??'').trim())?{...l,freno:de.get(String(l.id).trim())}:l)}}};
}
export function conFrenos(rpc,env=process.env){
  return async(name,args)=>{
    const r=await rpc(name,args),id=args?.p_restaurant,site=name==='site_publication';
    if(!(site||name==='quotes_context')||!id||!ritmoEnabled(env,id))return r;
    const snapshot=site?r?.snapshot:r?.publication?.snapshot;if(!snapshot)return r;
    const f=lista(await rpc('kitchen_pace_now',{p_restaurant:id}).catch(()=>null)).filter(x=>x?.locationId);
    if(!f.length)return r;
    return site?{...r,snapshot:conFreno(snapshot,f)}:{...r,publication:{...r.publication,snapshot:conFreno(snapshot,f)}};
  };
}

/* rpc: la base tal cual, sin el freno sumado: hace falta saber a qué hora se recogería con cada freno */
export function ritmoService({rpc,restaurantId,sites=[],booked=new Map(),ingest=async()=>0,now=()=>Date.now()}){
  async function entra(user,locationId,escribe){
    if(!user?.id)return {error:{status:401,ok:false,reason:'session'}};
    const roles=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{},site=sites.find(s=>s.id===locationId);
    const a=authorize({kind:'staff',userId:user.id,orgId:restaurantId,roles},'orders.read',{orgId:restaurantId,locationId},{now:now()});
    if(!a.ok)return {error:{status:403,ok:false,reason:'role'}};
    const puede=PUEDEN.includes(roles[locationId]||roles['*']);
    if(escribe&&!puede)return {error:{status:403,ok:false,reason:'role'}};
    return site?{site,puede}:{error:{status:404,ok:false,reason:'location'}};
  }
  async function pinta({site,puede}){
    const t=now(),p={p_restaurant:restaurantId},L=await rpc('kitchen_pace_read',{...p,p_location:site.id}).catch(()=>null);
    if(!L)return {status:503,ok:false,reason:'unavailable'};
    await ingest();
    const {rows}=await rpc('kitchen_list',{...p,p_location:site.id}),f=lista(await rpc('kitchen_pace_now',p)).find(x=>x.locationId===site.id)||null;
    const {tramos:T,luego}=tramos(rows.map(k=>({ref:k.ref,status:k.status,lines:k.lines,parts:k.parts,address:k.address,promisedAt:new Date(k.promised_at).toISOString()})),{now:t,tz:site.timezone});
    const tope=L.dishes||TOPE,limite=lastDay(site,t),b=booked.get(site.id)||new Map();
    /* a qué hora recogería alguien que pidiera ahora, con cada freno; en pausa, desde que acaba */
    const sale=(extra,desde=t)=>{const s=nextSlot({...site,prepMinutes:site.prepMinutes+extra},desde,{booked:b,lastServiceDay:limite});return s?{hora:s.localTime.replace(/^0/,''),hoy:s.serviceDay===lastDay({...site,preorderDays:0},t)}:null};
    return {status:200,ok:true,now:new Date(t).toISOString(),tz:site.timezone,local:site.name,abierto:isOpenAt(site,t),puede,tramos:T,luego,tope,medido:!!L.dishes,salidos:lista(L.out).reduce((n,l)=>n+deCocina(l),0),
      ...carga(T,tope),freno:f?{...f,hasta:hora(Date.parse(f.until),site.timezone)}:null,
      recogida:{0:sale(0),15:sale(15),30:sale(30),45:sale(45)},tras:{30:sale(0,t+30*6e4),60:sale(0,t+60*6e4),120:sale(0,t+120*6e4)}};
  }
  return {
    async lee(user,locationId){const x=await entra(user,locationId);return x.error||pinta(x)},
    async tope(user,locationId,platos){
      const x=await entra(user,locationId,true);if(x.error)return x.error;
      if(!Number.isInteger(platos)||platos<1||platos>MAX_TOPE)return {status:422,ok:false,reason:'dishes'};
      const r=await rpc('kitchen_pace_size',{p_restaurant:restaurantId,p_location:x.site.id,p_dishes:platos,p_actor:user.id}).catch(()=>null);
      return r?.ok?pinta(x):r||{status:503,ok:false,reason:'unavailable'};
    },
    async frena(user,locationId,b){
      const x=await entra(user,locationId,true);if(x.error)return x.error;
      const f=freno(b);if(!f)return {status:422,ok:false,reason:'brake'};
      const r=await rpc('kitchen_pace_brake',{p_restaurant:restaurantId,p_location:x.site.id,p_minutes:f.quita?0:f.minutos,p_paused:f.quita?false:f.pausa,p_tables:!!f.mesas,p_for:f.quita?null:f.dura,p_actor:user.id}).catch(()=>null);
      return r?.ok?pinta(x):r||{status:503,ok:false,reason:'unavailable'};
    }
  };
}

/* F54 · Tus locales, en el servidor (2/1/2027, dormida con LOCALES_TEST). POST /api/kitchen, con la sesión del dueño:
     {action:'locales'}  → cómo está ahora cada local suyo. No pide ningún local: salen de su cuenta
   Solo lee. Ni nombres de clientes, ni teléfonos, ni euros. Un local sin encender no sale, y se dice cuántos faltan.
   Base: supabase/candidates/restaurant_venues.sql, que comprueba al dueño en cada función. Ver docs/TUS-LOCALES.md */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import {localParts,normalizeSites} from '../commerce/locations.mjs';
import {DIAS,TOPE,diaDe,estado} from '../commerce/locales.mjs';
export const localesEnabled=(e=process.env,id)=>moduleOn('LOCALES_TEST',id,e);
const fail=(status,reason)=>({status,ok:false,reason}),off=fail(503,'unavailable');
export function localesService({rpc,awake=()=>true,now=()=>Date.now()}){
  return {async lee(user){
    if(!user?.id)return fail(401,'session');
    const l=await rpc('venues_list',{p_user:user.id,p_limit:TOPE}).catch(()=>null);if(!l)return off;
    const t=now(),vistos=l.places.filter(p=>awake(p.id)).map(p=>{let c={};try{if(p.published)c=projectModel.toRuntime(p.published.snapshot).config||{}}catch{/* una carta rota no esconde los demás locales */}
      return {id:p.id,nombre:p.name,tono:c.brand?.accent,sites:normalizeSites(c.modules?.storefront?.locations),version:p.version,publicada:p.published?.version||null}});
    if(!vistos.length)return fail(404,'locales');
    const d=await rpc('venues_now',{p_user:user.id,p_places:vistos.map(v=>{const hoy=diaDe(v.sites,t),x=localParts(t,v.sites[0]?.timezone||'Europe/Madrid');
      /* pasada la medianoche, el servicio sigue siendo el de ayer: las reservas de las 21:00 ya no están por venir */
      return {id:v.id,day:hoy,time:x.date===hoy?`${Math.floor(x.minutes/60)}:${String(x.minutes%60).padStart(2,'0')}`:'23:59:59'}}),p_now:new Date(t).toISOString(),p_days:DIAS}).catch(()=>null);
    if(!d)return off;
    return {status:200,ok:true,ahora:new Date(t).toISOString(),faltan:Number(l.total)-vistos.length,locales:vistos.map(v=>estado({...v,d:d[v.id]||{},now:t}))};
  }};
}

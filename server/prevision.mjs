/* F59 · Previsión, en el servidor (2/1/2027, dormida con PREVISION_TEST). POST /api/kitchen, con sesión del equipo:
     {action:'prevision'}  → los próximos siete días, con las cuentas de commerce/prevision.mjs
   Solo lee. La ven dueño, encargado, cocina y atención. Al navegador solo viajan sumas: ni nombres, ni notas, ni euros.
   Base: supabase/candidates/restaurant_forecast.sql (solo lectura). Ver docs/PREVISION.md */
import {moduleOn} from './encendido.mjs';
import {localParts} from '../commerce/locations.mjs';
import {shift} from '../commerce/insights.mjs';
import {DIAS,SEMANAS,prevision} from '../commerce/prevision.mjs';
export const previsionEnabled=(e=process.env,id)=>moduleOn('PREVISION_TEST',id,e);
const fail=(status,reason)=>({status,ok:false,reason}),FIN={seated:'si',completed:'si',cancelled:'no','no-show':'no'};
export function previsionService({rpc,restaurantId,sites=[],now=()=>Date.now()}){
  return {async lee(user){
    if(!user?.id)return fail(401,'session');
    const r=Object.values(await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{});if(!r.some(x=>['owner','manager','kitchen','attention'].includes(x)))return fail(403,'role');
    const t=now(),tz=sites[0]?.timezone||'Europe/Madrid',{date,minutes}=localParts(t,tz),
      d=await rpc('forecast_read',{p_restaurant:restaurantId,p_tz:tz,p_from:shift(date,-7*(SEMANAS+1)-1),p_to:shift(date,DIAS)}).catch(()=>null);
    if(!d)return fail(503,'unavailable');
    return {status:200,ok:true,hoy:date,hora:`${Math.floor(minutes/60)}:${String(minutes%60).padStart(2,'0')}`,sedes:sites.length,
      ...prevision({reservas:d.reservas.map(x=>({...x,fin:FIN[x.s]||'?'})),pedidos:d.pedidos.map(x=>({...x,n:1,fin:x.s==='cancelled'?'no':'si'})),sites,hoy:date,ahora:t,minuto:minutes})};
  }};
}

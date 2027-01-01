/* F38 · Terraza y tiempo, en el servidor (1/1/2027, dormido con TERRAZA_TEST). Dueño, encargado o atención, por POST /api/kitchen.
     {action:'terraza'}                      → las reservas de terraza de los próximos 9 días, las mesas y dónde está el local
     {action:'terraza-mueve', id, de, a}     → le cambia la mesa, si sigue libre y nadie la ha cambiado antes
   La previsión la pide el navegador con las coordenadas del local y nada más (class41-reservations-weather.js). No avisa al cliente.
   Base: supabase/candidates/restaurant_terrace.sql. Ver docs/TERRAZA-Y-TIEMPO.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {DIAS,cambio,fuera,mesaDe} from '../commerce/terraza.mjs';
const require=createRequire(import.meta.url),plano=require('../class41-reservations-model.js');
export const terrazaEnabled=(env=process.env,id)=>moduleOn('TERRAZA_TEST',id,env);
const off={status:503,ok:false,reason:'unavailable'};
export function terrazaService({rpc,restaurantId,sites=[],now=()=>Date.now()}){
  const tz=sites[0]?.timezone||'Europe/Madrid';
  async function quien(user){
    if(!user?.id)return {status:401,ok:false,reason:'session'};
    const r=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{};
    return Object.values(r).some(x=>['owner','manager','attention'].includes(x))?null:{status:403,ok:false,reason:'role'};
  }
  async function mira(){
    const b=await rpc('terrace_board',{p_restaurant:restaurantId,p_tz:tz,p_days:DIAS,p_now:new Date(now()).toISOString()}).catch(()=>null);if(!b)return null;
    const s=plano.normalize(b.plan),Z=new Map(s.plan.zones.map(z=>[z.id,z.kind])),D={tables:s.tables.map(t=>({name:t.name,kind:Z.get(t.zone)||'sala',min:t.seats.min,max:t.seats.max}))},{lat,lon,provider,endpoint}=s.weather;
    /* de las que no están en la terraza solo hace falta saber qué mesa ocupan: sin nombres ni notas */
    const reservas=b.rows.filter(r=>r.table).map(({status,notes,guest,...r})=>({...r,...(status==='seated'?{sentado:true}:fuera(D,r)?{fuera:true,guest,notes,pendiente:status==='pending'}:{})}));
    return {day:b.day,time:b.time,sitio:lat===null?null:{lat,lon,provider,endpoint},...D,reservas,sinMesa:b.rows.filter(r=>!r.table).length};
  }
  return {
    async lee(user){const e=await quien(user);if(e)return e;const d=await mira();return d?{status:200,ok:true,...d}:off},
    async mueve(user,b){
      const e=await quien(user);if(e)return e;const c=cambio(b);if(!c)return {status:422,ok:false,reason:'input'};
      const d=await mira();if(!d)return off;const t=mesaDe(d,c.a),r=d.reservas.find(x=>x.id===c.id);if(!t)return {status:409,...d,ok:false,reason:'table'};
      if(r&&r.party>t.max)return {status:409,...d,ok:false,reason:'small'};
      const x=await rpc('terrace_move',{p_restaurant:restaurantId,p_id:c.id,p_from:c.de,p_to:t.name}).catch(()=>null);if(!x)return off;
      return {...(await mira()||d),...(x.ok?{status:200,ok:true}:{status:409,ok:false,reason:x.reason})};
    }
  };
}

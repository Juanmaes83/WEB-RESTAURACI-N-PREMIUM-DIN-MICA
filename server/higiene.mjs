/* F66 · Temperaturas y limpieza, en el servidor (2/1/2027, dormida con HIGIENE_TEST). POST /api/kitchen, con sesión del equipo:
     {action:'higiene', mes?}                                         → cómo va hoy y la hoja de un mes (los últimos 13)
     {action:'higiene-apunta', id, tipo, punto, valor?, accion?, nota?} → una medida o una limpieza, con la hora del servidor
     {action:'higiene-tacha', id}                                     → cocina, lo suyo; dueño y encargado, cualquiera. No se borra
     {action:'higiene-lista', revision, equipos, limpiezas}           → dueño y encargado: qué se mide, sus límites y qué se limpia
   Base: supabase/candidates/restaurant_hygiene.sql. Ver docs/TEMPERATURAS-Y-LIMPIEZA.md */
import {moduleOn} from './encendido.mjs';
import {publicada} from './pedir-mesa.mjs';
import {apunte,dias,esMes,junta,lista,mesDe,salida} from '../commerce/higiene.mjs';
export const higieneEnabled=(e=process.env,id)=>moduleOn('HIGIENE_TEST',id,e);
const fail=(status,reason)=>({status,ok:false,reason}),off=fail(503,'unavailable'),UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function higieneService({rpc,restaurantId,sites=[],now=()=>Date.now()}){
  const tz=sites[0]?.timezone||'Europe/Madrid',hoy=()=>new Intl.DateTimeFormat('en-CA',{timeZone:tz}).format(new Date(now()));
  async function quien(user){
    if(!user?.id)return fail(401,'session');const r=Object.values(await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{}),rol=['owner','manager','kitchen'].find(x=>r.includes(x));
    return rol?{rol,id:user.id,jefe:rol!=='kitchen'}:fail(403,'role');
  }
  const lee=(h,mes)=>rpc('hygiene_read',{p_restaurant:restaurantId,p_from:mes+'-01',p_to:`${mes}-${String(dias(mes)).padStart(2,'0')}`,p_today:h}).catch(()=>null);
  async function todo(q,b){
    const h=hoy(),mes=esMes(b?.mes,h)?b.mes:mesDe(h),[leido,p]=await Promise.all([lee(h,mes),publicada({rpc,restaurantId}).catch(()=>null)]);
    return leido?salida({leido,hoy:h,mes,tz,local:String(p?.config?.brand?.name||'').slice(0,80),editar:q.jefe,tacha:f=>q.jefe||f.quien===q.id}):off;
  }
  const hecho=async(q,b,r)=>{if(!r)return off;const t=await todo(q,b);return r.error?{...t,...fail(409,r.error)}:t};
  return {
    async lee(user,b){const q=await quien(user);return q.reason?q:todo(q,b)},
    async apunta(user,b){
      const q=await quien(user);if(q.reason)return q;if(typeof b.id!=='string'||!UUID.test(b.id))return fail(422,'input');
      const h=hoy(),l=await lee(h,mesDe(h));if(!l)return off;const a=apunte(b,l.plan);if(a.error)return a.error==='gone'?hecho(q,b,a):fail(422,a.error);
      return hecho(q,b,await rpc('hygiene_add',{p_restaurant:restaurantId,p_id:b.id,p_kind:a.tipo,p_day:h,p_point:a.punto,p_name:a.nombre,p_min:a.min,p_max:a.max,p_value:a.valor,p_action:a.accion,p_note:a.nota,p_actor:q.id,p_role:q.rol}).catch(()=>null));
    },
    async tacha(user,b){
      const q=await quien(user);if(q.reason)return q;if(typeof b.id!=='string'||!UUID.test(b.id))return fail(422,'input');
      return hecho(q,b,await rpc('hygiene_void',{p_restaurant:restaurantId,p_id:b.id,p_actor:q.id,p_role:q.rol,p_any:q.jefe}).catch(()=>null));
    },
    async lista(user,b){
      const q=await quien(user);if(q.reason)return q;if(!q.jefe)return fail(403,'role');const n=lista(b);if(!n||!Number.isInteger(b.revision)||b.revision<0)return fail(422,'input');
      const h=hoy(),l=await lee(h,mesDe(h));if(!l)return off;if(l.revision!==b.revision)return hecho(q,b,{error:'changed'});
      return hecho(q,b,await rpc('hygiene_plan_save',{p_restaurant:restaurantId,p_revision:b.revision,p_plan:junta(l.plan,n,h),p_actor:q.id}).catch(()=>null));
    }
  };
}

/* F24 · Cerrar el turno, en el servidor (1/1/2027, dormido con CIERRE_TURNO_TEST). Dueño o encargado, por POST /api/kitchen.
     {action:'cierre'}                    → lo que sigue abierto a esta hora, y el último cierre
     {action:'cierre-cerrar', decisions}  → aplica todo y cierra; si falta algo por decidir, no cambia nada y dice qué
   No avisa a ningún cliente, no cobra y no devuelve dinero. Base: supabase/candidates/restaurant_shift_close.sql. Ver docs/CERRAR-EL-TURNO.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {decisiones,falta,clave,resumen} from '../commerce/cierre.mjs';
/* «require» con su nombre: así Vercel ve el archivo y lo mete en el paquete. Pedirlo de un tirón, sin nombre, tiró Producción el 1/1/2027 */
const require=createRequire(import.meta.url),operaciones=require('../restaurant-operations.js');
export const cierreEnabled=(env=process.env,id)=>moduleOn('CIERRE_TURNO_TEST',id,env);
const off={status:503,ok:false,reason:'unavailable'};
/* ingest: los pedidos recién cobrados que aún no han entrado en la bandeja también cuentan */
export function cierreService({rpc,restaurantId,sites=[],ingest=async()=>{},now=()=>Date.now()}){
  async function quien(user){
    if(!user?.id)return {error:{status:401,ok:false,reason:'session'}};
    const r=await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{},manda=x=>x==='owner'||x==='manager',loc=manda(r['*'])?'*':Object.keys(r).find(k=>manda(r[k]));
    return loc?{loc,tz:(sites.find(s=>s.id===loc)||sites[0])?.timezone||'Europe/Madrid'}:{error:{status:403,ok:false,reason:'role'}};
  }
  const abierto=q=>rpc('shift_open',{p_restaurant:restaurantId,p_location:q.loc,p_tz:q.tz,p_now:new Date(now()).toISOString()}).catch(()=>null);
  /* las tareas de cierre del panel «Turnos» que aún no están hechas hoy, ni allí ni en un cierre de hoy */
  function tareas(a){const c=operaciones.normalize(a.ops),ya=a.hechas?.[a.day]||{};return operaciones.shiftStatus(c,a.day,'cierre').missing.filter(m=>ya[m.id]==null).map(m=>({id:m.id,label:m.label,owner:m.owner,evidence:c.tasks.find(t=>t.id===m.id).evidence}))}
  function vista(a,q){
    const c=operaciones.normalize(a.ops),nombre=id=>c.tasks.find(t=>t.id===id)?.label||'';
    return {status:200,ok:true,day:a.day,tz:q.tz,now:new Date(now()).toISOString(),luego:a.luego,hechas:a.hechas||{},
      abierto:{pedido:a.pedido.map(({lines,...x})=>({...x,...resumen(lines)})),reserva:a.reserva,aviso:a.aviso,espera:a.espera,tarea:tareas(a)},
      ultimo:a.ultimo?{...a.ultimo,carried:a.ultimo.carried.map(x=>x.kind==='tarea'?{...x,label:nombre(x.id)}:x)}:null};
  }
  return {
    async lee(user){const q=await quien(user);if(q.error)return q.error;await ingest();const a=await abierto(q);return a?vista(a,q):off},
    async cierra(user,lista){
      const q=await quien(user);if(q.error)return q.error;
      const m=decisiones(lista);if(!m)return {status:422,ok:false,reason:'decisions'};
      await ingest();const a=await abierto(q);if(!a)return off;
      const T=tareas(a),sin=T.filter(t=>falta('tarea',t,m.get(clave('tarea',t.id)))).map(t=>({kind:'tarea',id:t.id}));
      if(sin.length)return {...vista(a,q),status:409,ok:false,reason:'open',falta:sin};
      const de=T.map(t=>m.get(clave('tarea',t.id))),r=await rpc('shift_close',{p_restaurant:restaurantId,p_location:q.loc,p_tz:q.tz,p_actor:user.id,p_decisions:[...m.values()].filter(d=>d.kind!=='tarea'),
        p_tasks:Object.fromEntries(de.filter(d=>d.to==='hecho').map(d=>[d.id,d.why])),p_carried_tasks:de.filter(d=>d.to==='luego').map(({kind,id,why})=>({kind,id,why})),p_now:new Date(now()).toISOString()}).catch(()=>null);
      if(!r)return off;
      const b=await abierto(q);
      if(!r.ok)return b?{...vista(b,q),status:409,ok:false,reason:r.reason,falta:r.falta||[]}:{status:409,ok:false,reason:r.reason};
      return b?{...vista(b,q),decided:r.decided}:{status:200,ok:true,decided:r.decided};
    }
  };
}

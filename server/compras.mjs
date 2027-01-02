/* F57 · Compras y mermas, en el servidor (2/1/2027, dormida con COMPRAS_TEST). POST /api/kitchen, con sesión del equipo:
     {action:'compras'}                                   → lo apuntado en las últimas ocho semanas
     {action:'compras-apunta', id, tipo, nombre, unidad, cantidad, atras, pagado?, proveedor?, motivo?}
     {action:'compras-quita', id}                         → cocina quita lo suyo; dueño y encargado, cualquiera. Queda guardado quién y cuándo
     {action:'compras-precio', id}                        → dueño: lleva a la despensa de F58 el precio de la última compra
   Apuntan dueño, encargado y cocina. Los euros solo los ve el dueño, como en F58: a los demás no les llega ni un precio.
   Base: supabase/candidates/restaurant_stock_log.sql. Ver docs/COMPRAS-Y-MERMAS.md */
import {moduleOn} from './encendido.mjs';
import {publicada} from './pedir-mesa.mjs';
import {costesEnabled,costesService} from './costes.mjs';
import {apunte,cambios,hoja,resta,semanas} from '../commerce/compras.mjs';
export const comprasEnabled=(e=process.env,id)=>moduleOn('COMPRAS_TEST',id,e);
const fail=(status,reason)=>({status,ok:false,reason}),off=fail(503,'unavailable'),UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export function comprasService({rpc,restaurantId,sites=[],now=()=>Date.now(),env=process.env}){
  const hoy=()=>new Intl.DateTimeFormat('en-CA',{timeZone:sites[0]?.timezone||'Europe/Madrid'}).format(new Date(now())),costes=()=>costesEnabled(env,restaurantId)?costesService({rpc,restaurantId}):null;
  async function quien(user){
    if(!user?.id)return fail(401,'session');const r=Object.values(await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{}),rol=['owner','manager','kitchen'].find(x=>r.includes(x));
    return rol?{rol,id:user.id,jefe:rol!=='kitchen'}:fail(403,'role');
  }
  /* la despensa y los costes solo si F58 está encendida; los platos, los de la carta publicada */
  async function libro(){
    const [c,p]=await Promise.all([costes()?.read(),publicada({rpc,restaurantId}).catch(()=>null)]);
    return {ingredientes:c?.ok?c.book.ingredientes:[],costes:c?.ok?c.costs:{},platos:(p?.config.dishes||[]).filter(d=>d?.id&&d.enabled!==false&&typeof d.name==='string'&&d.name.trim()&&d.name.length<=60).map(d=>({id:d.id,name:d.name.trim()})),leido:c};
  }
  const lee=h=>rpc('stock_log_read',{p_restaurant:restaurantId,p_from:semanas(h)[0]}).catch(()=>null);
  async function todo(q){const h=hoy(),filas=await lee(h);return filas?hoja({filas,libro:await libro(),hoy:h,euros:q.rol==='owner',quita:f=>q.jefe||f.quien===q.id}):off}
  const hecho=async(q,r)=>{if(!r)return off;const t=await todo(q);return r.error?{...t,...fail(409,r.error)}:t};
  return {
    async lee(user){const q=await quien(user);return q.reason?q:todo(q)},
    async apunta(user,b){
      const q=await quien(user);if(q.reason)return q;const a=apunte(b);if(!a||typeof b.id!=='string'||!UUID.test(b.id))return fail(422,'input');
      return hecho(q,await rpc('stock_log_add',{p_restaurant:restaurantId,p_id:b.id,p_kind:a.tipo,p_day:resta(hoy(),a.atras),p_name:a.nombre,p_unit:a.unidad,p_qty:a.cantidad,p_paid:a.pagado,p_supplier:a.proveedor,p_reason:a.motivo,p_actor:q.id,p_role:q.rol}).catch(()=>null));
    },
    async quita(user,b){
      const q=await quien(user);if(q.reason)return q;if(typeof b.id!=='string'||!UUID.test(b.id))return fail(422,'input');
      return hecho(q,await rpc('stock_log_void',{p_restaurant:restaurantId,p_id:b.id,p_actor:q.id,p_any:q.jefe}).catch(()=>null));
    },
    async precio(user,b){
      const q=await quien(user);if(q.reason)return q;if(q.rol!=='owner')return fail(403,'owner-only');const c=costes();if(!c)return fail(404,'costes');
      const h=hoy(),[filas,l]=await Promise.all([lee(h),libro()]);if(!filas||!l.leido?.ok)return off;
      const x=cambios(filas,l.ingredientes).find(i=>i.id===b.id);if(!x)return hecho(q,{error:'changed'});
      const book={...l.leido.book,ingredientes:l.ingredientes.map(i=>i.id===x.id?{...i,precio:x.ahora}:i)},r=await c.save({revision:l.leido.revision,vat:l.leido.vat,manual:{},book});
      return r.ok?todo(q):r.reason==='conflict'?hecho(q,{error:'changed'}):r;
    }
  };
}

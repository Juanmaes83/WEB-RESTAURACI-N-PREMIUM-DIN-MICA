/* F36 · Guía de servicio para el equipo, en el servidor (1/1/2027, dormida con GUIA_SERVICIO_TEST). POST /api/kitchen, con sesión del equipo:
     {action:'guia'}                                         → los platos de la carta publicada y lo que el local ha escrito de cada uno
     {action:'guia-guarda', id, sirve, cuenta, ojo, version} → dueño, encargado y editor
   Es privada: vive en su tabla, nunca en el proyecto (el proyecto se publica con la web). Los alérgenos salen de la carta, no se escriben aquí.
   Base: supabase/candidates/restaurant_service_guide.sql */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {publicada} from './pedir-mesa.mjs';
import {mediaRefs} from './site.mjs';
import {ficha,DISH} from '../commerce/guia.mjs';
export const guiaEnabled=(e=process.env,id)=>moduleOn('GUIA_SERVICIO_TEST',id,e);
const fail=(status,reason,o={})=>({status,ok:false,reason,...o}),off=fail(503,'unavailable'),FOTO=/^(https:\/\/|\.?\/?assets\/)[^\s"'<>]{1,900}$/,txt=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
/* lo que el cliente ya puede leer de cada plato */
export async function platosDe(p,sign=async()=>({})){
  const L=(p.config.dishes||[]).filter(d=>d?.id&&DISH.test(d.id)&&d.enabled!==false&&txt(d.name,120)).slice(0,400),en=p.config.i18n?.en?.dishes||{},fuera=new Set(p.config.modules?.order?.unavailable||[]),refs=new Map();
  for(const d of L){const r=mediaRefs({dishes:[d]},p.id)[0];if(r)refs.set(d.id,r)}
  const urls=refs.size?await Promise.resolve(sign([...new Set(refs.values())])).catch(()=>({})):{};
  const copia=(d,e={})=>({name:txt(e.name,120)||txt(d.name,120),sec:txt(e.category,60)||txt(d.category,60),short:txt(e.short,240)||txt(d.short,240),lleva:txt(e.ingredients,300)||txt(d.ingredients,300),va:txt(e.pairing,200)||txt(d.pairing,200)});
  /* los alérgenos, siempre como los escribió el local: una traducción a medias sería peor que ninguna */
  return L.map(d=>{const u=refs.has(d.id)?urls[refs.get(d.id)]:typeof d.image==='string'?d.image:d.image?.src;return {id:d.id,...copia(d),alergenos:txt(d.allergens,200),precio:txt(d.price,24),foto:FOTO.test(String(u||''))?u:'',agotado:fuera.has(d.id),...(en[d.id]?{en:copia(d,en[d.id])}:{})}});
}
export function guiaService({rpc,restaurantId,sign}){
  async function quien(user,escribe){
    if(!user?.id)return fail(401,'session');const r=Object.values(await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{}),puede=r.some(x=>['owner','manager','editor'].includes(x));
    return (escribe?puede:puede||r.some(x=>x==='kitchen'||x==='attention'))?{puede}:fail(403,'role');
  }
  async function todo(puede){
    const g=await rpc('service_guide_read',{p_restaurant:restaurantId}).catch(()=>null);if(!g)return off;
    const p=await publicada({rpc,restaurantId}).catch(()=>null),M=new Map(g.map(x=>[x.id,x]));
    return {status:200,ok:true,puede,publicada:!!p,platos:p?(await platosDe(p,sign)).map(d=>{const x=M.get(d.id);return {...d,sirve:x?.sirve||'',cuenta:x?.cuenta||'',ojo:x?.ojo||'',version:x?.version||0}}):[]};
  }
  return {
    async lee(user){const q=await quien(user);return q.reason?q:todo(q.puede)},
    async guarda(user,b){
      const q=await quien(user,true);if(q.reason)return q;const f=ficha(b);if(!f||typeof b.id!=='string'||!DISH.test(b.id)||!Number.isInteger(b.version)||b.version<0)return fail(422,'input');
      const p=await publicada({rpc,restaurantId}).catch(()=>null);if(!p?.config.dishes?.some(d=>d?.id===b.id))return fail(409,'carta');
      const r=await rpc('service_guide_save',{p_restaurant:restaurantId,p_dish:b.id,p_serve:f.sirve,p_tell:f.cuenta,p_watch:f.ojo,p_expected:b.version}).catch(()=>null);if(!r)return off;
      const t=await todo(q.puede);return r.error?{...t,...fail(409,r.error)}:t;
    }
  };
}

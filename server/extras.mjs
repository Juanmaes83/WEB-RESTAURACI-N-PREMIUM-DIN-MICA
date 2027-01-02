/* F42 · Extras antes de venir, en el servidor (1/1/2027, dormido con EXTRAS_RESERVA_TEST y las reservas de la web encendidas).
   Cliente, POST /api/quotes con la clave de su reserva:
     {action:'extras', key}                                  → qué puede pedir, hasta cuándo y qué tiene pedido
     {action:'extras-guarda', key, items:[{id,qty}], nota, version, total}
   Equipo, POST /api/kitchen:
     {action:'extras'} · {action:'extras-listo', id, version, listo} · {action:'extras-ajustes', items:[id], plazo}
   El nombre y el precio salen de la carta publicada. No cobra ni avisa a nadie. Base: supabase/candidates/restaurant_reservation_extras.sql */
import {moduleOn} from './encendido.mjs';
import {KEY,reservasPublicasEnabled} from './reservas-publicas.mjs';
import {publicada,cartaDe} from './pedir-mesa.mjs';
import {cosas,nota,ajustes,total,enLinea} from '../commerce/extras.mjs';
export const extrasEnabled=(e=process.env,id)=>moduleOn('EXTRAS_RESERVA_TEST',id,e)&&reservasPublicasEnabled(e,id);
const fail=(status,reason,o={})=>({status,ok:false,reason,...o}),off=fail(503,'unavailable');
/* lo que se puede ofrecer: con precio cerrado, sin tamaños que elegir */
const ofrecible=i=>i.estado==='si'||i.estado==='agotado';
/* F23: la sala enseña los extras de quien llega junto a su nota. Sin módulo o sin su base, la sala sigue igual */
export async function conExtras(llegan,{rpc,restaurantId,env=process.env}){
  if(!extrasEnabled(env,restaurantId))return llegan;const b=await rpc('reservation_extras_board',{p_restaurant:restaurantId}).catch(()=>null);if(!b)return llegan;
  const M=new Map(b.rows.map(r=>[r.id,`Extras: ${enLinea(r.items)}${r.note?` · «${r.note}»`:''}`]));
  return llegan.map(r=>M.has(String(r.id))?{...r,notes:[r.notes,M.get(String(r.id))].filter(Boolean).join(' · ')}:r);
}
export function extrasService({rpc,restaurantId,sign,env=process.env}){
  const carta=async()=>{const p=await publicada({rpc,restaurantId}).catch(()=>null);if(!p)return null;const c=await cartaDe(p,sign?{sign}:{});
    return {currency:c.currency,secciones:c.secciones,items:c.items.filter(ofrecible).map(({id,sec,name,short,priceMinor,foto,estado,en})=>({id,sec,name,short,priceMinor,foto,agotado:estado==='agotado',...(en?{en}:{})}))}};
  const vista=(r,c)=>{const M=new Map((c?.items||[]).map(i=>[i.id,i]));
    return {status:200,ok:true,currency:c?.currency||'EUR',reserva:{status:r.status,day:r.day,time:r.time,party:r.party,guest:r.guest},abierto:r.open===true,hasta:r.until,listo:r.ready===true,version:r.version,nota:r.note,
      oferta:r.offer.map(id=>M.get(id)).filter(i=>i&&!(i.agotado&&r.today)).map(({agotado,sec,...i})=>i),
      pedido:r.items.map(x=>({id:x.id,qty:x.qty,name:x.name,priceMinor:x.cents,foto:M.get(x.id)?.foto||'',...(M.get(x.id)?.en?{en:{name:M.get(x.id).en.name}}:{})}))}};
  async function quien(user,manda){
    if(!user?.id)return fail(401,'session');
    const r=Object.values(await rpc('staff_actor',{p_restaurant:restaurantId,p_user:user.id})||{}),jefe=r.some(x=>x==='owner'||x==='manager');
    return (manda?jefe:jefe||r.some(x=>x==='attention'||x==='kitchen'))?{jefe}:fail(403,'role');
  }
  async function tabla(jefe){
    const b=await rpc('reservation_extras_board',{p_restaurant:restaurantId}).catch(()=>null);if(!b)return off;const c=await carta();
    const M=new Map((c?.items||[]).map(i=>[i.id,i]));
    return {status:200,ok:true,puede:jefe,hoy:b.today,plazo:b.lead,currency:c?.currency||'EUR',ofrece:b.offer.filter(id=>M.has(id)),
      reservas:b.rows.map(r=>({...r,items:r.items.map(x=>({...x,foto:M.get(x.id)?.foto||''}))})),...(jefe?{secciones:c?.secciones||[],carta:c?.items||[]}:{})};
  }
  const abre=key=>rpc('reservation_extras_open',{p_restaurant:restaurantId,p_key:key});
  return {
    async mira({key}){
      if(typeof key!=='string'||!KEY.test(key))return fail(422,'key');
      let r;try{r=await abre(key)}catch{return off}
      return r?vista(r,await carta()):fail(404,'unknown');
    },
    async guarda(b){
      if(typeof b.key!=='string'||!KEY.test(b.key))return fail(422,'key');
      const L=cosas(b.items),n=nota(b.nota);if(!L||n===null||!Number.isInteger(b.version))return fail(422,'items');
      let r;try{r=await abre(b.key)}catch{return off}if(!r)return fail(404,'unknown');
      const c=await carta(),v=vista(r,c);if(!v.abierto)return {...v,...fail(409,'closed')};
      /* si algo ya no se ofrece, o el precio no es el que tenía delante, se le enseña lo de ahora y decide otra vez */
      if(L.some(x=>!v.oferta.some(o=>o.id===x.id))||total(L,v.oferta)!==b.total)return {...v,...fail(409,'changed')};
      const filas=L.map(x=>{const o=v.oferta.find(y=>y.id===x.id);return {id:x.id,qty:x.qty,name:o.name,cents:o.priceMinor}});
      const s=await rpc('reservation_extras_save',{p_restaurant:restaurantId,p_key:b.key,p_items:filas,p_note:L.length?n:'',p_expected:b.version}).catch(()=>null);if(!s)return off;
      return s.error?{...vista(s,c),...fail(s.error==='items'?422:409,s.error)}:vista(s,c);
    },
    async lee(user){const q=await quien(user);return q.reason?q:tabla(q.jefe)},
    async listo(user,b){
      const q=await quien(user);if(q.reason)return q;if(!/^\d{1,18}$/.test(String(b.id??''))||!Number.isInteger(b.version)||typeof b.listo!=='boolean')return fail(422,'input');
      const r=await rpc('reservation_extras_ready',{p_restaurant:restaurantId,p_id:String(b.id),p_version:b.version,p_ready:b.listo}).catch(()=>null);if(!r)return off;
      const t=await tabla(q.jefe);return r.error?{...t,...fail(409,r.error)}:t;
    },
    async ajusta(user,b){
      const q=await quien(user,true);if(q.reason)return q;const a=ajustes(b);if(!a)return fail(422,'config');
      const c=await carta();if(a.items.some(id=>!c?.items.some(i=>i.id===id)))return fail(409,'carta');
      const r=await rpc('reservation_extras_config',{p_restaurant:restaurantId,p_items:a.items,p_lead:a.plazo}).catch(()=>null);return r?.ok?tabla(true):off;
    }
  };
}

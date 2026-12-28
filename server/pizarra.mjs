/* Momentos · Pizarra en vivo (27/12/2026, dormida). El dueño cambia el menú del día desde el móvil y la web lo enseña.
   · Cliente:  POST /api/quotes  {restaurantId, action:'pizarra'} → el menú de HOY, solo si el local tiene web publicada.
   · Equipo:   POST /api/kitchen {restaurantId, action:'pizarra-leer'|'pizarra-guardar', menu, expected} con sesión;
               dueño, encargado o editor, los mismos que pueden tocar la carta.
   · El día se calcula en la hora del restaurante. Un menú de ayer no se enseña hoy.
   · Repetir el mismo guardado no crea otra revisión; si otra persona cambió antes, 409 con lo que hay escrito.
   Interruptor: el mismo que las demás piezas (HEROES_WOW_TEST=1 y nunca en Producción). Ver docs/MOMENTOS-EN-STUDIO.md. */
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),D=require('../momentos-datos.js');
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const ROLES=['owner','manager','editor'];

const validTz=tz=>{try{new Intl.DateTimeFormat('en-US',{timeZone:tz});return true}catch{return false}};
const zone=v=>typeof v==='string'&&v.length<=64&&v&&validTz(v)?v:'Europe/Madrid';
export const today=(tz,now=new Date())=>D.wall(now,tz).date;
const filled=m=>['primeros','segundos','postres'].some(k=>m[k].length);

export function pizarraService({rpc,restaurantId,now=()=>new Date()}){
  const id=String(restaurantId||'');
  const bad=()=>UUID.test(id)?null:{status:422,ok:false,reason:'restaurant'};
  const view=b=>({day:b.day,menu:b.menu,revision:b.revision,updatedAt:b.updatedAt});
  return {
    /* público: sin web publicada, 404; sin menú escrito para hoy, menu:null (no se enseña el de otro día) */
    async today(){
      const e=bad();if(e)return e;
      const b=await rpc('restaurant_board_read',{p_project:id});
      if(!b?.published)return {status:404,ok:false,reason:'unpublished'};
      const live=!!b.menu&&b.day===today(b.tz,now());
      return {status:200,ok:true,menu:live?D.normMenu(b.menu):null,revision:live?b.revision:0,updatedAt:live?b.updatedAt:null,...(live?{day:b.day,tz:b.tz}:{})};
    },
    async role(user){
      const roles=await rpc('staff_actor',{p_restaurant:id,p_user:user.id})||{};
      return Object.values(roles).some(r=>ROLES.includes(r));
    },
    async read(user){
      const e=bad();if(e)return e;
      if(!await this.role(user))return {status:403,ok:false,reason:'role'};
      const b=await rpc('restaurant_board_read',{p_project:id});
      if(!b)return {status:404,ok:false,reason:'restaurant'};
      const live=!!b.menu&&b.day===today(b.tz,now());
      return {status:200,ok:true,published:b.published===true,live,board:b.menu?view(b):null};
    },
    async save(user,{menu,expected,tz}={}){
      const e=bad();if(e)return e;
      if(!menu||typeof menu!=='object'||Array.isArray(menu))return {status:422,ok:false,reason:'menu'};
      const m=D.normMenu(menu),rev=Number(expected);
      if(!filled(m))return {status:422,ok:false,reason:'empty'};
      if(!Number.isSafeInteger(rev)||rev<0)return {status:422,ok:false,reason:'expected'};
      if(!await this.role(user))return {status:403,ok:false,reason:'role'};
      const z=zone(tz),r=await rpc('restaurant_board_save',{p_project:id,p_actor:user.id,p_day:today(z,now()),p_tz:z,p_menu:m,p_expected:rev});
      if(!r)return {status:404,ok:false,reason:'restaurant'};
      if(r.result==='conflict')return {status:409,ok:false,reason:'conflict',board:r.menu?view(r):null};
      return {status:200,ok:true,repeated:r.result==='same',board:view(r)};
    }
  };
}

/* F2 · El carné vivo: POST /api/quotes {restaurantId, action:'carne-status'} → si está despierto, y el nombre y el color PUBLICADOS del local.
   Nada del cliente pasa por aquí: el saldo sigue saliendo solo de «Mi cuenta», con su sesión. Interruptor CARNE_TEST, nunca en Producción. */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
export const carneEnabled=(e=process.env,id)=>moduleOn('CARNE_TEST',id,e);
export async function carneStatus({rpc,restaurantId,env=process.env}){
  if(!carneEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  let b={};try{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});if(c?.publication)b=projectModel.toRuntime(c.publication.snapshot).config?.brand||{}}catch{}
  const hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):null;
  return {status:200,ok:true,enabled:true,name:String(b.name||b.logoText||'').trim().slice(0,60),accent:hex(b.accent)};
}

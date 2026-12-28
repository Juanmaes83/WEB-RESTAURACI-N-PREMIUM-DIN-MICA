/* F3 · La caja que se abre: POST /api/quotes {restaurantId, action:'caja-status'} → si está despierta, y el nombre y el color PUBLICADOS del local.
   El estado del pedido no pasa por aquí: sigue saliendo solo de /api/orders, con el enlace del cliente. Interruptor CAJA_TEST, nunca en Producción. */
import projectModel from '../project-model.js';
export const cajaEnabled=(e=process.env)=>e.CAJA_TEST==='1'&&e.VERCEL_ENV!=='production';
export async function cajaStatus({rpc,restaurantId,env=process.env}){
  if(!cajaEnabled(env))return {status:200,ok:true,enabled:false};
  let b={};try{const c=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});if(c?.publication)b=projectModel.toRuntime(c.publication.snapshot).config?.brand||{}}catch{}
  const hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):null;
  return {status:200,ok:true,enabled:true,name:String(b.name||b.logoText||'').trim().slice(0,60),accent:hex(b.accent)};
}

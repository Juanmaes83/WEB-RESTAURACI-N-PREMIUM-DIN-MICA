/* F3 · La caja que se abre: POST /api/quotes {restaurantId, action:'caja-status'} → si está despierta, y lo PUBLICADO del local que se imprime en el envase:
   nombre, color, logotipo y lo que haya elegido en Studio › Envases (modules.packaging). Nada más de la marca.
   El estado del pedido no pasa por aquí: sigue saliendo solo de /api/orders, con el enlace del cliente. Interruptor CAJA_TEST, nunca en Producción. */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import {normalize,guess} from '../commerce/envases.mjs';
import {mediaRefs} from './site.mjs';
export const cajaEnabled=(e=process.env,id)=>moduleOn('CAJA_TEST',id,e);
export async function cajaStatus({rpc,restaurantId,sign=async()=>({}),env=process.env}){
  if(!cajaEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  let c={},id=null;try{const x=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});if(x?.publication){id=x.publication.projectId||restaurantId;c=projectModel.toRuntime(x.publication.snapshot).config||{}}}catch{}
  const b=c.brand||{},hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):null,l=c.media?.logo;
  /* el logotipo está en el almacén privado: se firma solo el suyo, una hora */
  let logo=typeof l==='string'?l:l?.url||'';if(l?.cloudPath){const ref=mediaRefs({media:{logo:l}},id)[0];logo=ref?(await Promise.resolve(sign([ref])).catch(()=>({})))[ref]||'':''}
  return {status:200,ok:true,enabled:true,name:String(b.name||b.logoText||'').trim().slice(0,60),accent:hex(b.accent),logo:/^(https:\/\/|\.?\/?assets\/)[^\s"'<>]{1,900}$/.test(logo)?logo:null,
    pack:normalize(c.modules?.packaging),house:guess((c.dishes||[]).filter(d=>d&&d.enabled!==false))};
}

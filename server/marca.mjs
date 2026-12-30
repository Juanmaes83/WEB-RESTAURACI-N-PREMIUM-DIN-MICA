/* C17 · Tu marca en todas partes: POST /api/quotes {restaurantId, action:'marca-status'} → si está despierta, y la marca PUBLICADA del local:
   nombre, logotipo firmado (solo el suyo, una hora), tres colores, letra y fondo. Nada más. Interruptor MARCA_TEST; en Producción, solo la lista por local. */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import {normalize} from '../marca-datos.mjs';
import {mediaRefs} from './site.mjs';
export const marcaEnabled=(e=process.env,id)=>moduleOn('MARCA_TEST',id,e);
/* SOLO EN LA RAMA DE REVISIÓN, nunca en main: los locales de ensayo tienen todos los mismos colores; estos tres llevan una marca de muestra, sin tocar la base */
const E='e5a13000-2712-4000-8000-0000000',MUESTRA={[E+'006fa']:{accent:'#d1431f',ink:'#1a0f0a',paper:'#f3e6d3',font:'Bebas Neue',tone:'oscuro'},[E+'004fa']:{accent:'#0f6e8c',ink:'#0b1d2a',paper:'#eef4f2',font:'Playfair Display',tone:'claro'},[E+'023fa']:{accent:'#f2c230',ink:'#1f2a18',paper:'#f7f1df',font:'Caveat',tone:'claro'}};
/* la marca PUBLICADA, con el logotipo firmado: solo el guardado bajo ESTE local. La usa también «La portada de tu noche» */
export async function marcaPublicada(c,id,sign=async()=>({})){
  const l=c.media?.logo;let logo=typeof l==='string'?l:l?.url||'';
  if(l?.cloudPath){const ref=mediaRefs({media:{logo:l}},id)[0];logo=ref?(await Promise.resolve(sign([ref])).catch(()=>({})))[ref]||'':''}
  return {...normalize(c.brand,c.modules?.brandKit),logo:/^(https:\/\/|\.?\/?assets\/)[^\s"'<>]{1,900}$/.test(logo)?logo:null};
}
export async function marcaStatus({rpc,restaurantId,sign=async()=>({}),env=process.env}){
  if(!marcaEnabled(env,restaurantId))return {status:200,ok:true,enabled:false};
  let c=null,id=null;try{const x=await rpc('quotes_context',{p_restaurant:restaurantId,p_now:null});if(x?.publication){id=x.publication.projectId||restaurantId;c=projectModel.toRuntime(x.publication.snapshot).config||{}}}catch{}
  /* sin publicar no hay marca que enseñar: la página se queda como estaba */
  if(!c)return {status:200,ok:true,enabled:true,brand:null};
  return {status:200,ok:true,enabled:true,brand:{...await marcaPublicada(c,id,sign),...(env.VERCEL_ENV!=='production'&&MUESTRA[restaurantId]||{})}};
}

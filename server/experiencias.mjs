/* Juegos con tu carta: POST /api/quotes {restaurantId, action:'experiencias'} → los juegos que ese local ha encendido y tiene preparados, con su carta PUBLICADA de ahora.
   Solo lee. No guarda qué se juega ni qué sale. DORMIDO: EXPERIENCIAS_TEST en ensayo; en Producción, solo el local que esté en la lista. Ver docs/JUEGOS-CON-TU-CARTA.md */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import modelo from '../class32-order-model.js';
import {mediaRefs} from './site.mjs';
import {marcaPublicada} from './marca.mjs';
import {revisa,nombreLocal} from '../commerce/experiencias.mjs';
export const experienciasEnabled=(e=process.env,id)=>moduleOn('EXPERIENCIAS_TEST',id,e);
const NIL='00000000-0000-4000-8000-000000000000',BASE='https://food-studio.invalid/';
export async function experiencias({rpc,restaurantId:id,sign=async()=>({}),env=process.env}){
  if(!experienciasEnabled(env,id))return {status:200,ok:true,enabled:false};
  if(!id||id===NIL)return {status:200,ok:true,enabled:true,juegos:[]};
  let p,c;try{p=await rpc('site_publication',{p_restaurant:id});c=p?.snapshot?projectModel.toRuntime(p.snapshot).config||{}:null}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  if(!c)return {status:200,ok:true,enabled:true,juegos:[]};
  const fotos=await Promise.resolve(sign(mediaRefs({dishes:c.dishes},p.projectId))).catch(()=>({})),r=revisa(c,{fotos,base:BASE,modelo}),juegos=r.juegos.filter(j=>j.on&&!j.falta).map(j=>j.id);
  /* las fotos de la casa vuelven a ser relativas: valen en cualquier dominio */
  const menu=r.menu.map(d=>({...d,image:d.image?.startsWith(BASE)?'/'+d.image.slice(BASE.length):d.image}));
  return {status:200,ok:true,enabled:true,name:nombreLocal(c),juegos,menu,ajustes:r.ajustes,tienda:moduleOn('TIENDA_TEST',id,env),...(juegos.includes('portada')?{marca:await marcaPublicada(c,p.projectId||id,sign)}:{})};
}

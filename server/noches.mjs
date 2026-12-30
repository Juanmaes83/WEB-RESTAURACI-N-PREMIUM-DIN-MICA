/* Próximas noches: POST /api/quotes {restaurantId, action:'noches'} → las noches PUBLICADAS que ese local enseña y que no han pasado, con sus platos de ahora.
   Solo lee. No apunta a nadie, no reserva y no cobra. DORMIDO: NOCHES_TEST en ensayo; en Producción, solo el local que esté en la lista. Ver docs/PROXIMAS-NOCHES.md */
import {moduleOn} from './encendido.mjs';
import projectModel from '../project-model.js';
import modelo from '../class32-order-model.js';
import {mediaRefs} from './site.mjs';
import {marcaPublicada} from './marca.mjs';
import {revisa,publicas,nombreLocal} from '../commerce/noches.mjs';
export const nochesEnabled=(e=process.env,id)=>moduleOn('NOCHES_TEST',id,e);
const NIL='00000000-0000-4000-8000-000000000000',BASE='https://food-studio.invalid/',local=v=>v?.startsWith(BASE)?'/'+v.slice(BASE.length):v;
export async function noches({rpc,restaurantId:id,sign=async()=>({}),env=process.env,now=()=>new Date()}){
  if(!nochesEnabled(env,id))return {status:200,ok:true,enabled:false};
  if(!id||id===NIL)return {status:200,ok:true,enabled:true,noches:[]};
  let p,c;try{p=await rpc('site_publication',{p_restaurant:id});c=p?.snapshot?projectModel.toRuntime(p.snapshot).config||{}:null}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  if(!c)return {status:200,ok:true,enabled:true,noches:[]};
  const fotos=await Promise.resolve(sign(mediaRefs({dishes:c.dishes},p.projectId))).catch(()=>({})),r=revisa(c,{fotos,base:BASE,modelo,now:now()}),l=publicas(r).map(e=>({...e,image:local(e.image)}));
  if(!l.length)return {status:200,ok:true,enabled:true,noches:[]};
  /* solo viajan los platos que salen en alguna noche */
  const usados=new Set(l.flatMap(e=>e.ids)),menu=r.menu.filter(d=>usados.has(d.id)).map(({id,es,en,image,price,allergens,available})=>({id,es,en,image:local(image),price,allergens,available}));
  return {status:200,ok:true,enabled:true,name:nombreLocal(c),noches:l,menu,reservar:moduleOn('RESERVAS_PUBLICAS_TEST',id,env),marca:await marcaPublicada(c,p.projectId||id,sign)};
}

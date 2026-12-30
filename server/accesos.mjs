/* Todo conectado (29/12/2026): qué puede hacer de verdad un cliente en la web de ESTE local. POST /api/quotes {restaurantId, action:'accesos-status'}
   → {enabled, services:[{id, ready, why}]}. Un servicio sale listo solo si su módulo está encendido Y el local lo tiene preparado: así la web no enlaza a una puerta cerrada.
   Solo lee. DORMIDO: ACCESOS_TEST en ensayo; en Producción, solo el local que esté en la lista. Ver docs/TODO-CONECTADO.md */
import {createRequire} from 'node:module';
import {moduleOn} from './encendido.mjs';
import {partyFrom} from '../commerce/fiesta.mjs';
import {templatesFrom} from '../commerce/configurator.mjs';
import {list} from '../commerce/sumiller.mjs';
import {revisa} from '../commerce/experiencias.mjs';
import {revisa as revisaNoches,publicas} from '../commerce/noches.mjs';
const require=createRequire(import.meta.url),projectModel=require('../project-model.js'),cellarModel=require('../class36-cellar-model.js'),orderModel=require('../class32-order-model.js');
const NIL='00000000-0000-4000-8000-000000000000';
export const accesosEnabled=(e=process.env,id)=>moduleOn('ACCESOS_TEST',id,e);
export const SERVICES=Object.freeze(['reservar','pedir','plato','espera','jugar','sumiller','fiesta','noches','club','opinion']);

export async function accesos({rpc,restaurantId:id,env=process.env,now=()=>new Date()}){
  if(!accesosEnabled(env,id))return {status:200,ok:true,enabled:false};
  const on=f=>moduleOn(f,id,env),row=(k,why='')=>({id:k,ready:!why,...(why?{why}:{})});
  if(!id||id===NIL)return {status:200,ok:true,enabled:true,services:SERVICES.map(k=>row(k,'local'))};
  let p;try{p=await rpc('site_publication',{p_restaurant:id})}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  if(!p?.snapshot)return {status:200,ok:true,enabled:true,services:SERVICES.map(k=>row(k,'publicar'))};
  let c;try{c=projectModel.toRuntime(p.snapshot).config||{}}catch{return {status:503,ok:false,enabled:true,reason:'unavailable'}}
  const dishes=(c.dishes||[]).filter(d=>d&&d.enabled!==false),safe=async f=>{try{return await f()}catch{return 'base'}};
  /* dos puertas las abre y las cierra el local en su base: se llama sin escribir nada */
  const reservar=()=>!on('RESERVAS_PUBLICAS_TEST')?'modulo':safe(async()=>{const r=await rpc('restaurant_reservation_slots',{p_restaurant:id,p_day:now().toISOString().slice(0,10)});return !r||r.error==='closed'?'cerrado':''});
  /* cero personas no es un grupo: la base contesta «cerrado» o «personas» y nunca apunta a nadie */
  const espera=()=>!on('WAITLIST_TEST')?'modulo':safe(async()=>{const r=await rpc('restaurant_waitlist_join',{p_restaurant:id,p_key:'accesos-solo-mirar',p_guest:'',p_party:0});return !r||r.error==='closed'?'cerrado':''});
  const [r,w]=await Promise.all([reservar(),espera()]);
  const why={reservar:r,espera:w,
    pedir:!on('TIENDA_TEST')?'modulo':dishes.length?'':'carta',
    plato:!on('CONFIGURADOR_TEST')||!on('TIENDA_TEST')?'modulo':templatesFrom(c).length?'':'plantilla',
    jugar:!on('EXPERIENCIAS_TEST')?'modulo':revisa(c,{base:'https://food-studio.invalid/',modelo:orderModel}).juegos.some(j=>j.on&&!j.falta)?'':'juegos',
    sumiller:!on('SUMILLER_TEST')?'modulo':c.modules?.cellar?.enabled!==true?'bodega':list(cellarModel.normalize(c.modules.cellar,dishes),dishes,c.modules?.order?.unavailable).length?'':'vinos',
    fiesta:!on('CELEBRACIONES_TEST')?'modulo':partyFrom(c)?'':'fiesta',
    noches:!on('NOCHES_TEST')?'modulo':publicas(revisaNoches(c,{base:'https://food-studio.invalid/',modelo:orderModel,now:now()})).length?'':'noches',
    club:['CARNE_TEST','SELLOS_TEST','CLUB_ALTA_QR_TEST','CLUB_REPEAT_TEST'].some(on)?'':'modulo',opinion:''};
  return {status:200,ok:true,enabled:true,services:SERVICES.map(k=>row(k,why[k]))};
}

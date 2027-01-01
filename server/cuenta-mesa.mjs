/* F60 · Dividir la cuenta, en el servidor (1/1/2027, dormido con CUENTA_CLARA_TEST y el QR de mesa encendido).
   POST /api/quotes {restaurantId, action:'cuenta-mesa', code} → el nombre de la mesa y los platos de la carta con su precio, para no escribirlos.
   Solo lee. No sabe qué ha tomado la mesa, no cobra y no guarda nada: las cuentas las hace el móvil del cliente. Ver docs/DIVIDIR-LA-CUENTA.md */
import {moduleOn} from './encendido.mjs';
import {qrEnabled} from './qr.mjs';
import {mesaDe,publicada,cartaDe,pedirMesaEnabled} from './pedir-mesa.mjs';
export const cuentaClaraEnabled=(e=process.env,id)=>moduleOn('CUENTA_CLARA_TEST',id,e)&&qrEnabled(e,id);
export async function cuentaMesa({rpc,restaurantId,code,sign,env=process.env}){
  if(!cuentaClaraEnabled(env,restaurantId))return {status:404,ok:false,reason:'cuenta-clara'};
  const mesa=await mesaDe({rpc,restaurantId})(code);if(!mesa)return {status:404,ok:false,reason:'mesa'};
  const p=await publicada({rpc,restaurantId}),c=p?await cartaDe(p,{sign,todo:true}):{currency:'EUR',secciones:[],items:[]};
  return {status:200,ok:true,label:mesa.label,currency:c.currency,secciones:c.secciones,items:c.items.map(({id,sec,name,priceMinor,foto,variants,en})=>({id,sec,name,priceMinor,...(foto?{foto}:{}),...(variants?{variants}:{}),...(en?{en:{name:en.name,sec:en.sec}}:{})})),
    ...(pedirMesaEnabled(env,restaurantId)?{pedir:true}:{})};
}

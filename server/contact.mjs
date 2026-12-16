/* FS17 en el servidor: el formulario de contacto llega al buzón del restaurante en el Studio.
   Valida con commerce/reputation.mjs (validateContact). Límite: 3 mensajes por remitente cada 10 minutos.
   El remitente es una huella HMAC del origen (IP), con un secreto del servidor: la IP no se guarda. */
import {validateContact} from '../commerce/reputation.mjs';
import {createHmac} from 'node:crypto';

const UUID=/^[0-9a-f-]{36}$/i;
export const senderHash=(origin,secret)=>createHmac('sha256',String(secret||'contact')).update(String(origin||'?')).digest('base64url').slice(0,32);

export function contactService({rpc,restaurantId,max=3,windowS=600}){
  if(!UUID.test(String(restaurantId)))throw new Error('restaurantId no válido');
  return {
    async submit(form,{sender}){
      if(form?.website)return {status:201,ok:true,id:null};     /* trampa para robots: se finge el envío y no se guarda */
      const v=validateContact(form);
      if(!v.ok)return {status:422,ok:false,reason:'invalid',errors:v.errors};
      return rpc('contact_submit',{p_restaurant:restaurantId,p_sender:sender,p_msg:v.value,p_max:max,p_window_s:windowS});
    },
    /* al abrir el buzón se aplica también el borrado a los 180 días (sin tareas programadas) */
    async list(){await rpc('contact_purge',{}).catch(()=>0);return rpc('contact_list',{p_restaurant:restaurantId})},
    async mark(id,read){if(!UUID.test(String(id)))return {status:404,ok:false};
      return (await rpc('contact_mark',{p_restaurant:restaurantId,p_id:id,p_read:read!==false}))?{status:200,ok:true}:{status:404,ok:false}},
    async remove(id){if(!UUID.test(String(id)))return {status:404,ok:false};
      return (await rpc('contact_delete',{p_restaurant:restaurantId,p_id:id}))?{status:200,ok:true}:{status:404,ok:false}}
  };
}

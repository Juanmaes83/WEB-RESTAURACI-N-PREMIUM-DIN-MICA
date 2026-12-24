import {createHmac} from 'node:crypto';

// El origen es configuración del servidor. Nunca se firma una URL enviada por el navegador.
export function signAttention(restaurantId,name){
  const key=process.env.RESTAURANT_CONNECT_SECRET;
  const web=process.env.RESTAURANT_CONNECT_ORIGIN;
  if(!key||key.trim().length<32||!web||!URL.canParse(web))return null;
  const origin=new URL(web);
  if(origin.protocol!=='https:'||origin.origin!==web)return null;
  name=String(name||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,80).toWellFormed()||'Mi restaurante';
  const exp=String(Math.floor(Date.now()/1000)+300);
  const payload=JSON.stringify(['restaurant-connect-v1',restaurantId,web,name,exp]);
  const sig=createHmac('sha256',key).update(payload).digest('hex');
  return {restaurant:restaurantId,web,name,exp,sig};
}

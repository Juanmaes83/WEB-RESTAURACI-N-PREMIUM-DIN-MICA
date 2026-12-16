/* Sesión del personal: cookie `rs_session` firmada (HMAC-SHA256 con SESSION_SECRET).
   La emisión (inicio de sesión con segundo factor) es de la ficha 05; aquí solo se verifica.
   Contenido: {sub, restaurantId, role, exp(segundos)}. Un identificador en la URL nunca da acceso. */
import {createHmac,timingSafeEqual} from 'node:crypto';

const b64u=s=>Buffer.from(s).toString('base64url');
export function signSession(payload,secret){
  const p=b64u(JSON.stringify(payload));
  return `${p}.${createHmac('sha256',secret).update(p).digest('base64url')}`;
}
export function readSession(cookieHeader,secret,{now=()=>Math.floor(Date.now()/1000)}={}){
  if(!secret)return null;
  const raw=String(cookieHeader||'').split(/;\s*/).find(c=>c.startsWith('rs_session='))?.slice(11);
  if(!raw)return null;
  const [p,sig]=raw.split('.');if(!p||!sig)return null;
  const exp=Buffer.from(createHmac('sha256',secret).update(p).digest('base64url')),got=Buffer.from(sig);
  if(exp.length!==got.length||!timingSafeEqual(exp,got))return null;
  let s;try{s=JSON.parse(Buffer.from(p,'base64url').toString())}catch{return null}
  if(!s?.sub||!s.restaurantId||!(s.exp>now()))return null;
  return s;
}
/* quién puede contratar o cambiar el plan: propietario o responsable del restaurante */
export const canManageBilling=s=>!!s&&['owner','manager'].includes(s.role);

/* C49, fase 4 · El pase de una familia para la cámara y las voces, desde la web viva. Dormido salvo WEB_EVENTO_TEST. Base: restaurant_event_pass.sql.
   La cámara y las voces no cambian: con un pase, lo que piden a la base pasa por su puerta, que mira en cada operación si sigue valiendo.
   Lo que no es de invitado (revisar, oír a los demás) no tiene paso por aquí. Ver docs/INVITACIONES.md */
import {createHash,randomBytes} from 'node:crypto';
const PASS=/^[A-Za-z0-9_-]{32}$/,FAMILIA=/^[A-Za-z0-9_-]{43}$/,UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,hash=x=>createHash('sha256').update(x).digest('hex'),P='restaurant_party_';
const DE=new Set(['camera_get','album','shot_begin','shot_done','shot_drop','voice_get','voice_begin','voice_done','voice_drop']),BARRE=new Set([P+'sweep',P+'voice_sweep']);
export async function acceso({rpc,nuevo=()=>randomBytes(24).toString('base64url')},id,b){
  const no={status:403,ok:false,reason:'pass'};if(!UUID.test(String(b.invitation||''))||!FAMILIA.test(String(b.key||''))||!['camera','voice'].includes(b.to))return no;
  const pass=nuevo(),r=await rpc('restaurant_event_pass_new',{p_restaurant:id,p_id:b.invitation,p_unit_key:'p'+hash(b.key),p_part:b.to,p_pass_hash:hash(pass)});
  return r?{status:200,ok:true,pass,parts:r.parts}:no;
}
/* si trae llave, manda la llave de siempre. Si trae pase, viaja como si fuera la llave y la base lo cambia por la buena */
export function conPase(rpc,b,on){
  if(b.key!==undefined||b.pass===undefined)return {rpc,b};if(!on||!PASS.test(String(b.pass)))return {rpc:async()=>null,b:{...b,key:''}};
  return {b:{...b,key:b.pass},rpc:async(n,a)=>{if(BARRE.has(n))return rpc(n,a);const fn=n.startsWith(P)?n.slice(P.length):'';if(!DE.has(fn))return null;
    const {p_restaurant,p_id,p_key_hash,...p_args}=a;return rpc('restaurant_event_pass_call',{p_restaurant,p_id,p_pass_hash:p_key_hash,p_fn:fn,p_args})}};
}

// C40 · Freno a avalanchas y borrado por plazo. Topes por cuenta y por local, sin IP ni huella del dispositivo.
import {createHash} from 'node:crypto';
/* [veces por persona, en segundos, veces en todo el local, en segundos] */
export const TOPES=Object.freeze({alta:[10,600,300,60],gesto:[60,600,1200,60],mensaje:[30,600,600,60]});
/* Propuesta, en días. Los plazos definitivos los fija el abogado: por eso va apagado. */
export const PLAZOS=Object.freeze({acciones:365,charlas:180});
const quien=x=>createHash('sha256').update(String(x)).digest('hex');
export async function espera({rpc,restaurantId,cosa,de}){
  const [p_uno,p_uno_segundos,p_todos,p_todos_segundos]=TOPES[cosa];
  try{const s=Number(await rpc('acciones_freno',{p_restaurant:restaurantId,p_cosa:cosa,p_quien:quien(de),p_uno,p_uno_segundos,p_todos,p_todos_segundos}));return s>0?s:0}
  catch{return 0}   /* si el freno falla, nadie se queda sin participar */
}
export async function frena({rpc,restaurantId,user,cosa}){
  if(!user?.id||!/^[0-9a-f-]{36}$/i.test(restaurantId||''))return null;
  const s=await espera({rpc,restaurantId,cosa,de:user.id});
  return s?{status:429,ok:false,reason:'freno',espera:s}:null;
}
/* `hacer` borra lo vencido. Lo llama el Studio al abrir Acciones: no hay reloj en el servidor todavía. */
export async function limpieza({rpc,who,sites,almacen,paso='ver'}){
  const pide=p_paso=>rpc('acciones_limpieza',{...who,p_sites:sites,p_paso,p_dias_acciones:PLAZOS.acciones,p_dias_charlas:PLAZOS.charlas});
  const {fotos=[],...r}=await pide(paso);
  if(!r.ok)return r;
  if(fotos.length&&almacen){
    try{await almacen.borrar(fotos.map(f=>f.ruta));await rpc('acciones_foto_caducada',{p_restaurant:who.p_restaurant,p_obras:fotos.map(f=>f.id)})}catch{/* se reintenta la próxima vez */}
  }
  return {...r,plazos:PLAZOS};
}

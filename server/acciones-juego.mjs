// AR15 · Azar ponderado y jugadas inmediatas. El resultado se guarda antes de que el navegador lo anime.
import {randomBytes,randomInt} from 'node:crypto';
import {identificador} from '../commerce/acciones-ficha.mjs';
const error=(status,reason)=>({status,ok:false,reason});
export const PONDERADO='acumulado-sin-reemplazo/randomInt/v1';

// Un entero uniforme dentro del total, se recorren los pesos acumulados y la persona elegida sale de la bolsa.
export function elegirPonderado(ids,pesos,unidades,suplentes,azar=randomInt){
  const total=unidades+suplentes;
  if(!Array.isArray(ids)||!Array.isArray(pesos)||ids.length!==pesos.length||pesos.some(p=>!Number.isSafeInteger(p)||p<1)||
    !Number.isSafeInteger(unidades)||unidades<1||!Number.isSafeInteger(suplentes)||suplentes<0||ids.length<total||new Set(ids).size!==ids.length)throw new RangeError('ponderado');
  const bolsa=ids.map((id,i)=>[id,pesos[i]]),elegidos=[];
  let suma=pesos.reduce((n,p)=>n+p,0);
  while(elegidos.length<total){
    let t=azar(0,suma),i=0;
    while(t>=bolsa[i][1])t-=bolsa[i++][1];
    const [[id,peso]]=bolsa.splice(i,1);
    elegidos.push(id);
    suma-=peso;
  }
  return {titulares:elegidos.slice(0,unidades),reservas:elegidos.slice(unidades)};
}

// 128 bits por jugada. La base los reduce al número de jugadas pendientes con la fila bloqueada: el sesgo es menor que 2^-114.
const numero=()=>BigInt('0x'+randomBytes(16).toString('hex')).toString();
export async function jugar({rpc,body,user,azar=numero}){
  if(!identificador(user?.id))return error(401,'session');
  if(user.emailVerified!==true||!user.email)return error(403,'email-unverified');
  const {restaurantId,slug,paso}=body;
  if(!identificador(restaurantId)||!identificador(slug))return error(404,'accion');
  if(!['mia','jugar'].includes(paso))return error(422,'paso');
  return rpc('acciones_jugar',{p_restaurant:restaurantId,p_slug:slug,p_user:user.id,p_azar:paso==='jugar'?azar():null});
}

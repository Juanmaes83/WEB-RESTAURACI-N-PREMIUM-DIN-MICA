// AR10 · Códigos de recogida. En claro solo viajan una vez; la base guarda su huella.
import {createHash,randomInt} from 'node:crypto';
import {identificador} from '../commerce/acciones-ficha.mjs';

const error=(status,reason)=>({status,ok:false,reason});
const huella=x=>createHash('sha256').update(x).digest('hex');
const LETRAS='ABCDEFGHJKMNPQRSTVWXYZ23456789',LARGO=12;   // Sin caracteres que se confundan al dictarlos.
const guardar=(restaurantId,limpio)=>huella(restaurantId.toLowerCase()+'|'+limpio);

function nuevoCodigo(restaurantId){
  const limpio=Array.from({length:LARGO},()=>LETRAS[randomInt(LETRAS.length)]).join('');
  return {codigo:limpio.match(/.{4}/g).join('-'),guardado:guardar(restaurantId,limpio)};
}
export function leerCodigo(restaurantId,texto){
  const limpio=typeof texto==='string'&&texto.length<=40?texto.toUpperCase().replace(/[\s-]/g,''):'';
  return limpio.length===LARGO&&[...limpio].every(x=>LETRAS.includes(x))?guardar(restaurantId,limpio):null;
}

export async function gestionarPremio({rpc,who,sites,input,datos}){
  const {plaza,entrada,causa}=datos;
  const motivo=typeof datos.motivo==='string'?datos.motivo.trim():'';
  if(!Number.isSafeInteger(plaza)||plaza<1||plaza>1000||!identificador(entrada))return error(422,'datos');
  if(!motivo||motivo.length>300||motivo.includes('\0'))return error(422,'motivo');
  const emitir=input.op==='emitir';
  if(!emitir&&!['renuncia','vencida','descartada'].includes(causa))return error(422,'datos');
  const limpios=emitir?{plaza,entrada,motivo}:{plaza,entrada,causa,motivo};
  const nuevo=emitir?nuevoCodigo(who.p_restaurant):null;
  const r=await rpc('acciones_premiar',{...who,p_sites:sites,p_input:{...input,datos:limpios,codigo:nuevo?.guardado,
    huella:huella(JSON.stringify([input.op,input.accionId,input.revision,limpios]))}});
  return r.ok&&nuevo?{...r,codigo:nuevo.codigo}:r;
}

export async function entregarPremio({rpc,who,sites,clave,datos}){
  const {locationId,confirmar}=datos;
  if(typeof locationId!=='string'||typeof confirmar!=='boolean')return error(422,'datos');
  if(!sites.includes(locationId))return error(403,'role');
  const codigo=leerCodigo(who.p_restaurant,datos.codigo);
  if(!codigo)return error(422,'codigo');
  return rpc('acciones_entregar',{...who,p_sites:sites,p_input:{codigo,locationId,confirmar,clave}});
}

// La identidad procede solo de la sesión. No abre cliente, Club ni consentimiento.
export async function miPremio({rpc,body,user}){
  if(!identificador(user?.id))return error(401,'session');
  if(user.emailVerified!==true||!user.email)return error(403,'email-unverified');
  const {restaurantId,slug,emitir=false}=body;
  if(!identificador(slug))return error(404,'accion');
  if(typeof emitir!=='boolean')return error(422,'datos');
  const nuevo=emitir?nuevoCodigo(restaurantId):null;
  const r=await rpc('acciones_premio',{p_restaurant:restaurantId,p_slug:slug,p_user:user.id,p_codigo:nuevo?.guardado});
  // Sin premio pendiente no se guarda ningún código: tampoco se devuelve.
  return r.ok&&nuevo&&r.vence?{...r,codigo:nuevo.codigo}:r;
}

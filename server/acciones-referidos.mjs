// AR14 · Invitaciones entre cuentas verificadas. Abrir el enlace no da nada: cuenta la primera compra cobrada.
import {identificador} from '../commerce/acciones-ficha.mjs';
import {codigoValido} from '../commerce/acciones-referidos.mjs';
const error=(status,reason)=>({status,ok:false,reason});

export async function invitacion({rpc,body,user}){
  if(!identificador(user?.id))return error(401,'session');
  if(user.emailVerified!==true||!user.email)return error(403,'email-unverified');
  const {restaurantId,slug,paso,codigo}=body;
  if(!identificador(restaurantId)||!identificador(slug))return error(404,'accion');
  if(!['mia','codigo','aceptar'].includes(paso)||(paso==='aceptar')!==codigoValido(codigo))return error(422,'datos');
  return rpc('acciones_referido',{p_restaurant:restaurantId,p_slug:slug,p_user:user.id,p_paso:paso,p_codigo:codigo??null});
}

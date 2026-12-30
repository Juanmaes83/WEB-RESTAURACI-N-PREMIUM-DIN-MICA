// AR11 · Votos y fallo del jurado. Ninguna operación de este archivo usa azar.
import {createHash} from 'node:crypto';
import {validarVoto,limites} from '../commerce/acciones-jurado.mjs';
import {identificador} from '../commerce/acciones-ficha.mjs';

const error=(status,reason)=>({status,ok:false,reason});
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

// Sin acción devuelve los concursos que esperan el voto de esta persona. La base comprueba que es jurado.
export function candidaturas({rpc,who,accionId=null,offset=0}){
  if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)return error(422,'offset');
  return rpc('acciones_candidaturas',{...who,p_accion:accionId,p_desde:offset});
}
export function evaluar({rpc,who,accionId,revision,datos}){
  const voto=validarVoto(datos);
  return voto?rpc('acciones_evaluar',{...who,p_input:{accionId,revision,...voto}}):error(422,'voto');
}
export function fallar({rpc,who,sites,input,datos}){
  const {desempate=null}=datos;
  let limpio=null;
  if(desempate!==null){
    const motivo=typeof desempate?.motivo==='string'?desempate.motivo.trim():'',orden=desempate?.orden;
    if(!motivo||motivo.length>limites.motivo||motivo.includes('\0')||!Array.isArray(orden)||orden.length>500||!orden.every(identificador)||
      new Set(orden).size!==orden.length)return error(422,'desempate');
    limpio={orden,motivo};
  }
  return rpc('acciones_fallar',{...who,p_sites:sites,p_input:{...input,...(limpio?{desempate:limpio}:{}),
    huella:huella([input.accionId,input.revision,limpio])}});
}
// Cada miembro debe tener hoy una función en la sede.
export async function juradoVigente({rpc,restaurantId,locationId,miembros}){
  const roles=await Promise.all(miembros.map(p_user=>rpc('staff_actor',{p_restaurant:restaurantId,p_user})));
  return roles.every(r=>r?.[locationId]||r?.['*']);
}
// Solo para quien gestiona: personas que puede nombrar. El correo distingue a las personas y no se guarda en la acción.
export async function equipoElegible({rpc,restaurantId,user,sedes}){
  const mias=new Set(sedes.filter(s=>s.gestionar).map(s=>s.id));
  if(!mias.size)return [];
  const personas=new Map([[user.id,{id:user.id,nombre:user.email||'',yo:true,sedes:[...mias]}]]);
  for(const x of await rpc('staff_list',{p_restaurant:restaurantId})||[]){
    const donde=x.locationId==='*'?[...mias]:[x.locationId].filter(l=>mias.has(l));
    if(!donde.length)continue;
    const p=personas.get(x.userId)||{id:x.userId,nombre:x.email,sedes:[]};
    p.sedes=[...new Set([...p.sedes,...donde])];
    personas.set(x.userId,p);
  }
  return [...personas.values()];
}

// AR02 · Solo el servidor construye el ámbito de sedes y la versión de carta.
import {createHash} from 'node:crypto';
import {authorize} from '../commerce/access.mjs';
import {validarAccion,estadoEfectivo} from '../commerce/acciones.mjs';
import {pricingFromSnapshot} from './quotes.mjs';

const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const error=(status,reason)=>({status,ok:false,reason});
const permisos={ver:'read',listar:'read',crear:'edit',guardar:'edit',activar:'manage',cancelar:'manage',archivar:'manage'};

export async function accionesStudio({rpc,body,user,ahora=Date.now()}){
  if(!user?.id)return error(401,'session');
  const {restaurantId,op,accionId,revision,clave,cursor,datos={}}=body;
  if(typeof op!=='string'||!Object.hasOwn(permisos,op))return error(422,'op');
  if(op==='listar'&&cursor!=null&&!UUID.test(cursor))return error(422,'cursor');
  if(!['listar','crear'].includes(op)&&(typeof accionId!=='string'||!UUID.test(accionId)))return error(422,'id');
  const write=permisos[op]!=='read';
  if(write){
    if(typeof clave!=='string'||!/^[\w-]{8,100}$/.test(clave))return error(422,'clave');
    if(op==='crear'?(accionId!=null||revision!=null):(!Number.isSafeInteger(revision)||revision<1))return error(422,'revision');
    if(!datos||typeof datos!=='object'||Array.isArray(datos))return error(422,'datos');
  }
  const who={p_restaurant:restaurantId,p_user:user.id};
  const roles=await rpc('staff_actor',who);
  const actor={kind:'staff',userId:user.id,orgId:restaurantId,roles};
  const can=(locationId,perm)=>authorize(actor,'acciones.'+perm,{orgId:restaurantId,locationId}).ok;
  if(!Object.keys(roles||{}).some(k=>can(k,'read')))return error(403,'role');
  const {publication}=await rpc('quotes_context',{p_restaurant:restaurantId});
  if(!publication)return error(422,'carta');
  const {sites,promos}=pricingFromSnapshot(publication.snapshot,{version:publication.version,now:ahora});
  const sedes=sites.filter(s=>can(s.id,'read')).map(({id,name,timezone})=>({id,name,timezone,gestionar:can(id,'manage')}));
  if(!sedes.length)return error(sites.length?403:422,sites.length?'role':'sede');
  const call=p_input=>rpc('acciones_studio',{...who,p_input,p_sites:sedes.map(s=>s.id)});
  const show=a=>({...a,estado:estadoEfectivo(a,ahora)});
  if(op==='listar'){
    const result=await call({op,cursor});
    if(!result.ok)return result;
    return {...result,items:result.items.map(show),sedes};
  }
  const before=op==='crear'?null:await call({op:'ver',accionId});
  if(before&&!before.ok)return before;
  const locationId=before?before.resultado.locationId:datos.locationId;
  const site=sedes.find(s=>s.id===locationId);
  if(!site)return error(sites.some(s=>s.id===locationId)?403:422,'sede');
  if(!can(locationId,permisos[op]))return error(403,'role');
  if(op==='ver')return {...before,resultado:show(before.resultado)};
  const input={op,accionId,revision,clave,locationId,carta:publication.version};
  if(op==='crear'||op==='guardar'||op==='activar'){
    if(op==='guardar'&&datos.locationId!==locationId)return error(422,'sede');
    const source=op==='activar'?before.resultado:datos;
    const valid=validarAccion({...source,locationId,zona:site.timezone},ahora,{activar:op==='activar',promos});
    // Una activación ya confirmada puede repetirse incluso tras vencer la oferta.
    if(!valid.ok&&op!=='activar')return error(422,valid.reason);
    if(!valid.ok)input.error=valid.reason;
    else input.datos=valid.datos;
    if(op==='activar'&&source.zona!==site.timezone)input.error='zona';
  }
  if(op==='cancelar'){
    input.motivo=typeof datos.motivo==='string'?datos.motivo.trim():'';
    if(!input.motivo||input.motivo.length>500)return error(422,'motivo');
  }
  const payload=op==='activar'?null:input.datos;
  input.huella=createHash('sha256').update(JSON.stringify([accionId,revision,payload,input.motivo])).digest('hex');
  const result=await call(input);
  return result.ok?{...result,resultado:show(result.resultado)}:result;
}

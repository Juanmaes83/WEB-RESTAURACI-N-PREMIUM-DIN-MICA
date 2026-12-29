// AR16 · Leer comentarios de una cuenta autorizada, una página por petición. El cursor y las credenciales no salen del servidor.
import {condiciones,evaluarEntradas} from '../commerce/acciones-reglas.mjs';
import {ficticia} from './acciones-fuente-ficticia.mjs';
/* Contrato de un proveedor:
   cuentas({restaurantId,locationId}) → [{id,nombre,permisos}] solo las del local
   publicaciones({cuenta,desde}) → [{id,nombre}] solo las de esa cuenta
   leerPagina({cuenta,publicacion,cursor,corte}) → {filas,siguiente,completa,errores:[{codigo,espera}]}
   acredita: condiciones que la red permite comprobar. */
export const fuentes={ficticia};
const error=(status,reason)=>({status,ok:false,reason});
const codigos=['limite','permiso','red','formato'];
export const plazo=promesa=>{
  let reloj;
  return Promise.race([promesa,new Promise((_,no)=>{reloj=setTimeout(()=>no(Error('red')),4000)})]).finally(()=>clearTimeout(reloj));
};
const texto=(x,n)=>typeof x==='string'&&x.length>0&&x.length<=n;

// Una fila rara no puede bloquear la lectura entera ni desaparecer en silencio: pasa a revisión.
function preparar(filas,{proveedor,publicacion,corte,accion,reglas,ahora}){
  const vistas=[];
  for(const f of filas){
    if(!f||!texto(f.commentId,100)||typeof f.text!=='string'||typeof f.reply!=='boolean'||!Number.isFinite(Date.parse(f.occurredAt)))throw Error('formato');
    if(Date.parse(f.occurredAt)>Date.parse(corte))continue;
    const original={source:proveedor,postId:publicacion,commentId:f.commentId,authorId:f.authorId||'',occurredAt:new Date(f.occurredAt).toISOString(),
      text:f.text.replaceAll('\0','').trim().slice(0,1000)||'(sin texto)',alias:/^[\w.]{1,80}$/.test(f.alias||'')?f.alias:'',reply:String(f.reply)};
    let [x]=evaluarEntradas([original],accion,reglas,ahora);
    if(f.text.trim().length>1000&&x.estado==='requisito')x={...x,estado:'revision'};
    vistas.push(x);
  }
  return vistas;
}
export async function fuentesStudio({rpc,op,who,sites,input,datos,accion,ahora=Date.now()}){
  const paso=(name,extra)=>rpc('acciones_fuente',{...who,p_sites:sites,p_input:{...input,paso:name,...extra}});
  const local={restaurantId:who.p_restaurant,locationId:accion.locationId};
  if(op==='fuentes'){
    const r=await paso('ver');
    if(!r.ok)return r;
    const proveedores=await Promise.all(Object.entries(fuentes).map(async([id,f])=>{
      try{
        const cuentas=await plazo(f.cuentas(local));
        return {id,nombre:f.nombre,acredita:f.acredita,cuentas:await Promise.all(cuentas.map(async c=>({id:c.id,nombre:c.nombre,permiso:c.permisos.includes('comentarios'),
          publicaciones:c.permisos.includes('comentarios')&&accion.inicio?(await plazo(f.publicaciones({cuenta:c.id,desde:accion.inicio}))).map(({id,nombre})=>({id,nombre})):[]})))};
      }catch{return {id,nombre:f.nombre,acredita:f.acredita,cuentas:[],error:'red'}}
    }));
    return {...r,proveedores};
  }
  const {proveedor,cuenta,publicacion}=datos;
  if(typeof proveedor!=='string'||!Object.hasOwn(fuentes,proveedor)||!texto(cuenta,100)||!texto(publicacion,100))return error(422,'fuente');
  let reglas;
  try{reglas=condiciones(datos.reglas)}catch{return error(422,'datos')}
  const f=fuentes[proveedor];
  // Una condición que la red no deja comprobar no puede decidir quién participa.
  if((reglas.menciones&&!f.acredita.includes('menciones'))||(!reglas.respuestas&&!f.acredita.includes('respuestas')))return error(422,'condicion');
  let autorizada;
  try{
    autorizada=(await plazo(f.cuentas(local))).find(c=>c.id===cuenta);
    if(!autorizada)return error(403,'cuenta');
    if(!autorizada.permisos.includes('comentarios'))return error(403,'permiso');
    if(!(await plazo(f.publicaciones({cuenta,desde:accion.inicio}))).some(p=>p.id===publicacion))return error(403,'publicacion');
  }catch{return error(503,'retry')}
  const abierto=await paso('abrir',{proveedor,cuenta,publicacion,reglas});
  if(!abierto.ok||!abierto.leer)return abierto;
  const {lote,cursor,corte}=abierto.leer,sigue={lote,cursor};
  try{
    const p=await plazo(f.leerPagina({cuenta,publicacion,cursor,corte}));
    const fallo=p?.errores?.[0];
    if(fallo)return paso('fallo',{...sigue,codigo:codigos.includes(fallo.codigo)?fallo.codigo:'red',
      ...(fallo.codigo==='limite'?{espera:Math.min(86400,Math.max(1,Math.ceil(Number(fallo.espera)||60)))}:{})});
    if(!Array.isArray(p?.filas)||p.filas.length>100||!(p.siguiente===null||texto(p.siguiente,500))||p.completa!==(p.siguiente===null))throw Error('formato');
    return paso('guardar',{...sigue,siguiente:p.siguiente,filas:preparar(p.filas,{proveedor,publicacion,corte,accion,reglas,ahora})});
  }catch(e){return paso('fallo',{...sigue,codigo:['formato','datos'].includes(e.message)?'formato':'red'})}
}

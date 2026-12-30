// AR17 · Responder una vez a quien comenta la palabra acordada. Un comentario nunca crea una participación.
import {createHmac,timingSafeEqual} from 'node:crypto';
import {palabrasDe} from '../commerce/acciones-reglas.mjs';
import {rutaFicha,identificador} from '../commerce/acciones-ficha.mjs';
import {fuentes,plazo} from './acciones-fuentes.mjs';
/* Contrato de mensajería que se suma al de lectura:
   ventanaHoras: tiempo que la red permite responder a un comentario
   responder({cuenta,comentario,texto,clave}) → {externo} · Error con `rechazo` si la red dice que no lo envió
   consultar({cuenta,comentario,clave}) → {estado:'enviado'|'no_enviado'|'desconocido',externo} */
const error=(status,reason)=>({status,ok:false,reason});
const texto=(x,n)=>typeof x==='string'&&x.trim().length>0&&x.length<=n&&!x.includes('\0');

// La red firma cada evento con el secreto de la aplicación. Se compara sobre los bytes recibidos, no sobre el JSON leído.
export function firmaValida(bytes,cabecera,secreto){
  const dada=/^sha256=([0-9a-f]{64})$/.exec(cabecera||'');
  return !!secreto&&!!dada&&timingSafeEqual(Buffer.from(dada[1],'hex'),createHmac('sha256',secreto).update(bytes).digest());
}
const permiso=async(proveedor,cuenta,local)=>(await plazo(fuentes[proveedor].cuentas(local))).find(c=>c.id===cuenta)?.permisos.includes('mensajes')===true;

// Se marca «incierto» antes de llamar. Si el proceso muere a mitad, nadie lo da por enviado ni lo repite sin preguntar.
async function despachar({rpc,mensaje,base}){
  const {id,proveedor,cuenta,comentario,estado,intentos}=mensaje;
  const paso=(hacia,extra={})=>rpc('acciones_mensaje_paso',{p_id:id,p_desde:hacia==='incierto'?estado:'incierto',p_intentos:hacia==='incierto'?intentos:intentos+1,p_hacia:hacia,...extra});
  if(!await paso('incierto'))return 'ocupado';
  try{
    const r=await plazo(fuentes[proveedor].responder({cuenta,comentario,clave:id,texto:mensaje.cuerpo+'\n'+base+rutaFicha(mensaje.restaurantId,mensaje.slug,{source:'instagram',content:'respuesta'})}));
    if(!texto(r?.externo,200))throw Error('sin confirmar');
    await paso('enviado',{p_externo:r.externo});
    return 'enviado';
  }catch(e){
    if(!e?.rechazo)return 'incierto';
    await paso('fallido',{p_motivo:e.rechazo==='permiso'?'permiso':'rechazado'});
    return 'fallido';
  }
}
export async function recibirComentario({rpc,evento,base,ahora=Date.now()}){
  const {proveedor,cuenta,publicacion,comentario,autor,texto:dicho,fecha}=evento||{};
  if(typeof proveedor!=='string'||!Object.hasOwn(fuentes,proveedor)||![cuenta,publicacion,comentario,autor].every(x=>texto(x,100))||typeof dicho!=='string'||dicho.length>5000)return {resultado:'invalido'};
  const instante=Date.parse(fecha),f=fuentes[proveedor];
  if(!Number.isFinite(instante)||instante>ahora+300000)return {resultado:'invalido'};
  // Un comentario del propio local no se responde a sí mismo.
  if(autor===cuenta)return {resultado:'propio'};
  const datos={p_proveedor:proveedor,p_cuenta:cuenta,p_publicacion:publicacion,p_comentario:comentario,p_autor:autor,p_fecha:new Date(instante).toISOString(),p_palabras:palabrasDe(dicho)};
  const regla=await rpc('acciones_comentario',{...datos,p_reservar:false});
  if(!regla?.accionId)return {resultado:'sin_regla'};
  if(instante+f.ventanaHoras*3600000<=ahora)return {resultado:'fuera_ventana'};
  if(!await permiso(proveedor,cuenta,regla))return {resultado:'sin_permiso'};
  const {mensaje,repetido}=await rpc('acciones_comentario',{...datos,p_reservar:true});
  if(repetido)return {resultado:'repetido'};
  if(!mensaje)return {resultado:'sin_regla'};
  return {resultado:await despachar({rpc,mensaje,base})};
}
export async function mensajesStudio({rpc,op,who,sites,input,datos,accion,base,ahora=Date.now()}){
  const paso=(nombre,extra)=>rpc('acciones_respuestas',{...who,p_sites:sites,p_input:{...input,paso:nombre,...extra}});
  const local={restaurantId:who.p_restaurant,locationId:accion.locationId};
  const cuentas=async()=>(await Promise.all(Object.entries(fuentes).map(async([proveedor,f])=>{
    try{return await Promise.all((await plazo(f.cuentas(local))).map(async c=>({proveedor,cuenta:c.id,nombre:c.nombre,permiso:c.permisos.includes('mensajes'),
      publicaciones:accion.inicio?(await plazo(f.publicaciones({cuenta:c.id,desde:accion.inicio}))).map(({id,nombre})=>({id,nombre})):[]})))}catch{return []}
  }))).flat();
  if(op==='mensajes'){const r=await paso('ver');return r.ok?{...r,cuentas:await cuentas()}:r}
  if(op==='respuesta'){
    const {proveedor,cuenta,publicacion,palabra,mensaje,activa}=datos;
    if(typeof activa!=='boolean'||!texto(mensaje,300)||mensaje.includes('@')||palabrasDe(palabra).join()!==String(palabra??'').normalize('NFC').toLowerCase()||!texto(palabra,60))return error(422,'respuesta');
    const c=(await cuentas()).find(c=>c.proveedor===proveedor&&c.cuenta===cuenta);
    if(!c||!c.publicaciones.some(p=>p.id===publicacion))return error(403,'cuenta');
    if(activa&&!c.permiso)return error(403,'permiso');
    return paso('guardar',{regla:{proveedor,cuenta,publicacion,palabra:palabrasDe(palabra)[0],mensaje:mensaje.trim(),activa}});
  }
  if(op==='probar'){
    if(!texto(datos.texto,300))return error(422,'datos');
    const r=await paso('ver');
    if(!r.ok)return r;
    // Solo la fuente ficticia admite comentarios inventados.
    if(r.regla?.proveedor!=='ficticia')return error(409,'regla');
    const n=input.clave.replace(/[^\w]/g,'').slice(0,60);
    const {resultado}=await recibirComentario({rpc,base,ahora,evento:{...r.regla,comentario:'prueba-'+n,autor:'visitante-'+n,texto:datos.texto,fecha:new Date(ahora).toISOString()}});
    return {...await paso('ver'),resultado};
  }
  const r=await paso('ver',{mensaje:datos.id});
  if(!r.ok)return r;
  const m=r.mensaje;
  if(!m)return error(404,'mensaje');
  const f=fuentes[m.proveedor],fin=async resultado=>({...await paso('ver'),resultado});
  if(m.estado==='enviado')return fin('enviado');
  if(m.estado==='incierto'){
    let c;
    try{c=await plazo(f.consultar({cuenta:m.cuenta,comentario:m.comentario,clave:m.id}))}catch{return fin('incierto')}
    if(c?.estado==='enviado'){await rpc('acciones_mensaje_paso',{p_id:m.id,p_desde:'incierto',p_intentos:m.intentos,p_hacia:'enviado',p_externo:String(c.externo||'confirmado').slice(0,200)});return fin('enviado')}
    if(c?.estado!=='no_enviado')return fin('incierto');
  }
  if(!m.vigente||Date.parse(m.fecha)+f.ventanaHoras*3600000<=ahora)return fin('fuera_ventana');
  let puede;
  try{puede=await permiso(m.proveedor,m.cuenta,local)}catch{return error(503,'retry')}
  return fin(puede?await despachar({rpc,mensaje:m,base}):'sin_permiso');
}

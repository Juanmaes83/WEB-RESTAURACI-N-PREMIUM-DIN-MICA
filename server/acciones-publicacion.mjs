// AR18 · Cola de anuncios por versión, destino, cuenta e instante. El consumidor es simulado: no hay reloj ni red conectada.
import {createHash,randomUUID} from 'node:crypto';
import {limpiarJpeg} from '../commerce/acciones-imagen.mjs';
import {identificador} from '../commerce/acciones-ficha.mjs';
import {fuentes,plazo} from './acciones-fuentes.mjs';
/* Contrato de publicación que se suma al de cada red:
   destinos({restaurantId,locationId}) → [{cuenta,red,nombre,permisos}] · «borrador» y «publicar» son permisos distintos
   publicar({cuenta,modo,clave,texto,imagen}) → {estado:'publicada'|'borrador'|'procesando',externo} · Error con `rechazo` si no salió
   estadoPublicacion({cuenta,clave,externo}) → {estado:'publicada'|'borrador'|'no_enviado'|'desconocido',externo} */
const error=(status,reason)=>({status,ok:false,reason});
const TERMINADAS={publicada:'confirmada',borrador:'subida'},POR_VEZ=5;
const bruta=(r,a,m)=>`${r}/publicacion/entrada-${a}-${m}.jpg`,limpia=(r,a,m)=>`${r}/publicacion/${a}-${m}.jpg`;
const huella=x=>createHash('sha256').update(x).digest('hex');
const externo=x=>typeof x==='string'&&x.trim()&&x.length<=200?x:null;

async function paso(rpc,almacen,fila,hacia,extra={},desde='incierta'){
  const r=await rpc('acciones_publicacion_paso',{p_id:fila.id,p_desde:desde,p_intentos:fila.intentos,p_hacia:hacia,...extra});
  // La copia del servidor solo dura mientras quede algún destino por resolver.
  if(r?.libre)await almacen.borrar([r.libre]).catch(()=>{});
  return r?.ok===true;
}
// Solo la respuesta de la red, con su identificador, permite dar un anuncio por publicado.
async function anotar(rpc,almacen,fila,r){
  const id=externo(r?.externo);
  if(id&&Object.hasOwn(TERMINADAS,r.estado))return paso(rpc,almacen,fila,TERMINADAS[r.estado],{p_externo:id});
  if(id&&r.estado==='procesando')await paso(rpc,almacen,fila,'incierta',{p_externo:id});
}
async function enviar({rpc,almacen,fila}){
  const f=fuentes[fila.proveedor],local={restaurantId:fila.restaurantId,locationId:fila.locationId};
  let imagen;
  try{
    const destino=(await plazo(f.destinos(local))).find(d=>d.cuenta===fila.cuenta);
    if(!destino?.permisos.includes(fila.modo))return paso(rpc,almacen,fila,'detenida',{p_motivo:'permiso'});
    const bytes=await almacen.leer(fila.ruta);
    if(!bytes||huella(bytes)!==fila.sha)return paso(rpc,almacen,fila,'detenida',{p_motivo:'copia'});
    imagen=(await almacen.firmar([fila.ruta]))[fila.ruta];
    if(!imagen)throw Error('copia');
  }catch{return paso(rpc,almacen,fila,'fallida',{p_motivo:'red'})}
  try{
    await anotar(rpc,almacen,fila,await plazo(f.publicar({cuenta:fila.cuenta,modo:fila.modo,clave:fila.id,texto:fila.texto,imagen})));
  }catch(e){
    // Sin respuesta clara queda «incierta». Solo un rechazo expreso permite repetir sin preguntar.
    if(e?.rechazo==='permiso')await paso(rpc,almacen,fila,'detenida',{p_motivo:'permiso'});
    else if(e?.rechazo)await paso(rpc,almacen,fila,'fallida',{p_motivo:e.rechazo==='limite'?'limite':'rechazo',
      ...(e.rechazo==='limite'?{p_espera:Math.min(86400,Math.max(1,Math.ceil(Number(e.espera))||900))}:{})});
  }
}
// Consumidor. Cada turno reserva una fila en la base antes de llamar a la red.
export async function despachar({rpc,almacen,restaurantId,accionId,id,limite=POR_VEZ}){
  let hechas=0;
  while(hechas<limite){
    const fila=await rpc('acciones_publicacion_turno',{p_restaurant:restaurantId,p_accion:accionId,...(id?{p_id:id}:{})});
    if(!fila)break;
    hechas++;
    if(!fila.detenida)await enviar({rpc,almacen,fila});
  }
  return hechas;
}
export async function publicacionesStudio({rpc,op,almacen,who,sites,input,datos,accion,ahora=Date.now()}){
  const cola=(nombre,extra)=>rpc('acciones_publicar',{...who,p_sites:sites,p_input:{...input,paso:nombre,...extra}});
  const restaurantId=who.p_restaurant,accionId=input.accionId,local={restaurantId,locationId:accion.locationId};
  const destinos=async()=>(await Promise.all(Object.entries(fuentes).map(async([proveedor,f])=>{
    try{return (await plazo(f.destinos(local))).map(({cuenta,red,nombre,permisos})=>({proveedor,cuenta,red,nombre,permisos}))}catch{return []}
  }))).flat();
  const fin=async(extra={})=>({...await cola('ver'),...extra});
  if(op==='publicaciones'){const r=await cola('ver');return r.ok?{...r,destinos:await destinos()}:r}
  if(op==='material'){
    const r=await cola('ver'),material=randomUUID();
    if(!r.ok)return r;
    const url=await almacen.subir(bruta(restaurantId,accionId,material));
    return url?{status:200,ok:true,material,url}:error(503,'retry');
  }
  if(op==='programar'){
    const {hora,texto,autoriza,envios}=datos;
    if(autoriza!==true)return error(422,'autoriza');
    if(typeof hora!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(hora)||new Date(hora+'Z').toISOString().slice(0,16)!==hora)return error(422,'horaAnuncio');
    if(typeof texto!=='string'||!texto.trim()||texto.length>2200||texto.includes('\0'))return error(422,'texto');
    if(!Array.isArray(envios)||!envios.length||envios.length>10||new Set(envios.map(e=>e?.proveedor+'/'+e?.cuenta)).size!==envios.length||
      !envios.every(e=>e&&['publicar','borrador'].includes(e.modo)&&identificador(e.material)))return error(422,'destinos');
    const abiertos=await destinos(),filas=[],copias=new Map(),nuevas=[];
    for(const e of envios){
      const d=abiertos.find(d=>d.proveedor===e.proveedor&&d.cuenta===e.cuenta);
      if(!d)return error(403,'cuenta');
      if(!d.permisos.includes(e.modo))return error(403,'permiso');
    }
    for(const e of envios){
      const ruta=limpia(restaurantId,accionId,e.material);
      if(!copias.has(ruta)){
        const origen=bruta(restaurantId,accionId,e.material),subida=await almacen.leer(origen);
        const lista=limpiarJpeg(subida||await almacen.leer(ruta));
        if(!lista){if(nuevas.length)await almacen.borrar(nuevas.map(n=>n.ruta)).catch(()=>{});return error(422,'copia')}
        if(subida){await almacen.guardar(ruta,lista.bytes);nuevas.push({ruta,origen})}
        copias.set(ruta,huella(lista.bytes));
      }
      const d=abiertos.find(d=>d.proveedor===e.proveedor&&d.cuenta===e.cuenta);
      filas.push({proveedor:e.proveedor,cuenta:e.cuenta,nombre:String(d.nombre).slice(0,120),modo:e.modo,ruta,sha:copias.get(ruta)});
    }
    const r=await cola('programar',{hora,texto:texto.trim(),filas});
    // Si la base no acepta el anuncio, la subida se conserva para corregir y repetir. La copia limpia no.
    if(nuevas.length)await almacen.borrar(nuevas.map(n=>r.ok?n.origen:n.ruta)).catch(()=>{});
    return r.ok?fin():r;
  }
  if(op==='despachar')return fin({hechas:await despachar({rpc,almacen,restaurantId,accionId})});
  if(!identificador(datos.id))return error(422,'id');
  if(op==='anular'){
    const r=await cola('anular',{id:datos.id});
    if(r.libre)await almacen.borrar([r.libre]).catch(()=>{});
    return r.ok?fin():r;
  }
  const {ok,fila,...resto}=await cola('ver',{id:datos.id});
  if(!ok)return {ok,...resto};
  if(!fila)return error(404,'anuncio');
  if(['confirmada','subida','cancelada','programada'].includes(fila.estado))return fin();
  if(fila.espera&&Date.parse(fila.espera)>ahora)return error(409,'espera');
  if(fila.estado==='incierta'){
    let c;
    try{c=await plazo(fuentes[fila.proveedor].estadoPublicacion({cuenta:fila.cuenta,clave:fila.id,externo:fila.externo}))}catch{return fin()}
    if(c?.estado!=='no_enviado'){await anotar(rpc,almacen,fila,c);return fin()}
  }
  if(await paso(rpc,almacen,fila,'programada',{},fila.estado))await despachar({rpc,almacen,restaurantId,accionId,id:fila.id,limite:1});
  return fin();
}

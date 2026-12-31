// AR12 · Fotos privadas, revisión, galería y voto popular. El navegador nunca recibe una ruta del almacén.
import {createHash} from 'node:crypto';
import {limpiarJpeg,FOTO} from '../commerce/acciones-imagen.mjs';
import {identificador} from '../commerce/acciones-ficha.mjs';
import {uploadSigner} from './movil.mjs';
import {storageSigner} from './site.mjs';

const error=(status,reason)=>({status,ok:false,reason});
const CUBO='accion-obras',LECTURA=300;
const huella=x=>createHash('sha256').update(x).digest('hex');

// Cubo privado propio. No comparte objetos ni políticas con la biblioteca del restaurante.
export function almacenSupabase({url,secretKey,fetchImpl=globalThis.fetch,cubo=CUBO,tipo='image/jpeg',tope=FOTO.bytes}){
  const base=`${url}/storage/v1/object/${cubo}`;
  const headers={apikey:secretKey,...(String(secretKey).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${secretKey}`})};
  const signal=()=>AbortSignal.timeout(15000);
  return {
    subir:uploadSigner({url,secretKey,fetchImpl,bucket:cubo}),
    firmar:storageSigner({url,secretKey,fetchImpl,bucket:cubo,seconds:LECTURA}),
    async leer(ruta){
      const r=await fetchImpl(`${base}/${ruta}`,{headers,signal:signal()});
      if([400,404].includes(r.status))return null;
      if(!r.ok||Number(r.headers.get('content-length'))>tope)throw Error('almacen');
      return new Uint8Array(await r.arrayBuffer());
    },
    async guardar(ruta,bytes){
      const r=await fetchImpl(`${base}/${ruta}`,{method:'POST',headers:{...headers,'Content-Type':tipo,'x-upsert':'true'},body:bytes,signal:signal()});
      if(!r.ok)throw Error('almacen');
    },
    async borrar(rutas){
      const r=await fetchImpl(base,{method:'DELETE',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({prefixes:rutas}),signal:signal()});
      if(!r.ok)throw Error('almacen');
    }
  };
}

const bruta=(r,o)=>`${r}/entrada/${o.id}-${o.intento}.jpg`,limpia=(r,o)=>`${r}/obra/${o.id}-${o.intento}.jpg`;

// Se puede repetir: si la foto ya se limpió, lee la copia guardada y obtiene la misma huella.
export async function adjuntarObra({almacen,restaurantId,obra}){
  if(!identificador(obra?.id)||!identificador(obra.intento)||obra.derechos!==true)return error(422,'obra');
  const origen=bruta(restaurantId,obra),ruta=limpia(restaurantId,obra);
  const subida=await almacen.leer(origen);
  const lista=subida?limpiarJpeg(subida):limpiarJpeg(await almacen.leer(ruta));
  if(!lista){
    if(subida)await almacen.borrar([origen]).catch(()=>{});
    return error(422,'foto');
  }
  if(subida)await almacen.guardar(ruta,lista.bytes);
  return {ok:true,terminar:()=>almacen.borrar([origen]).catch(()=>{}),
    datos:{id:obra.id,intento:obra.intento,ruta,sha:huella(lista.bytes),ancho:lista.ancho,alto:lista.alto,bytes:lista.bytes.length}};
}
async function limpiar(rpc,almacen,ref,r){
  if(!r.ok||!r.ruta)return r;
  const {ruta,...publico}=r;
  // La obra ya está oculta. Si falla el borrado, repetir la retirada lo vuelve a intentar.
  try{
    await almacen.borrar([ruta]);
    await rpc('acciones_obra_borrada',ref);
    return {...publico,archivo:'borrado'};
  }catch{return {...publico,archivo:'pendiente'}}
}

// Participante o votante. La identidad procede solo de la sesión.
export async function obraPropia({rpc,body,user,almacen}){
  if(!identificador(user?.id))return error(401,'session');
  if(user.emailVerified!==true||!user.email)return error(403,'email-unverified');
  const {restaurantId,slug,paso,version,obra}=body;
  if(!identificador(restaurantId)||!identificador(slug))return error(404,'accion');
  const ref={p_restaurant:restaurantId,p_slug:slug,p_user:user.id};
  if(paso==='mia')return rpc('acciones_obra_mia',ref);
  if(paso==='preparar'){
    if(!Number.isSafeInteger(version)||version<1)return error(422,'datos');
    const r=await rpc('acciones_obra_preparar',{...ref,p_version:version});
    if(!r.ok)return r;
    // Cambiar de foto borra la anterior, aunque no se llegara a enviar.
    const {anterior,...nueva}=r;
    if(anterior){
      const previa={id:r.obra.id,intento:anterior};
      await almacen.borrar([bruta(restaurantId,previa),limpia(restaurantId,previa)]).catch(()=>{});
    }
    const url=await almacen.subir(bruta(restaurantId,r.obra));
    return url?{...nueva,url}:error(503,'retry');
  }
  if(!identificador(obra))return error(422,'obra');
  if(paso==='votar')return rpc('acciones_apoyar',{...ref,p_obra:obra});
  if(paso==='retirar')return limpiar(rpc,almacen,{p_restaurant:restaurantId,p_obra:obra},await rpc('acciones_obra_retirar',{...ref,p_obra:obra}));
  return error(422,'paso');
}
export async function firmarObras(almacen,obras){
  const urls=await almacen.firmar(obras.map(o=>o.ruta).filter(Boolean)).catch(()=>({}));
  return obras.map(({ruta,...o})=>({...o,...(ruta&&urls[ruta]?{url:urls[ruta]}:{})}));
}
// Solo obras publicadas, con enlaces de cinco minutos. Ni nombres ni recuentos antes de fijar el resultado.
export async function galeria({rpc,body,almacen}){
  const {restaurantId,slug,offset=0}=body;
  if(!identificador(restaurantId)||!identificador(slug))return error(404,'accion');
  if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)return error(422,'offset');
  const r=await rpc('acciones_galeria',{p_restaurant:restaurantId,p_slug:slug,p_desde:offset});
  return r.ok?{...r,obras:await firmarObras(almacen,r.obras)}:r;
}

// Studio: revisar derechos, retirar y fijar el resultado popular.
export async function obrasStudio({rpc,almacen,who,sites,input,datos}){
  const {op}=input,limpio={};
  if(op==='obras'){
    limpio.offset=datos.offset??0;
    if(!Number.isSafeInteger(limpio.offset)||limpio.offset<0||limpio.offset>1000000)return error(422,'offset');
  }else{
    const {id,decision,derechos}=datos,motivo=typeof datos.motivo==='string'?datos.motivo.trim():'';
    if(motivo.length>300||motivo.includes('\0'))return error(422,'motivo');
    if(op==='obra'){
      if(!identificador(id)||!['publicar','retirar'].includes(decision)||!motivo)return error(422,'motivo');
      if(decision==='publicar'&&derechos!==true)return error(422,'derechos');
      Object.assign(limpio,{id,decision,motivo});
    }else if(id!=null){
      if(!identificador(id)||!motivo)return error(422,'desempate');
      Object.assign(limpio,{id,motivo});
    }
  }
  const r=await rpc(op==='obras'?'acciones_obras':op==='obra'?'acciones_obra_revisar':'acciones_popular',
    {...who,p_sites:sites,p_input:{...input,datos:limpio,huella:huella(JSON.stringify([input.accionId,input.revision,limpio]))}});
  if(op==='obras'&&r.ok)return {...r,items:await firmarObras(almacen,r.items)};
  return limpiar(rpc,almacen,{p_restaurant:who.p_restaurant,p_obra:limpio.id},r);
}

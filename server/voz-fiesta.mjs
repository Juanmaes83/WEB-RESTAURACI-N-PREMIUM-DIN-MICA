/* B54 y B55 · Los mensajes de voz de la fiesta en el servidor. Dormidos salvo VOZ_FIESTA_TEST.
   Usa las llaves de la cámara de la fiesta. Quien graba no oye los de los demás: solo los oye quien tiene la otra llave.
   Lo que no existe, es de otro local o trae mala llave se contesta igual. Ninguna respuesta lleva la ruta del archivo. Ver docs/VOZ-DE-LA-FIESTA.md */
import {createHash} from 'node:crypto';
import {nombre} from '../commerce/camara-fiesta.mjs';
import {contentFrom} from '../commerce/invitacion.mjs';
import {limpiarWav} from '../commerce/voz-fiesta.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,PASS=/^[A-Za-z0-9_-]{32}$/,hash=x=>createHash('sha256').update(x).digest('hex');
const fail=(status,reason)=>({status,ok:false,reason}),gone=()=>fail(403,'key'),COD={full:409,after:410,paused:409,many:429,expired:410};
export async function voz({rpc,almacen},id,b){
  /* B81 · las canciones que piden los invitados: la misma llave del local, sin archivos */
  if(String(b.action).startsWith('vozCancion'))return (await import('./canciones.mjs')).canciones({rpc},id,b);
  const inv=String(b.invitation||''),v=String(b.voice||'');if(!UUID.test(inv)||!PASS.test(String(b.key||'')))return gone();
  const base={p_restaurant:id,p_id:inv},entrada=`${id}/${inv}/entrada/${v}.wav`,limpia=x=>`${id}/${inv}/${x}.wav`,mal=r=>fail(COD[r.error]||422,r.error);
  const cara=c=>{const {title,style,font,color,brand,look,photo,house}=contentFrom(c);return {title,style,font,color,brand,look,photo,house}};
  const barre=async()=>{try{const l=await rpc('restaurant_party_voice_sweep',{p_restaurant:id});if(!l?.length)return;await almacen.borrar(l.flatMap(x=>[`${id}/${x.invitation}/${x.id}.wav`,`${id}/${x.invitation}/entrada/${x.id}.wav`]));await rpc('restaurant_party_voice_sweep',{p_restaurant:id,p_done:l.map(x=>x.id)})}catch{}};
  /* se borra ya: un enlace abierto antes deja de servir. Si el almacén falla, lo hace la barrida */
  const fuera=async()=>{try{await almacen.borrar([limpia(v),entrada]);await rpc('restaurant_party_voice_sweep',{p_restaurant:id,p_done:[v]})}catch{}return {status:200,ok:true}};
  if(b.action==='vozMesa'||b.action==='vozBorrar'){
    const k={...base,p_desk_hash:hash(b.key)};
    if(b.action==='vozBorrar'){if(!UUID.test(v))return fail(422,'form');const r=await rpc('restaurant_party_voice_desk_drop',{...k,p_voice:v});return !r?gone():r.error?mal(r):fuera()}
    const r=await rpc('restaurant_party_voice_desk',{...k,p_offset:Math.max(0,Math.trunc(Number(b.offset))||0)});if(!r)return gone();if(r.error)return mal(r);
    await barre();const u=await almacen.firmar(r.voices.map(f=>limpia(f.id))).catch(()=>({}));
    return {status:200,ok:true,...r,content:cara(r.content),voices:r.voices.map(f=>({...f,...(u[limpia(f.id)]?{url:u[limpia(f.id)]}:{})}))};
  }
  if(!PASS.test(String(b.roll||'')))return fail(422,'form');
  const k={...base,p_key_hash:hash(b.key),p_roll:hash(b.roll)};
  if(b.action==='vozVer'){const r=await rpc('restaurant_party_voice_get',k);if(!r)return gone();if(r.error)return mal(r);return {status:200,ok:true,...r,content:cara(r.content)}}
  if(!UUID.test(v))return fail(422,'form');
  if(b.action==='vozMete'){
    const r=await rpc('restaurant_party_voice_begin',{...k,p_voice:v,p_author:nombre(b.author)});if(!r)return gone();if(r.error)return mal(r);if(r.done)return {status:200,ok:true,done:true};
    const url=await almacen.subir(entrada);return url?{status:200,ok:true,url}:fail(503,'retry')}
  if(b.action==='vozLista'){
    /* primero la llave: con una mala no se toca el almacén */
    const g=await rpc('restaurant_party_voice_begin',{...k,p_voice:v});if(!g)return gone();if(g.error)return mal(g);
    if(!g.done){const f=await almacen.leer(entrada),x=limpiarWav(f||await almacen.leer(limpia(v)));
      if(!x){if(f)await almacen.borrar([entrada]).catch(()=>{});return fail(422,'voice')}
      if(f)await almacen.guardar(limpia(v),x.bytes);
      const r=await rpc('restaurant_party_voice_done',{...k,p_voice:v,p_seconds:x.segundos,p_peaks:x.rayas});if(!r)return gone();if(r.error)return mal(r);await almacen.borrar([entrada]).catch(()=>{})}
    return {status:200,ok:true}}
  if(b.action==='vozQuitar'){const r=await rpc('restaurant_party_voice_drop',{...k,p_voice:v});return !r?gone():r.error?mal(r):fuera()}
  return fail(422,'form');
}

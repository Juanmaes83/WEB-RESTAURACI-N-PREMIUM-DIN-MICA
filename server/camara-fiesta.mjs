/* E5 · La cámara de la fiesta en el servidor. Dormida salvo CAMARA_FIESTA_TEST.
   Lo que no existe, es de otro local o trae mala llave se contesta igual. Ninguna respuesta lleva la ruta de una foto, y antes del revelado
   el invitado no recibe ningún enlace, ni de las suyas. El archivo se rehace sin metadatos (ni ubicación). Ver docs/CAMARA-DE-LA-FIESTA.md */
import {createHash} from 'node:crypto';
import {limpiarJpeg} from '../commerce/acciones-imagen.mjs';
import {nombre} from '../commerce/camara-fiesta.mjs';
import {contentFrom} from '../commerce/invitacion.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,PASS=/^[A-Za-z0-9_-]{32}$/,hash=x=>createHash('sha256').update(x).digest('hex');
const fail=(status,reason)=>({status,ok:false,reason}),gone=()=>fail(403,'key'),COD={full:409,before:409,after:410,paused:409,many:429,hidden:409,expired:410};
export async function camara({rpc,almacen},id,b){
  const inv=String(b.invitation||''),shot=String(b.shot||'');if(!UUID.test(inv)||!PASS.test(String(b.key||'')))return gone();
  const base={p_restaurant:id,p_id:inv},mesa=b.action==='camaraMesa'||b.action==='camaraMarcar';
  const entrada=`${id}/${inv}/entrada/${shot}.jpg`,limpia=x=>`${id}/${inv}/${x}.jpg`,mal=r=>fail(COD[r.error]||422,r.error);
  const cara=c=>{const {title,style,font,color,brand,look,photo,house,time}=contentFrom(c);return {title,style,font,color,brand,look,photo,house,time}};
  const enlaces=async fotos=>{const u=await almacen.firmar(fotos.map(f=>limpia(f.id))).catch(()=>({}));return fotos.map(f=>({...f,...(u[limpia(f.id)]?{url:u[limpia(f.id)]}:{})}))};
  /* lo retirado, lo caducado y lo que no llegó se borra del almacén sin que nadie lo pida */
  const barre=async()=>{try{const l=await rpc('restaurant_party_sweep',{p_restaurant:id});if(!l?.length)return;await almacen.borrar(l.flatMap(x=>[`${id}/${x.invitation}/${x.id}.jpg`,`${id}/${x.invitation}/entrada/${x.id}.jpg`]));await rpc('restaurant_party_sweep',{p_restaurant:id,p_done:l.map(x=>x.id)})}catch{}};
  if(mesa){
    const k={...base,p_desk_hash:hash(b.key)};
    if(b.action==='camaraMarcar'){const l=Array.isArray(b.shots)?b.shots.map(String):[];if(!l.length||l.length>48||l.some(x=>!UUID.test(x))||!['wait','yes','no'].includes(b.status))return fail(422,'form');
      const r=await rpc('restaurant_party_desk_mark',{...k,p_shots:l,p_status:b.status});return !r?gone():r.error?mal(r):{status:200,ok:true,...r}}
    const r=await rpc('restaurant_party_desk',{...k,p_status:['wait','yes','no'].includes(b.status)?b.status:'wait',p_offset:Math.max(0,Math.trunc(Number(b.offset))||0)});if(!r)return gone();if(r.error)return mal(r);
    await barre();return {status:200,ok:true,...r,content:cara(r.content),photos:await enlaces(r.photos)};
  }
  if(!PASS.test(String(b.roll||'')))return fail(422,'form');
  const k={...base,p_key_hash:hash(b.key),p_roll:hash(b.roll)};
  if(b.action==='camaraVer'){const r=await rpc('restaurant_party_camera_get',k);if(!r)return gone();if(r.error)return mal(r);return {status:200,ok:true,...r,content:cara(r.content)}}
  if(b.action==='camaraAlbum'){const r=await rpc('restaurant_party_album',{...k,p_offset:Math.max(0,Math.trunc(Number(b.offset))||0)});if(!r)return gone();if(r.error)return mal(r);await barre();return {status:200,ok:true,total:r.total,photos:await enlaces(r.photos)}}
  if(!UUID.test(shot))return fail(422,'form');
  if(b.action==='camaraFoto'){
    const r=await rpc('restaurant_party_shot_begin',{...k,p_shot:shot,p_author:nombre(b.author),p_taken:Number.isSafeInteger(b.at)?b.at:null});if(!r)return gone();if(r.error)return mal(r);if(r.done)return {status:200,ok:true,done:true};
    const url=await almacen.subir(entrada);return url?{status:200,ok:true,url}:fail(503,'retry')}
  if(b.action==='camaraLista'){
    /* primero la llave: con una mala no se toca el almacén */
    const v=await rpc('restaurant_party_shot_begin',{...k,p_shot:shot});if(!v)return gone();if(v.error)return mal(v);
    if(!v.done){const f=await almacen.leer(entrada),x=limpiarJpeg(f||await almacen.leer(limpia(shot)));
      if(!x){if(f)await almacen.borrar([entrada]).catch(()=>{});return fail(422,'photo')}
      if(f)await almacen.guardar(limpia(shot),x.bytes);
      const r=await rpc('restaurant_party_shot_done',{...k,p_shot:shot,p_width:x.ancho,p_height:x.alto});if(!r)return gone();if(r.error)return mal(r);await almacen.borrar([entrada]).catch(()=>{})}
    return {status:200,ok:true}}
  if(b.action==='camaraQuitar'){const r=await rpc('restaurant_party_shot_drop',{...k,p_shot:shot});if(!r)return gone();if(r.error)return mal(r);
    /* se borra ya: un enlace abierto antes deja de servir. Si el almacén falla, lo hace la barrida */
    try{await almacen.borrar([limpia(shot),entrada]);await rpc('restaurant_party_sweep',{p_restaurant:id,p_done:[shot]})}catch{}
    return {status:200,ok:true}}
  return fail(422,'form');
}

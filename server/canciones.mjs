/* B81 · Las canciones que piden los invitados, en el servidor. Van dentro de La voz de la fiesta: dormidas salvo VOZ_FIESTA_TEST, y calladas si su base no está puesta.
   Pide quien tiene la llave de los invitados. Decide quien celebra (la llave de revisar) o quien pincha, con una llave que solo vale para esto.
   Lo que no existe, es de otro local o trae mala llave se contesta igual. Ver docs/CANCIONES-DE-LA-FIESTA.md */
import {createHash,randomBytes} from 'node:crypto';
import {contentFrom} from '../commerce/invitacion.mjs';
import {cancionDe,momentoDe,momentos} from '../commerce/canciones.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,PASS=/^[A-Za-z0-9_-]{32}$/,HACE=['yes','no','pause','open','moment','end','next','play'],hash=x=>createHash('sha256').update(x).digest('hex');
const fail=(status,reason)=>({status,ok:false,reason}),gone=()=>fail(403,'key'),COD={full:409,after:410,paused:409,moment:409,changed:409,many:429,expired:410};
export async function canciones({rpc,nueva=()=>randomBytes(24).toString('base64url')},id,b){
  if(b.action==='vozCancion-status')return {status:200,ok:true,enabled:await rpc('restaurant_party_song_ready',{}).then(x=>x===true,()=>false)};
  const inv=String(b.invitation||''),s=String(b.song||'');if(!UUID.test(inv)||!PASS.test(String(b.key||'')))return gone();
  const base={p_restaurant:id,p_id:inv},sale=(r,f=x=>x)=>!r?gone():r.error?fail(COD[r.error]||422,r.error):{status:200,ok:true,...f(r)};
  const cara=r=>{const c=contentFrom(r.content),{title,style,font,color,brand,look,photo,house}=c;return {...r,content:{title,style,font,color,brand,look,photo,house},...(r.role?{momentos:momentos(c)}:{})}};
  if(b.action==='vozCancionMesa')return sale(await rpc('restaurant_party_song_desk',{...base,p_hash:hash(b.key)}),cara);
  if(b.action==='vozCancionHace'){
    const now=b.now==null?null:String(b.now);if(!HACE.includes(b.what)||s&&!UUID.test(s)||now&&!UUID.test(now))return fail(422,'form');
    return sale(await rpc('restaurant_party_song_do',{...base,p_hash:hash(b.key),p_what:b.what,p_song:s||null,p_now:now,p_label:momentoDe(b.label)}),()=>({}))}
  if(b.action==='vozCancionLlave'){const k=nueva();return sale(await rpc('restaurant_party_song_dj',{...base,p_desk_hash:hash(b.key),p_dj_hash:hash(k)}),()=>({dj:k}))}
  if(!PASS.test(String(b.roll||'')))return fail(422,'form');
  const k={...base,p_key_hash:hash(b.key),p_roll:hash(b.roll)};
  if(b.action==='vozCancionVer')return sale(await rpc('restaurant_party_song_get',k),cara);
  if(!UUID.test(s))return fail(422,'form');
  if(b.action==='vozCancionPide'){const c=cancionDe(b.title,b.artist);return c?sale(await rpc('restaurant_party_song_ask',{...k,p_song:s,p_title:c.title,p_artist:c.artist,p_norm:c.norm}),({status:estado,joined,again})=>({estado,joined:joined===true,again:again===true})):fail(422,'form')}
  if(b.action==='vozCancionQuita')return sale(await rpc('restaurant_party_song_drop',{...k,p_song:s}),()=>({}));
  return fail(422,'form');
}

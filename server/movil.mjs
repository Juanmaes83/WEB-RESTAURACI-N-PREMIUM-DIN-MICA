/* Studio móvil (27/12/2026, dormido). POST /api/kitchen {restaurantId, action:'movil-…'} con la sesión del equipo.
   · Cada petición comprueba la sesión, su edad (12 h como mucho) y el rol vigente: quitar un rol surte efecto al momento.
   · Borrar, publicar y tocar el equipo piden la contraseña escrita en los últimos 10 minutos. Lo dice el token, no la página.
   · Edita el mismo borrador que el ordenador. Las reglas están en studio-movil-datos.js; la base, en restaurant_mobile_studio.sql.
   Interruptor propio: STUDIO_MOVIL_TEST=1 y nunca en Producción. Ver docs/STUDIO-MOVIL-ENTREGA.md */
import {moduleOn} from './encendido.mjs';
import {randomUUID} from 'node:crypto';
import D from '../studio-movil-datos.js';
import T from '../studio-traducciones.js';
import {FONTS} from '../marca-datos.mjs';
import {mediaRefs} from './site.mjs';
import {fromOff,internal} from '../commerce/botella.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,TYPES=['image/jpeg','image/png','image/webp'],MAX_PHOTO=15*1024*1024;
export const movilEnabled=(e=process.env,id)=>moduleOn('STUDIO_MOVIL_TEST',id,e);

/* Tu bodega desde el móvil: dormida aparte, con BODEGA_MOVIL_TEST=1, dentro del Studio móvil */
export const bodegaMovilEnabled=(e=process.env,id)=>movilEnabled(e,id)&&moduleOn('BODEGA_MOVIL_TEST',id,e);
/* Open Food Facts (base abierta, licencia ODbL). Solo viaja el código de barras: ni el local, ni la persona, ni la foto.
   → el producto tal cual, null si no está, o lanza si no contesta: «no está» y «no contesta» no son lo mismo y la página lo dice.
   Piden un correo de contacto en cada consulta: OFF_CONTACT. Sin él, se va solo con el nombre */
const OFF=['product_name','product_name_es','brands','quantity','categories_tags','labels_tags','generic_name','generic_name_es','origins'];
export function offProduct({fetchImpl=globalThis.fetch,timeout=5000,contact=process.env.OFF_CONTACT}={}){
  const agent='FoodStudio/1.0'+(/^[\w.+-]{1,64}@[\w.-]{3,100}$/.test(contact||'')?` (${contact})`:'');
  return async code=>{
    const r=await fetchImpl(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=${OFF.join(',')}`,{headers:{'User-Agent':agent,Accept:'application/json'},signal:AbortSignal.timeout(timeout),redirect:'follow'});
    if(r.status===404)return null;if(!r.ok)throw new Error('off '+r.status);const d=await r.json(),p=d?.status===1||d?.status==='success'?d.product:null;
    return p&&typeof p==='object'?Object.fromEntries(OFF.filter(k=>p[k]!=null).map(k=>[k,p[k]])):null;
  };
}
/* → la ficha sugerida */
export function offLookup(o){const ask=offProduct(o);return async code=>fromOff(await ask(code))}
/* lo mismo, sin preguntar dos veces: su límite por minuto lo comparten todos los locales. Tabla: supabase/candidates/product_lookups.sql.
   Sin la tabla, o si la base falla, se pregunta fuera como siempre: una ayuda no puede dejar a nadie sin escanear */
export function savedLookup({rpc,ask=offProduct()}){
  return async code=>{
    const s=await rpc('product_lookup_open',{p_code:code}).catch(()=>null);
    if(s?.hit)return fromOff(s.product);
    let p;try{if(s&&!s.go)throw new Error('off límite');p=await ask(code)}catch(e){if(s?.old)return fromOff(s.old);throw e}
    if(s)await rpc('product_lookup_save',{p_code:code,p_product:p}).catch(()=>null);
    return fromOff(p);
  };
}

/* cuándo se escribió la contraseña por última vez. El token ya lo ha validado Supabase; renovarlo no cambia esta hora */
export function signedAt(authorization){
  try{const c=JSON.parse(Buffer.from(String(authorization).split('.')[1],'base64url').toString()),t=(Array.isArray(c.amr)?c.amr:[]).map(a=>Number(a?.timestamp)).filter(n=>n>0);return t.length?Math.max(...t):0}catch{return 0}
}
const authOf=key=>({apikey:key,...(String(key).startsWith('sb_secret_')?{}:{Authorization:`Bearer ${key}`})});
/* permiso de subida de un solo archivo: la foto va del móvil al almacén sin pasar por aquí */
export function uploadSigner({url,secretKey,fetchImpl=globalThis.fetch,bucket='restaurant-drafts'}){
  return async path=>{
    const r=await fetchImpl(`${url}/storage/v1/object/upload/sign/${bucket}/${path}`,{method:'POST',headers:{...authOf(secretKey),'Content-Type':'application/json'},body:'{}'});
    if(!r.ok)return null;const d=await r.json().catch(()=>null);return d?.url?`${url}/storage/v1${d.url}`:null;
  };
}
/* publicar usa la función de siempre con la sesión de quien pulsa: la base decide si puede */
export function publisher({url,apikey,fetchImpl=globalThis.fetch}){
  return async(authorization,project,version)=>{
    const r=await fetchImpl(`${url}/rest/v1/rpc/restaurant_publish_preview`,{method:'POST',headers:{apikey,Authorization:authorization,'Content-Type':'application/json'},body:JSON.stringify({target_id:project,expected_version:version})});
    const d=await r.json().catch(()=>null);return r.ok?{id:d}:{error:d?.code||String(r.status)};
  };
}

/* C44 · el aviso de traducción. El borrador como lo leen las cuentas de studio-traducciones.js */
const enConfig=s=>({...s.content,dishes:s.menu?.dishes,i18n:s.extensions?.i18n,traducciones:s.extensions?.traducciones});
/* Al cambiar un español que ya tenía inglés se apunta a qué español correspondía ese inglés: así sale como pendiente aquí y en el ordenador.
   Unos alérgenos nuevos no se quedan escritos en español dentro del inglés: se vacían, la web enseña el español y salen pendientes */
export function sella(antes,ahora){
  const viejo=new Map(T.lista(enConfig(antes)).map(x=>[x.ruta,x])),puestos={...ahora.extensions?.traducciones?.en};let toca=0;
  for(const x of T.lista(enConfig(ahora))){const v=viejo.get(x.ruta);if(!v||v.es===x.es||!v.es)continue;
    if(x.ruta.endsWith('.allergens')&&x.en&&x.en===x.es&&v.en!==v.es){ahora.extensions.i18n.en.dishes[x.ruta.split('.')[1]].allergens='';toca++;continue}
    if(x.en&&x.en===v.en&&!puestos[x.ruta]){puestos[x.ruta]=T.huella(v.es);toca++}}
  if(toca)ahora.extensions={...ahora.extensions,traducciones:{...ahora.extensions?.traducciones,en:puestos}};return ahora;
}

export function movilService({rpc,restaurantId,sign=async()=>({}),signUpload=async()=>null,publish=async()=>({error:'off'}),team=null,cellar=false,agotar=false,marca=false,idiomas=false,awake=()=>true,lookup=offLookup(),now=()=>Date.now()}){
  const id=String(restaurantId||'').toLowerCase(),no=(status,reason,x={})=>({status,ok:false,reason,...x});
  const view=s=>D.view(s,{idiomas});
  const mediaOf=async s=>sign(mediaRefs({media:s.media,dishes:s.menu?.dishes},id)).catch(()=>({}));
  return {
    async handle(user,authorization,b){
      const at=signedAt(authorization),age=now()/1000-at;
      if(!user?.id)return no(401,'session');if(!at||age>D.SESSION)return no(401,'antigua');
      if(b.action==='movil-locales')return {status:200,ok:true,places:(await rpc('restaurant_mobile_places',{p_user:user.id})||[]).filter(x=>awake(x.id))};
      if(!UUID.test(id))return no(422,'restaurant');
      const role=D.roleOf(await rpc('staff_actor',{p_restaurant:id,p_user:user.id}));
      if(!role)return no(403,'role');
      const recent=age<=D.RECENT,edits=D.can(role,'draft');
      const open=op=>rpc('restaurant_mobile_open',{p_project:id,p_op:op||null});
      switch(b.action){
        case 'movil-abrir':{
          const p=await open();if(!p)return no(404,'restaurant');
          const base={status:200,ok:true,id,name:p.name,role,expires:at+D.SESSION,...(cellar?{cellar:true}:{}),...(agotar?{agotar:true}:{}),...(marca?{marca:true}:{}),...(idiomas?{idiomas:true}:{})};
          /* cocina y atención no reciben el borrador: no lo editan */
          if(!edits)return base;
          return {...base,version:p.version,updatedAt:p.updatedAt,published:p.published||null,project:view(p.snapshot),media:await mediaOf(p.snapshot)};
        }
        case 'movil-guardar':case 'movil-deshacer':{
          if(!edits)return no(403,'role');if(!UUID.test(String(b.op||'')))return no(422,'op');
          const undo=b.action==='movil-deshacer';
          for(let i=0;i<4;i++){
            const p=await open(b.op);if(!p)return no(404,'restaurant');
            if(p.done)return {status:200,ok:true,repeated:true,version:p.version,project:view(p.snapshot)};
            let changes=b.changes,target=null;
            if(!cellar&&!undo&&Array.isArray(changes)&&changes.some(c=>/^(vino|bodega)/.test(String(c?.k))))return no(404,'bodega');
            if(!undo&&Array.isArray(changes)){if(!marca&&changes.some(c=>['letra','tono'].includes(c?.k)))return no(404,'marca');if(!idiomas&&changes.some(c=>c?.k==='ingles'))return no(404,'idiomas');
              if(changes.some(c=>c?.k==='letra'&&!FONTS.some(f=>f.family===c.v)))return no(422,'letra')}
            if(undo){
              target=UUID.test(String(b.target||''))?(await rpc('restaurant_mobile_changes',{p_project:id,p_op:b.target}))?.[0]:null;
              if(!target||target.kind==='publicar')return no(404,'cambio');if(target.undone)return no(409,'deshecho');
              /* unos alérgenos anteriores tampoco vuelven solos: los revisa una persona dentro del plato */
              if(target.changes.some(c=>c.f==='allergens'||c.k==='ingles'&&String(c.id).endsWith('.allergens')))return no(422,'alergenos-deshacer');
              changes=D.inverse(target.changes);
            }
            const r=D.plan(p.snapshot,changes,{role,recent,project:id,trusted:undo});
            if(!r.ok)return r.status===409?{...r,version:p.version,project:view(p.snapshot)}:r;
            if(!r.changes.length)return {status:200,ok:true,version:p.version,project:view(p.snapshot)};
            if(idiomas)sella(p.snapshot,r.snapshot);
            let s;try{s=await rpc('restaurant_mobile_save',{p_project:id,p_actor:user.id,p_role:role,p_op:b.op,p_expected:p.version,p_snapshot:r.snapshot,p_name:D.text(r.snapshot,'brand.name').slice(0,120)||p.name,
              p_changes:r.changes,p_media:undo?[]:r.media,p_undoes:undo?b.target:null})}
            /* la base no admite el borrador (más de 1 MiB): no sirve de nada repetirlo */
            catch(e){if(e.status===400||e.code==='22023')return no(413,'grande');throw e}
            if(!s)return no(404,'restaurant');
            if(s.result==='conflict')continue;   /* alguien guardó entre medias: se vuelve a leer y se vuelve a comparar */
            if(s.result==='media')return no(422,'foto');if(s.result==='op')return no(422,'op');if(s.result==='undone')return no(409,'deshecho');
            return {status:200,ok:true,version:s.version,repeated:s.result==='same',project:view(r.snapshot),media:undo?await mediaOf(r.snapshot):undefined};
          }
          return no(503,'ocupado');
        }
        case 'movil-botella':{
          if(!cellar)return no(404,'bodega');if(!edits)return no(403,'role');const code=D.gtin(b.code);if(!code)return no(422,'codigo');
          if(internal(code))return {status:200,ok:true,code,found:null,internal:true};
          try{return {status:200,ok:true,code,found:await lookup(code)||null}}catch{return no(502,'catalogo',{code})}
        }
        case 'movil-foto':{
          if(!edits)return no(403,'role');if(!TYPES.includes(b.type)||!(Number(b.size)>0&&Number(b.size)<=MAX_PHOTO))return no(422,'foto');
          const cloudPath=`${id}/${randomUUID()}`,url=await signUpload(cloudPath);return url?{status:200,ok:true,cloudPath,url}:no(502,'retry');
        }
        case 'movil-cambios':{
          if(!edits)return no(403,'role');const rows=await rpc('restaurant_mobile_changes',{p_project:id})||[];
          return {status:200,ok:true,rows:rows.map(r=>({op:r.op,kind:r.kind,at:r.at,undone:r.undone,mine:r.actor===user.id,who:r.actor===user.id?'Tú':D.can(role,'settings')&&r.email||D.ROLE[r.role],lines:(r.changes||[]).map(D.describe)}))};
        }
        case 'movil-publicar':{
          if(!D.can(role,'publish'))return no(403,'role');if(!recent)return no(403,'verificar');if(!UUID.test(String(b.op||'')))return no(422,'op');
          const r=await publish(authorization,id,Number(b.expected));
          if(r.error)return r.error==='40001'?no(409,'version'):r.error==='42501'?no(403,'role'):r.error==='22023'?no(422,'foto'):no(502,'retry');
          await rpc('restaurant_mobile_published',{p_project:id,p_actor:user.id,p_role:role,p_op:b.op,p_version:Number(b.expected)}).catch(()=>null);
          const p=await open();return {status:200,ok:true,published:p?.published||{id:r.id,version:Number(b.expected)}};
        }
        case 'movil-equipo':{
          if(!D.can(role,'team')||!team)return no(403,'role');if(b.op!=='list'&&!recent)return no(403,'verificar');
          return team(user,{op:b.op,email:b.email,locationId:b.locationId||'*',role:b.role,userId:b.userId});
        }
      }
      return no(404,'action');
    }
  };
}

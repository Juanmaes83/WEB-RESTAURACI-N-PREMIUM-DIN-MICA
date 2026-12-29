/* «Mis fotos» en la cuenta (29/12/2026). DORMIDO: solo si fotos-nube-status responde encendido (FOTOS_NUBE_TEST, nunca en Producción).
   La biblioteca de siempre (restaurant-photo-library.js) sigue siendo la que se ve y se usa: este módulo la pone al día con la cuenta.
   · Aquí se guarda primero en el aparato y después en la cuenta: sin conexión se trabaja igual y sube luego.
   · Si dos aparatos cambian la misma foto, vale lo último que llegó a la cuenta. Lo escrito aquí y sin subir no se pisa.
   · Quitar una foto la quita de todos los aparatos, pero el archivo se queda: la web publicada puede estar usándola. */
const BUCKET='restaurant-drafts',PAGE=500,UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export const enabled=()=>fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:'00000000-0000-4000-8000-000000000000',action:'fotos-nube-status'})})
  .then(async r=>r.ok&&(await r.json()).enabled===true).catch(()=>false);

/* request: la de restaurant-cloud-preview.js, con la sesión puesta. local: all(), una(), put(), remove() */
export function nube({request,projectId,local,avisa=()=>{}}){
  const file=id=>`/${projectId}/${id}`,rest=q=>'/rest/v1/restaurant_photos'+(q?'?'+q:''),one=id=>`project_id=eq.${projectId}&id=eq.${id}`;
  let corre=null,otra=false,estado={dice:'',pendientes:0,fallo:false};
  const di=(dice,datos={},mas={})=>{estado={dice,datos,pendientes:0,fallo:false,...mas};avisa(estado)};

  async function filas(){
    const out=[];
    for(let from=0;;from+=PAGE){const r=await request(rest(`project_id=eq.${projectId}&select=id,category,alt,name,w,h,created_at,updated_at,deleted_at&order=created_at.asc,id.asc&limit=${PAGE}&offset=${from}`));out.push(...r);if(r.length<PAGE)return out}
  }
  const cambia=(id,body)=>request(rest(one(id)),{method:'PATCH',prefer:'return=representation',body});

  async function sube(p){
    let antes=null;
    /* si el archivo ya estaba (se cortó la conexión justo después), subirlo otra vez falla y no importa: apuntarlo exige que exista */
    try{await request('/storage/v1/object/'+BUCKET+file(p.id),{method:'POST',file:p.blob})}catch(e){antes=e}
    try{await request(rest(),{method:'POST',prefer:'resolution=ignore-duplicates,return=representation',body:{project_id:projectId,id:p.id,category:p.category,alt:(p.alt||'').slice(0,140),name:(p.name||'foto.webp').slice(-160),w:p.w,h:p.h}})}
    catch(e){throw antes||e}
  }

  async function vuelta(){
    di('Poniendo al día tus fotos…');
    const cuenta=new Map((await filas()).map(r=>[r.id,r])),aqui=await local.all();
    let mal=0,hechas=0;const nuevas=aqui.filter(p=>!p.nube&&!p.borrada);
    for(const p of aqui){
      const r=cuenta.get(p.id);
      try{
        if(p.borrada){if(r&&!r.deleted_at)await cambia(p.id,{deleted_at:new Date().toISOString()});await local.remove(p.id);if(r)r.deleted_at??='si';continue}
        if(r?.deleted_at){await local.remove(p.id);continue}
        if(!r){
          if(!UUID.test(p.id))continue;
          di('Guardando {n} de {t} en tu cuenta…',{n:Math.min(++hechas,nuevas.length||1),t:nuevas.length||1});
          await sube(p);
          const ahora=await local.una(p.id);
          /* mientras subía pudo borrarse (que no vuelva) o cambiarse el texto (queda para la vuelta siguiente) */
          if(!ahora)await cambia(p.id,{deleted_at:new Date().toISOString()});
          else await local.put({...ahora,nube:true,sucia:ahora.alt!==p.alt||ahora.category!==p.category?1:0});
          continue;
        }
        if(p.sucia){
          const [x]=await cambia(p.id,{category:p.category,alt:(p.alt||'').slice(0,140)});
          if(!x)throw new Error('sin permiso');
          const ahora=await local.una(p.id);
          if(ahora)await local.put({...ahora,nube:true,sucia:ahora.alt!==p.alt||ahora.category!==p.category?1:0});
        }else if(!p.nube||p.alt!==r.alt||p.category!==r.category)await local.put({...p,nube:true,alt:r.alt,category:r.category});
      }catch{mal++}
    }
    const tengo=new Set((await local.all()).map(p=>p.id)),faltan=[...cuenta.values()].filter(r=>!r.deleted_at&&!tengo.has(r.id)&&!aqui.some(p=>p.id===r.id));
    let k=0,traidas=0;const trae=async()=>{while(k<faltan.length){const r=faltan[k++];try{
      const blob=await request('/storage/v1/object/authenticated/'+BUCKET+file(r.id),{binary:true});
      await local.put({id:r.id,category:r.category,alt:r.alt,name:r.name,w:r.w,h:r.h,created:Date.parse(r.created_at)||Date.now(),blob,nube:true,sucia:0});
      di('Trayendo {n} de {t} fotos…',{n:++traidas,t:faltan.length})}catch{mal++}}};
    await Promise.all([trae(),trae(),trae(),trae()]);
    const quedan=(await local.all()).filter(p=>p.borrada||p.sucia||!p.nube).length;
    if(mal)di('Algunas fotos no se han podido poner al día. Se intentará otra vez.',{},{pendientes:quedan||mal,fallo:true});
    else di('Guardadas en tu cuenta: las verás en todos tus aparatos.',{},{pendientes:quedan});
    return quedan;
  }

  /* una vuelta a la vez; si algo cambia mientras tanto, otra al acabar */
  function sincroniza(){
    if(corre){otra=true;return corre}
    corre=(async()=>{try{let vueltas=0;do{otra=false;await vuelta()}while(otra&&++vueltas<5)}
      catch{const n=await local.all().then(a=>a.filter(p=>p.borrada||p.sucia||!p.nube).length,()=>0);
        di(n?'Ahora no se llega a tu cuenta. Tus fotos siguen aquí y subirán después.':'Ahora no se llega a tu cuenta. Aquí ves las fotos de este aparato.',{},{pendientes:n,fallo:true})}
      finally{corre=null}return estado})();
    return corre;
  }
  return {sincroniza,state:()=>estado};
}

export const EN={'Mis fotos':'My photos','Cerrar':'Close','Arrastra aquí tus fotos':'Drag your photos here','o':'or','elige del dispositivo':'choose from this device','Hacer una foto':'Take a photo',
  'Subir desde el ordenador sin guardar en Mis fotos':'Upload from this computer without saving to My photos','Guardando {n}…':'Saving {n}…','{n} fotos guardadas.':'{n} photos saved.','Foto guardada.':'Photo saved.',
  'Solo imágenes (JPG, PNG, WebP).':'Images only (JPG, PNG, WebP).','No se pudo convertir la foto.':'The photo could not be converted.',
  'Elige una foto de Mis fotos o sube una nueva.':'Choose a photo from My photos or upload a new one.','Todas las fotos de tu restaurante en un sitio. Úsalas en cualquier módulo.':'All your restaurant’s photos in one place. Use them in any module.',
  'Todas':'All','Platos':'Dishes','Cocina':'Kitchen','Interior':'Interior','Exterior':'Exterior','Equipo':'Team','Productores':'Producers','No hay fotos en esta categoría.':'No photos in this category.','Aún no hay fotos. Sube la primera.':'No photos yet. Upload the first one.',
  'Descripción de la foto (texto alternativo)':'Photo description (alternative text)','Qué se ve en la foto':'What the photo shows','Categoría':'Category','Usar esta foto':'Use this photo','Borrar':'Delete','¿Seguro? Borrar':'Sure? Delete','¿Seguro? Borrar en todos':'Sure? Delete everywhere','Intentar otra vez':'Try again',
  'Poniendo al día tus fotos…':'Updating your photos…','Guardando {n} de {t} en tu cuenta…':'Saving {n} of {t} to your account…','Trayendo {n} de {t} fotos…':'Fetching {n} of {t} photos…',
  'Algunas fotos no se han podido poner al día. Se intentará otra vez.':'Some photos could not be updated. We will try again.','Guardadas en tu cuenta: las verás en todos tus aparatos.':'Saved to your account: you will see them on all your devices.',
  'Ahora no se llega a tu cuenta. Tus fotos siguen aquí y subirán después.':'Your account cannot be reached right now. Your photos are still here and will upload later.','Ahora no se llega a tu cuenta. Aquí ves las fotos de este aparato.':'Your account cannot be reached right now. You are seeing the photos on this device.'};
export async function mount({request,projectId}){
  const P=window.RestaurantPhotos;if(!P?.conecta||P.scope()!==projectId)return null;
  if(!window.RestaurantIdiomas)await new Promise(ok=>{const s=document.createElement('script');s.src='dos-idiomas.js';s.onload=s.onerror=ok;document.head.append(s)});
  window.RestaurantIdiomas?.add(EN);
  let espera=0;
  const n=nube({request,projectId,local:P.almacen,avisa:s=>P.estado(s)});
  P.conecta({cambia:()=>{clearTimeout(espera);espera=setTimeout(()=>n.sincroniza(),700)},abre:()=>n.sincroniza()});
  addEventListener('online',()=>n.sincroniza());
  n.sincroniza();
  return n;
}

/* FS18 · Estudio de imágenes — MODELO y ADAPTADOR EN MEMORIA (sin red, sin proveedor).

   Fichas 31 (identidad), 33 (fotografías desde el móvil: recorte, luz y fondo, ya en main) y
   35. El comparador visual reutilizará el editor de la ficha 33 en Studio; aquí se fija qué
   debe cumplir el flujo (docs/FOOD-STUDIO.md, FS18):

   · El ORIGINAL no se toca nunca: la propuesta es un derivado con referencia al original,
     autor, licencia, fecha y versión, y se guarda como BORRADOR en la biblioteca de medios.
   · Cancelar o descartar deja el original con sus mismos bytes (se comprueba por huella).
   · Un proveedor externo (si el local lo autoriza más adelante) se llama desde el SERVIDOR con
     cuota por sede, límite de tamaño y de coste, cancelación, metadatos reducidos (sin GPS ni
     datos del dispositivo) y registro de uso. Error o cuota agotada: el proyecto queda igual.
   · No se envían imágenes con personas o material privado sin base adecuada.
   · Publicar exige revisión de cocina (aspecto, ingredientes y ración). Una imagen no acredita
     composición ni seguridad alimentaria. */

const clamp=(v,a,b)=>Math.min(b,Math.max(a,Number(v)||0));
export const BACKGROUNDS=['original','claro','oscuro'];
export function normalizeAdjust(a={}){
  return {background:BACKGROUNDS.includes(a.background)?a.background:'original',exposure:clamp(a.exposure,-1,1),warmth:clamp(a.warmth,-1,1)};
}
/* vista previa del comparador (filtro CSS, no cambia los bytes) */
export function cssFilter(a){
  const n=normalizeAdjust(a);
  return `brightness(${(1+n.exposure*0.35).toFixed(2)}) sepia(${Math.max(0,n.warmth*0.3).toFixed(2)}) hue-rotate(${(n.warmth<0?n.warmth*12:0).toFixed(1)}deg)`;
}
/* huella de bytes (FNV-1a sobre Uint8Array) para comprobar que el original no cambia */
export function fingerprint(bytes){let h=2166136261;for(const b of bytes){h^=b;h=Math.imul(h,16777619)}return (h>>>0).toString(16)}
const META_DROP=['gps','gpsLatitude','gpsLongitude','make','model','serial','ownerName','software','deviceId'];
export const reduceMeta=m=>Object.fromEntries(Object.entries(m||{}).filter(([k])=>!META_DROP.includes(k)));

export function memoryMedia({now=()=>Date.now()}={}){
  const assets=new Map(),usage=[];let seq=0;
  const at=()=>new Date(now()).toISOString();
  return {
    addOriginal({id,bytes,author,license,meta={},people=false,basis=null}){
      assets.set(id,{id,kind:'original',bytes:Uint8Array.from(bytes),fp:fingerprint(bytes),author,license,meta,people,basis,createdAt:at(),version:1,status:'published'});return id},
    propose(originalId,adjust,{author}){
      const o=assets.get(originalId);if(!o||o.kind!=='original')return {ok:false,reason:'original'};
      const id=`${originalId}~d${++seq}`;
      assets.set(id,{id,kind:'derived',derivedFrom:originalId,originalFp:o.fp,adjust:normalizeAdjust(adjust),author,license:o.license,createdAt:at(),
        version:o.version+1,status:'draft',review:null});
      return {ok:true,id};
    },
    discard(id){const d=assets.get(id);if(!d||d.kind!=='derived'||d.status!=='draft')return false;assets.delete(id);return true},
    /* llamada a proveedor (contrato del servidor): quota Map sede → {used,max}; limits {maxBytes,maxCostMinor} */
    async enhance(originalId,{locationId,provider,quota,limits,costMinor=0}){
      const o=assets.get(originalId);if(!o)return {ok:false,reason:'original'};
      if(o.people&&!o.basis)return {ok:false,reason:'people'};
      if(o.bytes.length>limits.maxBytes)return {ok:false,reason:'size'};
      if(costMinor>limits.maxCostMinor)return {ok:false,reason:'cost'};
      const q=quota.get(locationId)||{used:0,max:0};if(q.used>=q.max)return {ok:false,reason:'quota'};
      const payload={bytes:Uint8Array.from(o.bytes),meta:reduceMeta(o.meta)};
      let out;try{out=await provider(payload)}catch{usage.push({at:at(),locationId,originalId,ok:false});return {ok:false,reason:'provider'}}
      q.used++;quota.set(locationId,q);usage.push({at:at(),locationId,originalId,ok:true,costMinor});
      const id=`${originalId}~p${++seq}`;
      assets.set(id,{id,kind:'derived',derivedFrom:originalId,originalFp:o.fp,bytes:Uint8Array.from(out.bytes),author:'proveedor',license:o.license,createdAt:at(),version:o.version+1,status:'draft',review:null});
      return {ok:true,id};
    },
    review(id,{role,aspect,ingredients,portion}){
      const d=assets.get(id);if(!d||d.kind!=='derived')return {ok:false};
      if(role!=='kitchen')return {ok:false,reason:'role'};
      d.review={aspect:!!aspect,ingredients:!!ingredients,portion:!!portion,at:at()};return {ok:true}},
    publish(id){
      const d=assets.get(id);if(!d||d.kind!=='derived')return {ok:false,reason:'unknown'};
      const r=d.review;if(!r||!r.aspect||!r.ingredients||!r.portion)return {ok:false,reason:'review-required'};
      d.status='published';return {ok:true,note:'Una imagen no acredita composición ni seguridad alimentaria.'}},
    get:id=>{const a=assets.get(id);return a&&{...a,bytes:a.bytes?Uint8Array.from(a.bytes):undefined}},
    usage:()=>structuredClone(usage),
    ids:()=>[...assets.keys()]
  };
}

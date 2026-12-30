/* Memory Maker · la entrega. Hace el archivo y se lo da a la persona: ella decide si lo guarda o lo comparte. Aquí no se sube ni se apunta nada. */
import {pinta} from './dibujo.mjs';

const plano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40).replace(/^-|-$/g,'');
/* el nombre del archivo lleva el del local, nunca lo que ha escrito la persona */
export const nombreArchivo=(...partes)=>(partes.map(plano).filter(Boolean).join('-')||'recuerdo')+'.jpg';

/* JPEG a tamaño completo. Sale de un lienzo: sin los datos de la foto original */
export async function exporta(composicion,recursos,nombre){
  const F=composicion.formato,c=Object.assign(document.createElement('canvas'),{width:F.w,height:F.h});
  try{
    const x=c.getContext('2d',{alpha:false});if(!x)throw Error('exportar');pinta(x,composicion,{...recursos,escala:1});
    const b=await new Promise((ok,no)=>c.toBlob(b=>b?.size?ok(b):no(Error('exportar')),'image/jpeg',.92));
    return new File([b],nombre,{type:'image/jpeg'});
  }finally{c.width=c.height=0}
}
export const puedeCompartir=f=>{try{return typeof navigator.share==='function'&&navigator.canShare?.({files:[f]})===true}catch{return false}};
/* Hay que llamarla dentro del toque y con el archivo ya hecho: Safari no espera.
   'hecho' solo quiere decir que el teléfono ha cogido el archivo. No sabemos si se ha publicado, y no se dice */
export async function comparte(archivo,texto=''){
  try{await navigator.share({files:[archivo],...(texto?{text:texto}:{})});return 'hecho'}catch(e){return e?.name==='AbortError'?'cancelado':'fallo'}
}
export function descarga(archivo){
  const u=URL.createObjectURL(archivo),a=document.createElement('a');a.href=u;a.download=archivo.name;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}

/* Memory Maker · la entrega. Hace el archivo y se lo da a la persona: ella decide si lo guarda o lo comparte. Aquí no se sube ni se apunta nada. */
import {pinta,pintado} from './dibujo.mjs';

const plano=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40).replace(/^-|-$/g,'');
/* el nombre del archivo lleva el del local, nunca lo que ha escrito la persona */
export const nombreArchivo=(...partes)=>(partes.map(plano).filter(Boolean).join('-')||'recuerdo')+'.jpg';

/* Safari de Mac añade al JPEG un bloque Exif suyo (medidas y color). Se quita, con cualquier otro dato o comentario: la portada es solo imagen.
   Se conservan la cabecera, el perfil de color y lo que hace falta para verla. Si algo no cuadra, se devuelve tal cual */
export function sinDatos(b){
  if(b[0]!==0xff||b[1]!==0xd8)return b;const trozos=[b.subarray(0,2)];
  for(let i=2;i+4<=b.length;){if(b[i]!==0xff)return b;const m=b[i+1],n=b[i+2]<<8|b[i+3];
    if(m===0xda){trozos.push(b.subarray(i));const r=new Uint8Array(trozos.reduce((s,t)=>s+t.length,0));let k=0;for(const t of trozos){r.set(t,k);k+=t.length}return r}
    if(n<2||i+2+n>b.length)return b;if(!(m===0xfe||m===0xe1||m>=0xe3&&m<=0xed||m===0xef))trozos.push(b.subarray(i,i+2+n));i+=2+n}
  return b;
}
/* JPEG a tamaño completo. Sale de un lienzo: sin los datos de la foto original.
   Antes de darlo se comprueba que no está en blanco. Si lo está, se repite sin la gráfica; a la tercera se dice que no se ha podido */
export async function exporta(composicion,recursos,nombre){
  const F=composicion.formato;
  for(let i=0;i<3;i++){
    const c=Object.assign(document.createElement('canvas'),{width:F.w,height:F.h});
    try{
      if(i)await new Promise(ok=>setTimeout(ok,150*i));
      await recursos.foto?.asegura?.();
      const x=c.getContext('2d',{alpha:false,willReadFrequently:i>0});if(!x)throw Error('exportar');pinta(x,composicion,{...recursos,escala:1});
      const b=await new Promise((ok,no)=>c.toBlob(b=>b?.size?ok(b):no(Error('exportar')),'image/jpeg',.92));
      if(pintado(c)&&(recursos.foto?.viva?.()??true))return new File([sinDatos(new Uint8Array(await b.arrayBuffer()))],nombre,{type:'image/jpeg'});
    }finally{c.width=c.height=0}
  }
  throw Error('exportar');
}
export const puedeCompartir=f=>{try{return typeof navigator.share==='function'&&navigator.canShare?.({files:[f].flat()})===true}catch{return false}};
/* Hay que llamarla dentro del toque y con el archivo ya hecho: Safari no espera.
   Vale para un archivo o para varios. 'hecho' solo quiere decir que el teléfono ha cogido el archivo. No sabemos si se ha publicado, y no se dice */
export async function comparte(archivo,texto=''){
  try{await navigator.share({files:[archivo].flat(),...(texto?{text:texto}:{})});return 'hecho'}catch(e){return e?.name==='AbortError'?'cancelado':'fallo'}
}
export function descarga(archivo){
  const u=URL.createObjectURL(archivo),a=document.createElement('a');a.href=u;a.download=archivo.name;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}

/* Memory Maker · la marca del local. Los colores y sus contrastes los calcula marca-datos.mjs, el de todas las páginas: aquí no se repite.
   marca = lo que devuelve normalize() de marca-datos.mjs, más `logo` (dirección de la imagen), que es opcional. */
import {font,normalize,palette,seen} from '../../marca-datos.mjs';

export function marcaDe(opcion,nombre=''){
  const m=normalize({...(opcion||{}),fontDisplay:opcion?.fontDisplay||opcion?.font,name:opcion?.name||nombre},{tone:opcion?.tone});
  if(!m.name)throw RangeError('Falta el nombre del restaurante');
  const L=font(m.font);
  return {nombre:m.name,datos:m,letra:L,oscura:palette(m,'oscuro'),clara:palette(m,'claro'),tono:palette(m),logo:null,familia:L.stack};
}

/* La letra se carga con un nombre propio: no toca las de la página y se puede retirar al cerrar. Si falla, queda la de reserva */
let n=0;
export async function cargaLetra(marca){
  const f=marca.letra;if(!f.file)return ()=>{};
  const familia='memoria-'+(++n),cara=new FontFace(familia,`url("${new URL('../../'+f.file,import.meta.url)}")`,{weight:String(f.weight)});
  try{document.fonts.add(await cara.load());marca.familia=`"${familia}",${f.stack}`;return ()=>document.fonts.delete(cara)}catch{return ()=>{}}
}

/* Solo de casa o por HTTPS. Se baja entero para que el lienzo se pueda exportar. Si falla, la imagen sale sin logotipo: el nombre ya va en grande.
   `placa`: fondo sobre el que se ve. null si se ve en los dos */
export async function cargaLogo(marca,dir){
  if(!dir)return ()=>{};
  let u;try{u=new URL(dir,document.baseURI);if(u.username||u.password||!(u.protocol==='https:'||u.protocol==='blob:'||u.origin===location.origin))return ()=>{}}catch{return ()=>{}}
  let b;try{
    const r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)return ()=>{};b=URL.createObjectURL(await r.blob());
    const i=new Image();i.src=b;await i.decode();const w=i.naturalWidth,h=i.naturalHeight;if(!w||!h)throw Error('logo');
    const k=Math.min(1,480/Math.max(w,h)),c=Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(w*k)),height:Math.max(1,Math.round(h*k))}),x=c.getContext('2d',{willReadFrequently:true});
    x.drawImage(i,0,0,c.width,c.height);const px=x.getImageData(0,0,c.width,c.height).data,claro=seen(px,marca.clara.bg),oscuro=seen(px,marca.oscura.bg);
    if(claro===null)throw Error('logo');
    marca.logo={lienzo:c,w:c.width,h:c.height,placa:claro||!oscuro?marca.clara.bg:marca.oscura.bg};return ()=>{c.width=c.height=0;marca.logo=null};
  }catch{return ()=>{}}finally{if(b)URL.revokeObjectURL(b)}
}

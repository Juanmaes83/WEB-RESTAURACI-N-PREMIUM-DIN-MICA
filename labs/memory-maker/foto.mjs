/* Memory Maker · la foto. Se lee en el aparato, se endereza y se queda en memoria.
   No se sube, no se guarda y no se pide permiso de cámara. Al copiarla a un lienzo pierde los datos de la cámara (lugar, fecha, modelo).
   Los errores llevan un código en `message`: vacia, tipo, pesada, enorme, formato, leer. */
const MB=1048576;
export const LIMITES=Object.freeze({bytes:45*MB,puntos:120e6,lado:2800,minimo:240});

/* Qué es de verdad, por sus primeros bytes: el nombre y el tipo los pone cualquiera. Y sus medidas, antes de abrirla.
   No se admite SVG: puede llevar código y pedir cosas fuera. */
export function cabecera(b){
  const t=(i,n)=>String.fromCharCode(...b.subarray(i,i+n)),v=new DataView(b.buffer,b.byteOffset,b.byteLength);
  if(b.length>=24&&v.getUint32(0)===0x89504e47)return {tipo:'png',w:v.getUint32(16),h:v.getUint32(20)};
  if(b.length>=10&&/^GIF8[79]a$/.test(t(0,6)))return {tipo:'gif',w:v.getUint16(6,true),h:v.getUint16(8,true)};
  if(b.length>=30&&t(0,4)==='RIFF'&&t(8,4)==='WEBP'){const k=t(12,4),u24=i=>b[i]|b[i+1]<<8|b[i+2]<<16;
    if(k==='VP8X')return {tipo:'webp',w:u24(24)+1,h:u24(27)+1};
    if(k==='VP8 ')return {tipo:'webp',w:v.getUint16(26,true)&0x3fff,h:v.getUint16(28,true)&0x3fff};
    if(k==='VP8L'){const n=v.getUint32(21,true);return {tipo:'webp',w:(n&0x3fff)+1,h:(n>>>14&0x3fff)+1}}
    return {tipo:'webp'}}
  if(b.length>=12&&t(4,4)==='ftyp')return /^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(t(8,4))?{tipo:'heic'}:/^avi[fs]$/.test(t(8,4))?{tipo:'avif'}:null;
  if(b.length>=4&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff){
    for(let i=2;i+9<b.length;){if(b[i]!==0xff){i++;continue}const m=b[i+1];if(m===0xff){i++;continue}
      if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return {tipo:'jpeg',w:v.getUint16(i+7),h:v.getUint16(i+5)};
      if(m===0xda)break;i+=m===0x01||(m>=0xd0&&m<=0xd8)?2:2+v.getUint16(i+2)}
    return {tipo:'jpeg'}}
  return null;
}
export async function mira(archivo){
  if(!archivo?.size)throw Error('vacia');if(archivo.size>LIMITES.bytes)throw Error('pesada');
  /* las medidas de un JPEG van detrás de sus datos, que pueden traer una miniatura grande */
  let c;try{c=cabecera(new Uint8Array(await archivo.slice(0,512*1024).arrayBuffer()))}catch{throw Error('leer')}
  if(!c)throw Error('tipo');if(c.w*c.h>LIMITES.puntos)throw Error('enorme');return c;
}

const lienzo=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const suelta=c=>{c.width=c.height=0};
/* una copia diminuta con sus puntos: para medir el contraste sin volver a leer la grande */
function mini(c,W=c.width,H=c.height){
  const k=Math.min(1,96/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k)),m=lienzo(w,h),x=m.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);const px=x.getImageData(0,0,w,h).data;suelta(m);return {w,h,px};
}
/* La foto guarda su archivo, en memoria, para volver a dibujarse si el aparato pierde el lienzo. `mini` es la referencia: sus puntos no dependen de la gráfica */
function lista(c,archivo,vueltas,m){
  const f={lienzo:c,w:c.width,h:c.height,mini:m,archivo,vueltas,
    viva(){if(!f.mini)return true;const a=mini(f.lienzo).px,b=f.mini.px;if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);return d/a.length<12},
    async asegura(){for(let i=0;i<2&&f.mini&&!f.viva();i++){const n=await dibuja(f.archivo,true);for(let v=0;v<f.vueltas;v++)voltea(n);if(!f.mini)return suelta(n.l);suelta(f.lienzo);f.lienzo=n.l}},
    suelta(){suelta(f.lienzo);f.mini=f.archivo=null}};return f;
}
/* un cuarto de vuelta a la derecha, al lienzo y a su copia diminuta */
function voltea(n,cpu=true){
  const c=n.l,l=lienzo(c.height,c.width),x=l.getContext('2d',{alpha:false,willReadFrequently:cpu});x.translate(c.height,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);suelta(c);n.l=l;
  const {w,h,px}=n.m,g=new Uint8ClampedArray(px.length);for(let y=0;y<h;y++)for(let X=0;X<w;X++){const a=(y*w+X)*4,b=(X*h+h-1-y)*4;for(let i=0;i<4;i++)g[b+i]=px[a+i]}n.m={w:h,h:w,px:g};return n;
}

/* `sigue` dice si todavía interesa: si la persona ha cerrado o ha elegido otra, no se gasta más memoria */
export async function abre(archivo,{sigue=()=>true}={}){
  const c=await mira(archivo),n=await dibuja(archivo,false,c,sigue);return lista(n.l,archivo,0,n.m);
}
async function dibuja(archivo,cpu,c={},sigue=()=>true){
  const u=URL.createObjectURL(archivo),i=new Image();
  try{
    i.decoding='async';i.src=u;try{await i.decode()}catch{throw Error(c.tipo==='heic'||c.tipo==='avif'?'formato':'leer')}
    if(!sigue())throw Error('cancelada');
    const W=i.naturalWidth,H=i.naturalHeight;if(!W||!H)throw Error('leer');if(W*H>LIMITES.puntos)throw Error('enorme');if(Math.min(W,H)<LIMITES.minimo)throw Error('pequena');
    const k=Math.min(1,LIMITES.lado/Math.max(W,H)),l=lienzo(Math.round(W*k),Math.round(H*k)),x=l.getContext('2d',{alpha:false,willReadFrequently:cpu});if(!x){suelta(l);throw Error('leer')}
    /* una imagen sin fondo sale sobre blanco, no sobre negro */
    x.fillStyle='#fff';x.fillRect(0,0,l.width,l.height);x.imageSmoothingQuality='high';x.drawImage(i,0,0,l.width,l.height);return {l,m:mini(i,l.width,l.height)};
  }finally{i.src='';URL.revokeObjectURL(u)}
}
/* un cuarto de vuelta a la derecha: para la foto que no trae apuntado cómo estaba el móvil */
export function gira(f){const n=voltea({l:f.lienzo,m:f.mini},false);return lista(n.l,f.archivo,(f.vueltas+1)%4,n.m)}

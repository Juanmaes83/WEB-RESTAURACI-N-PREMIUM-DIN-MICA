/* E5 · De la cámara o de un archivo a un JPEG pequeño, derecho y sin datos escondidos. El carácter de película se hace aquí, en el propio móvil */
import {FOTO} from './commerce/acciones-imagen.mjs';
const LADO=1600;
function pelicula(c,w,h){
  const d=c.getImageData(0,0,w,h),p=d.data,curva=(a,b,g)=>Uint8ClampedArray.from({length:256},(_,i)=>a+(b-a)*Math.pow(i/255,g)),R=curva(16,255,.93),G=curva(13,246,1),B=curva(26,224,1.06),mx=w/2,my=h/2,m=mx*mx+my*my;let s=(w*7919+h)|0;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){s=(s*1103515245+12345)&0x7fffffff;const grano=((s>>16)&15)-7.5,k=1-.34*Math.pow(((x-mx)**2+(y-my)**2)/m,1.4);p[i]=R[p[i]]*k+grano;p[i+1]=G[p[i+1]]*k+grano;p[i+2]=B[p[i+2]]*k+grano}
  c.putImageData(d,0,0);
}
export async function revela(fuente,w,h,look,espejo=false){
  const e=Math.min(1,LADO/Math.max(w,h)),W=Math.round(w*e),H=Math.round(h*e);if(Math.min(W,H)<FOTO.minimo)throw Error('pequena');
  const n=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=n.getContext('2d',{willReadFrequently:look==='pelicula'});c.fillStyle='#fff';c.fillRect(0,0,W,H);if(espejo){c.translate(W,0);c.scale(-1,1)}c.drawImage(fuente,0,0,W,H);c.setTransform(1,0,0,1,0,0);
  if(look==='pelicula')pelicula(c,W,H);
  for(const q of [.86,.72,.55]){const b=await new Promise(ok=>n.toBlob(ok,'image/jpeg',q));if(b&&b.type==='image/jpeg'&&b.size<=FOTO.bytes)return new Uint8Array(await b.arrayBuffer())}
  throw Error('formato');
}
export async function deArchivo(f,look){const u=URL.createObjectURL(f),i=new Image();try{i.src=u;await i.decode();return await revela(i,i.naturalWidth,i.naturalHeight,look)}finally{URL.revokeObjectURL(u)}}

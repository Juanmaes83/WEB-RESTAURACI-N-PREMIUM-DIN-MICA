/* Un .zip sin comprimir (una foto ya lo está), hecho en el propio móvil. Recibe [{name, data: Uint8Array, at: ms}] y devuelve los trozos de un Blob. Sin librerías */
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n});
export function crc32(b){let c=0xffffffff;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^c>>>8;return (c^0xffffffff)>>>0}
/* la fecha de un .zip no lleva zona: se escribe la hora de Madrid, la de la fiesta */
const fecha=ms=>{const [d,h]=new Date(ms).toLocaleString('sv-SE',{timeZone:'Europe/Madrid'}).split(' '),[y,m,a]=d.split('-').map(Number),[H,M,S]=h.split(':').map(Number);return [H<<11|M<<5|S>>1,Math.max(0,y-1980)<<9|m<<5|a]};
export function zip(files){
  const enc=new TextEncoder(),out=[],indice=[];let pos=0,largo=0;
  const cab=(n,pares)=>{const v=new DataView(new ArrayBuffer(n));let o=0;for(const [t,x] of pares){if(t===4)v.setUint32(o,x,true);else v.setUint16(o,x,true);o+=t}return new Uint8Array(v.buffer)};
  for(const f of files){
    const name=enc.encode(f.name),[h,d]=fecha(f.at),crc=crc32(f.data),z=f.data.length,comun=[[2,20],[2,0x800],[2,0],[2,h],[2,d],[4,crc],[4,z],[4,z],[2,name.length],[2,0]];
    out.push(cab(30,[[4,0x04034b50],...comun]),name,f.data);
    indice.push(cab(46,[[4,0x02014b50],[2,20],...comun,[2,0],[2,0],[2,0],[4,0],[4,pos]]),name);
    pos+=30+name.length+z;largo+=46+name.length;
  }
  if(files.length>65535||pos+largo>0xffffffff)throw new Error('zip');
  out.push(...indice,cab(22,[[4,0x06054b50],[2,0],[2,0],[2,files.length],[2,files.length],[4,largo],[4,pos],[2,0]]));return out;
}

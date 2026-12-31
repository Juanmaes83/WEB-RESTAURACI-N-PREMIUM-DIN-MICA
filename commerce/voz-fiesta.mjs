/* B54 y B55 · Las reglas de los mensajes de voz de la fiesta, iguales en la página y el servidor. Ver docs/VOZ-DE-LA-FIESTA.md
   WAV de 24 kHz, una voz y 16 bits: se oye en cualquier móvil y se puede comprobar byte a byte */
export const HZ=24000,SEGUNDOS=60,MINIMO=1,POR_MOVIL=3,PAGINA=48,RAYAS=60,BYTES=44+HZ*2*SEGUNDOS;
const L=(b,i,n)=>String.fromCharCode(...b.subarray(i,i+n));
/* las rayas que se dibujan: lo más alto de cada trozo, de 0 a 99 */
export function rayas(pcm,n=RAYAS){const out=[],paso=pcm.length/n;let techo=0;for(let k=0;k<n;k++){let x=0;for(let i=Math.floor(k*paso);i<Math.floor((k+1)*paso);i++)x=Math.max(x,Math.abs(pcm[i]));out.push(x);techo=Math.max(techo,x)}return out.map(x=>techo?Math.round(x/techo*99):0)}
export function cabecera(bytes){const b=new Uint8Array(44),v=new DataView(b.buffer),t=(i,s)=>{for(let k=0;k<s.length;k++)b[i+k]=s.charCodeAt(k)};t(0,'RIFF');v.setUint32(4,36+bytes,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,HZ,true);v.setUint32(28,HZ*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);t(36,'data');v.setUint32(40,bytes,true);return b}
/* muestras de -1 a 1 → WAV. Lo grabado bajito se sube, sin pasar de cuatro veces */
export function wav(m){let techo=0;for(const x of m)techo=Math.max(techo,Math.abs(x));const g=techo?Math.min(4,.89/techo):1,n=Math.min(m.length,HZ*SEGUNDOS),b=new Uint8Array(44+n*2),v=new DataView(b.buffer);b.set(cabecera(n*2));for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,m[i]*g))*32767),true);return b}
/* un WAV como los nuestros, rehecho: solo pasan las muestras, nunca lo que venga escondido detrás. Si no lo es, null */
export function limpiarWav(b){
  if(!(b instanceof Uint8Array)||b.length<44||b.length>BYTES+4096||L(b,0,4)!=='RIFF'||L(b,8,4)!=='WAVE')return null;
  const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let i=12,fmt=false;
  while(i+8<=b.length){const k=L(b,i,4),n=v.getUint32(i+4,true),d=i+8;if(d+n>b.length)return null;
    if(k==='fmt '){if(n<16||v.getUint16(d,true)!==1||v.getUint16(d+2,true)!==1||v.getUint32(d+4,true)!==HZ||v.getUint16(d+14,true)!==16)return null;fmt=true}
    if(k==='data'){if(!fmt||n%2)return null;const s=n/2/HZ;if(s<MINIMO||s>SEGUNDOS)return null;const out=new Uint8Array(44+n);out.set(cabecera(n));out.set(b.subarray(d,d+n),44);return {bytes:out,segundos:Math.round(s*10)/10,rayas:rayas(new Int16Array(out.buffer.slice(44)))}}
    i=d+n+(n%2)}
  return null;
}
export const reloj=s=>{const n=Math.max(0,Math.floor(s));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`};

/* Lote E · la llamada al servidor y la puerta de la pantalla y de los juegos. Cualquier duda = apagado */
const ZERO='00000000-0000-4000-8000-000000000000',UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const post=b=>fetch('/api/quotes',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
/* id: el local de la página; sin él (la demostración) solo puede estar encendido en ensayo */
export async function awake(id){try{const r=await post({restaurantId:UUID.test(id||'')?id:ZERO,action:'sala-status'}),d=await r.json();return r.ok&&d.ok===true&&d.enabled===true}catch{return false}}
/* {ok:true,…} | {ok:false} si el local no la tiene · lanza si no hay red o el servidor falla */
export async function card(id){if(!UUID.test(id||''))return {ok:false,reason:'restaurant'};const r=await post({restaurantId:id,action:'salaCarta'}),d=await r.json().catch(()=>null);if(!d||r.status>=500)throw new Error('servidor');return d}
/* la pantalla de una celebración: la del enlace, no la de hoy */
export async function evento(id,invitation){if(!UUID.test(id||'')||!UUID.test(invitation||''))return {ok:false,reason:'fiesta'};const r=await post({restaurantId:id,action:'salaEvento',invitation}),d=await r.json().catch(()=>null);if(!d||r.status>=500||r.status===429)throw new Error('servidor');return d}
/* B65 · qué hora es en el servidor */
export async function hora(id){const r=await post({restaurantId:UUID.test(id||'')?id:ZERO,action:'hora'}),d=await r.json();if(!Number.isFinite(d?.at))throw new Error('servidor');return d.at}
export const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k in n&&typeof v!=='string')n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat(Infinity))if(k!=null&&k!==false)n.append(k);return n};
export const script=(src,key)=>new Promise((ok,no)=>{if(window[key])return ok(window[key]);const s=document.createElement('script');s.src='./'+src;s.onload=()=>ok(window[key]);s.onerror=no;document.head.append(s)});
/* foto de un plato, y si está recortada (con fondo transparente) o es una foto entera */
const pics=new Map();
export function photo(src){
  if(!pics.has(src)){const p=(async()=>{const get=cors=>new Promise((ok,no)=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src});let img;try{img=await get(true)}catch{img=await get(false)}
    let cut=false;try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,24,24);const d=g.getImageData(0,0,24,24).data,a=(x,y)=>d[(y*24+x)*4+3];cut=[[0,0],[23,0],[0,23],[23,23]].every(([x,y])=>a(x,y)<40)}catch{}
    return {img,cut}})();p.catch(()=>pics.delete(src));pics.set(src,p)}
  return pics.get(src);
}
/* el plato visto desde arriba, con su sombra ya hecha. Una foto entera se sirve redonda, dentro de un plato de loza */
export function plate({img,cut},side,{shade=1}={}){
  const c=document.createElement('canvas');c.width=c.height=side;const g=c.getContext('2d'),s=side*.86,o=(side-s)/2,k=s/Math.max(img.naturalWidth,img.naturalHeight),w=img.naturalWidth*k,z=img.naturalHeight*k,x=(side-w)/2,y=(side-z)/2;
  const drop=(b,dx,dy,a,fn)=>{g.save();g.shadowColor=`rgba(0,0,0,${a*shade})`;g.shadowBlur=side*b;g.shadowOffsetX=side*dx;g.shadowOffsetY=side*dy;fn();g.restore()};
  if(cut){const d=()=>g.drawImage(img,x,y,w,z);drop(.055,.018,.035,.6,d);drop(.012,.003,.007,.7,d);d();return c}
  const m=side/2,r=s/2,disc=(q,f)=>{g.beginPath();g.arc(m,m,q,0,7);g.fillStyle=f;g.fill()};drop(.055,.018,.035,.6,()=>disc(r,'#e9e5dc'));drop(.012,.003,.007,.7,()=>disc(r,'#e9e5dc'));
  const l=g.createLinearGradient(m-r,m-r,m+r,m+r);l.addColorStop(0,'#fffdf8');l.addColorStop(.5,'#ece8df');l.addColorStop(1,'#cfcabf');disc(r,l);const q=g.createRadialGradient(m,m,r*.74,m,m,r*.86);q.addColorStop(0,'rgba(70,60,45,.42)');q.addColorStop(1,'rgba(70,60,45,0)');disc(r*.86,q);
  g.save();g.beginPath();g.arc(m,m,r*.78,0,7);g.clip();const f=r*1.56/Math.min(img.naturalWidth,img.naturalHeight);g.drawImage(img,m-img.naturalWidth*f/2,m-img.naturalHeight*f/2,img.naturalWidth*f,img.naturalHeight*f);g.restore();return c;
}
/* el QR, dibujado en la página. null si la librería no llega */
export async function codigoQR(url,label){
  const QR=await script('vendor/qrcode-generator.js','qrcode').catch(()=>null);if(!QR)return null;const c=QR(0,'M');c.addData(url);c.make();const n=c.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(c.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;
  const svg=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+8}v${n+8}H0z"/><path fill="#0d0b0a" d="${d}"/></svg>`,'image/svg+xml').documentElement;svg.setAttribute('role','img');svg.setAttribute('aria-label',label);return svg;
}

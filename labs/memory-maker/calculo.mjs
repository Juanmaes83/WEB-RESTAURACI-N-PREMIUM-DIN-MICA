/* Memory Maker · cuentas. Puro: sin DOM, sin red y sin estado. Se prueba entero en Node.
   Recorte de la foto, reparto del texto, cuánto hay que oscurecer para que se lea, y repaso de una composición. */
import {contrast,mix} from '../../marca-datos.mjs';

const entre=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(+v)&&v!==null&&v!==''?+v:d;

/* Las dos medidas de C11, con sus mismos nombres. arriba y abajo: lo que en una historia tapan los botones de la red */
export const FORMATOS=Object.freeze({
  historia:Object.freeze({id:'historia',w:1080,h:1920,margen:76,arriba:236,abajo:300}),
  mensaje:Object.freeze({id:'mensaje',w:1080,h:1350,margen:76,arriba:72,abajo:72})
});
export const ZOOM_MAX=4;

/* ───────── recorte ─────────
   {zoom, cx, cy}: aumento y punto de la foto (0 a 1) que queda en el centro. No depende del marco:
   al cambiar de forma o de estilo se conserva lo que la persona ha centrado. */
export const RECORTE=Object.freeze({zoom:1,cx:.5,cy:.45});
/* trozo de la foto que se ve en un marco W × H. Nunca deja un hueco */
export function trozo(foto,recorte,W,H){
  const zoom=entre(num(recorte?.zoom,1),1,ZOOM_MAX),k=Math.max(W/foto.w,H/foto.h)*zoom,w=Math.min(foto.w,W/k),h=Math.min(foto.h,H/k);
  return {x:entre(num(recorte?.cx,.5)*foto.w-w/2,0,foto.w-w),y:entre(num(recorte?.cy,.5)*foto.h-h/2,0,foto.h-h),w,h,k};
}
/* el recorte, corregido a lo que de verdad se ve: así, al arrastrar contra un borde, no hay que deshacer lo que sobra */
export function ajusta(foto,recorte,W,H){
  const zoom=entre(num(recorte?.zoom,1),1,ZOOM_MAX),r=trozo(foto,{...recorte,zoom},W,H);
  return {zoom,cx:(r.x+r.w/2)/foto.w,cy:(r.y+r.h/2)/foto.h};
}
/* dx y dy, en puntos del marco: la foto sigue al dedo */
export function mueve(foto,recorte,W,H,dx,dy){
  const r=ajusta(foto,recorte,W,H),{k}=trozo(foto,r,W,H);
  return ajusta(foto,{zoom:r.zoom,cx:r.cx-dx/k/foto.w,cy:r.cy-dy/k/foto.h},W,H);
}
/* acerca o aleja sin que se mueva el punto (px, py) del marco: el que hay entre los dos dedos */
export function acerca(foto,recorte,W,H,zoom,px=W/2,py=H/2){
  const a=trozo(foto,recorte,W,H),X=a.x+px/a.k,Y=a.y+py/a.k,z=entre(num(zoom,1),1,ZOOM_MAX),k=Math.max(W/foto.w,H/foto.h)*z;
  return ajusta(foto,{zoom:z,cx:(X-(px-W/2)/k)/foto.w,cy:(Y-(py-H/2)/k)/foto.h},W,H);
}
/* puntos de foto por cada punto de imagen. Por debajo de 0,6 se nota borrosa */
export const nitidez=(foto,recorte,W,H)=>1/trozo(foto,recorte,W,H).k;

/* ───────── texto ───────── */
export const limpia=(v,max=200)=>{
  const s=String(v??'').normalize('NFC').replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]+/gu,' ').replace(/\s+/g,' ').trim(),L=letras(s);
  return L.length>max?L.slice(0,max).join('').trim():s;
};
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('es',{granularity:'grapheme'}):null;
/* letras tal como se ven: un emoji compuesto o una tilde suelta no se parten por la mitad */
export const letras=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
/* parte por palabras. Solo una palabra que no cabe entera se parte por letras */
export function parte(s,max,ancho){
  const L=[];let l='';
  for(const w of s.split(' ').filter(Boolean)){
    const q=l?l+' '+w:w;if(ancho(q)<=max){l=q;continue}
    if(l)L.push(l);l='';for(const c of letras(w)){if(l&&ancho(l+c)>max){L.push(l);l=''}l+=c}
  }
  if(l)L.push(l);return L;
}
const cortada=(s,L)=>L.join(' ').replace(/\s+/g,' ')!==s;
/* líneas parejas: mismo número de líneas, sin una palabra suelta al final */
function pareja(s,max,ancho,filas){
  let a=max*.45,b=max;for(let i=0;i<12;i++){const m=(a+b)/2,L=parte(s,m,ancho);if(L.length<=filas&&!cortada(s,L))b=m;else a=m}
  return parte(s,b,ancho);
}
/* el cuerpo más grande con el que el texto cabe en `filas` líneas. Si ni con el mínimo cabe, acaba en «…» */
export function cabe(texto,{max,filas,desde,hasta,mide,paso=2}){
  const s=limpia(texto,400);if(!s)return {cuerpo:desde,L:[],recortado:false};
  for(let c=desde;c>hasta;c-=paso){const an=t=>mide(t,c),L=parte(s,max,an);if(L.length<=filas&&!cortada(s,L))return {cuerpo:c,L:L.length>1?pareja(s,max,an,L.length):L,recortado:false}}
  const an=t=>mide(t,hasta),L=parte(s,max,an);if(L.length<=filas)return {cuerpo:hasta,L,recortado:false};
  let z=letras(L[filas-1]);while(z.length&&an(z.join('')+'…')>max)z.pop();
  return {cuerpo:hasta,L:[...L.slice(0,filas-1),z.join('').trimEnd()+'…'],recortado:true};
}

/* ───────── que se lea encima de una foto ─────────
   mini = {w, h, px}: la misma foto, diminuta. Se mira el trozo que queda debajo del texto y se busca el velo más
   transparente con el que TODOS los colores del texto llegan al contraste pedido, también sobre lo más claro. */
export function tonos(mini,foto,zona){
  const fx=mini.w/foto.w,fy=mini.h/foto.h,x0=entre(Math.floor(zona.x*fx),0,mini.w-1),x1=entre(Math.ceil((zona.x+zona.w)*fx),x0+1,mini.w),y0=entre(Math.floor(zona.y*fy),0,mini.h-1),y1=entre(Math.ceil((zona.y+zona.h)*fy),y0+1,mini.h),P=[];
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*mini.w+x)*4;P.push([mini.px[i],mini.px[i+1],mini.px[i+2]])}
  P.sort((a,b)=>(a[0]*.21+a[1]*.72+a[2]*.07)-(b[0]*.21+b[1]*.72+b[2]*.07));
  const hex=p=>'#'+p.map(v=>v.toString(16).padStart(2,'0')).join('');
  return {oscuro:hex(P[Math.floor((P.length-1)*.02)]),claro:hex(P[Math.ceil((P.length-1)*.98)])};
}
export function velo({oscuro,claro},color,textos,min=4.5,suelo=.3){
  for(let a=suelo;a<1;a+=.02)if([oscuro,claro].every(f=>{const m=mix(f,color,a);return textos.every(t=>contrast(t,m)>=min)}))return Math.round(a*100)/100;
  return 1;
}

/* ───────── repaso ─────────
   Lo que debe cumplir cualquier plantilla. Devuelve los fallos; vacío si está bien.
   Cada texto lleva {x, y (línea base), ancho, sube, baja}. */
export function repasa({formato:F,piezas}){
  const M=[],T=piezas.filter(p=>p.tipo==='texto'),caja=t=>({x:t.alinea==='centro'?t.x-t.ancho/2:t.alinea==='derecha'?t.x-t.ancho:t.x,y:t.y-t.sube,w:t.ancho,h:t.sube+t.baja});
  for(const t of T){const c=caja(t);
    if(c.x<F.margen-2||c.x+c.w>F.w-F.margen+2)M.push(`se sale de lado: «${t.s}»`);
    if(c.y<F.arriba-2||c.y+c.h>F.h-F.abajo+2)M.push(`se sale de alto: «${t.s}»`);
    if(t.letra.cuerpo<28)M.push(`letra pequeña (${t.letra.cuerpo}): «${t.s}»`);
    if(t.sobre&&contrast(t.color,t.sobre)<4.5)M.push(`no se lee: «${t.s}»`);
    if(!t.sobre&&!piezas.some(p=>p.tipo==='velo'&&p.textos.includes(t.color)&&c.y>=p.y+(p.desde==='abajo'?p.h-p.lleno:0)-2&&c.y+c.h<=p.y+(p.desde==='abajo'?p.h:p.lleno)+2))M.push(`sobre la foto y sin velo: «${t.s}»`)}
  const C=[...T.map(t=>({n:t.s,...caja(t)})),...piezas.filter(p=>p.tipo==='logo').map(p=>({n:'logotipo',x:p.x,y:p.y,w:p.w,h:p.h}))];
  for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],b=C[j];if(a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1)M.push(`se montan: «${a.n}» y «${b.n}»`)}
  return M;
}

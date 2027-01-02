/* F30 · las páginas del recuerdo, con Memory Maker. Solo entra lo que la persona ha dejado puesto: lo que quita no está en ninguna página ni en el archivo. */
import * as M from './labs/memory-maker/index.mjs';
const PAPEL='#f7f3ea',TINTA='#1d1b17',APAGADA='#565044',B=p=>new URL('./assets/biblioteca/'+p,import.meta.url).href;
const sans=(cuerpo,peso=400)=>({familia:'sistema',cuerpo,peso}),tit=cuerpo=>({familia:'titular',cuerpo});
const lienzo=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
/* se baja entera para poder exportar el lienzo, y se guarda reducida. null si no se puede */
export async function imagen(dir,lado=720){
  if(!dir)return null;let b;try{const r=await fetch(dir,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)return null;b=URL.createObjectURL(await r.blob());const i=new Image();i.src=b;await i.decode();
    const k=Math.min(1,lado/Math.min(i.naturalWidth,i.naturalHeight)),c=lienzo(Math.round(i.naturalWidth*k),Math.round(i.naturalHeight*k)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c}catch{return null}finally{if(b)URL.revokeObjectURL(b)}
}
export const fondos=async()=>{const [hoja,mantel]=await Promise.all([imagen(B('celebraciones/hoja.webp'),1100),imagen(B('momentos-horas-grupos/mantel-noche.webp'),1350)]);return {hoja,mantel}};
/* de cuatro en cuatro, sin dejar uno suelto al final si se puede repartir */
export function reparte(L,max=4){const n=Math.ceil(L.length/max),o=[];let i=0;for(let p=0;p<n;p++){const k=Math.ceil((L.length-i)/(n-p));o.push(L.slice(i,i+k));i+=k}return o}
const linea=(mide,s,l,max)=>{const r=M.cabe(s,{max,filas:1,desde:l.cuerpo,hasta:l.cuerpo,mide:(q,c)=>mide(q,{...l,cuerpo:c}).ancho});return r.L[0]||''};
const hoja=(F,f)=>[{tipo:'caja',x:0,y:0,w:F.w,h:F.h,color:PAPEL},{tipo:'imagen',img:f.hoja,x:0,y:0,w:F.w,h:F.h}];
const plato=(img,nombre,cx,cy,d,mide)=>[{tipo:'imagen',img,x:cx-d/2,y:cy-d/2,w:d,h:d,redonda:true,borde:Math.round(d*.045),color:'#efe8da',sombra:true},...(img?[]:[M.texto(mide,M.letras(nombre)[0].toUpperCase(),tit(Math.round(d*.42)),cx,cy+d*.15,TINTA,{alinea:'centro',sobre:'#efe8da'})])];

const portada=(d,f)=>({F,marca,mide})=>{
  const P=[{tipo:'caja',x:0,y:0,w:F.w,h:F.h,color:'#17120d'},{tipo:'imagen',img:f.mantel,x:0,y:0,w:F.w,h:F.h}],X=190,W=700,Y=150,H=F.h-300,c=F.w/2,max=W-110,o={alinea:'centro',sobre:PAPEL};
  P.push({tipo:'caja',x:X,y:Y,w:W,h:H,color:PAPEL,sombra:true},{tipo:'imagen',img:f.hoja,x:X,y:Y,w:W,h:H});
  let y=Y+70;const g=M.logo(marca,110,300);if(g){P.push({...g,x:c-g.w/2,y});y+=g.h+34}
  const n=M.cabe(marca.nombre,{max,filas:2,desde:42,hasta:30,mide:(s,k)=>mide(s,sans(k,600)).ancho});let b=M.bloque(mide,n.L,sans(n.cuerpo,600),c,y,TINTA,o);P.push(...b.piezas);
  const t=M.cabe(d.titulo,{max,filas:3,desde:104,hasta:60,mide:(s,k)=>mide(s,tit(k)).ancho});b=M.bloque(mide,t.L,tit(t.cuerpo),c,0,TINTA,o);
  const q=Y+H*.52-b.alto/2;b=M.bloque(mide,t.L,tit(t.cuerpo),c,q,TINTA,o);P.push(...b.piezas);
  let z=Y+H-70,dia=[];const fe=linea(mide,d.fecha,sans(34),max);if(fe){const r=mide(fe,sans(34));dia=[M.texto(mide,fe,sans(34),c,z-r.baja,APAGADA,o)];z-=r.sube+r.baja+30}
  if(d.nombre){const m=M.cabe(d.nombre,{max,filas:2,desde:46,hasta:32,mide:(s,k)=>mide(s,tit(k)).ancho}),a=M.bloque(mide,m.L,tit(m.cuerpo),c,0,TINTA,o).alto;P.push(...M.bloque(mide,m.L,tit(m.cuerpo),c,z-a,TINTA,o).piezas)}
  /* el día se coloca antes, pero se lee después del nombre */
  P.push(...dia);
  return P;
};
const platos=(L,d,f)=>({F,marca,mide})=>{
  const P=hoja(F,f),o={sobre:PAPEL},max=F.w-F.margen*2,cab=linea(mide,marca.nombre,sans(32,600),max),r=mide(cab,sans(32,600)),T=F.arriba+62,pie=L.some(x=>x.orienta&&x.img)?56:0,H=(F.h-F.abajo-pie-T),alto=Math.min(430,H/L.length),y0=T+(H-alto*L.length)/2;
  P.push(M.texto(mide,cab,sans(32,600),F.margen,F.arriba+r.sube,APAGADA,o));
  L.forEach((x,i)=>{const D=Math.min(alto-26,360),cy=y0+alto*(i+.5),izq=i%2===0,cx=izq?F.margen+D/2:F.w-F.margen-D/2,W=max-D-46,X=izq?F.margen+D+46:F.margen;
    P.push(...plato(x.img,x.name,cx,cy,D,mide));
    const n=M.cabe(x.name,{max:W,filas:3,desde:60,hasta:38,mide:(s,k)=>mide(s,tit(k)).ancho}),s=x.short?M.cabe(x.short,{max:W,filas:2,desde:32,hasta:30,mide:(q,k)=>mide(q,sans(k)).ancho}):{L:[],cuerpo:32};
    const a=M.bloque(mide,n.L,tit(n.cuerpo),X,0,TINTA,o).alto,b=s.L.length?M.bloque(mide,s.L,sans(s.cuerpo),X,0,APAGADA,{...o,aire:1.3}).alto+22:0,y=cy-(a+b)/2;
    P.push(...M.bloque(mide,n.L,tit(n.cuerpo),X,y,TINTA,o).piezas,...M.bloque(mide,s.L,sans(s.cuerpo),X,y+a+22,APAGADA,{...o,aire:1.3}).piezas)});
  if(pie){const s=linea(mide,d.orientativas,sans(28),max),m=mide(s,sans(28));P.push(M.texto(mide,s,sans(28),F.margen,F.h-F.abajo-m.baja,APAGADA,o))}
  return P;
};
/* la foto sale entera, sin recortar a nadie */
const final=(d,f)=>({F,mide,foto})=>{
  const P=hoja(F,f),o={sobre:PAPEL,alinea:'centro'},max=F.w-F.margen*2,c=F.w/2;
  const t=d.frase?M.cabe(d.frase,{max,filas:foto?4:9,desde:foto?52:78,hasta:foto?36:44,mide:(s,k)=>mide(s,tit(k)).ancho}):null,a=t?M.bloque(mide,t.L,tit(t.cuerpo),c,0,TINTA,{...o,aire:1.25}).alto:0;
  const H=F.h-F.arriba-F.abajo,g=t?60:0,k=foto?Math.min(max/foto.w,(H-a-g)/foto.h):0,w=foto?foto.w*k:0,h=foto?foto.h*k:0,y=F.arriba+(H-h-a-(foto?g:0))/2;
  if(foto)P.push({tipo:'caja',x:c-w/2,y,w,h,color:PAPEL,sombra:true},{tipo:'foto',x:c-w/2,y,w,h,luz:PAPEL,sombra:PAPEL});
  if(t)P.push(...M.bloque(mide,t.L,tit(t.cuerpo),c,y+h+(foto?g:0),TINTA,{...o,aire:1.25}).piezas);
  return P;
};
/* d = {titulo, nombre, fecha, frase, orientativas, platos:[{name,short,img,orienta}], foto} → [{que, c, foto}] */
export function paginas(d,{marca,fondos:f}){
  const P=[['portada',portada(d,f)],...reparte(d.platos).map(L=>['platos',platos(L,d,f)]),...(d.foto||d.frase?[['final',final(d,f),d.foto]]:[])];
  return P.map(([que,plantilla,foto=null])=>({que,foto,c:M.compon(plantilla,{formato:'mensaje',marca,foto})}));
}
export const pinta=(canvas,p,marca,ancho)=>{const k=ancho/1080;canvas.width=ancho;canvas.height=Math.round(1350*k);M.pinta(canvas.getContext('2d'),p.c,{marca,foto:p.foto,escala:k})};
export const archivos=async(P,marca,base)=>{const L=[];for(const [i,p] of P.entries())L.push(await M.exporta(p.c,{marca,foto:p.foto},M.nombreArchivo(base,marca.nombre,String(i+1))));return L};

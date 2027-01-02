/* Memory Maker · del plano al lienzo. Una plantilla devuelve una lista de piezas; aquí se pintan, y nada más.
   La vista previa y el archivo final usan estas mismas líneas, a distinto tamaño: lo que se ve es lo que sale. */
import {FORMATOS,limpia,tonos,trozo,velo} from './calculo.mjs';

const SISTEMA='system-ui,-apple-system,"Segoe UI",sans-serif';
const css=(l,marca)=>l.familia==='titular'?`${marca.letra.weight} ${l.cuerpo}px ${marca.familia}`:`${l.peso||500} ${l.cuerpo}px ${SISTEMA}`;
/* mide(texto, letra) → {ancho, sube, baja}: lo que ocupa la tinta, no la caja de la letra */
export function regla(marca){
  const x=document.createElement('canvas').getContext('2d'),visto=new Map();
  return (s,l)=>{const f=css(l,marca),k=f+'\n'+s;let r=visto.get(k);if(!r){x.font=f;const m=x.measureText(s);r={ancho:Math.max(m.width,m.actualBoundingBoxRight+Math.max(0,m.actualBoundingBoxLeft)),sube:m.actualBoundingBoxAscent,baja:Math.max(0,m.actualBoundingBoxDescent)};if(visto.size>4000)visto.clear();visto.set(k,r)}return r};
}

/* plantilla({F, marca, textos, foto, mide}) → piezas. `foto` es {w, h} o null: una plantilla tiene que valer también sin foto */
export function compon(plantilla,{formato='historia',marca,textos={},foto=null,mide=regla(marca)}){
  const F=FORMATOS[formato];if(!F)throw RangeError('formato');
  const T=Object.fromEntries(Object.entries(textos).map(([k,v])=>[k,limpia(v)]));
  return {formato:F,piezas:plantilla({F,marca,textos:T,foto:foto&&{w:foto.w,h:foto.h},mide})};
}
/* el marco donde cae la foto: hace falta para encuadrarla */
export const marco=c=>c.piezas.find(p=>p.tipo==='foto')||null;

export function pinta(x,{formato:F,piezas},{marca,foto=null,recorte=null,escala=1}){
  x.save();x.setTransform(escala,0,0,escala,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const sitio=piezas.find(p=>p.tipo==='foto'),t=foto&&sitio?trozo(foto,recorte,sitio.w,sitio.h):null;
  for(const p of piezas){
    if(p.tipo==='caja'){if(p.sombra){x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=40*escala;x.shadowOffsetY=16*escala}x.fillStyle=p.color;x.fillRect(p.x,p.y,p.w,p.h);if(p.sombra)x.restore()}
    /* una imagen que no es la foto de la persona: un plato, un papel. Cubre su sitio; con `redonda`, en círculo y con su borde */
    else if(p.tipo==='imagen'){
      const r=p.w/2,aro=q=>{x.beginPath();x.arc(p.x+r,p.y+r,q,0,Math.PI*2)};
      if(p.redonda){x.save();if(p.sombra){x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=28*escala;x.shadowOffsetY=12*escala}x.fillStyle=p.color;aro(r);x.fill();x.restore()}
      if(p.img){const b=p.borde||0,w=p.w-b*2,h=p.h-b*2,k=Math.max(w/p.img.width,h/p.img.height);x.save();if(p.redonda)aro(r-b);else{x.beginPath();x.rect(p.x,p.y,p.w,p.h)}x.clip();x.drawImage(p.img,p.x+p.w/2-p.img.width*k/2,p.y+p.h/2-p.img.height*k/2,p.img.width*k,p.img.height*k);x.restore()}
    }
    else if(p.tipo==='foto'){
      if(t)x.drawImage(foto.lienzo,t.x,t.y,t.w,t.h,p.x,p.y,p.w,p.h);
      else{const g=x.createRadialGradient(p.x+p.w*.5,p.y+p.h*.42,20,p.x+p.w*.5,p.y+p.h*.42,Math.max(p.w,p.h)*.72);g.addColorStop(0,p.luz);g.addColorStop(1,p.sombra);x.fillStyle=g;x.fillRect(p.x,p.y,p.w,p.h)}
    }else if(p.tipo==='velo'){
      const arriba=p.desde==='arriba',y=arriba?p.y:p.y+p.h-p.lleno;
      /* lo que hay de foto justo debajo del texto */
      const a=t?velo(tonos(foto.mini,foto,{x:t.x+(p.x-sitio.x)/t.k,y:t.y+(y-sitio.y)/t.k,w:p.w/t.k,h:p.lleno/t.k}),p.color,p.textos,p.min):velo({oscuro:sitio.sombra,claro:sitio.luz},p.color,p.textos,p.min,0);
      const g=x.createLinearGradient(0,p.y,0,p.y+p.h),q=p.lleno/p.h,c=v=>p.color+Math.round(v*255).toString(16).padStart(2,'0');
      for(const [d,v] of [[0,1],[q,1],[q+(1-q)*.3,.72],[q+(1-q)*.6,.32],[q+(1-q)*.85,.07],[1,0]])g.addColorStop(arriba?d:1-d,c(a*v));
      x.fillStyle=g;x.fillRect(p.x,p.y,p.w,p.h);
    }else if(p.tipo==='texto'){x.font=css(p.letra,marca);x.textBaseline='alphabetic';x.textAlign=p.alinea==='centro'?'center':p.alinea==='derecha'?'right':'left';x.fillStyle=p.color;x.fillText(p.s,p.x,p.y)}
    else if(p.tipo==='logo'&&marca.logo){x.fillStyle=marca.logo.placa;x.fillRect(p.x,p.y,p.w,p.h);x.drawImage(marca.logo.lienzo,p.x+p.aire,p.y+p.aire,p.w-p.aire*2,p.h-p.aire*2)}
  }
  x.restore();
}

/* ¿Hay algo pintado? Si el aparato pierde el motor gráfico, el lienzo se queda de un solo color y sin dar error.
   Una composición nuestra siempre lleva texto o foto: nunca es lisa. Se mira en una copia pequeña que no usa la gráfica */
export function pintado(c){
  if(!c.width||!c.height)return false;const m=Object.assign(document.createElement('canvas'),{width:48,height:48}),x=m.getContext('2d',{willReadFrequently:true});
  try{x.drawImage(c,0,0,48,48);const p=x.getImageData(0,0,48,48).data;for(let i=4;i<p.length;i++)if(Math.abs(p[i]-p[i%4])>3)return true;return false}finally{m.width=m.height=0}
}

/* ───────── ayudas para escribir plantillas ───────── */
export const texto=(mide,s,letra,x,y,color,mas={})=>({tipo:'texto',s,letra,x,y,color,...mide(s,letra),...mas});
/* unas líneas con la misma letra, de arriba abajo. y = dónde empieza la tinta de la primera */
export function bloque(mide,L,letra,x,y,color,{aire=1.08,...mas}={}){
  const P=[];let base=y+Math.max(0,...L.slice(0,1).map(s=>mide(s,letra).sube)),baja=0;
  for(const s of L){const p=texto(mide,s,letra,x,base,color,mas);if(P.length){const a=P.at(-1);p.y=base=Math.max(base,a.y+a.baja+p.sube+letra.cuerpo*.06)}P.push(p);baja=p.baja;base+=letra.cuerpo*aire}
  return {piezas:P,alto:P.length?P.at(-1).y+baja-y:0};
}
export function logo(marca,alto,ancho,aire=16){
  if(!marca.logo)return null;const k=Math.min((ancho-aire*2)/marca.logo.w,(alto-aire*2)/marca.logo.h);return {tipo:'logo',aire,w:Math.round(marca.logo.w*k+aire*2),h:Math.round(marca.logo.h*k+aire*2)};
}

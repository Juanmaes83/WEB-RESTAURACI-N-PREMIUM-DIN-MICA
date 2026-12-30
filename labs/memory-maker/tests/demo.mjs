/* Segunda plantilla, solo de ensayo: un retrato gastronómico (la idea de EX29). Demuestra que el motor sirve para otra pieza sin tocarlo.
   No es un producto: nadie la monta. */
import {bloque,texto} from '../dibujo.mjs';
import {cabe} from '../calculo.mjs';
export function retrato({F,marca,textos:T,mide}){
  const g=marca.clara,X=F.margen,W=F.w-X*2,s=c=>({familia:'titular',cuerpo:c}),c=cabe(T.perfil,{max:W,filas:2,desde:150,hasta:70,mide:(t,n)=>mide(t,s(n)).ancho}),B=bloque(mide,c.L,s(c.cuerpo),X,F.arriba,g.fg,{sobre:g.bg}),y=F.arriba+B.alto+48;
  const P=[{tipo:'caja',x:0,y:0,w:F.w,h:F.h,color:g.bg},...B.piezas];(T.rasgos||'').split(' · ').filter(Boolean).forEach((r,i)=>P.push(texto(mide,r,{familia:'texto',cuerpo:40,peso:600},X,y+40+i*64,g.mute,{sobre:g.bg})));
  P.push({tipo:'foto',x:X,y:y+230,w:W,h:F.h-F.abajo-y-230,luz:g.line,sombra:g.edge});return P;
}

/* EX13 · las tres portadas. Puro: reciben la marca, los textos y las medidas de la foto, y devuelven dónde va cada cosa.
   La cabecera es el nombre del restaurante con SU letra y SUS colores. Diseño propio: ninguna imita una revista conocida.
   textos = {titular, linea, quien, edicion, fecha}. Todos pueden venir vacíos menos `titular`. */
import {bloque,logo,texto} from '../memory-maker/dibujo.mjs';
import {cabe} from '../memory-maker/calculo.mjs';

const TIT=cuerpo=>({familia:'titular',cuerpo}),TXT=(cuerpo,peso=600)=>({familia:'texto',cuerpo,peso}),alta=F=>F.h>1600;
const ajusta=(mide,s,letra,o)=>cabe(s,{...o,mide:(t,c)=>mide(t,letra(c)).ancho});
/* el nombre, tan grande como quepa en una línea; si es muy largo, en dos */
function cabecera(mide,nombre,W,una,dos){
  const a=ajusta(mide,nombre,TIT,{max:W,filas:1,...una});if(a.L.length===1&&!a.recortado)return a;return ajusta(mide,nombre,TIT,{max:W,filas:2,...dos});
}
/* arriba del todo: qué edición es y de qué día */
function tira(mide,F,T,y,color,sobre){
  const l=TXT(29),P=[],mas=sobre?{sobre}:{};if(T.edicion)P.push(texto(mide,T.edicion,l,F.margen,0,color,mas));if(T.fecha)P.push(texto(mide,T.fecha,l,F.w-F.margen,0,color,{...mas,alinea:'derecha'}));
  const sube=Math.max(0,...P.map(p=>p.sube)),baja=Math.max(0,...P.map(p=>p.baja));for(const p of P)p.y=y+sube;return {piezas:P,alto:P.length?sube+baja:0};
}
/* quién sale en portada, sobre el color de la casa */
function ficha(mide,T,marca,x,y,max){
  const g=marca.oscura;if(!T.quien)return {piezas:[],alto:0,ancho:0};
  const c=ajusta(mide,T.quien,k=>TXT(k,700),{max:max-48,filas:1,desde:40,hasta:28}),t=texto(mide,c.L[0],TXT(c.cuerpo,700),x+24,0,g.onBrand,{sobre:g.brand}),alto=72;
  /* centrada por la altura de la letra y no por sus rabos, para que «Ana» y «Pepe» queden igual */
  t.y=y+Math.round(alto/2+c.cuerpo*.36);return {piezas:[{tipo:'caja',x,y,w:Math.ceil(t.ancho+48),h:alto,color:g.brand},t],alto,ancho:Math.ceil(t.ancho+48)};
}

/* La casa: la foto a sangre, el nombre arriba y el titular abajo */
export function casa({F,marca,textos:T,mide}){
  const g=marca.oscura,X=F.margen,W=F.w-X*2,P=[{tipo:'foto',x:0,y:0,w:F.w,h:F.h,luz:g.line,sombra:g.bg}];
  const t=tira(mide,F,T,F.arriba,g.fg),y0=F.arriba+t.alto+(t.alto?22:0),n=cabecera(mide,marca.nombre,W,{desde:alta(F)?300:230,hasta:112},{desde:alta(F)?168:132,hasta:64}),N=bloque(mide,n.L,TIT(n.cuerpo),F.w/2,y0+(t.alto?30:0),g.fg,{alinea:'centro'}),fin=y0+(t.alto?30:0)+N.alto;
  const S=logo(marca,104,240),B=F.h-F.abajo,l=ajusta(mide,T.linea,k=>TXT(k,500),{max:W-(S?S.w+36:0),filas:2,desde:42,hasta:34}),medida=bloque(mide,l.L,TXT(l.cuerpo,500),X,0,g.fg,{aire:1.3}).alto,fila=Math.max(medida,S?S.h:0);
  const LI=bloque(mide,l.L,TXT(l.cuerpo,500),X,B-medida,g.fg,{aire:1.3}),c=ajusta(mide,T.titular,TIT,{max:W,filas:3,desde:alta(F)?176:138,hasta:60}),altoT=bloque(mide,c.L,TIT(c.cuerpo),X,0,g.fg,{aire:.98}).alto,yT=B-fila-(fila?50:0)-altoT,TT=bloque(mide,c.L,TIT(c.cuerpo),X,yT,g.fg,{aire:.98});
  const Q=ficha(mide,T,marca,X,yT-34-72,W),alto=T.quien?yT-34-72:yT-44,arriba=fin+30,abajo=F.h-alto+30;
  P.push({tipo:'velo',desde:'arriba',x:0,y:0,w:F.w,lleno:arriba,h:arriba+190,color:g.bg,textos:[g.fg],min:4.8},{tipo:'velo',desde:'abajo',x:0,y:F.h-abajo-200,w:F.w,lleno:abajo,h:abajo+200,color:g.bg,textos:[g.fg],min:4.8});
  P.push(...t.piezas);if(t.alto)P.push({tipo:'caja',x:X,y:y0,w:W,h:3,color:g.fg});P.push(...N.piezas,...Q.piezas);if(!T.quien)P.push({tipo:'caja',x:X,y:yT-44,w:132,h:10,color:g.brandEdge});
  P.push(...TT.piezas,...LI.piezas);if(S)P.push({...S,x:F.w-X-S.w,y:B-S.h});return P;
}

/* El papel: todo respira en blanco y la foto va enmarcada */
export function papel({F,marca,textos:T,mide}){
  const g=marca.clara,X=F.margen,W=F.w-X*2,P=[{tipo:'caja',x:0,y:0,w:F.w,h:F.h,color:g.bg}],en={sobre:g.bg};
  const t=tira(mide,F,T,F.arriba,g.mute,g.bg),yN=F.arriba+t.alto+(t.alto?40:0),n=cabecera(mide,marca.nombre,W,{desde:alta(F)?236:176,hasta:100},{desde:alta(F)?140:104,hasta:60}),N=bloque(mide,n.L,TIT(n.cuerpo),F.w/2,yN,g.fg,{...en,alinea:'centro'}),yF=yN+N.alto+44,B=F.h-F.abajo;
  const l=ajusta(mide,T.linea,k=>TXT(k,500),{max:W*.86,filas:2,desde:38,hasta:32}),altoL=bloque(mide,l.L,TXT(l.cuerpo,500),0,0,g.mute,{aire:1.3}).alto,c=ajusta(mide,T.titular,TIT,{max:W,filas:alta(F)?3:2,desde:alta(F)?128:100,hasta:50}),altoT=bloque(mide,c.L,TIT(c.cuerpo),0,0,g.fg,{aire:1.02}).alto;
  const yL=B-altoL,yT=yL-(altoL?32:0)-altoT,h=yT-44-yF,S=logo(marca,104,240),Q=ficha(mide,T,marca,X,yF+h-72,W-(S?S.w+24:0));
  P.push({tipo:'foto',x:X,y:yF,w:W,h,luz:marca.oscura.line,sombra:marca.oscura.bg},...t.piezas,...N.piezas,...Q.piezas);if(S)P.push({...S,x:X+W-S.w,y:yF+h-S.h});
  P.push(...bloque(mide,c.L,TIT(c.cuerpo),F.w/2,yT,g.fg,{...en,alinea:'centro',aire:1.02}).piezas,...bloque(mide,l.L,TXT(l.cuerpo,500),F.w/2,yL,g.mute,{...en,alinea:'centro',aire:1.3}).piezas);return P;
}

/* El cartel: la foto limpia, y debajo el color de la casa con el titular enorme */
export function cartel({F,marca,textos:T,mide}){
  const g=marca.oscura,X=F.margen,W=F.w-X*2,B=F.h-F.abajo,en={sobre:g.brand},tinta=g.onBrand;let R;
  for(let tope=alta(F)?216:168;;tope-=8){
    const n=cabecera(mide,marca.nombre,W,{desde:92,hasta:60},{desde:64,hasta:46}),c=ajusta(mide,T.titular,TIT,{max:W,filas:3,desde:tope,hasta:Math.min(tope,60)}),l=ajusta(mide,T.linea,k=>TXT(k,500),{max:W,filas:2,desde:40,hasta:33}),P=[];
    let y=0;const pon=(b,aire)=>{for(const p of b.piezas)P.push(p);if(b.alto)y+=b.alto+aire};
    pon(bloque(mide,n.L,TIT(n.cuerpo),X,y,tinta,en),26);P.push({tipo:'caja',x:X,y,w:W,h:3,color:tinta});y+=3+24;pon(tira(mide,F,T,y,tinta,g.brand),44);pon(bloque(mide,c.L,TIT(c.cuerpo),X,y,tinta,{...en,aire:.98}),48);pon(bloque(mide,l.L,TXT(l.cuerpo,500),X,y,tinta,{...en,aire:1.3}),0);
    R={P,alto:T.linea?y:y-48};if(B-R.alto-52>=F.h*.44||tope<=68)break;
  }
  const yB=Math.round(B-R.alto-52),d=B-R.alto,S=logo(marca,104,240),q=marca.clara,Q=T.quien?ajusta(mide,T.quien,k=>TXT(k,700),{max:W-48-(S?S.w+24:0),filas:1,desde:40,hasta:28}):null,P=[{tipo:'foto',x:0,y:0,w:F.w,h:yB,luz:g.line,sombra:g.bg},{tipo:'caja',x:0,y:yB,w:F.w,h:F.h-yB,color:g.brand}];
  /* aquí el nombre va en papel: sobre el color de la casa se perdería contra el bloque */
  if(Q){const t=texto(mide,Q.L[0],TXT(Q.cuerpo,700),X+24,yB-72+Math.round(36+Q.cuerpo*.36),q.fg,{sobre:q.bg});P.push({tipo:'caja',x:X,y:yB-72,w:Math.ceil(t.ancho+48),h:72,color:q.bg},t)}
  if(S)P.push({...S,x:F.w-X-S.w,y:yB-S.h});P.push(...R.P.map(p=>({...p,y:p.y+d})));return P;
}

export const ESTILOS=Object.freeze([
  Object.freeze({id:'casa',es:'La casa',en:'The house',plantilla:casa}),
  Object.freeze({id:'papel',es:'El papel',en:'On paper',plantilla:papel}),
  Object.freeze({id:'cartel',es:'El cartel',en:'The poster',plantilla:cartel})
]);
/* titulares de partida. La persona puede cambiarlo todo */
export const TITULARES=Object.freeze([
  {es:'La noche es nuestra',en:'The night is ours',linea:{es:'Una mesa, buena gente y ninguna prisa',en:'One table, good people and no rush'}},
  {es:'Hoy celebramos',en:'Tonight we celebrate',linea:{es:'Lo demás puede esperar a mañana',en:'Everything else can wait until tomorrow'}},
  {es:'Nos quedamos al postre',en:'We stayed for dessert',linea:{es:'Crónica de una sobremesa muy larga',en:'The story of a very long evening'}},
  {es:'El plato era la excusa',en:'The food was our excuse',linea:{es:'Lo importante estaba alrededor de la mesa',en:'What mattered was around the table'}}
].map(Object.freeze));

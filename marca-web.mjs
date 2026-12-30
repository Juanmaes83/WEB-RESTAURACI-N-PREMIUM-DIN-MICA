/* C17 · la marca en la web y en la tienda del local. La web ya usaba sus colores; aquí se arreglan tres cosas:
   · la letra elegida llega a los titulares;
   · el texto de los botones con el color de la marca se mide: antes era siempre negro, y sobre un granate no se leía.
   · un logotipo oscuro sobre la cabecera oscura lleva detrás una placa clara.
   Solo se descarga si la publicación dice marca:true (o desde el Studio). Ver docs/TU-MARCA.md */
import {normalize,font,face,on,palette,seen} from './marca-datos.mjs';
const SOBRE='.sl-contacto a,.mobile-actions .reserve-open,.pill,.reserve-banner,.detail-reserve,.reserve-dialog form>button,.reserve-success span,.ord-bag-btn.has-items .ord-count,.ord-add,.xr-toggle,.tt-p-add,.tt-p-dish.is-primary';
const last=new Map(),logos=new Map();
/* ¿se ve el logotipo en la cabecera, que es oscura? Se mide una vez por logotipo; si la imagen no se deja leer, no se toca */
function placa(src,m,done){const k=src+m.ink;if(logos.has(k))return logos.get(k);logos.set(k,false);const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,40,40);if(seen(x.getImageData(0,0,40,40).data,palette(m,'oscuro').bg)===false){logos.set(k,true);done()}}catch{}};i.src=src;return false}
export function paint(doc=document,C=window.RestaurantStudioConfig){
  const l=C?.get?.('media.logo'),src=typeof l==='string'?l:l?.url||'',m=normalize(C?.get?.('brand')),f=font(m.font),own=f.family!=='Italiana',css=(own?face(f)+`:root{--serif:${f.stack}!important;--sobre-marca:${on(m.accent)}}`:`:root{--sobre-marca:${on(m.accent)}}`)+`:is(${SOBRE}){color:var(--sobre-marca)!important}`+(src&&placa(src,m,()=>paint(doc,C))?`.brand-visual img{background:${palette(m,'claro').bg};padding:4px 8px}`:'');
  if(last.get(doc)===css&&doc.getElementById('marca-web-css'))return;last.set(doc,css);
  let s=doc.getElementById('marca-web-css');if(!s){s=doc.createElement('style');s.id='marca-web-css';doc.head.append(s)}s.textContent=css;doc.documentElement.dataset.marcaWeb='ready';
}
paint();document.addEventListener('restaurant:config-applied',()=>paint());

/* Tu marca en todas partes (C17, 29/12/2026) · del nombre, el logotipo, los tres colores y la letra del local salen los colores de TODAS sus páginas, medidos.
   Puro: sin DOM. La medida es la de commerce/theme.mjs, la misma de la tienda. Ningún color que elija el dueño deja un texto ilegible: si no llega, se acerca a la tinta hasta que llega.
   Garantías: texto ≥ 7:1 · texto apagado, avisos y color de marca escrito ≥ 4.5:1 · texto sobre el botón ≥ 4.5:1 · bordes de casillas, botones y foco ≥ 3:1. El color de los botones es SIEMPRE el del dueño, sin tocar: si se confunde con el fondo, lleva un borde. Ver docs/TU-MARCA.md */
import {contrast,luminance} from './commerce/theme.mjs';
export {contrast,luminance};
/* el último número iguala tamaños: a la misma medida, «Caveat» y «Bebas Neue» se ven más pequeñas que las demás.
   la letra se guarda por su nombre en brand.fontDisplay, que ya existía. Todas OFL y servidas desde casa: el teléfono del cliente no pide nada a Google */
export const FONTS=Object.freeze([
  ['Italiana','La de siempre','Fina y elegante','italiana-400',400,'serif',108],
  ['Playfair Display','Clásica','De restaurante de toda la vida','playfair-display-600',600,'Georgia,serif',100],
  ['DM Serif Display','Con cuerpo','Se lee de lejos','dm-serif-display-400',400,'Georgia,serif',100],
  ['Fraunces','Cercana','De casa de comidas','fraunces-600',600,'Georgia,serif',100],
  ['Bebas Neue','Cartel','Alta y estrecha, de calle','bebas-neue-400',400,'"Arial Narrow",sans-serif',118],
  ['Caveat','A mano','Como en la pizarra','caveat-400',400,'cursive',128],
  ['system-ui','Sencilla','La del propio teléfono','',600,'sans-serif',100]
].map(([family,name,hint,file,weight,fallback,size])=>Object.freeze({family,name,hint,size,file:file?`assets/fuentes/${file}.woff2`:'',weight,stack:file?`"${family}",${fallback}`:'system-ui,-apple-system,"Segoe UI",sans-serif'})));
export const font=f=>FONTS.find(x=>x.family===f)||FONTS[0];
export const TONES=Object.freeze(['oscuro','claro']);
const HEX=/^#[0-9a-f]{6}$/i,hex=(v,d)=>HEX.test(String(v||''))?String(v).toLowerCase():d;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
export const mix=(a,b,t)=>{const B=rgb(b);return '#'+rgb(a).map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* acerca `color` a `meta` lo justo para que se lea sobre todos los `fondos` */
const until=(color,meta,fondos,min)=>{for(let i=0;i<=40;i++){const c=mix(color,meta,i/40);if(fondos.every(f=>contrast(c,f)>=min))return c}return meta};
/* negro suave o blanco; en la franja media, donde ninguno de los dos llega, negro puro (siempre ≥ 4.58) */
export const on=c=>['#111111','#ffffff'].filter(t=>contrast(c,t)>=4.5).sort((a,b)=>contrast(c,b)-contrast(c,a))[0]||'#000000';
export const DEFAULTS=Object.freeze({accent:'#d8ff4f',ink:'#080807',paper:'#ece6da'});
export function normalize(b={},kit={}){
  b=b&&typeof b==='object'?b:{};kit=kit&&typeof kit==='object'?kit:{};
  return {name:String(b.name||b.logoText||'').trim().slice(0,60),accent:hex(b.accent,DEFAULTS.accent),ink:hex(b.ink,DEFAULTS.ink),paper:hex(b.paper,DEFAULTS.paper),font:font(b.fontDisplay).family,tone:TONES.includes(kit.tone)?kit.tone:'oscuro'};
}
export function palette(m,tone=m.tone){
  const light=tone==='claro',far=light?'#ffffff':'#000000',near=light?'#000000':'#ffffff';
  /* un «fondo oscuro» que no es oscuro, o un «papel» que no es claro, se corrige: encima tiene que caber un texto a 7:1 y otro apagado */
  const bg=until(light?m.paper:m.ink,far,[near],12),field=mix(bg,near,light?.05:.07),both=[bg,field];
  const fg=until(light?m.ink:m.paper,near,both,9),mute=until(mix(fg,bg,.36),fg,both,4.7),edge=until(mix(bg,fg,.3),fg,both,3.1);
  const brand=m.accent,brandEdge=until(brand,fg,[bg],3.1),brandText=until(m.accent,fg,both,4.6);
  const state=c=>until(c,fg,both,4.6);
  return {tone,bg,fg,mute,line:mix(bg,fg,.18),edge,field,brand,brandEdge,onBrand:on(brand),brandText,focus:until(m.accent,fg,both,3.1),ok:state(light?'#2f7d3b':'#7bd88f'),bad:state(light?'#b3261e':'#ff8a7a'),warn:state(light?'#8a5a00':'#ffd27a')};
}
/* ¿se ve este logotipo sobre este fondo? `px` son sus puntos (RGBA). null si está vacío */
export function seen(px,bg){let n=0,ok=0;for(let i=0;i<px.length;i+=4){if(px[i+3]<128)continue;n++;if(contrast('#'+[px[i],px[i+1],px[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''),bg)>=2.2)ok++}return n?ok/n>=.45:null}
/* lo que se le dice al dueño: si su color se ha tenido que aclarar u oscurecer, y dónde */
export const touched=(m,p=palette(m))=>({border:p.brandEdge!==m.accent,text:p.brandText!==m.accent,background:p.bg!==(p.tone==='claro'?m.paper:m.ink)});
export const face=(f,base='')=>f.file?`@font-face{font-family:"${f.family}";font-weight:${f.weight};font-display:swap;size-adjust:${f.size}%;src:url("${base}${f.file}") format("woff2")}`:'';

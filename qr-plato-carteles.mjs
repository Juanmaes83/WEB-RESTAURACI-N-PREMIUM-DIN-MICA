/* C43 · Los carteles de los platos: la dirección que llevan y la hoja A4 para imprimir. Sin red ni sesión.
   El papel no lleva precio: así no hay que reimprimir cuando cambia. El código va siempre en negro sobre blanco, que es como lo leen todos los teléfonos. */
import {normalize,palette,font,face} from './marca-datos.mjs';
/* fija para siempre: el local y el plato. Cambiar nombre, foto o precio no la toca */
export function platoUrl(origin,projectId,id){const u=new URL('/plato.html',origin);u.searchParams.set('r',projectId);u.searchParams.set('p',id);return u.toString()}
export const FORMATOS=Object.freeze({mesa:Object.freeze({por:4,w:105,h:148.5}),barra:Object.freeze({por:8,w:105,h:74.25})});
/* ¿plato recortado o foto entera? Se mira si las esquinas son transparentes */
export async function recorte(src){
  try{const i=new Image();if(!/^(blob|data):/.test(src)&&new URL(src,location.href).origin!==location.origin)i.crossOrigin='anonymous';i.src=src;await i.decode();const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,24,24);
    return [[0,0],[23,0],[0,23],[23,23]].filter(([X,Y])=>x.getImageData(X,Y,1,1).data[3]<40).length>=3}catch{return false}
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function qrSvg(qrcode,text){const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})}
/* cuanto más largo el nombre, más pequeña la letra: el nombre entero siempre cabe */
const talla=(s,f)=>{const n=[...s].length,w=Math.max(...s.split(/\s+/).map(x=>[...x].length)),t=f==='mesa'?[[14,13],[24,11.5],[40,9],[70,6.4],[999,4.4]]:[[14,9],[24,8],[40,6.4],[70,4.8],[999,3.2]],ancho=f==='mesa'?86:52;return Math.min(t.find(([m])=>n<=m)[1],ancho/(w*.6))};
export function css(marca,base=''){const m=normalize(marca),g=palette(m,'claro'),f=font(m.font);return `${face(f,base)}
.ct{position:relative;box-sizing:border-box;overflow:hidden;background:${g.bg};color:${g.fg};font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.2;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ct *{box-sizing:border-box;margin:0;padding:0}.ct b,.ct .n{font-family:${f.stack};font-weight:${f.weight}}.ct .q{background:#fff}.ct .q svg{display:block;width:100%;height:100%}
.ct .l{color:${g.mute}}.ct .i{position:absolute;overflow:hidden;background:${g.brand}}.ct .i img{position:absolute;display:block}
.ct .i[data-m=foto] img{inset:0;width:100%;height:100%;object-fit:cover}
.ct-mesa{width:105mm;height:148.5mm}.ct-mesa .i{inset:0 0 auto;height:72mm}.ct-mesa .i[data-m=nada]{height:9mm}.ct-mesa .i[data-m=plato]{height:52mm;overflow:visible}.ct-mesa .i[data-m=plato] img{width:92mm;height:92mm;object-fit:contain;left:26mm;top:-23mm;filter:drop-shadow(0 3mm 4mm rgba(0,0,0,.35))}
.ct-mesa .n{position:absolute;left:8mm;right:8mm;bottom:51mm;line-height:.98;overflow-wrap:anywhere}.ct-mesa .q{position:absolute;left:8mm;bottom:9mm;width:37mm;height:37mm;padding:1mm}.ct-mesa .t{position:absolute;left:50mm;right:8mm;bottom:9mm;height:37mm;display:flex;flex-direction:column;justify-content:space-between;font-size:3.9mm}.ct-mesa .t b{font-size:5.2mm;line-height:1.1;overflow-wrap:anywhere}
.ct-barra{width:105mm;height:74.25mm}.ct-barra .i{inset:0 auto 0 0;width:9mm}.ct-barra .i[data-m=foto]{width:38mm}.ct-barra .i[data-m=plato]{width:22mm;overflow:visible}.ct-barra .i[data-m=plato] img{width:56mm;height:56mm;object-fit:contain;left:-19mm;top:9mm;filter:drop-shadow(0 2mm 3mm rgba(0,0,0,.35))}
.ct-barra .n{position:absolute;left:44mm;right:6mm;top:7mm;line-height:1;overflow-wrap:anywhere}.ct-barra .i[data-m=nada]~.n{left:16mm}.ct-barra .q{position:absolute;right:6mm;bottom:6mm;width:30mm;height:30mm;padding:1mm}.ct-barra .t{position:absolute;left:44mm;right:39mm;bottom:6mm;height:30mm;display:flex;flex-direction:column;justify-content:flex-end;gap:1.5mm;font-size:3.2mm}.ct-barra .i[data-m=nada]~.t{left:16mm}.ct-barra .t b{display:none}`}
/* p: {name, src, modo:'plato'|'foto'|'nada', svg} */
export const cartel=(p,formato,marca)=>{const m=normalize(marca);return `<article class="ct ct-${formato}"><div class="i" data-m="${p.src?p.modo:'nada'}">${p.src?`<img alt="" src="${esc(p.src)}">`:''}</div><p class="n" style="font-size:${talla(p.name,formato).toFixed(2)}mm">${esc(p.name)}</p><div class="q">${p.svg}</div><div class="t"><b>${esc(m.name)}</b><div><p>Escanea y mira cómo es</p><p class="l" lang="en">Scan to see this dish</p></div></div></article>`};
export function hoja(platos,formato,marca,{base='',t=x=>x,lang='es'}={}){
  const F=FORMATOS[formato],pg=[];for(let i=0;i<platos.length;i+=F.por)pg.push(platos.slice(i,i+F.por));
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t('Carteles de tus platos'))}</title><style>@page{size:A4 portrait;margin:0}*{box-sizing:border-box}html,body{margin:0}body{background:#ddd6c8;font:16px/1.4 system-ui,sans-serif;color:#1d1b17}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;padding:12px 20px;background:#fffdf8;border-bottom:1px solid #d9d1c3}.bar p{margin:0;max-width:64ch}.bar button{font:650 16px/1 system-ui,sans-serif;min-height:48px;padding:0 24px;border:0;border-radius:9px;background:#1d1b17;color:#fff;cursor:pointer}.bar button:focus-visible{outline:3px solid #1d4f91;outline-offset:2px}
.pg{width:210mm;height:297mm;margin:8mm auto;display:grid;grid-template-columns:repeat(2,105mm);grid-auto-rows:${F.h}mm;align-content:start;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.2);overflow:hidden}.pg .ct{outline:.2mm dashed rgba(120,120,120,.55);outline-offset:-.1mm}
@media print{body{background:#fff}.bar{display:none}.pg{margin:0;box-shadow:none;break-after:page}.pg:last-child{break-after:auto}}
${css(marca,base)}</style></head><body><header class="bar"><p>${esc(t('Imprime en A4, al 100 % y con los colores de fondo activados. Corta por la línea de puntos.'))}</p><button type="button" onclick="print()">${esc(t('Imprimir'))}</button></header>${pg.map(x=>`<section class="pg">${x.map(p=>cartel(p,formato,marca)).join('')}</section>`).join('')}</body></html>`;
}

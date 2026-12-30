/* La marca del local sobre los juegos (30/12/2026). Los juegos son de Codex y traen su escena; aquí se les pone encima el color, la letra y el papel de la casa.
   No toca labs/: añade una hoja a la escena de cada uno. «La portada de tu noche» ya se viste sola. Siempre de noche: es una escena, y el texto se lee igual con cualquier marca. */
import {normalize,palette,mix,contrast,font,face,on} from './marca-datos.mjs';
/* el resplandor: todo el color de la casa que quepa sin que el texto deje de leerse */
const brillo=(p,c)=>{for(let t=.6;t>0;t-=.04){const g=mix(p.bg,c,t);if(contrast(p.fg,g)>=7&&contrast(p.brandText,g)>=4.6&&contrast(p.mute,g)>=4.6)return g}return p.field};
export function escenaDe(marca){
  const m=normalize(marca,{tone:marca?.tone});m.font=font(marca?.font||marca?.fontDisplay).family;const p=palette(m,'oscuro'),papel=palette(m,'claro'),f=font(m.font);
  return {p,papel,f,glow:brillo(p,p.brand),dorso:brillo(p,mix(p.brand,p.bg,.25))};
}
export function hoja(marca){
  const {p,papel,f,glow,dorso}=escenaDe(marca),tarjeta=`background:${papel.bg};color:${papel.fg}`;
  return `:host{--gold:${p.brandText};--paper:${p.fg};--line:${p.edge};--glow:${glow};--ink:${p.bg};--face:${f.stack}}
section{background:radial-gradient(ellipse at 50% 20%,${glow},transparent 68%),${p.bg}!important;color:${p.fg}}
h1,h2,main h1,.tarot figcaption,.message{font-family:${f.stack};font-weight:${f.weight};letter-spacing:0}
.brand{font:${f.weight} 20px/1.1 ${f.stack};letter-spacing:0;text-transform:none;color:${p.fg}}
p,small,.intro small,label{color:${p.mute}}nav button,.text{color:${p.fg}}
button:focus-visible,input:focus-visible,h1:focus-visible{outline:3px solid ${p.focus}!important;outline-offset:2px}
.primary,.primary:hover{background:${p.brand};color:${p.onBrand};box-shadow:inset 0 0 0 1px ${p.brandEdge}}
.modes button[aria-pressed=true]{background:${p.field};border-color:${p.brandEdge};color:${p.brandText}}
.choice,.choice:hover{background:${dorso};color:${p.fg};border-color:${p.edge}}.bar{background:${p.bg}f7}
figure,.tarot,.deck5 img,.deck5 span{${tarjeta};outline-color:${papel.brandEdge}}.spread svg{border-color:${p.edge}}
/* en el abanico, el nombre del plato entero: hasta tres líneas, y la foto cede el sitio */
.fan .tarot{justify-content:space-between}.fan .tarot img{flex:0 1 auto;min-height:0}.fan figcaption{flex:none;font-size:16px;line-height:1.1;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.tarot{outline-color:${papel.brandEdge};box-shadow:0 14px 28px #0008}.tarot:before,.tarot:after{color:${papel.brandText}}
.spread button{color:${p.fg};border-color:${p.brandEdge};outline-color:${p.edge};background:repeating-linear-gradient(45deg,#ffffff08 0 1px,transparent 1px 5px),${dorso};box-shadow:0 10px 22px #0006}
.spread button[aria-pressed=true]{background:${p.brand};color:${p.onBrand}}
.envelope{background:${papel.field};box-shadow:0 14px 35px #0008}.envelope:before{background:${papel.bg}}.envelope b{background:${p.brand};color:${p.onBrand};border-color:${p.brandEdge};outline-color:${p.brandEdge};box-shadow:0 2px 6px #0006}
input:not([type=checkbox]),textarea{background:${p.field};color:${p.fg};border-color:${p.edge}}
.board:not(ul){background:${p.field};border-color:${p.edge};color:${p.brandText}}.ticket{${tarjeta};outline-color:${papel.brandEdge}}.ticket small,.ticket strong{color:${papel.brandText}}
.seal{color:${p.brandText}}.seal span,td{border-color:${p.edge}}.lit,.lines button[aria-pressed=true]{background:${p.brand};color:${p.onBrand}}
ul.board{background:linear-gradient(90deg,transparent 49%,${p.brandEdge} 49% 50%,transparent 50%)}.board li{${tarjeta}}.board li:before{color:${papel.brandText}}
.resultado strong{color:${p.brandText};font-family:${f.stack};font-weight:${f.weight}}`;
}
/* la letra se declara en la página: dentro de una escena, @font-face no vale */
function letra(marca,doc){const {f}=escenaDe(marca);if(!f.file||doc.getElementById('ex-letra'))return;const s=doc.createElement('style');s.id='ex-letra';s.textContent=face(f,'/');doc.head.append(s)}
export function vestir(sitio,marca,doc=document,extra=''){
  const raiz=sitio.firstElementChild?.shadowRoot;if(!raiz||!marca)return;
  letra(marca,doc);const s=doc.createElement('style');s.dataset.marca='';s.textContent=hoja(marca)+extra;raiz.append(s);
}
/* la lista de juegos, en el tono que el local ha elegido para sus páginas */
export function vestirPagina(marca,doc=document){
  if(!marca)return;letra(marca,doc);const {f}=escenaDe(marca),p=palette(normalize({...marca,fontDisplay:marca.font},{tone:marca.tone})),r=doc.documentElement.style;
  for(const [k,v] of Object.entries({'--bg':p.bg,'--fg':p.fg,'--mute':p.mute,'--line':p.line,'--serif':f.stack,'--ex-peso':f.weight,'--ex-marca':p.brandText,'--ex-foco':p.focus,'--ex-borde':p.edge,'color-scheme':p.tone==='claro'?'light':'dark'}))r.setProperty(k,v);
}
export const barra=(marca,clara)=>{const {p,papel}=escenaDe(marca),x=clara?papel:p;return {'--barra':x.bg,'--barra-texto':x.fg}};

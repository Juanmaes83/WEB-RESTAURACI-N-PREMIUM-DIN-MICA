/* C17 · la marca del local en las páginas del cliente: reservar, espera, cuenta, opinión, seguimiento, mesa, sumiller, tu fiesta y la página de una acción.
   Pregunta marca-status. Dormida, sin publicar o con el servidor caído: no toca nada. Solo cambia colores, letra y cabecera; nunca un dato ni un botón. */
import {palette,font,face,normalize,seen} from './marca-datos.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,doc=document,root=doc.documentElement;
const PAGE=(location.pathname.match(/([a-z-]+)(?:\.html)?$/)||[])[1]||'';
/* el sumiller pasa sobre la foto de una bodega a oscuras: siempre en oscuro */
const DARK=new Set(['sumiller','sumiller-ensayo']);
const css=(p,f)=>`${face(f)}
:root{color-scheme:${p.tone==='claro'?'light':'dark'};--bg:${p.bg};--fg:${p.fg};--mute:${p.mute};--line:${p.line};--ok:${p.ok};--bad:${p.bad};--warn:${p.warn};--serif:${f.stack};--marca:${p.brandText};--studio-ink:${p.fg};--mk-field:${p.field};--mk-edge:${p.edge};--mk-btn:${p.brand};--mk-btn-edge:${p.brandEdge};--mk-on:${p.onBrand};--mk-focus:${p.focus};--mk-texto:${p.brandText}}
html{background:${p.bg}}
body{background:var(--bg);color:var(--fg)}
h1,h2,.big,.ref{font-family:var(--serif);font-weight:${f.weight}}
#marca-cab{display:flex;align-items:center;gap:14px;width:min(34rem,100%);margin:0 auto;padding:max(18px,env(safe-area-inset-top)) 1.25rem 14px;box-sizing:border-box}
#marca-cab::after{content:"";flex:1;height:3px;background:var(--mk-btn)}
#marca-cab span{font:${f.weight} 1.7rem/1.1 var(--serif);overflow-wrap:anywhere;min-width:0}
#marca-cab img{display:block;height:auto;width:auto;max-height:56px;max-width:min(200px,60vw);object-fit:contain}
#marca-cab img[data-placa]{padding:6px 10px;border-radius:4px}
:where(input:not([type=checkbox],[type=radio],[type=range]),textarea,select){background:var(--mk-field)!important;color:var(--fg)!important;border-color:var(--mk-edge)!important}
::placeholder{color:var(--mute);opacity:1}
#app .idiomas button,.cv-idioma .idiomas button{border-color:var(--mk-edge);color:var(--fg);background:transparent}#app .idiomas button[aria-pressed=true],.cv-idioma .idiomas button[aria-pressed=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
:where(input[type=checkbox],input[type=radio],input[type=range]){accent-color:var(--mk-btn-edge)}
:where(button,a,input,textarea,select,[tabindex]):focus-visible{outline:3px solid var(--mk-focus);outline-offset:2px}`;
/* lo propio de cada página: los colores que tenía escritos a mano. :where() para que las piezas de dentro (carné, sellos, caja) manden en lo suyo */
const BTN='background:var(--mk-btn);color:var(--mk-on);border-color:var(--mk-btn-edge)';
/* a 320 px, espera y opinión se salían unos píxeles: la columna se queda en el ancho de la pantalla */
const COMUN=`body{align-content:start;grid-template-columns:minmax(0,1fr)}form{grid-template-columns:minmax(0,1fr)}input,select,textarea{max-width:100%;min-width:0}.btn.primary{${BTN}}.slot span,.face{border-color:var(--mk-edge)}.slot input:checked+span{${BTN}}.slot input:focus-visible+span{outline-color:var(--mk-focus)}.face:has(input:checked){border-color:var(--mk-btn-edge);background:var(--mk-field);box-shadow:inset 0 0 0 1px var(--mk-btn-edge)}.face:has(input:focus-visible){outline-color:var(--mk-focus)}`;
const OWN={
  cuenta:`body{align-content:start}button,.btn{${BTN}}button.ghost{background:transparent;color:var(--fg);border-color:var(--fg)}button.danger{background:transparent;color:var(--bad);border-color:var(--bad)}[data-allergens=ask],.was{color:var(--warn)}`,
  seguimiento:`body{align-content:start}button{${BTN}}.honest{border-left-color:var(--warn)}ol.steps li::before{border-color:var(--mk-edge)}ol.steps li.done::before{background:var(--mk-btn);border-color:var(--mk-btn-edge)}`,
  'mesa-pedir':`.mp-si{background:var(--mk-btn);color:var(--mk-on);border-color:var(--mk-btn-edge)}`,
  recuerdo:`.rc-g button[aria-pressed=true] .rc-p{outline-color:var(--mk-btn-edge)}`,
  'cuenta-mesa':`.cc-op:has(:checked),.cc-q[aria-pressed=true]{background:var(--mk-btn);color:var(--mk-on);border-color:var(--mk-btn-edge)}`,
  mesa:`.call{background:var(--mk-btn);color:var(--mk-on);border:1px solid var(--mk-btn-edge)}.menu{border-color:var(--mk-edge)}.live{color:var(--bad)}#marca-cab{width:min(28rem,100%)}`,
  sumiller:`.sm-op[aria-pressed=true],.sm-b.lleno{background:var(--mk-btn);color:var(--mk-on)!important;border-color:var(--mk-btn-edge)}.sm-op[aria-pressed=true] small{color:inherit}.sm-quedan{color:var(--mk-texto)}.sm :focus-visible,.sm-aviso :focus-visible{outline-color:var(--mk-focus)}.sm-op,.sm-vino,.sm-resp button{background:var(--mk-field)}.sm-op,.sm-b,.sm-resp button{border-color:var(--mk-edge)}`,
  'tu-fiesta':`/* va encima de la foto de la sala: siempre blanco */.fi-aviso{color:#fff}.cb-fiesta{background:var(--bg);color:var(--fg)}.cb-fiesta :is(h1,h2,h3),.cb-fiesta .fi-gran{font-family:var(--serif);font-weight:inherit}:where(.cb-fiesta) .cb-main{${BTN}}.cb-fiesta .cb-bar .idiomas button{border-color:var(--mk-edge);color:var(--fg)}.cb-fiesta .cb-bar .idiomas button[aria-pressed=true]{background:var(--fg);color:var(--bg)}.cb-fiesta :is(.fi-sala,.fi-op span){border-color:var(--mk-edge)}.cb-fiesta .fi-op:has(input:checked) span{${BTN}}.cb-fiesta .fi-r{accent-color:var(--mk-btn-edge)}.cb-fiesta .fi-n{border-bottom-color:var(--mk-edge);background:none!important}.cb-fiesta :is(button,a,input,label):focus-visible,.cb-fiesta label:has(input:focus-visible){outline-color:var(--mk-focus)}#marca-cab{width:auto;max-width:none;padding-inline:16px}`
};
/* la página de una promoción, un sorteo o un concurso: todo lo suyo va con ids, así que se repite el mismo selector */
const AR=':is(#entry,#prize,#gallery,#invite,#game,#ask)';
OWN.accion=`#brand{display:none}body>header:not(#marca-cab){justify-content:flex-end;padding-block:4px 14px}#marca-cab{width:min(980px,100%);padding-inline:clamp(16px,5vw,52px)}button{border-color:var(--mk-edge)}:focus-visible{outline-color:var(--mk-focus)}
.hero{background:var(--mk-btn);color:var(--mk-on);border:1px solid var(--mk-btn-edge)}.hero svg{color:inherit;opacity:.3}.type{color:inherit}.status{background:var(--bg);color:var(--fg)}
.paper{background:var(--bg);color:var(--fg);border:1px solid var(--line);border-top:0}.dates{border-color:var(--line)}h1,h2,.photos figcaption{font-family:var(--serif)}.body section:first-child h2{color:var(--mk-texto)}.body section+section,#invite dl div{border-color:var(--line)}small,footer,#game small{color:var(--mute)}
${AR},#gallery:not([hidden]),#invite:not([hidden]),.dates+#invite:not([hidden]),#game:not([hidden]){background:var(--bg);color:var(--fg);border-color:var(--line)}
.body a,${AR} button,#prize .code{${BTN}}${AR} button{border:1px solid var(--mk-btn-edge)}${AR} .plain{background:transparent;color:var(--fg);border-color:var(--mk-edge)}#entry .pick{background:var(--mk-field);border-color:var(--mk-edge)}#entry .pick:focus-within{outline-color:var(--mk-focus)}#gallery .mine{background:var(--mk-field)}.photos strong{color:var(--ok)}.photos .favourite img{outline-color:var(--mk-btn-edge)}#game li{border-color:var(--mk-edge)}`;
OWN['sumiller-ensayo']=OWN.sumiller;
OWN.experiencias=`body{align-content:start}.ex-b{border-color:var(--mk-edge)}#app :focus-visible{outline-color:var(--mk-focus)}#marca-cab{width:min(66rem,100%)}`;
OWN.noches=OWN.experiencias;
/* un logotipo oscuro sobre fondo oscuro no se ve: se mide lo pintado y, si no destaca, lleva una placa del otro tono */
function plate(img,p,other){
  try{const c=doc.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,40,40);
    if(seen(x.getImageData(0,0,40,40).data,p.bg)===false){img.dataset.placa='1';img.style.background=other.bg}}catch{/* sin permiso para leer la imagen: se queda sin placa */}
}
function header(m,logo,p){
  if(DARK.has(PAGE))return;
  const old=doc.getElementById('marca-cab'),h=old||doc.createElement('header');h.id='marca-cab';
  const name=()=>{const s=doc.createElement('span');s.textContent=m.name;h.replaceChildren(s)};if(!logo&&!m.name)return old?.remove();
  if(logo){const load=cors=>{const i=new Image();if(cors)i.crossOrigin='anonymous';i.alt=m.name;i.onload=()=>{if(cors)plate(i,p,palette(m,p.tone==='claro'?'oscuro':'claro'));h.replaceChildren(i)};i.onerror=()=>cors?load(false):name();i.src=logo};name();load(true)}else name();
  if(!old){const back=doc.getElementById('volver-web');back?back.after(h):doc.body.prepend(h)}
}
export function apply(b){
  const m=normalize({...b,fontDisplay:b.font},{tone:b.tone}),p=palette(m,DARK.has(PAGE)?'oscuro':m.tone),f=font(m.font);
  let s=doc.getElementById('marca-css');if(!s){s=doc.createElement('style');s.id='marca-css'}
  s.textContent=css(p,f)+(OWN[PAGE]||COMUN);doc.head.append(s);
  let t=doc.querySelector('meta[name=theme-color]');if(!t){t=doc.createElement('meta');t.name='theme-color';doc.head.append(t)}t.content=p.bg;
  header(m,b.logo,p);root.dataset.marca='on';
}
async function start(){
  const r=new URLSearchParams(location.search).get('r')||'';if(!UUID.test(r))return;const K='food-studio.marca.'+r;let seen='';
  /* de una página a otra no se ve el cambio de color: se guarda en esta pestaña lo último que dijo el servidor */
  try{seen=sessionStorage.getItem(K)||'';if(seen)apply(JSON.parse(seen))}catch{}
  try{const q=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:r,action:'marca-status'})}),d=await q.json();
    if(!q.ok||d.ok!==true)return;
    if(d.enabled!==true||!d.brand){try{sessionStorage.removeItem(K)}catch{}if(seen){doc.getElementById('marca-css')?.remove();doc.getElementById('marca-cab')?.remove();delete root.dataset.marca}return}
    const now=JSON.stringify(d.brand);if(now!==seen)apply(d.brand);try{sessionStorage.setItem(K,now)}catch{}
  }catch{}
}
start();

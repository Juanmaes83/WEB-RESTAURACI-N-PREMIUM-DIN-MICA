// EX08 · El muro de fotos de un concurso, a pantalla completa y con la marca del local. La pieza es de Codex (labs/muro-fotos).
// Solo enseña las fotos que el local ya ha publicado. No vota, no guarda y no pide datos.
import {mount} from './labs/muro-fotos/index.mjs';
import {vestir,escenaDe} from './experiencias-marca.mjs';

// Pocas fotos: grandes y al centro. Muchas: un muro.
export function hojaMuro(marca,n){
  const {p,papel,f}=escenaDe(marca),ancho=n<4?360:n<7?340:270;
  return `section{padding-bottom:104px}main{max-width:1320px}main h1{text-wrap:balance;color:${p.fg}}
.wall{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(16px,2.6vw,40px);margin:clamp(24px,4vw,46px) 6px}
.print,.print:hover{display:grid;align-content:start;padding:10px 10px 16px;border:0;border-radius:4px;background:${papel.bg};color:${papel.fg};box-shadow:0 18px 38px #0008;font:${f.weight} 20px/1.2 ${f.stack};overflow-wrap:anywhere;transition:transform .3s ease}
.print img{aspect-ratio:4/3;object-fit:cover;margin-bottom:12px;background:${papel.field}}
.wall .print{width:min(calc(50% - 8px),${ancho}px);transform:rotate(-1.8deg)}.wall .print:nth-child(even){transform:rotate(1.5deg)}.wall .print:nth-child(3n){transform:rotate(-.7deg)}
.wall .print:hover,.wall .print:focus-visible{transform:scale(1.03)}
.single{display:grid;place-items:center;margin:28px 0 18px}.single .print{width:min(100%,900px,92svh);transform:none}.single .print img{height:auto;max-height:60svh;aspect-ratio:auto;object-fit:contain}.single .print span{font-size:26px}
main>.text{min-height:48px;padding:10px 24px;border:1px solid ${p.edge};border-radius:99px;font-weight:600}
@media(max-width:650px){.print,.print:hover{font-size:17px;padding:7px 7px 12px}${n%2&&n<8?'.wall .print:first-child{width:100%;font-size:22px}':''}}
@media(prefers-reduced-motion:reduce){.print{transition:none}.wall .print:hover,.wall .print:focus-visible{transform:none}}`;
}
const guardada=id=>{try{return JSON.parse(sessionStorage.getItem('food-studio.marca.'+id))}catch{return null}};
// Los enlaces de las fotos caducan a los cinco minutos: se guardan en el navegador mientras el muro está abierto.
async function traer(obras){
  const vale=[],cola=[...obras];
  await Promise.all(Array.from({length:4},async()=>{
    for(let o;(o=cola.shift());)try{
      const r=await fetch(o.url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)}),b=await r.blob();
      if(r.ok&&b.type.startsWith('image/'))vale.push({...o,src:URL.createObjectURL(b)});
    }catch{/* la que no llega no sale */}
  }));
  return obras.map(o=>vale.find(v=>v.id===o.id)).filter(Boolean);
}
export async function abrirMuro({obras,organizador,titulo,restaurantId,en,vuelta}){
  const fotos=await traer(obras);
  if(!fotos.length)throw Error('sin fotos');
  const caja=document.createElement('dialog'),sitio=document.createElement('div'),salir=document.createElement('button');
  caja.id='muro';
  salir.type='button';
  caja.append(sitio,salir);document.body.append(caja);
  const marca=guardada(restaurantId)||{name:organizador},{p}=escenaDe(marca);
  Object.assign(salir.style,{background:p.brand,color:p.onBrand,borderColor:p.brandEdge,outlineColor:p.focus});caja.style.background=p.bg;
  let fin;
  const limpiar=()=>{fin?.();caja.remove();document.documentElement.classList.remove('con-muro');fotos.forEach(f=>URL.revokeObjectURL(f.src));vuelta?.focus()};
  try{
    fin=mount(sitio,{lang:en?'en':'es',brand:marca.name||organizador,restaurantId,title:{es:titulo,en:titulo},menu:[],
      photos:fotos.map((o,i)=>({id:o.id,restaurantId,status:'approved',es:o.titulo,en:o.titulo,image:o.src,order:i}))});
    vestir(sitio,marca,document,hojaMuro(marca,fotos.length));
    // El idioma se cambia dentro de la escena: el botón de cerrar la sigue.
    const app=sitio.firstElementChild.shadowRoot.querySelector('section'),dice=()=>{const ingles=app.lang==='en';caja.lang=app.lang;salir.textContent=ingles?'Close the wall':'Cerrar el muro';caja.setAttribute('aria-label',(ingles?'Photo wall':'Muro de fotos')+' · '+titulo)};
    new MutationObserver(dice).observe(app,{attributes:true,attributeFilter:['lang']});dice();
  }catch(e){limpiar();throw e}
  salir.onclick=()=>caja.close();caja.onclose=limpiar;
  document.documentElement.classList.add('con-muro');caja.showModal();
}

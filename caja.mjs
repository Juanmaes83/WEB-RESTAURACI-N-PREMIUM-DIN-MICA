/* F3 · La caja que se abre (lote F, 28/12/2026, dormida con CAJA_TEST). La monta order-tracking.mjs en «Tu pedido».
   ask(local) → datos publicados del local, o null si duerme · create({brand,I}) → {node,set(pedido),state,destroy}
   El motor es el estado del pedido: cada estado tiene su tramo y la caja espera ahí. No hay temporizador que la abra. Ver docs/LA-CAJA-QUE-SE-ABRE.md */
import {plan,TOTAL} from './commerce/caja.mjs';
import {EN} from './caja-en.mjs';
const DIR='./assets/biblioteca/caja-pedido/',FPS=16,W=960,H=720;
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a))if(v!=null&&v!==false)n.setAttribute(k,v===true?'':v);n.append(...kids.filter(k=>k!=null));return n};
export const idiomas=()=>new Promise((ok,no)=>{const go=()=>{style();window.RestaurantIdiomas.add(EN);ok(window.RestaurantIdiomas)};if(window.RestaurantIdiomas)return go();const s=document.createElement('script');s.src='./dos-idiomas.js';s.onload=go;s.onerror=no;document.head.append(s)});
const CSS=`.cv-idioma .idiomas{margin:0 0 18px}.cv-idioma .idiomas button{border-color:#8d8678;color:#f4efe6;background:transparent}.cv-idioma .idiomas button[aria-pressed=true]{background:#f4efe6;color:#080807}
.cj{margin:1.1rem 0 0}.cj-mesa{position:relative;aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#24130a}.cj-mesa canvas{display:block;width:100%;height:100%;transition:filter .5s,opacity .5s}.cj p{margin:.7rem 0 0}.cj .note{margin-top:.2rem}
.cj[data-corte] canvas{filter:grayscale(1) brightness(.42)}@media (prefers-reduced-motion:reduce){.cj-mesa canvas{transition:none}}`;
const style=()=>{if(document.getElementById('cj-css'))return;const s=h('style',{id:'cj-css'});s.textContent=CSS;document.head.append(s)};
let letter=null,corners=null;
export function create({brand,I,onframe}){
  style();const t=I.t,calm=matchMedia('(prefers-reduced-motion: reduce)');
  const cv=h('canvas',{width:W,height:H,'aria-hidden':'true'}),x=cv.getContext('2d'),say=h('p',{'data-caja-dice':''}),note=h('p',{class:'note'}),node=h('section',{class:'cj','data-caja':'',hidden:true},h('div',{class:'cj-mesa'},cv),say,note);
  const pics=[],tag=h('canvas',{width:750,height:310});let O=null,P=null,at=0,shown=-1,raf=0,last=0,slow=0,dead=false,ready=false;
  corners??=fetch(DIR+'etiqueta.json').then(r=>r.json()).then(j=>j.esquinas).catch(()=>null);letter??=new Promise(ok=>document.head.append(Object.assign(h('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..700&display=swap'}),{onload:ok,onerror:ok}))).then(()=>document.fonts?.load('600 60px "Playfair Display"','Añ0')).catch(()=>{});
  let C=null;corners.then(c=>{C=c;paint(true)});letter.then(()=>{label();paint(true)});
  const pic=i=>pics[i]||=Object.assign(new Image(),{decoding:'async',src:`${DIR}${String(i).padStart(2,'0')}.webp`,onload:()=>{if(!dead&&Math.round(at)===i)paint(true);wake()},onerror(){this.bad=true;wake()}}),ok=i=>{const p=pic(i);return p.complete&&p.naturalWidth>0};
  function label(){
    if(!O)return;const g=tag.getContext('2d'),fit=(s,max,size,font,min)=>{do g.font=`600 ${size}px ${font}`;while(g.measureText(s).width>max&&(size-=2)>min);while(s.length>2&&g.measureText(s).width>max)s=s.slice(0,-2).trimEnd()+'…';return s};
    g.fillStyle='#fff';g.fillRect(0,0,750,310);g.fillStyle=brand.accent||'#7a1f2b';g.fillRect(0,0,26,310);g.fillStyle='#2a1c14';g.fillText(fit(brand.name||t('Tu pedido'),640,70,'"Playfair Display",Georgia,serif',34),70,112);
    g.fillStyle='#6b5748';g.font='500 34px system-ui,sans-serif';g.fillText(t('Pedido'),70,178);g.fillStyle='#2a1c14';g.fillText(fit(O.ref,640,84,'ui-monospace,Consolas,monospace',34),70,258);
  }
  function paint(force){
    const i=Math.round(at);if(dead||!O||(i===shown&&!force))return;let k=i;while(k>=0&&!(pics[k]?.complete&&pics[k].naturalWidth))k--;if(k<0)return;
    shown=i;ready=true;x.setTransform(1,0,0,1,0,0);x.drawImage(pics[k],0,0,W,H);const q=C?.[k];
    if(q){/* la etiqueta va pegada al cartón: sus esquinas salen del mismo render */const [ax,ay,bx,by,,,dx,dy]=q;x.globalCompositeOperation='multiply';x.setTransform((bx-ax)*W/750,(by-ay)*H/750,(dx-ax)*W/310,(dy-ay)*H/310,ax*W,ay*H);x.drawImage(tag,0,0);x.globalCompositeOperation='source-over'}
    node.dataset.fotograma=i;onframe?.(i);
  }
  function step(now){
    raf=0;if(dead||!P||P.cut)return;const gap=(now-(last||now-16))/1000;last=now;slow=gap>.25?slow+1:0;
    if(calm.matches||slow>2)at=P.to;
    else if(at<P.to){/* tiempo real, pero sin saltarse fotogramas que aún no han llegado */const next=Math.min(P.to,at+Math.min(gap,.5)*FPS*P.speed),n=Math.round(next);if(ok(n)||pics[n]?.bad)at=next;else{for(let i=Math.round(at)+1;i<=Math.min(P.to,n+10);i++)pic(i);last=0;return}}
    if(!ok(Math.round(at))&&!pics[Math.round(at)]?.bad)return;paint();
    if(at<P.to)wake();else{node.dataset.quieto='1';last=slow=0}
  }
  function wake(){if(!raf&&!dead&&P&&!P.cut&&!document.hidden)raf=requestAnimationFrame(step)}
  const SAY={received:'El restaurante ha recibido tu pedido.',accepted:'El restaurante ha aceptado tu pedido.',preparing:'Lo están preparando. La caja se abrirá cuando el restaurante avise de que está listo.',out_for_delivery:'Va de camino.',delivered:'Entregado. Que aproveche.',picked_up:'Recogido. Que aproveche.',cancelled:'El pedido se ha cancelado y la caja no se abrirá.'};
  function words(){say.textContent=t(O.status==='ready'?(O.mode==='delivery'?'Está listo para salir hacia tu casa.':'Está listo. Ya puedes pasar a por él.'):SAY[O.status]||'');note.textContent=t('La caja es una imagen de ambiente. Lo que has pedido está en la lista.')}
  function set(o){
    if(dead)return;const prev=O?.status??null,first=!O||O.ref!==o.ref;O=o;const p=plan(prev,o.status,at);if(first)label();
    if(!p||(p.cut&&!ready)){P=null;node.hidden=true;return}
    node.hidden=false;words();node.dataset.estado=o.status;
    if(p.cut){/* cancelado: la escena se corta donde esté y no vuelve */cancelAnimationFrame(raf);raf=0;P=p;node.dataset.corte='1';node.dataset.quieto='1';return}
    delete node.dataset.corte;if(prev===o.status&&P)return;
    P=p;at=p.from;/* si el pedido va más deprisa que la caja, la caja acelera: como mucho 3 s hasta abrirse */P.speed=Math.max(1,(p.to-p.from)/FPS/3);node.dataset.quieto='0';last=0;
    for(let i=Math.round(p.from);i<=Math.min(p.to,p.from+12);i++)pic(i);wake();
  }
  const off=I.onChange(()=>{if(O){label();words();paint(true)}}),vis=()=>{last=0;wake()};document.addEventListener('visibilitychange',vis);calm.addEventListener?.('change',wake);
  return {node,set,state:()=>({status:O?.status,at:Math.round(at),to:P?.to??null,cut:!!P?.cut,total:TOTAL,loaded:pics.filter(p=>p?.complete).length}),destroy(){dead=true;cancelAnimationFrame(raf);off();document.removeEventListener('visibilitychange',vis);node.remove()}};
}

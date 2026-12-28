/* F2 · El carné vivo (lote F, 28/12/2026, dormido con CARNE_TEST). Lo abren «Mi cuenta» (con puntos) y el alta por QR (con código).
   ask(local) → datos publicados del local, o null si duerme · mount(caja,{brand,name,club|code}) → {set,destroy,state}
   Es una vista: girarlo no canjea ni cambia nada, y no hace ninguna llamada. destroy() borra lo dibujado. Ver docs/CARNE-VIVO.md */
import {cardState,STUDS} from './commerce/carne.mjs';
import {create,W,H,enamel} from './carne-placa.mjs';
import {EN} from './carne-en.mjs';
const h=(tag,a={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a)){if(v==null||v===false)continue;if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v===true?'':v)}for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);return n};
export const idiomas=()=>new Promise((ok,no)=>{const go=()=>{style();window.RestaurantIdiomas.add(EN);ok(window.RestaurantIdiomas)};if(window.RestaurantIdiomas)return go();const s=document.createElement('script');s.src='./dos-idiomas.js';s.onload=go;s.onerror=no;document.head.append(s)});
export const ask=(rid,fetchImpl=fetch)=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'carne-status'})}).then(r=>r.json()).then(r=>r?.enabled===true?{name:r.name||'',accent:r.accent||null}:null).catch(()=>null);
const CSS=`.cv-idioma .idiomas{margin:0 0 18px}.cv-idioma .idiomas button{border-color:#8d8678;color:#f4efe6}.cv-idioma .idiomas button[aria-pressed=true]{background:#f4efe6;color:#080807}.cv{margin:6px 0 8px;text-align:left}.cv p{margin:0}.cv-mesa{position:relative;aspect-ratio:1.36;border-radius:14px;overflow:hidden;background:#1a0f08 url(./assets/momentos/mesa.webp) center/cover;isolation:isolate}.cv-mesa::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(90% 90% at 30% 20%,#0000 30%,#0009 100%)}
.cv-som{position:absolute;z-index:-1;left:12%;right:12%;top:27%;bottom:17%;border-radius:22px;background:#000;opacity:.62;filter:blur(16px);transform:translate(calc(8px + var(--sx,0px)),16px) scaleX(var(--sw,1))}.cv-caja{position:absolute;inset:0}.cv-caja canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}.cv-caja canvas:active{cursor:grabbing}
.cv-pie{display:flex;gap:12px;justify-content:space-between;align-items:center;margin-top:12px}.cv-pie p{color:inherit;font-size:1rem;line-height:1.45}.cv-pie small{display:block;opacity:.75;font-size:.88rem}.cv button{flex:none;font:inherit;font-weight:600;min-height:44px;padding:.5rem 1.05rem;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}.cv button:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}
.cv-voz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.cv-plano{position:absolute;inset:14% 10%;border-radius:18px;border:2px solid #d9b26a;background:var(--ink,#2a0a12);color:#f1d79c;padding:18px 20px;display:flex;flex-direction:column;justify-content:space-between;font-family:"Playfair Display",Georgia,serif;font-size:19px;overflow:hidden}.cv-plano b{font-weight:400;font-size:30px}`;
const style=()=>{if(document.getElementById('cv-css'))return;const s=h('style',{id:'cv-css'});s.textContent=CSS;document.head.append(s)};
const SERIF='"Playfair Display",Georgia,serif';
let letter=null;
export function mount(host,{brand,name='',club=null,code=null,I,now=()=>Date.now()}){
  style();letter??=new Promise(ok=>document.head.append(h('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..700&display=swap',onload:ok,onerror:ok}))).then(()=>Promise.all([400,600].map(w=>document.fonts.load(w+' 90px "Playfair Display"','Añ0'))));
  const t=I.t,loc=()=>I.lang()==='en'?'en-GB':'es-ES',money=m=>(m/100).toLocaleString(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:m%100?2:0}),day=a=>new Date(a).toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'});
  const box=h('section',{class:'cv','data-carne':'','aria-labelledby':'cv-t'}),voz=h('div',{class:'cv-voz'},h('h2',{id:'cv-t'})),caja=h('div',{class:'cv-caja'}),say=h('p'),b=h('button',{type:'button'}),mesa=h('div',{class:'cv-mesa'},h('div',{class:'cv-som','aria-hidden':'true'}),caja);
  let S=null,dead=false,timer=0,flat=false,placa=null;box.append(voz,mesa,h('div',{class:'cv-pie'},say,b));host.replaceChildren(box);
  const canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);return [c,x]};
  function put(x,s,X,Y,size,{max=W-220,al='left',min=54,font=SERIF,sp='0px'}={}){x.fillStyle='#f00';x.textAlign=al;try{x.letterSpacing=sp}catch{}do{x.font=`${size>150?400:600} ${size}px ${font}`}while(x.measureText(s).width>max&&(size-=2)>min);if(x.measureText(s).width>max){while(s&&x.measureText(s+'…').width>max)s=s.slice(0,-1);s=s.trimEnd()+'…'}x.fillText(s,X,Y);return x.measureText(s).width}
  const rim=x=>{x.strokeStyle='#f00';x.lineWidth=7;x.beginPath();x.roundRect(46,46,W-92,H-92,76);x.stroke()};
  const backLines=()=>code?[t('Tu código vive en este móvil'),t('Los puntos van en «Mi cuenta»')]:[t('1 € = 1 punto'),t('{n} puntos = {v}',{n:S.block,v:money(S.worth)}),S.next?t('{n} caducan el {d}',{n:S.next.points,d:day(S.next.at)}):t('Caducan a los 12 meses')];
  function faces(){
    const [f,x]=canvas();rim(x);put(x,brand.name||t('Club'),108,206,100);
    if(code)put(x,code,108,560,128,{sp:'4px',min:70});
    else{const w=put(x,I.number(S.points),104,574,270,{max:700,min:120});put(x,S.points===1?t('punto'):t('puntos'),104+w+34,574,70,{max:360});
      for(let i=0;i<STUDS;i++){const X=W-124-(4-i%5)*74,Y=i<5?690:764;x.beginPath();x.arc(X,Y,25,0,7);if(i<S.studs){x.fillStyle='#f00';x.fill()}else{x.fillStyle='#0f0';x.fill();x.beginPath();x.arc(X,Y,27,0,7);x.strokeStyle='#a00';x.lineWidth=5;x.stroke()}}}
    put(x,name||t('Socio'),108,776,66,{max:code?W-220:700});
    const [k,y]=canvas();rim(y);backLines().forEach((s,i)=>put(y,s,W/2,(code?380:300)+i*132,82,{al:'center'}));put(y,code?brand.name||t('Club'):t('Girarlo no gasta puntos'),W/2,H-124,58,{al:'center',min:44});
    return [f,k];
  }
  const back=()=>placa?.state().back||false,label=()=>{b.textContent=back()?t('Ver la cara'):t('Ver el reverso')};
  function words(){
    voz.firstChild.textContent=t('Tu carné');voz.replaceChildren(voz.firstChild,h('p',{},code?t('Carné de {n}. Código {c}.',{n:brand.name,c:code}):t('Carné de {n}. {p} puntos.',{n:brand.name,p:S.points})),h('p',{},t('Reverso: {t}',{t:backLines().join('. ')})));
    say.replaceChildren(...(code?[name||t('Socio')]:[S.rewards?t('Tienes {v} de descuento en puntos.',{v:money(S.valueMinor)}):S.toGo===1?t('Te falta 1 punto para {v} de descuento.',{v:money(S.worth)}):t('Te faltan {n} puntos para {v} de descuento.',{n:S.toGo,v:money(S.worth)}),S.next?h('small',{},t('{n} puntos caducan el {d}.',{n:S.next.points,d:day(S.next.at)})):null].filter(Boolean)));label();
    if(flat){const p=h('div',{class:'cv-plano','aria-hidden':'true',style:`--ink:rgb(${enamel(brand.accent).map(v=>Math.round(255*v**(1/2.2)))})`},...(back()?backLines().map(s=>h('span',{},s)):[h('span',{},brand.name),h('b',{},code||S.points+' '+t('puntos')),h('span',{},name||t('Socio'))]));caja.replaceChildren(p)}
  }
  function paint(){
    if(dead)return;S=cardState(club,now());box.dataset.premio=S.rewards&&!code?'1':'0';words();if(!flat)placa.draw(...faces());placa.shine(!code&&S.rewards>0);
    /* si unos puntos caducan con la página abierta, el carné se entera a su hora */
    clearTimeout(timer);if(S.next&&!code)timer=setTimeout(paint,Math.min(2e9,Math.max(500,S.next.at-now()+50)));
  }
  const open=()=>{placa=create(caja,{accent:brand.accent});placa.onflip=()=>words();placa.onlost=()=>{const was=back();placa.destroy();plain(was)}};
  const plain=was=>{flat=true;let k=was,on=false;placa={draw(){},shine:v=>{on=v},flip:()=>{k=!k;words()},state:()=>({back:k,shine:on,still:true}),destroy(){}};paint()};
  open();b.onclick=()=>placa.flip();const off=I.onChange(()=>paint());paint();placa.ready.then(ok=>{if(!dead&&!ok)plain(false)});
  letter.then(()=>paint(),()=>{});
  return {set(o){if('club' in o)club=o.club;if('name' in o)name=o.name;paint()},state:()=>({...placa.state(),points:code?null:S.points,rewards:S.rewards,flat}),destroy(){dead=true;clearTimeout(timer);off();placa.destroy();box.remove()}};
}

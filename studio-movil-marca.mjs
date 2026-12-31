/* C44 · la marca del local en el Studio del móvil: su letra, sus páginas en oscuro o en claro, cómo quedan y el manual A4.
   Usa las mismas cuentas y el mismo manual que el ordenador (marca-datos.mjs, manual-marca.mjs). Solo se descarga con MARCA_TEST. Ver docs/TU-MARCA.md */
import {FONTS,normalize,palette,font,face,touched,seen} from './marca-datos.mjs';
import {manualHtml} from './manual-marca.mjs';
export function brandViews({h,edit,draw,P,logoUrl,toast}){
  document.head.append(h('style',{},FONTS.map(f=>face(f)).join('')));
  const now=()=>normalize(P().brand,P().modules?.brandKit),abs=u=>{try{return new URL(u,location.href).href}catch{return ''}};
  /* ¿se ve el logotipo sobre cada fondo? Se mide una vez por logotipo y colores */
  let done='',ok={},url='';
  function look(){const u=logoUrl(),k=JSON.stringify([u,now()]);if(!u||k===done)return;done=k;ok={};const i=new Image();i.crossOrigin='anonymous';
    i.onload=()=>{if(k!==done)return;try{const c=h('canvas',{width:40,height:40}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,40,40);const d=x.getImageData(0,0,40,40).data;for(const t of ['oscuro','claro'])ok[t]=seen(d,palette(now(),t).bg);if(Object.values(ok).includes(false)&&document.documentElement.dataset.pantalla==='marca')draw(false)}catch{}};i.src=u}
  function manual(){const m=now();if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(new Blob([manualHtml(m,{logo:logoUrl()?abs(logoUrl()):'',seen:ok,lang:'es',base:new URL('./',location.href).href,date:new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})})],{type:'text/html;charset=utf-8'}));
    if(!window.open(url,'_blank'))toast('El móvil no ha dejado abrir otra pestaña. Permite las ventanas y vuelve a pulsar.')}
  function sample(m,p,f){
    const T=`font-family:${f.stack};font-weight:${f.weight}`,logo=logoUrl(),plate=ok[m.tone]===false?`background:${palette(m,m.tone==='claro'?'oscuro':'claro').bg};padding:4px 8px`:null;
    const head=()=>h('div',{class:'sm-mk-c'},logo?h('img',{src:logo,alt:'',style:plate}):h('span',{style:T},m.name||'Tu local')),d=(c,t)=>h('div',{class:c},t),tit=t=>h('strong',{style:T},t);
    const page=(...k)=>h('div',{class:'sm-mk-p',style:`background:${p.bg};color:${p.fg};--mb:${p.brand};--me:${p.brandEdge};--mo:${p.onBrand};--mm:${p.mute};--md:${p.field};--mg:${p.edge}`},head(),...k);
    return h('div',{class:'sm-mk-v','aria-hidden':'true'},page(tit('Reservar mesa'),d('m','Día'),d('f','Viernes 14'),d('b','Pedir mesa')),page(tit('Tu mesa'),d('g','Ver la carta'),d('b','Llamar al camarero'),d('b','Pedir la cuenta')),page(tit('Tu cuenta'),d('m','Llevas 236 puntos'),d('b','Repetir mi pedido'),d('g','Cerrar sesión')));
  }
  return ()=>{
    look();const m=now(),p=palette(m),f=font(m.font),x=touched(m,p),say=(t,c)=>h('p',{class:'sm-mk-a'},c?h('i',{style:`background:${c}`,'aria-hidden':'true'}):null,t),notes=[];
    if(x.background)notes.push(say('El fondo que has elegido no deja leer bien. Usamos este, muy parecido.',p.bg));if(x.border)notes.push(say('Tu color se confunde con el fondo: los botones llevan un borde para que se vean.'));if(x.text&&!x.border)notes.push(say('Tu color, escrito, no se lee bien sobre este fondo. En los textos usamos este.',p.brandText));
    /* al elegir se repinta: el foco vuelve a la opción y la fila de muestras no salta al principio */
    const pick=(name,k,v)=>{if(!edit({k,v}))return;const s=document.querySelector('.sm-mk-v')?.scrollLeft||0;draw(false);const n=document.querySelector('.sm-mk-v');if(n)n.scrollLeft=s;[...document.getElementsByName(name)].find(i=>i.value===v)?.focus({preventScroll:true})};
    const radio=(name,k,v,on,...kids)=>h('label',{class:'sm-mk-o'},h('input',{type:'radio',name,value:v,checked:on,onchange:()=>pick(name,k,v)}),...kids);
    return h('section',{class:'sm-mk'},h('h3',{},'Tu marca en todas partes'),h('p',{class:'sm-note'},'Así ven tus clientes la reserva, su mesa y su cuenta.'),sample(m,p,f),...(notes.length?notes:[say('Tus colores se leen bien. No hemos cambiado nada.')]),
      h('fieldset',{},h('legend',{},'La letra de tu nombre y tus titulares'),FONTS.map(t=>radio('letra','letra',t.family,t.family===m.font,h('span',{class:'n',style:`font-family:${t.stack};font-weight:${t.weight}`,'aria-hidden':'true'},m.name||'Tu local'),h('span',{},h('b',{},t.name),h('small',{},t.hint))))),
      h('fieldset',{class:'dos'},h('legend',{},'El fondo de tus páginas'),[['oscuro','Oscuro'],['claro','Claro']].map(([v,t])=>{const q=palette(m,v);return radio('tono','tono',v,v===m.tone,h('span',{class:'t',style:`background:linear-gradient(90deg,${q.bg} 70%,${q.brand} 70%)`,'aria-hidden':'true'}),h('b',{},t))})),
      h('h3',{},'Manual de marca en una hoja'),h('p',{class:'sm-note'},'Tu logotipo, tus colores con sus códigos y tu letra, en un A4. Para la imprenta, el rotulista o quien lleve tus redes.'),h('button',{type:'button',class:'sm-btn',onclick:manual},'Abrir el manual A4'));
  };
}

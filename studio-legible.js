/* Studio legible (C16, 29/12/2026) · una sola escala de letra, un gris que se lee y controles de 44 px en TODO el Studio.
   Por qué así: el Studio son 58 pestañas de decenas de piezas, cada una con sus tamaños (41 distintos; el 42 % de los textos, por debajo de 12 px). En vez de retocar
   pieza a pieza, al abrir el Studio se leen las reglas que ya hay y se escribe UNA hoja con las mismas reglas pasadas a la escala, solo dentro del Studio:
     · el orden y la prioridad entre reglas no cambian (todas suben lo mismo), así que cada pieza conserva su jerarquía;
     · la web del local no se toca: cada regla nueva empieza por el Studio o por la ventana de entrar;
     · una pieza que llegue mañana con letra de 9 px sale también a 13, sin hacer nada.
   DORMIDO: se descarga solo si studio-legible-status contesta encendido (STUDIO_LEGIBLE_TEST). off() lo quita entero. Ver docs/STUDIO-LEGIBLE.md */
(() => {
  'use strict';
  if(window.RestaurantStudioLegible)return;
  const ROOTS=':is(#studio,#restaurant-cloud-dialog)',SCALE=Object.freeze([13,16,18,22,28,36]),GREY='#5f5a52',PAPER=[236,230,218];
  /* de cualquier tamaño a su paso de la escala; un párrafo se lee a 16; por encima de 32 es una cifra o un rótulo y se respeta */
  const snap=(px,body)=>{const k=px<=12?13:px<17?16:px<20?18:px<25?22:px<=32?28:px<=40?36:Math.round(px);return body&&k<16?16:k};
  const toPx=v=>{const m=/^(-?[\d.]+)(px|rem|em|%)$/.exec(v);if(m)return m[1]*(m[2]==='px'?1:m[2]==='rem'||m[2]==='em'?16:.16);return {'xx-small':9,'x-small':10,small:13,smaller:13,medium:16,large:18,larger:18,'x-large':24}[v]??null};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  /* un gris a medio camino: no llega a 4,5 sobre nuestro papel. Un color de verdad (rojo, ocre, lima) no se toca aquí */
  function grey(v){
    const m=/^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v),h=/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(v);let c;
    if(m){if(m[4]!==undefined&&parseFloat(m[4])<1)return '';c=[+m[1],+m[2],+m[3]]}
    else if(h){const s=h[1].length===3?[...h[1]].map(x=>x+x).join(''):h[1];c=[0,2,4].map(i=>parseInt(s.slice(i,i+2),16))}
    else return '';
    const k=ratio(c,PAPER);return Math.max(...c)-Math.min(...c)<=26&&k<4.5&&k>2.3?GREY:'';
  }
  /* separa por comas de primer nivel: «a, b:is(c,d)» son dos */
  function split(sel){const out=[];let d=0,s='';for(const ch of sel){if(ch==='('||ch==='[')d++;else if(ch===')'||ch===']')d--;if(ch===','&&!d){out.push(s.trim());s=''}else s+=ch}out.push(s.trim());return out}
  const PSEUDO=/(::[\w-]+(?:\([^)]*\))?|:(?:before|after|first-line|first-letter))((?::[\w-]+)*)$/;
  const scoped=one=>{const m=PSEUDO.exec(one),tail=m?m[0]:'',base=(m?one.slice(0,m.index):one).trim();
    /* «.lista ::before» deja un hueco: es «cualquiera dentro» */
    const b=!base||/[\s>+~]$/.test(base)?base+' *':base;return `${ROOTS} :is(${b})${tail},${ROOTS}:is(${b})${tail}`};
  const BODY=/(^|[\s>+~])(p|li|dd|td|blockquote)([.:[#][^\s>+~]*)?$/;
  function rule(r){
    const s=r.style,groups=new Map(),raw=s.getPropertyValue('font-size'),px=raw?toPx(raw):null,pr=k=>s.getPropertyPriority(k)?'!important':'';
    const up=s.getPropertyValue('text-transform'),ls=s.getPropertyValue('letter-spacing'),col=s.getPropertyValue('color'),base=[];
    if(up)base.push(`text-transform:${up==='uppercase'&&(px===null||px<=13)?'none':up}${pr('text-transform')}`);
    if(ls){const v=/^(-?[\d.]+)(em|px)$/.exec(ls),wide=v&&(v[2]==='em'?+v[1]>.03:+v[1]>.5);base.push(`letter-spacing:${wide&&(px===null||px<=13)?'normal':ls}${pr('letter-spacing')}`)}
    if(col)base.push(`color:${grey(col)||col}${pr('color')}`);
    if(!raw&&!base.length)return '';
    for(const one of split(r.selectorText)){if(!one)continue;
      const d=[...base];if(raw)d.push(`font-size:${px===null?raw:snap(px,BODY.test(one)&&!/eyebrow|kicker/.test(one))+'px'}${pr('font-size')}`);
      const k=d.join(';');groups.set(k,[...(groups.get(k)||[]),scoped(one)])}
    return [...groups].map(([d,l])=>`${l.join(',')}{${d}}`).join('\n');
  }
  function walk(list){
    let out='';
    for(const r of list){
      if(r.selectorText!==undefined&&r.style)out+=rule(r)+'\n';
      else if(r.cssRules&&!/Keyframes/.test(r.constructor.name)){const inner=walk(r.cssRules).trim();if(inner){const head=r.cssText.slice(0,r.cssText.indexOf('{'));out+=`${head}{${inner}}\n`}}
    }
    return out;
  }
  /* lo que no viene de ninguna regla: base, controles y las barras de arriba */
  const BASE=`
    ${ROOTS}{font-size:16px}
    ${ROOTS} :is(button,select,summary,input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=hidden])){min-height:44px}
    ${ROOTS} button{min-width:44px}
    ${ROOTS} :is(input:not([type=checkbox],[type=radio]),textarea,select){font-size:16px}
    ${ROOTS} input[type=color]{min-width:56px;height:44px}
    ${ROOTS} input[type=range]{min-height:44px}
    ${ROOTS} :is(input[type=checkbox],input[type=radio]){min-width:22px;min-height:22px}
    ${ROOTS} label:has(>:is(input[type=checkbox],input[type=radio])){min-height:44px}
    /* «.studio section{padding:27px 0}» les quitaba el margen de los lados: el texto tocaba el borde de la tarjeta */
    ${ROOTS} section.rs-bill{padding:16px}
    ${ROOTS} section.ml-governance-group{padding:16px}
    /* jerga nuestra, y el cursor de adorno de la web, que tapaba las pestañas */
    ${ROOTS} .studio-titleline>small{display:none}
    body.studio-open .cursor{display:none}
  `;
  const own=document.createElement('style');own.id='studio-legible';
  let last='',timer=0,obs=null,sheets=0,stats={rules:0,ms:0};
  function write(){
    const t=performance.now();let css='';
    for(const sheet of document.styleSheets){
      if(sheet.ownerNode===own||sheet.disabled)continue;
      let rules;try{rules=sheet.cssRules}catch{continue} /* hoja de otro sitio (letras de Google): no trae reglas nuestras */
      let inner=walk(rules);const m=sheet.media?.mediaText;if(inner.trim()&&m)inner=`@media ${m}{${inner}}`;css+=inner;
    }
    css=BASE+css;if(css!==last){last=css;own.textContent=css}
    if(!own.isConnected)document.head.append(own);sheets=document.styleSheets.length;
    stats={rules:own.sheet?.cssRules.length||0,ms:Math.round(performance.now()-t)};
  }
  const later=()=>{clearTimeout(timer);timer=setTimeout(write,60)};
  function on(){
    if(obs)return;write();document.documentElement.dataset.studioLegible='on';
    /* cada pieza pone su hoja cuando se carga: se vuelve a escribir, una vez por tanda */
    obs=new MutationObserver(()=>{if(document.styleSheets.length!==sheets)later()}); /* muchas piezas llevan su <style> dentro del panel */
    obs.observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('load',onload,true);
  }
  const onload=e=>{if(e.target.nodeName==='LINK')later()};
  function off(){obs?.disconnect();obs=null;clearTimeout(timer);document.removeEventListener('load',onload,true);own.remove();last='';delete document.documentElement.dataset.studioLegible}
  window.RestaurantStudioLegible=Object.freeze({on,off,snap,grey,split,SCALE,GREY,state:()=>({on:!!obs,...stats})});
  on();
})();

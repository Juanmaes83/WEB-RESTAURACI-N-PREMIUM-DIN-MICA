/* Studio legible (C16, 29/12/2026) · una sola escala de letra, un gris que se lee y controles de 44 px en TODO el Studio.
   Por qué así: el Studio son 58 secciones de decenas de piezas, cada una con sus tamaños (41 distintos; el 42 % de los textos, por debajo de 12 px). En vez de retocar
   pieza a pieza, al abrir el Studio se leen las reglas que ya hay y se escribe UNA hoja con las mismas reglas pasadas a la escala, solo dentro del Studio y de sus ventanas (entrar, «Mis fotos» y retocar una foto):
     · el orden y la prioridad entre reglas no cambian (todas suben lo mismo), así que cada pieza conserva su jerarquía;
     · la web del local no se toca: cada regla nueva empieza por el Studio o por una de sus ventanas;
     · una pieza que llegue mañana con letra de 9 px sale también a 13, sin hacer nada.
   DORMIDO: se descarga solo si studio-legible-status contesta encendido (STUDIO_LEGIBLE_TEST). off() lo quita entero. Ver docs/STUDIO-LEGIBLE.md */
(() => {
  'use strict';
  if(window.RestaurantStudioLegible)return;
  const ROOTS=':is(#studio,#restaurant-cloud-dialog,#pe-dialog,.mf-dialog)',SCALE=Object.freeze([13,16,18,22,28,36]),GREY='#5f5a52',PAPER=[236,230,218];
  /* una muestra enseña lo que verá el cliente: se queda tal cual. Hoy, «La entrada»; las demás van en su propia ventana (iframe) y ahí no se entra. Con :where no cambia la fuerza de ninguna regla */
  const MUESTRA=':not(:where(.le,.le *))';
  /* de cualquier tamaño a su paso de la escala; un párrafo se lee a 16; por encima de 32 es una cifra o un rótulo y se respeta */
  const snap=(px,body)=>{const k=px<=13?13:px<17?16:px<20?18:px<25?22:px<=32?28:px<=40?36:Math.round(px);return body&&k<16?16:k};
  const toPx=v=>{const m=/^(-?[\d.]+)(px|rem|em|%)$/.exec(v);if(m)return m[1]*(m[2]==='px'?1:m[2]==='rem'||m[2]==='em'?16:.16);return {'xx-small':9,'x-small':10,small:13,smaller:13,medium:16,large:18,larger:18,'x-large':24}[v]??null};
  const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  /* un gris a medio camino: no llega a 4,5 sobre nuestro papel. Un color de verdad (rojo, ocre, lima) no se toca aquí */
  function grey(v){
    const m=/^rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v),h=/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(v);let c;
    if(m){if(m[4]!==undefined&&parseFloat(m[4])<1)return '';c=[+m[1],+m[2],+m[3]]}
    else if(h){const s=h[1].length===3?[...h[1]].map(x=>x+x).join(''):h[1];c=[0,2,4].map(i=>parseInt(s.slice(i,i+2),16))}
    else return '';
    const k=ratio(c,PAPER);return Math.max(...c)-Math.min(...c)<=26&&k<4.5&&k>1.9?GREY:'';
  }
  /* separa por comas de primer nivel: «a, b:is(c,d)» son dos */
  function split(sel){const out=[];let d=0,s='';for(const ch of sel){if(ch==='('||ch==='[')d++;else if(ch===')'||ch===']')d--;if(ch===','&&!d){out.push(s.trim());s=''}else s+=ch}out.push(s.trim());return out}
  const PSEUDO=/(::[\w-]+(?:\([^)]*\))?|:(?:before|after|first-line|first-letter))((?::[\w-]+)*)$/;
  const scoped=one=>{const m=PSEUDO.exec(one),tail=m?m[0]:'',base=(m?one.slice(0,m.index):one).trim();
    /* «.lista ::before» deja un hueco: es «cualquiera dentro» */
    const b=!base||/[\s>+~]$/.test(base)?base+' *':base;return `${ROOTS} :is(${b})${MUESTRA}${tail},${ROOTS}:is(${b})${tail}`};
  const BODY=/(^|[\s>+~])(p|li|dd|td|blockquote)([.:[#][^\s>+~]*)?$/;
  /* lo último de un selector: si es algo que se pulsa, no baja de 44 px */
  const CONTROL=/(?:^|[\s>+~(,])(?:button|select|summary|input(?!\[type="?(?:checkbox|radio|range|file))|[\w-]*\.[\w-]*(?:btn|-select)[\w-]*)[^\s>+~]*$/;
  function rule(r){
    const s=r.style,groups=new Map(),raw=s.getPropertyValue('font-size'),px=raw?toPx(raw):null,pr=k=>s.getPropertyPriority(k)?'!important':'';
    const up=s.getPropertyValue('text-transform'),ls=s.getPropertyValue('letter-spacing'),col=s.getPropertyValue('color'),base=[];
    /* un tamaño que va con la pantalla (clamp, vw) es de un rótulo grande; la primera letra en mayúscula no es un texto en mayúsculas */
    const small=(raw?px!==null&&px<=13:true)&&!/first-letter/.test(r.selectorText);
    if(up)base.push(`text-transform:${up==='uppercase'&&small?'none':up}${pr('text-transform')}`);
    if(ls){const v=/^(-?[\d.]+)(em|px)$/.exec(ls),wide=v&&(v[2]==='em'?+v[1]>.03:+v[1]>.5);base.push(`letter-spacing:${wide&&small?'normal':ls}${pr('letter-spacing')}`)}
    if(col)base.push(`color:${grey(col)||col}${pr('color')}`);
    /* un texto pequeño y además apagado: se queda en su tinta. A medias (de 0,4 a 0,95); lo escondido o lo que se mueve no se toca */
    const op=s.getPropertyValue('opacity');if(op&&raw&&px!==null&&px<=14&&+op>=.4&&+op<=.95&&!/disabled/.test(r.selectorText))base.push(`opacity:1${pr('opacity')}`);
    /* un interlineado fijo de la letra de antes montaría los renglones: pasa a ser proporcional */
    const lh=/^([\d.]+)px$/.exec(s.getPropertyValue('line-height'));if(lh&&px)base.push(`line-height:${Math.max(1.2,Math.round(lh[1]/px*100)/100)}${pr('line-height')}`);
    const low=[['min-height',0],['height',20]].some(([k,desde])=>{const x=s.getPropertyValue(k),v=x==='0'?0:/^[\d.]+(px|rem|em)$/.test(x)?toPx(x):null;return v!==null&&v>=desde&&v<44});
    if(!raw&&!base.length&&!low)return '';
    for(const one of split(r.selectorText)){if(!one)continue;
      const d=[...base];if(raw)d.push(`font-size:${px===null?raw:snap(px,BODY.test(one)&&!/eyebrow|kicker/.test(one))+'px'}${pr('font-size')}`);
      if(low&&CONTROL.test(one))d.push(`min-height:44px${pr('min-height')}`);if(!d.length)continue;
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
    /* sin fuerza ninguna: quien ya pide más, lo conserva. A quien pide menos lo sube rule() */
    :where(${ROOTS}) :where(button,select,summary,input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=hidden])){min-height:44px}
    :where(${ROOTS}) :where(button){min-width:44px}
    ${ROOTS} :is(input:not([type=checkbox],[type=radio]),textarea,select){font-size:16px}
    /* Firefox enseña siempre las flechitas y tapan el número en los campos estrechos (31/12). Con el teclado siguen subiendo y bajando */
    @supports (-moz-appearance:none){${ROOTS} input[type=number]{appearance:textfield;padding-inline:6px}}
    ${ROOTS} input[type=color]{min-width:56px;height:44px}
    ${ROOTS} input[type=range]{min-height:44px}
    ${ROOTS} :is(input[type=checkbox],input[type=radio]){min-width:24px;min-height:24px}
    ${ROOTS} label:has(>:is(input[type=checkbox],input[type=radio])){min-height:44px;min-width:44px;font-size:16px!important}
    /* «.studio label» pone todo en columna, y la casilla quedaba suelta en medio, encima de su texto. Con la misma fuerza que esa regla: la pieza que coloca sus casillas a su manera sigue mandando */
    .studio label:where(:has(>:is(input[type=checkbox],input[type=radio]))){flex-direction:row;align-items:center;justify-content:flex-start;gap:10px}
    /* «.studio section{padding:27px 0}» les quitaba el margen de los lados: el texto tocaba el borde de la tarjeta */
    ${ROOTS} section.rs-bill{padding:16px}
    ${ROOTS} section.ml-governance-group{padding:16px}
    /* con la letra a su tamaño no cabían y se salían por el lado */
    ${ROOTS} .sg-shots{grid-template-columns:repeat(auto-fill,minmax(min(132px,100%),1fr))}
    ${ROOTS} .ml-card-foot{flex-wrap:wrap}
    ${ROOTS} .control-grid>*{min-width:0}
    ${ROOTS} .studio-panel :is(.otbs-grid,.ovjs-grid,.uncs-grid,.dnjs-grid,.ivss-grid){grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))}
    ${ROOTS} .studio-panel :is(.uncs-geo,.ivss-hole-row){grid-template-columns:repeat(auto-fit,minmax(96px,1fr))}
    ${ROOTS} .cw-studio-actions button{min-width:max-content}
    ${ROOTS} .lrs-field:has(>.lrs-out)>span{padding-right:64px}
    ${ROOTS} textarea{min-height:96px}
    /* la foto del plato se salía de su caja y tapaba el formulario */
    ${ROOTS} .dish-media-preview{grid-template-rows:100%}
    /* botones de la cuenta sin estilo propio: el texto tocaba el borde */
    ${ROOTS} #restaurant-cloud-actions button:not([class]){padding:0 16px;margin-block:4px 10px}
    /* «footer» de la web pinta de negro: en «Mis fotos» quedaba una barra vacía */
    .mf-dialog .mf-foot{background:transparent}.mf-dialog .mf-foot:not(:has(>:not([hidden]))){display:none}
    ${ROOTS} :is(.sala-g,.rs-reviews__qr,.studio-actions)>a{display:inline-flex;align-items:center;min-height:44px}
    ${ROOTS} .rvs-panel .rvs-zone{display:flex;flex-wrap:wrap;gap:10px}
    ${ROOTS} .rvs-panel .rvs-zone>label{flex:1 1 150px}
    ${ROOTS} .rvs-panel .rvs-zone>label:has(>input[type=number]){flex:0 0 76px}
    ${ROOTS} .rvs-panel .rvs-zone input[type=number]{width:76px;padding-inline:10px}
    ${ROOTS} :is(input,select,textarea){max-width:100%}
    /* jerga nuestra, y el cursor de adorno de la web, que tapaba las pestañas */
    ${ROOTS} .studio-titleline>small{display:none}
    body.studio-open .cursor{display:none}
  `;
  /* lo que tiene que ganar a la misma regla de su pieza va al final */
  const REMATE=`
    /* Safari no hace caso al alto mínimo de un desplegable suyo: con la flecha dibujada, sí. La misma de «Vídeos para tus platos»
       Y al dibujarla, una opción larga se sale de la caja y empuja toda la sección hacia un lado: se corta con puntos */
    ${ROOTS} select:not([multiple],[size]){-webkit-appearance:none!important;appearance:none!important;padding-right:38px!important;overflow:hidden;text-overflow:ellipsis;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%)!important;background-size:7px 7px!important;background-position:calc(100% - 21px) 50%,calc(100% - 14px) 50%!important;background-repeat:no-repeat!important}
    /* piezas pensadas para un Studio oscuro que ya es claro: letra crema sobre crema */
    ${ROOTS} :is(.motion-preview,.motion-badge){color:#171714;border-color:#8b8375}
    ${ROOTS} [class*="-badge"][class*="-demo"]{color:#7a4a00}
    ${ROOTS} .rvs-mini .rvs-mz{color:#e9e3d7}
    ${ROOTS} .sp-panel legend{color:${GREY}}
    ${ROOTS} :is(.mem-add,.mem-primary){color:#fff;background:#171714}
  `;
  const own=document.createElement('style');own.id='studio-legible';
  let last='',timer=0,obs=null,sheets='',stats={rules:0,ms:0,veces:0};
  /* cada hoja se pasa una vez: solo se repite si ha cambiado */
  const hecho=new WeakMap(),pasa=(sheet,rules)=>{const k=rules.length+'|'+(sheet.ownerNode?.textContent?.length||0),h=hecho.get(sheet);if(h&&h[0]===k)return h[1];const css=walk(rules);hecho.set(sheet,[k,css]);return css};
  /* cuántas hojas hay y cuánto llevan: si no cambia, no hay nada que volver a escribir */
  const firma=()=>{let k='';for(const x of document.styleSheets)if(x.ownerNode!==own)k+=(x.disabled?'-':'')+(x.ownerNode?.nodeName==='STYLE'?x.ownerNode.textContent.length:x.href?.length||0)+',';return k};
  function write(){
    const t=performance.now();let css='';
    for(const sheet of document.styleSheets){
      if(sheet.ownerNode===own||sheet.disabled)continue;
      let rules;try{rules=sheet.cssRules}catch{continue} /* hoja de otro sitio (letras de Google): no trae reglas nuestras */
      let inner=pasa(sheet,rules);const m=sheet.media?.mediaText;if(inner.trim()&&m)inner=`@media ${m}{${inner}}`;css+=inner;
    }
    css=BASE+css+REMATE;if(css!==last){last=css;own.textContent=css}
    if(!own.isConnected)document.head.append(own);sheets=firma();
    stats={rules:own.sheet?.cssRules.length||0,ms:Math.round(performance.now()-t),veces:stats.veces+1};
  }
  /* si ya hay una vuelta pedida no se aplaza: con una sección que no para de pintarse no llegaría nunca */
  const later=()=>{timer||=setTimeout(()=>{timer=0;write()},40)};
  function on(){
    if(obs)return;write();document.documentElement.dataset.studioLegible='on';
    /* cada pieza pone su hoja cuando se carga: se vuelve a escribir, una vez por tanda */
    obs=new MutationObserver(()=>{if(firma()!==sheets)later()}); /* muchas piezas llevan su <style> dentro del panel */
    obs.observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('load',onload,true);
  }
  const onload=e=>{if(e.target.nodeName==='LINK')later()};
  function off(){obs?.disconnect();obs=null;clearTimeout(timer);timer=0;document.removeEventListener('load',onload,true);own.remove();last='';delete document.documentElement.dataset.studioLegible}
  window.RestaurantStudioLegible=Object.freeze({on,off,snap,grey,split,SCALE,GREY,state:()=>({on:!!obs,alDia:!timer&&firma()===sheets,...stats})});
  on();
})();

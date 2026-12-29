/* Studio en claro (C24, 29/12/2026) · lo que se lee dentro del Studio, en palabras de restaurante y en los dos idiomas, y cada casilla con su nombre.
   Por qué así: son 58 secciones escritas en 40 ficheros, con ayudas para programadores («Project State», «preset», «CTA») y casi todo solo en español. En vez de abrir los 40,
   un diccionario (studio-palabras-datos.js) dice, para cada frase, cómo se lee en español claro y cómo en inglés, y aquí se cambia SOLO lo que se ve:
     · nada de lo que se guarda cambia: ni un valor, ni un dato, ni una opción elegida;
     · el nombre de un plato, de un vino o de una bebida es de su dueño: no se toca aunque coincida con una frase nuestra;
     · una frase que no está en el diccionario se queda como estaba.
   DORMIDO: se descarga solo si studio-palabras-status contesta encendido (STUDIO_PALABRAS_TEST). off() lo deja todo como estaba. Ver docs/STUDIO-PALABRAS.md */
(() => {
  'use strict';
  const root=window,doc=document,html=doc.documentElement,D=root.RestaurantStudioPalabrasDatos,I=root.RestaurantIdiomas;
  if(root.RestaurantStudioPalabras||!D||!I)return;
  const RAICES='#studio-scroll,#studio .studio-head,.studio-preview-head,#restaurant-cloud-dialog,#pe-dialog';
  /* el menú nuevo ya habla claro y en dos idiomas; una muestra enseña lo que verá el cliente; un dibujo del código es para tu técnico */
  const FUERA='.sto,[class^="sto-"],[class*=" sto-"],.snav,.studio-nav,#studio-project-name,.le,script,style,textarea,pre,[contenteditable=true],[data-sin-palabras]';
  const ATRIB=['placeholder','aria-label','title'],NUM=/\d+(?:[.,]\d+)*/g,limpia=s=>s.replace(/\s+/g,' ').trim(),idx=()=>I.lang()==='en'?1:0;

  /* ---------- buscar una frase: [español, inglés] o null ---------- */
  const FRASES=new Map(D.frases.map(([k,es,en])=>[k,[es||k,en||k]])),vistas=new Map();
  const rellena=(s,n)=>{let i=0;return s.replace(/#/g,m=>n[i++]??m)};
  /* una plantilla: # es un número y ¤ lo que haya en el hueco */
  const molde=([k,es,en])=>{const tipos=k.match(/[#¤]/g);return [new RegExp('^'+k.split(/([#¤])/).map(x=>x==='#'?'(\\d+(?:[.,]\\d+)*)':x==='¤'?'(.+?)':x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$'),(m,t)=>{
    const v=tipos.map((x,i)=>x==='¤'&&!nombres().has(m[i+1])?t(m[i+1]):[m[i+1],m[i+1]]);return [es||k,en||k].map((s,q)=>{const c={'#':[],'¤':[]};tipos.forEach((x,i)=>c[x].push(v[i][q]));return s.replace(/[#¤]/g,x=>c[x].shift()??x)})}]};
  const HUECO=D.plantillas.map(molde),SITIOS=D.sitios.map(([q,o])=>[q,new Map(Object.entries(o)),Object.entries(o).filter(([k])=>k.includes('¤')).map(([k,v])=>molde([k,...v]))]);
  function una(s){
    let r=FRASES.get(s);if(r)return r;
    const n=s.match(NUM);if(n&&(r=FRASES.get(s.replace(NUM,'#'))))return r.map(x=>rellena(x,n));
    return null;
  }
  function frase(s){
    if(vistas.has(s))return vistas.get(s);let r=una(s);
    if(!r)for(const [re,f] of [...D.reglas,...HUECO]){const m=re.exec(s);if(m){r=f(m,x=>frase(x)||[x,x]);if(r)break}}
    if(!r&&s.includes(' · ')){let hay=false;const p=s.split(' · ').map(x=>{const v=nombres().has(x)?null:frase(x);if(v)hay=true;return v||[x,x]});if(hay)r=[0,1].map(i=>p.map(x=>x[i]).filter(Boolean).join(' · '))}
    if(vistas.size>6000)vistas.clear();vistas.set(s,r);return r;
  }

  /* ---------- lo que es del restaurante: nombres de sus platos, vinos, bebidas, productores… ---------- */
  let suyos=null;const PLANO=/^(zones|features|tables|groups|facts|bands|stages)$/;
  function nombres(){
    if(suyos)return suyos;suyos=new Set();
    const anda=(v,k,h)=>{if(!v||typeof v!=='object'||h>6)return;if(Array.isArray(v)){if(PLANO.test(k))return;for(const x of v){if(typeof x?.name==='string'&&x.name)suyos.add(limpia(x.name));anda(x,'',h+1)}}else for(const q in v)if(typeof v[q]==='object')anda(v[q],q,h+1)};
    try{const c=root.RestaurantStudioConfig?.snapshot?.();anda(c,'',0);for(const d of c?.dishes||[])for(const x of [d?.nameEn,d?.i18n?.en?.name,d?.i18n?.es?.name])if(x)suyos.add(limpia(x))}catch{}
    return suyos;
  }
  const olvida=()=>{suyos=null;vistas.clear()};

  function busca(s,e){
    for(const [q,m,h] of SITIOS){if(!e.closest(q))continue;const r=m.get(s)||m.get(s.replace(NUM,'#'));if(r)return r.map(x=>rellena(x||s,s.match(NUM)||[]));for(const [re,f] of h){const m=re.exec(s);if(m)return f(m,x=>frase(x)||[x,x])}}
    return nombres().has(s)?null:frase(s);
  }

  /* ---------- poner y quitar ---------- */
  const T=new WeakMap(),A=new WeakMap(),N=new WeakMap(),VAL=new WeakSet();let obs=null,cambios=0,rendidas=0;
  /* si una pieza vuelve a escribir la suya una y otra vez, gana ella: mejor una frase antigua que un parpadeo sin fin */
  function pelea(s){const t=Date.now();if(t-(s.t||0)>2000){s.t=t;s.n=0}if(++s.n>8){s.no=true;rendidas++}return s.no}
  function texto(n){
    const v=n.data;if(!/\p{L}/u.test(v))return;const e=n.parentElement;if(!e||e.closest(FUERA))return;
    let s=T.get(n);if(s&&s.no)return;
    const de=s&&v===s.pone?s.de:v,k=limpia(de),r=busca(k,e),x=r?/^\s*/.exec(de)[0]+r[idx()]+/\s*$/.exec(de)[0]:de;
    if(s&&s.de===de&&v===de&&x!==v&&pelea(s))return;
    if(x===v){if(s)s.de=de,s.pone=x;return}
    /* una opción sin «value» vale lo que pone: se le fija el suyo antes de cambiar el texto */
    if(e.tagName==='OPTION'&&!e.hasAttribute('value')){e.setAttribute('value',e.value);VAL.add(e)}
    T.set(n,s=Object.assign(s||{},{de,pone:x}));n.data=x;cambios++;
  }
  function atributos(e){
    for(const a of ATRIB){const v=e.getAttribute(a);if(!v||!/\p{L}/u.test(v)||a==='aria-label'&&N.has(e))continue;
      const m=A.get(e)||{},s=m[a];if(s?.no)continue;const de=s&&v===s.pone?s.de:v,r=busca(limpia(de),e),x=r?r[idx()]:de;
      if(s&&s.de===de&&v===de&&x!==v&&pelea(s))continue;if(x===v)continue;m[a]=Object.assign(s||{},{de,pone:x});A.set(e,m);e.setAttribute(a,x);cambios++}
  }
  /* una casilla que un lector de pantalla leería «cuadro de texto» y nada más */
  const conNombre=e=>!!(e.labels?.length&&[...e.labels].some(l=>limpia(l.textContent))||e.title||e.getAttribute('aria-labelledby')||e.getAttribute('aria-label')&&!N.has(e));
  function nombra(e){
    if(e.type==='hidden'||e.closest(FUERA)||conNombre(e))return;
    let x='';for(const [q,f] of D.nombres)if(e.matches(q)){const r=typeof f==='function'?f(e):f;if(r){x=typeof r==='string'?r:r[idx()];break}}
    x=limpia(x||e.placeholder||'');if(x&&e.getAttribute('aria-label')!==x){e.setAttribute('aria-label',x);N.set(e,x);cambios++}
  }
  const CAMPO='input,select,textarea';
  function todo(b){
    if(b.nodeType===3)return texto(b);if(b.nodeType!==1||b.closest(FUERA))return;
    const w=doc.createTreeWalker(b,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,n=>n.nodeType===1&&n.matches(FUERA)?(n.tagName==='TEXTAREA'?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT):NodeFilter.FILTER_ACCEPT),campos=[];
    for(let n=b;n;n=w.nextNode()){if(n.nodeType===3)texto(n);else{atributos(n);if(n.matches(CAMPO))campos.push(n)}}
    campos.forEach(nombra);
  }

  /* las ventanitas del navegador («¿Borrar…?») también: párrafo a párrafo */
  const VENTANAS=['alert','confirm'],suyas={};
  const voz=s=>typeof s==='string'?s.split(/\n{2,}/).map(x=>{const r=frase(limpia(x));return r?r[idx()]:x}).join('\n\n'):s;
  const habla=()=>VENTANAS.forEach(k=>{const f=root[k];if(typeof f!=='function')return;suyas[k]=[f,root[k]=s=>f.call(root,voz(s))]}),calla=()=>VENTANAS.forEach(k=>{if(suyas[k]&&root[k]===suyas[k][1])root[k]=suyas[k][0];delete suyas[k]});

  /* ---------- «Salir en Google»: lo del día a día a la vista; lo de programadores, plegado al final para tu técnico. No se quita nada ---------- */
  let caja=null;const HUECOS=new Map();
  const pliega=()=>{
    const p=doc.querySelector(D.tecnico.panel);if(!p)return;
    const suyas=[...p.querySelectorAll('.seo-card')].filter(c=>D.tecnico.es(c,original)&&!c.parentElement.closest('.stp-tecnico'));if(!suyas.length&&(!caja||caja.isConnected&&!caja.nextElementSibling))return;
    if(!caja||!p.contains(caja)){caja=doc.createElement('details');caja.className='stp-tecnico';caja.append(doc.createElement('summary'),doc.createElement('p'));rotula()}
    for(const c of suyas){const h=doc.createComment('');c.before(h);HUECOS.set(c,h);caja.append(c)}
    if(p.lastElementChild!==caja)p.append(caja);
  };
  const rotula=()=>{if(caja){caja.children[0].textContent=D.tecnico.titulo[idx()];caja.children[1].textContent=D.tecnico.texto[idx()]}};
  const despliega=()=>{for(const [c,h] of HUECOS){if(h.isConnected)h.replaceWith(c)}HUECOS.clear();caja?.remove();caja=null};

  const css=doc.createElement('style');css.id='studio-palabras';
  css.textContent='#studio .stp-tecnico{margin:28px 0 0;border-top:1px solid #bdb8ac;padding-top:6px}#studio .stp-tecnico>summary{display:flex;align-items:center;min-height:44px;font:600 16px/1.3 system-ui,sans-serif;cursor:pointer}#studio .stp-tecnico>summary::before{content:"+";margin-right:10px;font-size:20px}#studio .stp-tecnico[open]>summary::before{content:"–"}#studio .stp-tecnico>summary:focus-visible{outline:3px solid #1f5fd0;outline-offset:2px}#studio .stp-tecnico>p{font:16px/1.5 system-ui,sans-serif;margin:4px 0 14px}';

  const original=n=>n?.nodeType===3?(T.get(n)?.pone===n.data?T.get(n).de:n.data):n?[...n.childNodes].map(x=>x.nodeType===3||x.nodeType===1?original(x):'').join(''):'';
  const raices=()=>[...doc.querySelectorAll(RAICES)];
  function pasa(lista){
    const hechos=new Set();for(const m of lista){if(m.type==='childList')m.addedNodes.forEach(n=>n.isConnected&&hechos.add(n));else if(m.type==='characterData')hechos.add(m.target);else if(!m.target.closest(FUERA)){atributos(m.target);if(m.target.matches(CAMPO))nombra(m.target)}}
    hechos.forEach(todo);pliega();obs?.takeRecords();
  }
  const entero=()=>{raices().forEach(todo);pliega();obs?.takeRecords()};
  let dejar=null,puerta=null;const vigiladas=new WeakSet(),OJO={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATRIB};
  /* la ventana de retocar una foto nace al abrirla, fuera del Studio */
  const vigila=()=>raices().forEach(r=>{if(vigiladas.has(r))return;vigiladas.add(r);obs.observe(r,OJO);todo(r)});
  function on(){
    if(obs)return;html.dataset.studioPalabras='on';doc.head.append(css);doc.addEventListener('restaurant:config-applied',olvida);
    obs=new MutationObserver(pasa);raices().forEach(r=>{vigiladas.add(r);obs.observe(r,OJO)});puerta=new MutationObserver(vigila);puerta.observe(doc.body,{childList:true});habla();
    dejar=I.onChange(()=>{vistas.clear();rotula();entero()});entero();
  }
  function off(){
    if(!obs)return;obs.disconnect();obs=null;puerta.disconnect();calla();raices().forEach(r=>vigiladas.delete(r));dejar?.();doc.removeEventListener('restaurant:config-applied',olvida);despliega();css.remove();delete html.dataset.studioPalabras;
    for(const r of raices()){const w=doc.createTreeWalker(r,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);for(let n=r;n;n=w.nextNode()){
      if(n.nodeType===3){const s=T.get(n);if(s&&s.pone===n.data)n.data=s.de;T.delete(n);continue}
      const m=A.get(n);if(m)for(const a in m)if(n.getAttribute(a)===m[a].pone)n.setAttribute(a,m[a].de);A.delete(n);if(N.has(n)){if(n.getAttribute('aria-label')===N.get(n))n.removeAttribute('aria-label');N.delete(n)}}
      for(const o of r.querySelectorAll('option'))if(VAL.has(o)){o.removeAttribute('value');VAL.delete(o)}}
  }
  root.RestaurantStudioPalabras=Object.freeze({on,off,original,frase:s=>frase(limpia(s)),state:()=>({on:!!obs,cambios,rendidas,frases:FRASES.size})});
  on();
})();

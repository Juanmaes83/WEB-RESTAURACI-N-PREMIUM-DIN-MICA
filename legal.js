/* Los cuatro documentos legales, uno a la vista (V4). Sin envíos: la única petición es legal-status.
   Lo que se escribe en los nueve datos se queda en la página; no se guarda ni se manda. */
(function(){'use strict';
const gate=document.getElementById('gate'),app=document.getElementById('legal'),{CAMPOS,DOCS,PROVEEDORES,GUARDA,deQuien}=LegalTextos,I=RestaurantIdiomas,x=p=>p[I.lang()==='en'?1:0];
const D={...LegalDatos.datos},falta=()=>CAMPOS.filter(c=>!D[c[0]].trim());
const h=(tag,a={},...c)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(a))if(k.startsWith('on'))n[k]=v;else if(v===true)n.setAttribute(k,'');else if(v!=null&&v!==false)n.setAttribute(k,v);n.append(...c.flat().filter(q=>q!=null&&q!==false));return n};
const campo=id=>CAMPOS.find(c=>c[0]===id);
/* un dato: escrito, o en blanco y marcado */
const hueco=(id,solo)=>D[id].trim()||(solo?t().vacio:x(campo(id)[1]));
const dato=(id,solo)=>h('span',{class:'lg-dato','data-dato':id,'data-solo':solo,'data-falta':!D[id].trim()},hueco(id,solo));
const rico=s=>s.split(/(\*\*[^*]+\*\*|\{\w+\})/).filter(Boolean).map(t=>t[0]==='{'?dato(t.slice(1,-1)):t.startsWith('**')?h('strong',{},t.slice(2,-2)):t);

const tablas={
  proveedores:()=>h('ul',{class:'lg-filas'},PROVEEDORES.map(([n,q,e])=>h('li',{},h('b',{},n),h('span',{},x(q)),h('em',{},x(e))))),
  guarda:()=>h('ul',{class:'lg-filas'},GUARDA.map(g=>h('li',{},h('b',{},x(g.t)),h('span',{},x(g.d)),h('code',{},g.n.map(n=>n.replace('*','…')).slice(0,4).join(', ')+(g.n.length>4?' y más':'').replace('y más',I.lang()==='en'?'and more':'y más')))))};

/* ---------- lo que hay ahora en este teléfono ---------- */
async function guardado(){
  const L=[],mete=(nombre,quita)=>{const g=deQuien(nombre);if(g)L.push({nombre,g,quita})};
  for(const s of ['localStorage','sessionStorage'])try{const S=window[s];for(const k of Object.keys(S))mete(k,()=>S.removeItem(k))}catch{}
  for(const c of document.cookie.split(';')){const k=c.split('=')[0].trim();if(k)mete(k,()=>{document.cookie=k+'=; Path=/; Max-Age=0'})}
  try{for(const b of await indexedDB.databases())mete(b.name,()=>{})}catch{}
  try{for(const c of await caches.keys())mete(c,()=>{})}catch{}
  return L;
}
const T={es:{gate:'Esta página todavía no está abierta.',titulo:'Lo legal, claro',sub:'Cuatro documentos. Cada apartado empieza con una frase que se entiende.',borrador:'Borrador. Falta la revisión de un abogado.',faltan:n=>n===1?'Falta 1 dato':`Faltan ${n} datos`,listos:'Los nueve datos están puestos',poner:'Poner los datos',ver:'Ver los datos',imprimir:'Imprimir para el abogado',docs:'Documentos',indice:'En este documento',corto:'En corto',panel:'Los nueve datos',panelSub:'Escríbelos y míralos puestos en los documentos. No se guardan ni se envían: al cerrar la página se pierden.',cerrar:'Listo',copiar:'Copiar los nueve datos',copiado:'Copiados',nocopia:'No se ha podido copiar',nada:'Nada tuyo. Este teléfono está limpio.',panelResto:'El cajón del panel del restaurante está creado. No lleva nada tuyo.',borrar:'Borrar lo mío',seguro:'Se borrarán tu bolsa, tus favoritos y las llaves para ver tus pedidos y reservas.',si:'Sí, borrar',no:'No borrar',borrado:'Borrado. No queda nada tuyo.',salta:'Ir al documento',vacio:'Sin poner'},
en:{gate:'This page is not open yet.',titulo:'Legal, made clear',sub:'Four documents. Every section starts with one sentence you can understand.',borrador:'Draft. Still to be reviewed by a lawyer. The Spanish version prevails.',faltan:n=>n===1?'1 detail missing':`${n} details missing`,listos:'All nine details are in place',poner:'Fill in the details',ver:'See the details',imprimir:'Print for the lawyer',docs:'Documents',indice:'In this document',corto:'In short',panel:'The nine details',panelSub:'Type them and see them placed in the documents. They are not saved or sent: closing the page discards them.',cerrar:'Done',copiar:'Copy the nine details',copiado:'Copied',nocopia:'Could not copy',nada:'Nothing of yours. This phone is clean.',panelResto:'The restaurant panel’s drawer exists. It holds nothing of yours.',borrar:'Erase what is mine',seguro:'Your bag, your favourites and the keys to view your orders and bookings will be erased.',si:'Yes, erase',no:'Do not erase',borrado:'Erased. Nothing of yours remains.',salta:'Go to the document',vacio:'Not filled in'}};
const t=()=>T[I.lang()];

async function pintaVivo(caja,estado=''){
  const L=await guardado(),mio=L.filter(q=>q.g.borrar!==false),grupos=[...new Set(mio.map(q=>q.g))],s=t();
  const di=h('p',{class:'lg-vivo-di',role:'status'},estado||(mio.length?'':s.nada));
  const pie=h('div',{class:'lg-vivo-pie'}),pide=()=>{pie.replaceChildren(h('p',{},s.seguro),h('button',{type:'button',class:'hc-btn hc-btn-s','data-si':true,onclick:async()=>{for(const q of mio)q.quita();await pintaVivo(caja,s.borrado);caja.querySelector('.lg-vivo-di').tabIndex=-1;caja.querySelector('.lg-vivo-di').focus()}},s.si),h('button',{type:'button',class:'hc-btn hc-btn-o hc-btn-s',onclick:()=>{ofrece();pie.querySelector('button').focus()}},s.no));pie.querySelector('[data-si]').focus()},
    ofrece=()=>pie.replaceChildren(h('button',{type:'button',class:'hc-btn hc-btn-s','data-borrar':true,onclick:pide},s.borrar));
  if(mio.length)ofrece();
  caja.replaceChildren(...[grupos.length&&h('ul',{class:'lg-filas'},grupos.map(g=>h('li',{},h('b',{},x(g.t)),h('span',{},x(g.d)),h('code',{},mio.filter(q=>q.g===g).map(q=>q.nombre).join(', '))))),di,mio.length&&pie,L.length>mio.length&&h('p',{class:'lg-vivo-nota'},s.panelResto)].filter(Boolean));
}

const seccion=(d,s)=>h('section',{class:'lg-sec',id:d.id+'-'+s.id,tabindex:'-1','aria-labelledby':d.id+'-'+s.id+'-t'},h('h3',{id:d.id+'-'+s.id+'-t'},x(s.t)),
  h('p',{class:'lg-corto'},h('b',{class:'lg-vh'},t().corto+': '),x(s.corto)),
  s.ficha&&h('dl',{class:'lg-ficha'},s.ficha.map(k=>h('div',{},h('dt',{},x(campo(k)[1])),h('dd',{},dato(k,true))))),
  s.tabla&&tablas[s.tabla](),s.vivo&&h('div',{class:'lg-vivo'}),s.p.map(p=>h('p',{},rico(x(p)))));

let actual=null;
function lee(){const [d,s]=decodeURIComponent(location.hash.slice(1)).split('/');const doc=DOCS.find(q=>q.id===d);return {doc:doc||DOCS[0],sec:doc?.secciones.find(q=>q.id===s)||null,hay:!!doc}}
function estado(){const n=falta().length,s=t();const e=app.querySelector('.lg-estado');if(!e)return;e.querySelector('b').textContent=n?s.faltan(n):s.listos;e.querySelector('button').textContent=n?s.poner:s.ver}
function repinta(){for(const n of app.querySelectorAll('[data-dato]')){const id=n.dataset.dato;n.textContent=hueco(id,n.hasAttribute('data-solo'));n.toggleAttribute('data-falta',!D[id].trim())}estado()}

function panel(){
  const s=t(),dlg=h('dialog',{class:'lg-panel','aria-labelledby':'lg-panel-t'},h('form',{method:'dialog'},h('h2',{id:'lg-panel-t'},s.panel),h('p',{class:'lg-panel-sub'},s.panelSub),
    h('div',{class:'lg-campos'},CAMPOS.map(([id,n,a,tipo,auto])=>h('label',{},h('b',{},x(n)),h('small',{id:'lg-a-'+id},x(a)),h('input',{name:id,type:'text',inputmode:tipo==='text'?null:tipo,autocomplete:auto,maxlength:'160','aria-describedby':'lg-a-'+id,value:D[id],oninput:e=>{D[id]=e.target.value;repinta()}})))),
    h('div',{class:'lg-panel-pie'},h('button',{class:'hc-btn'},s.cerrar),h('button',{type:'button',class:'hc-btn hc-btn-o',onclick:async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(CAMPOS.map(c=>c[1][0]+': '+(D[c[0]].trim()||'—')).join('\n'));b.textContent=s.copiado}catch{b.textContent=s.nocopia}}},s.copiar))));
  app.append(dlg);dlg.addEventListener('close',()=>{dlg.remove();app.querySelector('.lg-estado button')?.focus()});dlg.showModal();
}

function pinta({foco}={}){
  const s=t(),{doc,sec}=lee();actual=doc;document.title=x(doc.nombre)+' · '+s.titulo;
  app.replaceChildren(h('a',{class:'hc-skip',href:'#',onclick:e=>{e.preventDefault();app.querySelector('.lg-hoja h2').focus()}},s.salta),
    h('header',{class:'lg-cab'},h('div',{class:'lg-cab-in'},I.picker(),h('h1',{},s.titulo),h('p',{},s.sub),
      h('nav',{class:'lg-docs','aria-label':s.docs},DOCS.map(d=>h('a',{href:'#'+d.id,'aria-current':d===doc?'page':null},h('b',{},x(d.nombre)),h('span',{},x(d.frase))))))),
    h('aside',{class:'lg-estado','aria-label':s.panel},h('p',{},h('b',{role:'status'}),h('span',{},LegalDatos.revisado?'':s.borrador)),h('button',{type:'button',class:'hc-btn hc-btn-s',onclick:panel}),h('button',{type:'button',class:'hc-btn hc-btn-o hc-btn-s','data-imprimir':true,onclick:imprime},s.imprimir)),
    h('main',{class:'lg-main'},h('nav',{class:'lg-indice','aria-label':s.indice},h('ol',{},doc.secciones.map(q=>h('li',{},h('a',{href:`#${doc.id}/${q.id}`},x(q.t)))))),
      h('article',{class:'lg-hoja'},h('h2',{tabindex:'-1'},x(doc.nombre)),doc.secciones.map(q=>seccion(doc,q)))));
  estado();for(const c of app.querySelectorAll('.lg-vivo'))pintaVivo(c);
  if(sec)ir(sec);else if(foco){const q=app.querySelector('.lg-hoja h2');q.focus({preventScroll:true});app.querySelector('.lg-estado').scrollIntoView()}
}
const ir=sec=>{const n=document.getElementById(actual.id+'-'+sec.id);n?.focus({preventScroll:true});n?.scrollIntoView()};
/* los cuatro seguidos, solo para el papel */
function imprime(){const caja=h('div',{class:'lg-papel'},DOCS.map(d=>h('article',{class:'lg-hoja'},!LegalDatos.revisado&&h('p',{class:'lg-papel-borrador'},t().borrador),h('h2',{},x(d.nombre)),d.secciones.filter(q=>!q.vivo).map(q=>{const n=seccion(d,q);n.removeAttribute('id');return n}))));document.body.append(caja);document.body.classList.add('lg-imprime');addEventListener('afterprint',()=>{caja.remove();document.body.classList.remove('lg-imprime')},{once:true});window.print()}

async function abre(){
  let on=false;try{const r=await fetch('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'legal-status'})});on=(await r.json()).enabled===true}catch{}
  if(!on){gate.textContent=T[/^en/i.test(navigator.language)?'en':'es'].gate;return}
  gate.remove();app.hidden=false;pinta();I.onChange(()=>{pinta();app.querySelector(`[data-idioma=${I.lang()}]`)?.focus()});
  addEventListener('hashchange',()=>{const {doc,sec}=lee();if(doc!==actual)pinta({foco:true});else if(sec)ir(sec)});
}
abre();
})();

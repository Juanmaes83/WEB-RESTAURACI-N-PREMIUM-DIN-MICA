/* Monta tu bol (29/12/2026) — el configurador de platos (M13), con las manos. DORMIDO (BOL_TEST, nunca en Producción).
   Es solo otra forma de elegir: las opciones, el precio, los alérgenos, lo que no combina y la línea del pedido salen de
   commerce/configurator.mjs, igual que en la lista de siempre. El servidor vuelve a calcular el precio.
   monta(nodo,{template,onAdd,marca:{nombre,acento}}) → {estado,cerrar,destruye}. Ver docs/MONTA-TU-BOL.md */
import * as K from './commerce/configurator.mjs';
import {FOTOS,DIR,fotoDe,sitio,dentro} from './commerce/bol-fotos.mjs';
import {salsa,zigzag,MAXIMO} from './bol-salsa.mjs';
import './monta-bol-en.mjs';

const I=globalThis.RestaurantIdiomas,t=(s,v)=>I.t(s,v),euros=m=>(m/100).toLocaleString(I.lang()==='en'?'en-GB':'es-ES',{style:'currency',currency:'EUR'});
const h=(k,a={},...c)=>{const n=document.createElement(k);for(const [x,v] of Object.entries(a)){if(v==null||v===false)continue;if(x==='class')n.className=v;else if(x.startsWith('on'))n.addEventListener(x.slice(2),v);else n.setAttribute(x,v===true?'':v)}n.append(...c.flat().filter(x=>x!=null&&x!==false));return n};
const icono=d=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',d);s.append(p);return s};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sale=k=>1-(1-k)**3,limpio=s=>String(s||'').trim().toLowerCase();
const TAPAS=16,CAE=440,LLUEVE=720,ECHA=1500,CIERRA=900,VISTA={w:24,h:24.2,cy:.55};
const lum=c=>{const n=parseInt(c.slice(1),16),f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};

export function monta(raiz,{template,onAdd=null,marca={}}={}){
  const T=K.normalizeTemplate(template);if(!T)throw Error('plantilla');
  const quieto=matchMedia('(prefers-reduced-motion:reduce)');
  /* lo que hay en el bol, en el orden en que se ha puesto: {paso,o,foto,tipo,x,y,nace,salsa} */
  let puesto=[],yendo=[],historia=[],extra=false,cierre=null,cerrado=null,vivo=true,cuadro=0,aviso='';
  const ims=new Map(),clave=(s,o)=>s+'/'+o,picks=()=>puesto.map(x=>({stepId:x.paso.id,optionId:x.o.id})),esta=(s,o)=>puesto.find(x=>x.paso===s&&x.o===o),de=s=>puesto.filter(x=>x.paso===s);
  function im(n){let i=ims.get(n);if(!i){i=new Image();i.decoding='async';i.onload=()=>{if(n==='caja'||n.startsWith('tapa'))i.lista=borde(i);else i.lista=i;pide()};i.onerror=()=>{i.falla=true;pide()};i.src=DIR+n+'.webp';ims.set(n,i)}return i}
  /* la sombra de la caja se deshace antes del borde de su foto */
  function borde(i){const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='destination-in';const m=c.width/24*2;for(const [a,b,d,e] of [[0,0,m,0],[c.width,0,c.width-m,0],[0,c.height,0,c.height-m],[0,0,0,m]]){const g=x.createLinearGradient(a,b,d,e);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,c.width,c.height)}return c}
  const nombre=o=>{const f=FOTOS[o.foto||fotoDe(o)];return I.lang()==='en'&&f&&limpio(f.es)===limpio(o.label)?f.en:t(o.label)};

  /* ── la página ── */
  const lienzo=h('canvas',{class:'bol-lienzo','aria-hidden':'true'}),ctx=lienzo.getContext('2d'),asas=h('div'),voz=h('p',{class:'bol-voz','aria-live':'polite','data-bol':'voz'}),
    des=h('button',{type:'button','data-bol':'deshacer',onclick:()=>{const v=historia.pop();if(!v)return;vuelve(v);di(t('Deshecho.'))}},icono('M8 5 3.5 9.5 8 14M4 9.5h10.5a5 5 0 0 1 0 10H9')),
    escena=h('div',{class:'bol-escena','data-bol':'escena'},lienzo,asas,h('div',{class:'bol-utiles'},des)),cab=h('header',{class:'bol-cab'}),pasos=h('div'),nota=h('section',{class:'bol-nota','data-bol':'nota',tabindex:'-1'}),avisa=h('p',{class:'bol-aviso',role:'status'}),
    total=h('output',{'data-bol':'total'}),boton=h('button',{type:'button',class:'bol-btn','data-bol':'seguir',onclick:()=>sigue()}),nodo=h('section',{class:'bol'},cab,escena,h('div',{class:'bol-lado'},pasos,nota,avisa),h('div',{class:'bol-pie'},total,boton),voz);
  if(/^#[0-9a-f]{6}$/i.test(marca.acento||'')){nodo.style.setProperty('--bol-a',marca.acento);nodo.style.setProperty('--bol-at',lum(marca.acento)>.18?'#14110b':'#fff')}
  raiz.replaceChildren(nodo);
  const di=s=>{voz.textContent='';requestAnimationFrame(()=>{voz.textContent=s})};
  let escritas=new Set();

  /* ── elegir ── */
  function porque(s,o){
    if(o.soldOut)return t('Agotado');const c=puesto.find(x=>x.o!==o&&(x.o.excludes.includes(o.id)||o.excludes.includes(x.o.id))&&!(s.max===1&&x.paso===s));if(c)return t('No combina con {n}',{n:nombre(c.o)});
    if(s.max>1&&de(s).length>=s.max)return t('Ya tienes {n}',{n:s.max});return '';
  }
  const foto=()=>puesto.map(x=>({...x,trazos:x.salsa?.trazos.map(q=>q.map(p=>[...p]))}));
  function vuelve(v){for(const x of puesto)if(!v.some(y=>y.o===x.o))vete(x);puesto=v.map(x=>{const y={...x,nace:-1e9};if(x.trazos){y.salsa=salsa(FOTOS[x.foto]);x.trazos.forEach(q=>q.forEach((p,i)=>y.salsa.a(...p,!i)));y.salsa.pinta();y.va=1}return y});pinta()}
  function vete(x){if(!quieto.matches&&x.tipo)yendo.push({...x,muere:performance.now()})}
  function pon(s,o,donde=null){
    if(cierre)return false;const no=porque(s,o);if(no&&!esta(s,o)){di(`${nombre(o)}: ${no}.`);return false}
    if(esta(s,o))return false;historia.push(foto());if(historia.length>40)historia.shift();
    if(s.max===1)for(const x of de(s)){vete(x);puesto=puesto.filter(y=>y!==x)}
    const f=fotoDe(o,s.label),tipo=f&&!im(archivo(f)).falla?FOTOS[f].tipo:null,x={paso:s,o,foto:f,tipo,nace:quieto.matches?-1e9:performance.now(),x:0,y:0};
    if(tipo==='monton')[x.x,x.y]=donde?dentro(donde):sitio(puesto.filter(y=>y.tipo==='monton').map(y=>[y.x,y.y]));
    if(tipo==='salsa'){x.salsa=salsa(FOTOS[f]);x.va=0;if(quieto.matches){for(let i=0;i<=160;i++)x.salsa.a(...zigzag(i/160),!i);x.salsa.pinta();x.va=1}}
    puesto.push(x);aviso='';pinta();dice(x,true);return x;
  }
  function quita(x,{callado}={}){historia.push(foto());vete(x);puesto=puesto.filter(y=>y!==x);aviso='';pinta();if(!callado)dice(x,false)}
  function dice(x,si){const m=suma();di(`${nombre(x.o)}: ${si?x.tipo?t('en el bol'):t('en tu pedido, sin foto'):t('fuera')}. ${t('Llevas {n}',{n:euros(m)})}`)}
  const suma=()=>T.baseMinor+puesto.reduce((a,x)=>a+x.o.deltaMinor,0)+(extra&&T.suggestion?T.suggestion.deltaMinor:0),archivo=f=>({base:'base-',monton:'monton-',lluvia:'lluvia-',salsa:'bote-'})[FOTOS[f].tipo]+f;

  /* ── pintar los textos ── */
  const botones=new Map();
  function cosa(s,o){
    const f=fotoDe(o,s.label),b=h('button',{type:'button',class:'bol-cosa','data-opcion':o.id});let baja=null;
    b.addEventListener('click',e=>{if(b._arrastro){b._arrastro=false;return}const x=esta(s,o);if(x)quita(x);else pon(s,o)});
    b.addEventListener('pointerenter',()=>f&&im(archivo(f)));b.addEventListener('focus',()=>f&&im(archivo(f)));
    /* arrastrar: con ratón, al moverlo; con el dedo, tras dejarlo un momento quieto. Así la página se sigue pudiendo bajar */
    b.addEventListener('pointerdown',e=>{if(e.button||!f||cierre||b.getAttribute('aria-disabled')==='true'||esta(s,o))return;b._arrastro=false;baja={x:e.clientX,y:e.clientY,id:e.pointerId,dedo:e.pointerType!=='mouse'};if(!baja.dedo)try{b.setPointerCapture(e.pointerId)}catch{}if(baja.dedo)baja.r=setTimeout(()=>baja&&coge(e.clientX,e.clientY),170)});
    const mueve=e=>{if(!baja||e.pointerId!==baja.id)return;if(!baja.mano){if(Math.hypot(e.clientX-baja.x,e.clientY-baja.y)<7)return;if(baja.dedo){suelta();return}coge(e.clientX,e.clientY)}lleva(e.clientX,e.clientY)};
    function coge(x,y){im(archivo(f));try{b.setPointerCapture(baja.id)}catch{}const e=escala(),tam=(f&&FOTOS[f].tipo==='salsa'?17:FOTOS[f].tipo==='monton'?9.2*1.12:12.6*.7)*e.s,n=h('img',{class:'bol-mano',alt:'',src:DIR+(FOTOS[f].tipo==='monton'?archivo(f):FOTOS[f].tipo==='salsa'?'bote-'+f:'bandeja-'+f)+'.webp',width:Math.round(tam),height:Math.round(tam)});document.body.append(n);baja.mano=n;baja.tam=tam;lleva(x,y)}
    function lleva(x,y){const e=escala(),sal=FOTOS[f].tipo==='salsa',dx=sal?5.7*e.s:0;baja.mano.style.transform=`translate(${x-baja.tam/2+dx}px,${y-baja.tam/2-dx}px)`;const p=enBol(x,y),d=Math.hypot(...p)<6.9;
      if(sal){if(d){baja.echa||=empieza();if(baja.echa&&baja.echa.salsa.largo()<MAXIMO){baja.echa.salsa.a(...p,!baja.sigue);baja.sigue=true;pide()}}else baja.sigue=false}else baja.sobre=d?p:null;brillo=!sal&&d;pide()}
    const empieza=()=>{const x=pon(s,o);if(x&&x.salsa){x.salsa.limpia();x.va=1;x.mano=true}return x};
    function suelta(e){if(!baja)return;clearTimeout(baja.r);const m=baja;baja=null;brillo=false;if(!m.mano)return;m.mano.remove();b._arrastro=true;setTimeout(()=>{b._arrastro=false},60);if(m.sobre&&e?.type==='pointerup')pon(s,o,m.sobre);if(m.echa&&m.echa.salsa.largo()<4){/* apenas una gota: se echa sola */m.echa.salsa.limpia();m.echa.va=0;m.echa.nace=performance.now()}pide()}
    b.addEventListener('pointermove',mueve);b.addEventListener('pointerup',suelta);b.addEventListener('pointercancel',suelta);b.addEventListener('touchmove',e=>{if(baja?.mano)e.preventDefault()},{passive:false});b.addEventListener('contextmenu',e=>{if(baja?.dedo)e.preventDefault()});b.addEventListener('dragstart',e=>e.preventDefault());
    const i=h('img',{alt:'',loading:'lazy',decoding:'async',draggable:'false',width:300,height:300,src:DIR+(f?(FOTOS[f].tipo==='salsa'?'bote-':'bandeja-')+f:'bandeja-vacia')+'.webp'}),r=h('span',{class:'rotulo'});r.hidden=!!f;i.onerror=()=>{i.onerror=null;i.src=DIR+'bandeja-vacia.webp';r.hidden=false};
    b.append(h('span',{class:'foto'},i,r),h('b'),h('small',{class:'mas'}),h('small',{class:'al'}));b.pinta=()=>{
      const si=!!esta(s,o),no=si?'':porque(s,o),al=o.allergens.length?o.allergens.map(a=>t(K.ALLERGEN_LABELS[a])).join(', '):t('Sin alérgenos declarados'),[,n,m,a]=b.children;b.setAttribute('aria-pressed',si);b.toggleAttribute('data-sin-foto',!f);if(no)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');
      r.textContent=n.textContent=nombre(o);r.setAttribute('aria-hidden','true');m.textContent=no||(o.deltaMinor?`+${euros(o.deltaMinor)}`:t('Incluido'));a.textContent=o.confirmed?al:`${al} · ${t('por confirmar')}`;a.classList.toggle('falta',!o.confirmed)};return b;
  }
  pasos.append(...T.steps.map(s=>{const hd=h('h2',{tabindex:'-1',id:'bol-'+s.id}),c=h('p',{class:'cuantos'}),f=h('section',{class:'bol-paso','data-paso':s.id,'aria-labelledby':'bol-'+s.id},hd,c,h('ul',{class:'bol-mostrador'},s.options.map(o=>{const b=cosa(s,o);botones.set(clave(s.id,o.id),b);return h('li',{},b)})));f.pinta=ahora=>{const n=de(s).length;hd.textContent=t(s.label);c.textContent=n&&s.max>1?t('{n} de {m}',{n,m:s.max}):s.min===0?s.max===1?t('Si quieres, uno'):t('Si quieres, hasta {n}',{n:s.max}):s.max===1?t('Elige uno'):s.min===s.max?t('Elige {n}',{n:s.max}):t('Elige de {a} a {b}',{a:s.min,b:s.max});f.toggleAttribute('data-ahora',ahora)};return f}));
  function pinta(){
    const q=K.quote(T,picks(),1,extra),falta=T.steps.find(s=>de(s).length<s.min),en=I.lang();nodo.lang=en;
    cab.replaceChildren(h('h1',{},t(T.name)),h('p',{},t(matchMedia('(pointer:coarse)').matches?'Toca un ingrediente para ponerlo. O déjalo pulsado y llévalo a su sitio.':'Haz clic en un ingrediente para ponerlo. O arrástralo a su sitio.')));
    escena.setAttribute('role','group');escena.setAttribute('aria-label',t('Tu bol'));des.setAttribute('aria-label',t('Deshacer'));des.title=t('Deshacer');des.disabled=!historia.length;
    for(const f of pasos.children)f.pinta(!cierre&&T.steps.find(s=>s.id===f.dataset.paso)===falta);for(const b of botones.values())b.pinta();
    /* las asas: mover o quitar lo que ya está en el bol */
    const ms=puesto.filter(x=>x.tipo==='monton');for(const a of [...asas.children])if(!ms.some(x=>x.o===a._x.o))a.remove();
    for(const x of ms){let a=[...asas.children].find(a=>a._x.o===x.o);if(!a){a=asa();asas.append(a)}a._x=x;a.setAttribute('aria-label',t('{n}, en el bol. Flechas para moverlo, Suprimir para quitarlo.',{n:nombre(x.o)}))}
    /* la nota */
    const filas=T.steps.flatMap(s=>s.options.filter(o=>esta(s,o)).map(o=>({s,o,k:clave(s.id,o.id)}))),al=q.allergens,nl=new Set(filas.map(f=>f.k));
    nota.setAttribute('aria-label',t('Tu bol, por escrito'));
    if(cerrado)nota.replaceChildren(h('h2',{},t('Así lo recibe cocina')),h('pre',{lang:'es'},K.kitchenText(T,cerrado)),h('div',{class:'bol-al'},onAdd?null:h('p',{},t('Ensayo: no se ha enviado ningún pedido.')),h('p',{},h('button',{type:'button',class:'bol-btn','data-bol':'abrir',style:'color:#f5f0e6',onclick:abre},t('Abrir y cambiar')))));
    else nota.replaceChildren(h('h2',{},t('Tu bol, por escrito')),h('ul',{},h('li',{},h('span',{},t(T.name)),h('span',{},euros(T.baseMinor))),filas.map(f=>h('li',{class:!escritas.has(f.k)&&'nueva'},h('span',{},nombre(f.o)+(fotoDe(f.o,f.s.label)?'':` · ${t('sin foto')}`)),h('span',{},f.o.deltaMinor?'+'+euros(f.o.deltaMinor):'—'),h('button',{type:'button','data-quita':f.o.id,'aria-label':t('Quitar {n}',{n:nombre(f.o)}),onclick:()=>{const b=botones.get(f.k);quita(esta(f.s,f.o));b.focus({preventScroll:true})}},t('Quitar'))))),
      h('div',{class:'bol-al','data-estado':al.status},h('p',{},h('strong',{},t('Alérgenos')+': '),al.labels.length?al.labels.map(x=>t(x)).join(', '):t('ninguno declarado')),al.status==='pending'&&h('p',{},t('Falta que el local confirme: {n}. Si tienes alergia, pregunta antes de pedir.',{n:puesto.filter(x=>!x.o.confirmed).map(x=>nombre(x.o)).join(', ')||al.pending.join(', ')}))),
      T.suggestion&&!T.suggestion.soldOut&&q.ok&&h('label',{class:'bol-extra'},(()=>{const c=h('input',{type:'checkbox','data-bol':'extra',onchange:()=>{extra=c.checked;pinta();nota.querySelector('[data-bol=extra]').focus({preventScroll:true})}});c.checked=extra;return c})(),h('span',{},t('Añadir {n}',{n:t(T.suggestion.label)})+` · +${euros(T.suggestion.deltaMinor)}`)));
    escritas=nl;
    total.replaceChildren(euros(q.ok?q.unitMinor:suma()),h('small',{},q.ok?t('Precio final'):t('Hasta ahora')));
    boton.hidden=!!cierre;boton.textContent=falta?t('Falta: {n}',{n:t(falta.label).toLowerCase()}):onAdd?t('Cerrar y añadir'):t('Cerrar el bol');boton.toggleAttribute('data-listo',q.ok);avisa.textContent=aviso;nodo.toggleAttribute('data-cerrado',!!cierre);pide();
  }
  function sigue(){
    const falta=T.steps.find(s=>de(s).length<s.min);if(falta){const e=nodo.querySelector(`[data-paso="${CSS.escape(falta.id)}"] h2`);e.scrollIntoView({block:'start',behavior:quieto.matches?'auto':'smooth'});e.focus({preventScroll:true});return}
    const v=K.validateLine(T,K.configLine(T,picks(),1,extra));if(!v.ok){aviso=t('Algo de tu bol ya no está disponible. Revísalo, por favor.');pinta();return}
    for(let i=0;i<TAPAS;i++)im('tapa-'+i);cierre={t:quieto.matches?-1e9:0,linea:v.line};pinta();pide();
  }
  function listo(){const l=cierre.linea;cerrado=l;if(onAdd)try{onAdd(l)}catch{abre();aviso=t('No se pudo guardar en la bolsa de este navegador.');pinta();return}pinta();di(t('Bol cerrado. {n}',{n:euros(K.quote(T,l.picks,1,l.suggestion).unitMinor)}));nota.focus({preventScroll:true});nodo.scrollIntoView({block:'start',behavior:quieto.matches?'auto':'smooth'})}
  function abre(){cierre=null;cerrado=null;pinta();boton.focus({preventScroll:true})}
  function asa(){
    const a=h('button',{type:'button',class:'bol-asa'});let m=null;const corre=(x,y)=>{[a._x.x,a._x.y]=dentro([x,y]);pide()};
    a.addEventListener('keydown',e=>{const d={ArrowLeft:[-.4,0],ArrowRight:[.4,0],ArrowUp:[0,-.4],ArrowDown:[0,.4]}[e.key];if(d){e.preventDefault();corre(a._x.x+d[0],a._x.y+d[1])}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();const x=a._x,b=botones.get(clave(x.paso.id,x.o.id));quita(x);b.focus({preventScroll:true})}});
    a.addEventListener('pointerdown',e=>{if(e.button)return;const p=enBol(e.clientX,e.clientY);m={dx:a._x.x-p[0],dy:a._x.y-p[1],h:foto()};a.setPointerCapture(e.pointerId)});
    a.addEventListener('pointermove',e=>{if(!m)return;const p=enBol(e.clientX,e.clientY);if(m.h){historia.push(m.h);m.h=null;des.disabled=false}a._x.alza=1;corre(p[0]+m.dx,p[1]+m.dy)});
    const fin=()=>{if(m)a._x.alza=0;m=null;pide()};a.addEventListener('pointerup',fin);a.addEventListener('pointercancel',fin);return a;
  }

  /* ── la escena ── */
  let W=0,Hh=0,dpr=1,brillo=false;
  const escala=()=>{const s=Math.min(W/VISTA.w,Hh/VISTA.h);return {s,cx:W/2,cy:Hh/2+VISTA.cy*s}},enBol=(x,y)=>{const r=lienzo.getBoundingClientRect(),e=escala();return [(x-r.left-e.cx)/e.s,(y-r.top-e.cy)/e.s]};
  function mide(){const r=escena.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;Hh=r.height;dpr=Math.min(2,devicePixelRatio||1);const w=Math.round(W*dpr),k=Math.round(Hh*dpr);if(lienzo.width!==w||lienzo.height!==k){lienzo.width=w;lienzo.height=k}dibuja(performance.now())}
  const pide=()=>{if(!cuadro&&vivo)cuadro=requestAnimationFrame(n=>{cuadro=0;if(dibuja(n))pide()})};
  function dibuja(n){
    if(!vivo||!W)return false;let sigue=false;const e=escala(),s=e.s,marco=(i,a=1)=>{if(!i)return;ctx.globalAlpha=a;ctx.drawImage(i,e.cx-12*s,e.cy-15*s,24*s,27*s);ctx.globalAlpha=1};
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);ctx.imageSmoothingQuality='high';
    const caja=im('caja');marco(caja.lista);
    const vida=(x,d)=>{const i=im(archivo(x.foto));if(!i.lista&&x.tipo!=='salsa'){x.nace=Math.max(x.nace,quieto.matches?-1e9:n);return -1}const k=cl((n-x.nace)/d);if(k<1)sigue=true;return k},fuera=x=>{const k=1-cl((n-x.muere)/200);if(k>0)sigue=true;return k};yendo=yendo.filter(x=>n-x.muere<200);
    const todo=[...yendo,...puesto],capa=k=>todo.filter(x=>x.tipo===k),alfa=x=>x.muere?fuera(x):1;
    for(const x of capa('base')){const k=x.muere?1:vida(x,CAE);if(k<0)continue;const u=sale(k);ctx.save();ctx.beginPath();ctx.arc(e.cx,e.cy,s*(1+7*u),0,7);ctx.clip();marco(im(archivo(x.foto)).lista,alfa(x));ctx.restore()}
    for(const x of capa('monton')){const i=im(archivo(x.foto)).lista,k=x.muere?1:vida(x,CAE);if(k<0||!i)continue;/* quitado antes de que llegue su foto: no hay nada que borrar */const u=sale(k),r=k<1?Math.sin(k*Math.PI*2.2)*(1-k)*.05:0,al=x.alza?1.08:1,l=9.2*1.12*s*(1+.5*(1-u)+r)*al*(x.muere?.92+.08*alfa(x):1);ctx.globalAlpha=cl(k*3)*alfa(x);ctx.drawImage(i,e.cx+x.x*s-l/2,e.cy+(x.y-(1-u)*2.6-(x.alza?.3:0))*s-l/2,l,l);ctx.globalAlpha=1}
    for(const x of capa('salsa')){
      const D=x.salsa;if(x.va<1){const k=cl((n-x.nace-180)/ECHA),a=Math.round(x.va*160),b=Math.round(k*160);if(k>0)for(let i=a?a+1:0;i<=b;i++)D.a(...zigzag(i/160),i===0);x.va=k}D.pinta();if(x.va<1||(!x.mano&&n-x.nace<ECHA+420))sigue=true;
      const l=D.ancho*s;ctx.save();ctx.globalAlpha=alfa(x);ctx.shadowColor='rgba(25,12,4,.5)';ctx.shadowBlur=.16*s*dpr;ctx.shadowOffsetX=.05*s*dpr;ctx.shadowOffsetY=.10*s*dpr;ctx.drawImage(D.lienzo,e.cx-l/2,e.cy-l/2,l,l);ctx.restore()}
    for(const x of capa('lluvia')){const k=x.muere?1:vida(x,LLUEVE);if(k<0)continue;const i=im(archivo(x.foto)).lista;if(k>=1){marco(i,alfa(x));continue}
      const g=16,a=i.naturalWidth/24,c=15/g;for(let j=0;j<g;j++)for(let q=0;q<g;q++){const z=((Math.sin(j*127.1+q*311.7)*43758.5)%1+1)%1,u=cl((k-z*.6)/.4);if(!u)continue;const v=sale(u),px=-7.5+q*c,py=-7.5+j*c;ctx.globalAlpha=cl(u*2.5);ctx.drawImage(i,(px+12)*a,(py+15)*a,c*a,c*a,e.cx+px*s,e.cy+(py-(1-v)*3)*s,c*s,c*s)}ctx.globalAlpha=1}
    if(brillo){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.beginPath();ctx.arc(e.cx,e.cy,6.9*s,0,7);ctx.stroke();ctx.setLineDash([])}
    for(const x of capa('salsa'))if(!x.muere&&!x.mano){const k=(n-x.nace)/1,b=im(archivo(x.foto)).lista,f=k-180-ECHA;if(b&&f<240&&k<ECHA+420){const p=zigzag(cl((k-180)/ECHA)),l=17*s,d=5.7*s;ctx.globalAlpha=cl(k/160)*(1-cl(f/240));ctx.drawImage(b,e.cx+p[0]*s+d-l/2,e.cy+p[1]*s-d-l/2-(1-cl(k/160))*2*s,l,l);ctx.globalAlpha=1}}
    if(cierre){const todas=Array.from({length:TAPAS},(_,i)=>im('tapa-'+i));if(!todas.every(i=>i.lista||i.falla))sigue=true;else{if(!cierre.t)cierre.t=n;const k=cl((n-cierre.t)/CIERRA),u=k<.5?2*k*k:1-2*(1-k)**2;marco(todas[Math.min(TAPAS-1,Math.floor(u*TAPAS))].lista);
      if(k>=1){const v=cl((n-cierre.t-CIERRA)/420);sello(e,sale(v));if(v<1)sigue=true;else if(!cerrado)queueMicrotask(()=>cierre&&!cerrado&&listo())}else sigue=true}}
    for(const a of asas.children){const x=a._x,d=Math.max(36,5.2*s);a.style.cssText=`left:${e.cx+x.x*s}px;top:${e.cy+x.y*s}px;width:${d}px;height:${d}px`}
    return sigue;
  }
  /* el nombre del local, estampado en la tapa */
  function sello(e,a){const s=e.s,txt=String(marca.nombre||T.name).slice(0,48),w=15*s;ctx.save();ctx.globalAlpha=a*.86;ctx.fillStyle='#2b1a0d';ctx.textAlign='center';ctx.textBaseline='middle';let z=2.6*s;ctx.font=`600 ${z}px "Playfair Display",Georgia,serif`;let l=[txt];if(ctx.measureText(txt).width>w*1.5&&/\s/.test(txt)){const p=txt.split(/\s+/),m=Math.ceil(p.length/2);l=[p.slice(0,m).join(' '),p.slice(m).join(' ')]}const an=Math.max(...l.map(x=>ctx.measureText(x).width));z*=Math.min(1,w/an);ctx.font=`600 ${z}px "Playfair Display",Georgia,serif`;l.forEach((x,i)=>ctx.fillText(x,e.cx,e.cy-.6*s+(i-(l.length-1)/2)*z*1.12));ctx.font=`500 ${.82*s}px system-ui,sans-serif`;ctx.fillText(t(T.name),e.cx,e.cy+(l.length*.56+.4)*z+.8*s,w);ctx.restore()}
  /* el fondo de la escena solo se pone cuando la página pasa por detrás */
  const tapa=()=>escena.toggleAttribute('data-arriba',cab.getBoundingClientRect().bottom<escena.getBoundingClientRect().top-1);addEventListener('scroll',tapa,{passive:true,capture:true});
  const ro=new ResizeObserver(mide);ro.observe(escena);const off=I.onChange(()=>{escritas=new Set(T.steps.flatMap(s=>s.options.map(o=>clave(s.id,o.id))));pinta()}),calma=()=>pide();quieto.addEventListener?.('change',calma);
  document.fonts?.load?.('600 20px "Playfair Display"').then(pide,()=>{});pinta();mide();
  return {nodo,estado:()=>({puesto:puesto.map(x=>({paso:x.paso.id,id:x.o.id,foto:x.foto,tipo:x.tipo,x:x.x,y:x.y,largo:x.salsa?.largo()})),quieta:!cuadro&&[...ims.values()].every(i=>i.lista||i.falla),total:suma(),cerrado,cerrando:!!cierre,fallan:[...ims].filter(([,i])=>i.falla).map(([k])=>k),bol:(()=>{const r=lienzo.getBoundingClientRect(),e=escala();return {x:r.left+e.cx,y:r.top+e.cy,s:e.s}})()}),cerrar:sigue,destruye(){vivo=false;removeEventListener('scroll',tapa,{capture:true});cancelAnimationFrame(cuadro);ro.disconnect();off();quieto.removeEventListener?.('change',calma);document.querySelectorAll('.bol-mano').forEach(x=>x.remove());ims.clear();lienzo.width=lienzo.height=0;nodo.remove()}};
}

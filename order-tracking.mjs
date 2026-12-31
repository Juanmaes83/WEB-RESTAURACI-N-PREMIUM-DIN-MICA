/* FS13 · Pantalla de seguimiento del cliente (seguimiento.html?r=<restaurante>&pedido=<ref>#t=<token>).
   El token viaja en el fragmento (#t=…), que el navegador NO envía al servidor ni a los registros; se guarda
   en sessionStorage para recargar y se borra del URL visible. Se actualiza cada 20 s y al volver a la pestaña;
   sin conexión muestra la última vista con su hora (fetchWithFallback) y un botón para reintentar.
   F3 (dormido salvo CAJA_TEST, nunca en Producción): la caja que se abre al llegar el estado «listo» y la página también en inglés (docs/LA-CAJA-QUE-SE-ABRE.md). */
import {fetchWithFallback} from './commerce/tracking.mjs';
/* M09 (dormido salvo M09_TEST, nunca en Producción): retraso dicho con honestidad y cancelación explicada */
import {statusNote} from './commerce/repeat-order.mjs';

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* la página se repinta en cada consulta: lo que no cambia se queda donde estaba. Si se cambiara todo, un toque a medias en un botón se perdería y el teclado perdería el foco */
const put=(root,...kids)=>{const a=kids.flat().filter(k=>k!=null&&k!==false);a.forEach((n,i)=>{const o=root.childNodes[i];if(!o)root.append(n);else if(o!==n&&!o.isEqualNode(n))o.replaceWith(n)});while(root.childNodes.length>a.length)root.lastChild.remove()};
let I=null;const T=(s,v)=>I?I.t(s,v):v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s,loc8=()=>I?.lang()==='en'?'en-GB':'es-ES';
const money=(m,c)=>{try{return (m/100).toLocaleString(loc8(),{style:'currency',currency:c||'EUR'})}catch{return ''}};
const hour=iso=>{try{return new Date(iso).toLocaleTimeString(loc8(),{hour:'2-digit',minute:'2-digit'})}catch{return ''}};
/* el enlace (2 h, sin datos personales) se recuerda en este navegador para que el aviso del móvil reabra la página */
const store={get:k=>{try{return localStorage.getItem(k)||sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{try{sessionStorage.setItem(k,v)}catch{}}}};

export function start({root=document.getElementById('app'),fetchImpl=fetch,every=20000,loc=location,now=()=>Date.now(),onCaja}={}){
  const q=new URLSearchParams(loc.search),ref=q.get('pedido')||'',rid=q.get('r')||'';
  const frag=new URLSearchParams(String(loc.hash||'').slice(1)).get('t');
  if(frag){store.set('rs-track:'+ref,frag);try{history.replaceState(null,'',loc.pathname+loc.search)}catch{}}
  const token=frag||store.get('rs-track:'+ref);
  const cache={};let timer=0,caja=null,again=()=>{};let barra=null;const bar=()=>I?barra??=h('div',{class:'cv-idioma'},I.picker()):null;
  /* F3: si está despierta, llega la caja y el inglés. Si no, la página es la de siempre y no se carga nada más */
  const cajaReady=!rid?Promise.resolve():fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'caja-status'})}).then(r=>r.json()).then(async j=>{
    if(j?.enabled!==true||!('name' in j))return;const m=await import('./caja.mjs');I=await m.idiomas();caja=m.create({brand:{name:j.name||'',accent:j.accent||null,logo:j.logo||null},pack:j.pack,house:j.house,site:{origin:globalThis.location?.origin||'',id:rid},I});onCaja?.(caja);I.onChange(()=>{document.title=T('Tu pedido');again()});document.title=T('Tu pedido');again()}).catch(()=>{});
  const gone=()=>{again=gone;put(root,bar(),h('h1',{},T('Tu pedido')),
    h('p',{},T('No encontramos este pedido o el enlace ha caducado.')),
    h('p',{class:'note'},T('El enlace de seguimiento dura 2 horas. Si necesitas ayuda, contacta con el restaurante y dales tu referencia.')))};
  if(!ref||!token||!rid){gone();return cajaReady}
  /* C9 · pedido de mesa: lo que este móvil recuerda de él (qué mesa y en qué idioma), para decirlo y para volver a pedir */
  const mesa=(()=>{try{return (JSON.parse(localStorage.getItem('fs-mesa-pedidos:'+rid)||'[]')||[]).find(x=>x?.ref===ref)||null}catch{return null}})();
  if(mesa?.l==='en')import('./caja.mjs').then(async m=>{I??=await m.idiomas();document.documentElement.lang='en';document.title=T('Tu pedido');again()}).catch(()=>{});
  /* si cierra la página del pago, Stripe no avisa: el pedido se queda «sin pagar». Lo dice esta vuelta, y así se cuenta */
  const sinPagar=o=>o.mesa&&o.status==='awaiting_payment'&&(q.get('pago')==='cancelado'||mesa?.no===true);
  if(mesa&&q.get('pago')==='cancelado')try{localStorage.setItem('fs-mesa-pedidos:'+rid,JSON.stringify(JSON.parse(localStorage.getItem('fs-mesa-pedidos:'+rid)).map(x=>x?.ref===ref?{...x,no:true}:x)))}catch{}
  const paso=s=>T(last?.order?.mesa&&s.id==='picked_up'?'Servido':s.label);
  let m09=false,last=null;
  const m09Ready=fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'m09-status'})})
    .then(r=>r.json()).then(j=>{m09=j?.enabled===true;if(m09&&last)paint(last)}).catch(()=>{});

  function paint(r){
    last=r;again=()=>paint(r);
    if(!r.ok&&!r.offline)return gone();
    if(!r.ok){put(root,bar(),h('h1',{},T('Tu pedido')),h('p',{},T('Sin conexión.')),retry());return}
    const o=r.order,cur=o.progress?.steps.filter(s=>s.done).at(-1)?.id;
    const honest=m09?statusNote(o,now(),m=>money(m,o.currency)):null;
    if(!o.mesa)caja?.set(o);   /* la caja es para llevar */
    put(root,bar(),
      h('h1',{},T('Tu pedido')),
      h('p',{class:'ref'},o.ref),
      h('span',{class:'state','data-s':o.status},sinPagar(o)?T('Sin pagar'):paso({id:o.status,label:o.label})),
      h('p',{class:'meta'},(o.mesa?mesa?.label?T('Te lo llevamos: {m}',{m:mesa.label}):T('Te lo llevamos a la mesa'):T(o.mode==='delivery'?'Entrega a domicilio':'Recogida en el local'))+(o.slot?' · '+hour(o.slot):'')),
      caja&&!o.mesa?caja.node:null,
      o.progress?h('ol',{class:'steps','aria-label':T('Progreso')},o.progress.steps.map(s=>h('li',{class:(s.done?'done':'')+(s.id===cur?' now':''),...(s.id===cur?{'aria-current':'step'}:{})},paso(s)))):null,
      /* C39: con cosas de la barra y de la cocina, cada una por su lado */
      o.parts?.length?h('section',{class:'partes','aria-label':T('Cada parte de tu pedido')},o.parts.map(p=>h('div',{class:'parte','data-p':p.status},h('div',{class:'parte-t'},h('strong',{},T(p.id==='bar'?'De la barra':'De la cocina')),h('span',{},T({pending:'En cola',preparing:'Preparando',ready:'Listo'}[p.status]))),h('p',{},p.lines.map(l=>l.qty+' × '+l.name).join(', '))))):null,
      o.status==='payment_failed'||sinPagar(o)?h('p',{},T('El pago no se completó. No se ha cobrado nada; puedes volver a pedir.')):null,
      o.status==='awaiting_payment'&&!sinPagar(o)?h('p',{},T('Estamos confirmando el pago con tu banco.')):null,
      honest?h('p',{class:'honest','data-m09-note':honest.kind,role:honest.kind==='late'?'status':null},I?noteText(honest,o):honest.text):null,
      h('div',{class:'card'},h('ul',{},o.lines.map(l=>h('li',{},h('span',{},l.qty+' × '+l.name),h('span',{},money(l.unitMinor*l.qty,o.currency))))),
        h('div',{class:'total'},h('ul',{},h('li',{},h('span',{},T('Total')),h('span',{},money(o.totalMinor,o.currency))))),
        o.refundedMinor?h('p',{class:'note'},T('Devuelto: {v}',{v:money(o.refundedMinor,o.currency)})):null),
      o.mesa&&/^[0-9a-f]{16}$/.test(mesa?.code||'')?h('a',{class:'btn',href:`/mesa-pedir.html?r=${encodeURIComponent(rid)}&c=${mesa.code}${I?.lang()==='en'?'&l=en':''}`,'data-mesa-otra':''},T(['awaiting_payment','payment_failed'].includes(o.status)?'Volver a mi pedido':'Pedir algo más')):null,
      r.offline?[h('p',{class:'note'},T('Sin conexión. Última actualización a las {h}.',{h:hour(r.lastUpdate)})),retry()]
        :[pushButton(o.status),h('p',{class:'note'},T('Actualizado a las {h}. Esta página se actualiza sola.',{h:hour(o.updatedAt)}))]);
  }
  /* las mismas frases de statusNote, con huecos para poder decirlas en inglés */
  const noteText=(n,o)=>n.kind==='late'?T('Va con retraso: la hora prevista ya ha pasado (hace {n} min). El restaurante sigue con tu pedido y esta página cambiará en cuanto avance. Si tienes prisa, llama al restaurante.',{n:n.minutes})
    :Number(o.refundedMinor)>0?T('El restaurante ha cancelado este pedido. Te ha devuelto {v}; puede tardar unos días en verse en tu banco. Si tienes dudas, llama al restaurante y dales tu referencia.',{v:money(o.refundedMinor,o.currency)}):T('El restaurante ha cancelado este pedido. Si llegaste a pagar, recibirás la devolución. Si tienes dudas, llama al restaurante y dales tu referencia.');
  let pushKey=null;
  const pushOk=()=>typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof PushManager!=='undefined'&&typeof Notification!=='undefined';
  const pushButton=status=>{
    if(!pushKey||!pushOk()||['picked_up','delivered','cancelled','payment_failed'].includes(status))return null;
    if(Notification.permission==='granted'&&store.get('rs-push:'+ref))return h('p',{class:'note'},T('Te avisaremos en este dispositivo cuando cambie tu pedido.'));
    const b=h('button',{type:'button','data-push':''},T('Avisarme en este móvil'));
    b.onclick=async()=>{b.disabled=true;b.textContent=T('Activando…');
      try{
        const perm=await Notification.requestPermission();if(perm!=='granted')throw new Error('denied');
        const reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;
        const key=Uint8Array.from(atob(pushKey.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-pushKey.length%4)%4)),c=>c.charCodeAt(0));
        const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
        const res=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'track',ref,token,subscribe:sub.toJSON()})});
        const d=await res.json();if(!d.ok)throw new Error('server');
        store.set('rs-push:'+ref,'1');b.replaceWith(h('p',{class:'note'},T('Listo: te avisaremos en este dispositivo.')));
      }catch(e){b.disabled=false;b.textContent=T('Avisarme en este móvil');
        b.after(h('p',{class:'note'},T(e.message==='denied'?'Has bloqueado los avisos. Puedes permitirlos en los ajustes del navegador.':'No se pudieron activar los avisos. En iPhone, primero añade esta página a la pantalla de inicio.')))}};
    return b;
  };
  const retry=()=>{const b=h('button',{type:'button'},T('Reintentar'));b.onclick=()=>load();return b};
  async function load(){
    clearTimeout(timer);
    const r=await fetchWithFallback(async()=>{
      const res=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({restaurantId:rid,action:'track',ref,token})});
      const d=await res.json();if(d?.pushKey)pushKey=d.pushKey;return d;
    },cache);
    paint(r);
    const final=['picked_up','delivered','cancelled','payment_failed'].includes(r.order?.status);
    if(every&&r.ok&&!final)timer=setTimeout(load,every);
  }
  if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
  return Promise.all([load(),m09Ready,cajaReady]).then(()=>{});
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__noAutoStart)start();

/* FS13 · Pantalla de seguimiento del cliente (seguimiento.html?r=<restaurante>&pedido=<ref>#t=<token>).
   El token viaja en el fragmento (#t=…), que el navegador NO envía al servidor ni a los registros; se guarda
   en sessionStorage para recargar y se borra del URL visible. Se actualiza cada 20 s y al volver a la pestaña;
   sin conexión muestra la última vista con su hora (fetchWithFallback) y un botón para reintentar. */
import {fetchWithFallback} from './commerce/tracking.mjs';
/* M09 (dormido salvo M09_TEST, nunca en Producción): retraso dicho con honestidad y cancelación explicada */
import {statusNote} from './commerce/repeat-order.mjs';

function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const put=(root,...kids)=>root.replaceChildren(...kids.flat().filter(k=>k!=null&&k!==false));
const money=(m,c)=>{try{return (m/100).toLocaleString('es-ES',{style:'currency',currency:c||'EUR'})}catch{return ''}};
const hour=iso=>{try{return new Date(iso).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}catch{return ''}};
/* el enlace (2 h, sin datos personales) se recuerda en este navegador para que el aviso del móvil reabra la página */
const store={get:k=>{try{return localStorage.getItem(k)||sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{try{sessionStorage.setItem(k,v)}catch{}}}};

export function start({root=document.getElementById('app'),fetchImpl=fetch,every=20000,loc=location,now=()=>Date.now()}={}){
  const q=new URLSearchParams(loc.search),ref=q.get('pedido')||'',rid=q.get('r')||'';
  const frag=new URLSearchParams(String(loc.hash||'').slice(1)).get('t');
  if(frag){store.set('rs-track:'+ref,frag);try{history.replaceState(null,'',loc.pathname+loc.search)}catch{}}
  const token=frag||store.get('rs-track:'+ref);
  const cache={};let timer=0;
  const gone=()=>put(root,h('h1',{},'Tu pedido'),
    h('p',{},'No encontramos este pedido o el enlace ha caducado.'),
    h('p',{class:'note'},'El enlace de seguimiento dura 2 horas. Si necesitas ayuda, contacta con el restaurante y dales tu referencia.'));
  if(!ref||!token||!rid){gone();return Promise.resolve()}
  let m09=false,last=null;
  const m09Ready=fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'m09-status'})})
    .then(r=>r.json()).then(j=>{m09=j?.enabled===true;if(m09&&last)paint(last)}).catch(()=>{});

  function paint(r){
    last=r;
    if(!r.ok&&!r.offline)return gone();
    if(!r.ok){put(root,h('h1',{},'Tu pedido'),h('p',{},'Sin conexión.'),retry());return}
    const o=r.order,cur=o.progress?.steps.filter(s=>s.done).at(-1)?.id;
    const honest=m09?statusNote(o,now(),m=>money(m,o.currency)):null;
    put(root,
      h('h1',{},'Tu pedido'),
      h('p',{class:'ref'},o.ref),
      h('span',{class:'state','data-s':o.status},o.label),
      h('p',{class:'meta'},(o.mode==='delivery'?'Entrega a domicilio':'Recogida en el local')+(o.slot?' · '+hour(o.slot):'')),
      o.progress?h('ol',{class:'steps','aria-label':'Progreso'},o.progress.steps.map(s=>h('li',{class:(s.done?'done':'')+(s.id===cur?' now':''),...(s.id===cur?{'aria-current':'step'}:{})},s.label))):null,
      o.status==='payment_failed'?h('p',{},'El pago no se completó. No se ha cobrado nada; puedes volver a pedir.'):null,
      o.status==='awaiting_payment'?h('p',{},'Estamos confirmando el pago con tu banco.'):null,
      honest?h('p',{class:'honest','data-m09-note':honest.kind,role:honest.kind==='late'?'status':null},honest.text):null,
      h('div',{class:'card'},h('ul',{},o.lines.map(l=>h('li',{},h('span',{},l.qty+' × '+l.name),h('span',{},money(l.unitMinor*l.qty,o.currency))))),
        h('div',{class:'total'},h('ul',{},h('li',{},h('span',{},'Total'),h('span',{},money(o.totalMinor,o.currency))))),
        o.refundedMinor?h('p',{class:'note'},'Devuelto: '+money(o.refundedMinor,o.currency)):null),
      r.offline?[h('p',{class:'note'},'Sin conexión. Última actualización a las '+hour(r.lastUpdate)+'.'),retry()]
        :[pushButton(o.status),h('p',{class:'note'},'Actualizado a las '+hour(o.updatedAt)+'. Esta página se actualiza sola.')]);
  }
  let pushKey=null;
  const pushOk=()=>typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof PushManager!=='undefined'&&typeof Notification!=='undefined';
  const pushButton=status=>{
    if(!pushKey||!pushOk()||['picked_up','delivered','cancelled','payment_failed'].includes(status))return null;
    if(Notification.permission==='granted'&&store.get('rs-push:'+ref))return h('p',{class:'note'},'Te avisaremos en este dispositivo cuando cambie tu pedido.');
    const b=h('button',{type:'button','data-push':''},'Avisarme en este móvil');
    b.onclick=async()=>{b.disabled=true;b.textContent='Activando…';
      try{
        const perm=await Notification.requestPermission();if(perm!=='granted')throw new Error('denied');
        const reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;
        const key=Uint8Array.from(atob(pushKey.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-pushKey.length%4)%4)),c=>c.charCodeAt(0));
        const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
        const res=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,action:'track',ref,token,subscribe:sub.toJSON()})});
        const d=await res.json();if(!d.ok)throw new Error('server');
        store.set('rs-push:'+ref,'1');b.replaceWith(h('p',{class:'note'},'Listo: te avisaremos en este dispositivo.'));
      }catch(e){b.disabled=false;b.textContent='Avisarme en este móvil';
        b.after(h('p',{class:'note'},e.message==='denied'?'Has bloqueado los avisos. Puedes permitirlos en los ajustes del navegador.':'No se pudieron activar los avisos. En iPhone, primero añade esta página a la pantalla de inicio.'))}};
    return b;
  };
  const retry=()=>{const b=h('button',{type:'button'},'Reintentar');b.onclick=()=>load();return b};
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
  return Promise.all([load(),m09Ready]).then(()=>{});
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__noAutoStart)start();

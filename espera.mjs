/* C05 · Lista de espera por QR (en rama, sin fusionar): espera.html?r=<restaurante>&n=<nombre>.
   El cliente se apunta con nombre o alias y personas. No se pide teléfono ni correo: el aviso de mesa lista
   aparece AQUÍ, con la página abierta (se consulta cada 15 s). Posición aproximada; ninguna hora prometida. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* inglés: solo cuando la página carga dos-idiomas.js (sala-enlace.mjs, 28/12); sin él, español como siempre */
const t=(s,v)=>{const I=globalThis.RestaurantIdiomas;return I?I.t(s,v):v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s};
export const POLL_MS=15000;
const STORE='food-studio.espera.';
export function positionText(ahead){
  if(ahead==null)return '';
  return ahead===0?t('Eres el siguiente.'):ahead===1?t('Hay 1 grupo delante de ti.'):t('Hay {n} grupos delante de ti.',{n:ahead});
}
export function graceText(seconds){
  const s=Math.max(0,Number(seconds)||0),m=Math.floor(s/60),r=s%60;
  return s?t('Tienes {m} para presentarte.',{m:`${m}:${String(r).padStart(2,'0')}`}):t('El tiempo de gracia ha terminado: habla con el equipo.');
}
const newKey=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,storage=localStorage,pollMs=POLL_MS,sala}={}){
  const q=new URLSearchParams(loc.search);
  const rid=/^[0-9a-f-]{36}$/i.test(q.get('r')||'')?q.get('r'):'';
  const name=(q.get('n')||'').slice(0,80);const heading=()=>t('Lista de espera · {l}',{l:name||t('el restaurante')});
  if(!rid){root.replaceChildren(h('h1',{},'Lista de espera'),h('p',{},'Este enlace no es válido. Pregunta al equipo del local.'));return}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,...body})})
    .then(r=>r.json().catch(()=>({ok:false,reason:'retry'})));
  const slot=STORE+rid;
  let saved=null;try{saved=JSON.parse(storage.getItem(slot)||'null')}catch{}
  const key=saved?.key||newKey();
  let timer=null,extra=null,last=null;
  const status=h('p',{class:'status',role:'status'});
  const stop=()=>{if(timer){clearTimeout(timer);timer=null}};
  const schedule=()=>{stop();timer=setTimeout(refresh,pollMs)};

  function joinForm(message){
    stop();last={form:message};
    const guest=h('input',{type:'text',maxlength:'60',required:'',autocomplete:'off',id:'es-guest',placeholder:t('Nombre o alias')});
    const party=h('input',{type:'number',min:'1',max:'20',value:'2',required:'',id:'es-party'});
    const form=h('form',{},h('label',{for:'es-guest'},t('Nombre o alias'),guest),h('label',{for:'es-party'},t('Personas'),party),
      h('button',{class:'btn primary',type:'submit'},t('Apuntarme')),
      h('p',{class:'note'},t('No pedimos teléfono ni correo. Deja esta página abierta: aquí verás el aviso cuando tu mesa esté lista.')));
    form.onsubmit=async e=>{e.preventDefault();status.textContent=t('Apuntando…');
      const r=await api({action:'wait',key,guest:guest.value.trim(),party:Number(party.value)});
      if(r.ok){saved={key,ticket:r.entry.ticket};storage.setItem(slot,JSON.stringify(saved));return show(r.entry)}
      status.textContent=r.reason==='closed'?t('La lista de espera está cerrada ahora mismo. Pregunta al equipo.'):
        r.reason==='full'?t('La lista está llena ahora mismo. Pregunta al equipo.'):
        r.reason==='party'?t('Para grupos de más de {n} personas, habla con el equipo.',{n:r.maxParty||t('ese número de')}):
        t('No se pudo apuntar. Inténtalo otra vez.');
      status.dataset.state='failed'};
    root.replaceChildren(h('h1',{},heading()),
      h('p',{},t('Si el local está completo, apúntate y te avisamos aquí cuando haya mesa. El orden es el de llegada; no damos horas.')),
      ...(message?[h('p',{},t(message))]:[]),form,status);extra?.painted(null);
  }
  function show(e){
    last=e;status.textContent='';delete status.dataset.state;
    if(['seated','absent','left'].includes(e.status)){
      storage.removeItem(slot);saved=null;stop();
      return joinForm(e.status==='seated'?'¡Que aproveche! Ya estás sentado.':e.status==='left'?'Has salido de la lista.':'El tiempo de tu mesa terminó y el equipo la pasó al siguiente.');
    }
    const leave=h('button',{class:'btn ghost',type:'button'},t('Ya no vengo'));
    leave.onclick=async()=>{const r=await api({action:'waitAnswer',ticket:e.ticket,answer:'leave'});if(r.entry)show(r.entry)};
    const parts=[h('h1',{},heading()),h('p',{},`${e.guest} · ${e.party} ${e.party===1?t('persona'):t('personas')}`)];
    if(e.status==='waiting')parts.push(h('p',{class:'big','data-ahead':String(e.ahead)},t('{n}º',{n:(e.ahead??0)+1})),h('p',{},positionText(e.ahead)),
      h('p',{class:'note'},t('Posición aproximada: puede cambiar si un grupo no cabe en la mesa que se libera. Te avisamos aquí.')),h('div',{class:'choices'},leave));
    if(e.status==='offered'||e.status==='coming'){
      const go=h('button',{class:'btn primary',type:'button'},e.status==='coming'?t('Ya hemos avisado al equipo'):t('Voy'));
      go.disabled=e.status==='coming';
      go.onclick=async()=>{const r=await api({action:'waitAnswer',ticket:e.ticket,answer:'confirm'});if(r.entry)show(r.entry)};
      parts.push(h('div',{class:'offer','data-offer':''},h('p',{class:'big'},t('¡Tu mesa está lista!')),h('p',{},t('{m}. Preséntate al equipo.',{m:e.table})),
        h('p',{'data-grace':''},graceText(e.graceSeconds))),h('div',{class:'choices'},go,e.status==='offered'?leave:null));
    }
    parts.push(status);root.replaceChildren(...parts);extra?.painted(e);schedule();
  }
  async function refresh(){
    const r=await api({action:'waitStatus',ticket:saved.ticket});
    if(r.ok){saved={...saved,ticket:r.entry.ticket};return show(r.entry)}
    if(r.status===404||r.reason==='unknown'){storage.removeItem(slot);return joinForm()}
    status.textContent=t('Sin conexión: lo volvemos a intentar.');extra?.offline();schedule();
  }
  /* dormida: solo si el servidor la enciende (WAITLIST_TEST, nunca en Producción); ante cualquier duda, no se usa */
  const asleep=()=>{root.dataset.espera='asleep';root.replaceChildren(h('h1',{},'Lista de espera'),h('p',{},'La lista de espera no está disponible ahora. Pregunta al equipo del local.'));return false};
  const ready=api({action:'espera-status'}).then(d=>{
    if(d?.ok!==true||d.enabled!==true)return asleep();
    if(saved?.ticket)refresh();else joinForm();
    /* los juegos de la espera (28/12, lote E): dormidos salvo SALA_TEST; si algo falla, la lista sigue igual */
    const again=()=>{const v=['es-guest','es-party'].map(i=>document.getElementById(i)?.value);if(last?.status)show(last);else{joinForm(last?.form);['es-guest','es-party'].forEach((i,k)=>{if(v[k])document.getElementById(i).value=v[k]})}};
    if(typeof window!=='undefined')import('./sala-enlace.mjs').then(m=>m.linkWait({root,rid,again,sala})).then(x=>{if(x){extra=x;x.painted(last?.status?last:null)}}).catch(()=>{});
    return true;
  },asleep);
  return {stop,ready};
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__ESPERA_TEST__)start();

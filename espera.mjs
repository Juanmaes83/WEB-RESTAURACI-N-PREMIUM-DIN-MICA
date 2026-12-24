/* C05 · Lista de espera por QR (en rama, sin fusionar): espera.html?r=<restaurante>&n=<nombre>.
   El cliente se apunta con nombre o alias y personas. No se pide teléfono ni correo: el aviso de mesa lista
   aparece AQUÍ, con la página abierta (se consulta cada 15 s). Posición aproximada; ninguna hora prometida. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const POLL_MS=15000;
const STORE='food-studio.espera.';
export function positionText(ahead){
  if(ahead==null)return '';
  return ahead===0?'Eres el siguiente.':ahead===1?'Hay 1 grupo delante de ti.':`Hay ${ahead} grupos delante de ti.`;
}
export function graceText(seconds){
  const s=Math.max(0,Number(seconds)||0),m=Math.floor(s/60),r=s%60;
  return s?`Tienes ${m}:${String(r).padStart(2,'0')} para presentarte.`:'El tiempo de gracia ha terminado: habla con el equipo.';
}
const newKey=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,storage=localStorage,pollMs=POLL_MS}={}){
  const q=new URLSearchParams(loc.search);
  const rid=/^[0-9a-f-]{36}$/i.test(q.get('r')||'')?q.get('r'):'';
  const name=(q.get('n')||'').slice(0,80)||'el restaurante';
  if(!rid){root.replaceChildren(h('h1',{},'Lista de espera'),h('p',{},'Este enlace no es válido. Pregunta al equipo del local.'));return}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,...body})})
    .then(r=>r.json().catch(()=>({ok:false,reason:'retry'})));
  const slot=STORE+rid;
  let saved=null;try{saved=JSON.parse(storage.getItem(slot)||'null')}catch{}
  const key=saved?.key||newKey();
  let timer=null;
  const status=h('p',{class:'status',role:'status'});
  const stop=()=>{if(timer){clearTimeout(timer);timer=null}};
  const schedule=()=>{stop();timer=setTimeout(refresh,pollMs)};

  function joinForm(message){
    stop();
    const guest=h('input',{type:'text',maxlength:'60',required:'',autocomplete:'off',id:'es-guest',placeholder:'Nombre o alias'});
    const party=h('input',{type:'number',min:'1',max:'20',value:'2',required:'',id:'es-party'});
    const form=h('form',{},h('label',{for:'es-guest'},'Nombre o alias',guest),h('label',{for:'es-party'},'Personas',party),
      h('button',{class:'btn primary',type:'submit'},'Apuntarme'),
      h('p',{class:'note'},'No pedimos teléfono ni correo. Deja esta página abierta: aquí verás el aviso cuando tu mesa esté lista.'));
    form.onsubmit=async e=>{e.preventDefault();status.textContent='Apuntando…';
      const r=await api({action:'wait',key,guest:guest.value.trim(),party:Number(party.value)});
      if(r.ok){saved={key,ticket:r.entry.ticket};storage.setItem(slot,JSON.stringify(saved));return show(r.entry)}
      status.textContent=r.reason==='closed'?'La lista de espera está cerrada ahora mismo. Pregunta al equipo.':
        r.reason==='full'?'La lista está llena ahora mismo. Pregunta al equipo.':
        r.reason==='party'?`Para grupos de más de ${r.maxParty||'ese número de'} personas, habla con el equipo.`:
        'No se pudo apuntar. Inténtalo otra vez.';
      status.dataset.state='failed'};
    root.replaceChildren(h('h1',{},`Lista de espera · ${name}`),
      h('p',{},'Si el local está completo, apúntate y te avisamos aquí cuando haya mesa. El orden es el de llegada; no damos horas.'),
      ...(message?[h('p',{},message)]:[]),form,status);
  }
  function show(e){
    status.textContent='';delete status.dataset.state;
    if(['seated','absent','left'].includes(e.status)){
      storage.removeItem(slot);saved=null;stop();
      return joinForm(e.status==='seated'?'¡Que aproveche! Ya estás sentado.':e.status==='left'?'Has salido de la lista.':'El tiempo de tu mesa terminó y el equipo la pasó al siguiente.');
    }
    const leave=h('button',{class:'btn ghost',type:'button'},'Ya no vengo');
    leave.onclick=async()=>{const r=await api({action:'waitAnswer',ticket:e.ticket,answer:'leave'});if(r.entry)show(r.entry)};
    const parts=[h('h1',{},`Lista de espera · ${name}`),h('p',{},`${e.guest} · ${e.party} ${e.party===1?'persona':'personas'}`)];
    if(e.status==='waiting')parts.push(h('p',{class:'big','data-ahead':String(e.ahead)},String((e.ahead??0)+1)+'º'),h('p',{},positionText(e.ahead)),
      h('p',{class:'note'},'Posición aproximada: puede cambiar si un grupo no cabe en la mesa que se libera. Te avisamos aquí.'),h('div',{class:'choices'},leave));
    if(e.status==='offered'||e.status==='coming'){
      const go=h('button',{class:'btn primary',type:'button'},e.status==='coming'?'Ya hemos avisado al equipo':'Voy');
      go.disabled=e.status==='coming';
      go.onclick=async()=>{const r=await api({action:'waitAnswer',ticket:e.ticket,answer:'confirm'});if(r.entry)show(r.entry)};
      parts.push(h('div',{class:'offer','data-offer':''},h('p',{class:'big'},'¡Tu mesa está lista!'),h('p',{},`${e.table}. Preséntate al equipo.`),
        h('p',{'data-grace':''},graceText(e.graceSeconds))),h('div',{class:'choices'},go,e.status==='offered'?leave:null));
    }
    parts.push(status);root.replaceChildren(...parts);schedule();
  }
  async function refresh(){
    const r=await api({action:'waitStatus',ticket:saved.ticket});
    if(r.ok){saved={...saved,ticket:r.entry.ticket};return show(r.entry)}
    if(r.status===404||r.reason==='unknown'){storage.removeItem(slot);return joinForm()}
    status.textContent='Sin conexión: lo volvemos a intentar.';schedule();
  }
  /* dormida: solo si el servidor la enciende (WAITLIST_TEST, nunca en Producción); ante cualquier duda, no se usa */
  const asleep=()=>{root.dataset.espera='asleep';root.replaceChildren(h('h1',{},'Lista de espera'),h('p',{},'La lista de espera no está disponible ahora. Pregunta al equipo del local.'));return false};
  const ready=api({action:'espera-status'}).then(d=>{
    if(d?.ok!==true||d.enabled!==true)return asleep();
    if(saved?.ticket)refresh();else joinForm();return true;
  },asleep);
  return {stop,ready};
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__ESPERA_TEST__)start();

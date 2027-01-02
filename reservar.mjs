/* M17 · Reserva pública desde la web del local (26/12/2026, en rama, sin fusionar): reservar.html?r=<local>&n=<nombre>.
   El cliente elige día, personas y una franja libre, deja su nombre y UN teléfono o correo, y marca el consentimiento
   (solo para el aviso de esa reserva). La reserva nace PENDIENTE: la confirma el local en el Studio.
   Este tramo NO manda avisos (canal por decidir): el cliente vuelve a esta página para ver en qué quedó.
   Idempotente: la clave se guarda ANTES de enviar; reintentar tras un fallo de red no crea otra reserva.
   Sin prepago, sin cobros y sin texto legal (M16 no entra: solo un hueco marcado).
   En español e inglés (dos-idiomas.js, 28/12): ?lang=en o el selector. Cambiar de idioma no borra lo escrito. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const STORE='food-studio.reserva.';
const I=()=>globalThis.RestaurantIdiomas,t=(s,v)=>I()?.t(s,v)??(v?s.replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(v,k)?v[k]:m):s);
I()?.add({
  'Pendiente: el local la confirmará.':'Pending: the restaurant will confirm it.','Confirmada. ¡Te esperamos!':'Confirmed. See you soon!','Ya estáis en la mesa.':'You are at your table.',
  'Reserva terminada. ¡Gracias!':'Booking finished. Thank you!','El local no ha podido aceptarla o se ha cancelado.':'The restaurant could not accept it, or it was cancelled.','La reserva figura como «no vino».':'The booking is marked as a no-show.',
  'Esa franja se acaba de llenar. Elige otra.':'That time has just filled up. Choose another one.','Esa hora ya ha pasado. Elige otra.':'That time has already passed. Choose another one.','El local no admite reservas en línea ahora mismo.':'The restaurant is not taking online bookings right now.',
  'Ese día no se puede reservar en línea.':'That day cannot be booked online.','Elige una de las horas disponibles.':'Choose one of the available times.','Escribe tu nombre o un alias.':'Enter your name or a nickname.',
  'Escribe un teléfono o un correo válido.':'Enter a valid phone number or email.','Marca la casilla para que el local pueda avisarte de esta reserva.':'Tick the box so the restaurant can contact you about this booking.',
  'el restaurante':'the restaurant','Reservar mesa':'Book a table','Reservar mesa · {n}':'Book a table · {n}','Este enlace no es válido. Pregunta al local.':'This link is not valid. Ask the restaurant.',
  'Nombre o alias':'Name or nickname','600 000 000 o nombre@correo.es':'600 000 000 or name@email.com','Pedir mesa':'Request a table','Buscando horas…':'Looking for times…','No se pudieron cargar las horas. Inténtalo otra vez.':'The times could not be loaded. Please try again.',
  ' (completo)':' (full)','Este día ya no quedan horas en línea. Prueba otro día o llama al local.':'There are no times left online for this day. Try another day or call the restaurant.',
  'Día':'Day','Personas':'Guests','Hora':'Time','Teléfono o correo':'Phone or email','Acepto que el local use este teléfono o correo solo para avisarme de esta reserva.':'I agree that the restaurant may use this phone or email only to contact me about this booking.',
  'Tu reserva queda pendiente hasta que el local la confirme. Cada mesa se reserva 90 minutos. Sin pagos por adelantado.':'Your booking stays pending until the restaurant confirms it. Each table is held for 90 minutes. No payment in advance.',
  'Por ahora no enviamos avisos: vuelve a esta página para ver si está confirmada.':'We do not send notices yet: come back to this page to see if it is confirmed.','Información sobre privacidad: pendiente (M16).':'Privacy information: pending (M16).',
  'Indica cuántas personas sois.':'Tell us how many of you there are.','Para grupos de más de {n} personas, llama al local.':'For groups of more than {n}, please call the restaurant.','Enviando…':'Sending…','Solicitud enviada.':'Request sent.',
  'Ya teníamos tu solicitud: no se ha duplicado.':'We already had your request: it has not been duplicated.','Sin conexión. Vuelve a pulsar «Pedir mesa»: no se duplicará.':'No connection. Press “Request a table” again: it will not be duplicated.',
  'No se pudo enviar. Inténtalo otra vez.':'It could not be sent. Please try again.','Elige día, personas y una hora libre. El local confirma cada reserva.':'Choose a day, the number of guests and a free time. The restaurant confirms each booking.',
  'Cancelar mi reserva':'Cancel my booking','¿Cancelar esta reserva? La mesa quedará libre para otros.':'Cancel this booking? The table will be free for others.','Sí, cancelar la reserva':'Yes, cancel the booking','No, la mantengo':'No, keep it','Cancelando…':'Cancelling…',
  'Reserva cancelada. Gracias por avisar.':'Booking cancelled. Thank you for letting us know.','Esta reserva ya no se puede cancelar aquí. Llama al local.':'This booking can no longer be cancelled here. Please call the restaurant.','Has cancelado la reserva.':'You cancelled this booking.','No se ha podido cancelar: la reserva sigue en pie. Inténtalo otra vez.':'It could not be cancelled: your booking still stands. Please try again.',
  'Comprobar de nuevo':'Check again','Pedir otra mesa':'Request another table','{n} persona':'{n} guest','{n} personas':'{n} guests','Referencia: ':'Reference: ','Reintentar':'Try again','Sin conexión: inténtalo otra vez.':'No connection: please try again.',
  'Las reservas en línea no están disponibles ahora. Llama o escribe al local.':'Online bookings are not available right now. Call or write to the restaurant.'
});
export const STATUS_TEXT={pending:'Pendiente: el local la confirmará.',confirmed:'Confirmada. ¡Te esperamos!',seated:'Ya estáis en la mesa.',
  completed:'Reserva terminada. ¡Gracias!',cancelled:'El local no ha podido aceptarla o se ha cancelado.','no-show':'La reserva figura como «no vino».'};
export const REASON_TEXT={full:'Esa franja se acaba de llenar. Elige otra.',past:'Esa hora ya ha pasado. Elige otra.',closed:'El local no admite reservas en línea ahora mismo.',
  day:'Ese día no se puede reservar en línea.',slot:'Elige una de las horas disponibles.',guest:'Escribe tu nombre o un alias.',
  contact:'Escribe un teléfono o un correo válido.',consent:'Marca la casilla para que el local pueda avisarte de esta reserva.'};
export const madridToday=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(now);
export function dayLabel(iso){
  const d=new Date(iso+'T12:00:00Z');
  return new Intl.DateTimeFormat(I()?.lang()==='en'?'en-GB':'es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(d);
}
const newKey=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};

/* La Entrada (28/12, lote B): debajo de la ficha, la reserva impresa como una entrada. Dormida salvo ENTRADA_CUERDA_TEST (nunca en
   Producción): se pregunta al servidor una vez y, si algo falla, la página queda como siempre. En localhost no se pregunta. */
let ticketReady=null;
const loadTicket=api=>ticketReady??=(async()=>{
  if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return false;
  const d=await api({action:'entrada-status'});if(d?.ok!==true||d.enabled!==true)return false;
  const add=(tag,props)=>new Promise((ok,ko)=>{const n=Object.assign(document.createElement(tag),props);n.onload=()=>ok();n.onerror=()=>ko(new Error('entrada'));document.head.append(n)});
  add('link',{rel:'stylesheet',href:'assets/fuentes/css/entrada.css'}).catch(()=>{});
  await Promise.all([add('link',{rel:'stylesheet',href:'./la-entrada.css'}),add('script',{src:'./momentos-cena-datos.js'})]);await add('script',{src:'./la-entrada.js'});
  return true;
})().catch(()=>{ticketReady=null;return false});

/* F42 · extras antes de venir (1/1/2027): debajo de la reserva, lo que quiere que le espere en la mesa. Dormido salvo EXTRAS_RESERVA_TEST */
let extrasOn=null;
const loadExtras=api=>extrasOn??=api({action:'extras-status'}).then(d=>d?.ok===true&&d.enabled===true?import('./extras-mesa.mjs'):(extrasOn=null,null)).catch(()=>{extrasOn=null;return null});

export function start({root=document.getElementById('app'),loc=location,fetchImpl=fetch,storage=localStorage,now=()=>new Date()}={}){
  const q=new URLSearchParams(loc.search);
  const rid=/^[0-9a-f-]{36}$/i.test(q.get('r')||'')?q.get('r'):'';
  const given=(q.get('n')||'').slice(0,80),title=()=>t('Reservar mesa · {n}',{n:given||t('el restaurante')});
  let ticket=null,draft={},view=null,extra=null;
  if(!rid){root.replaceChildren(h('h1',{},t('Reservar mesa')),h('p',{},t('Este enlace no es válido. Pregunta al local.')));return {ready:Promise.resolve(false)}}
  const api=body=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:rid,...body})})
    .then(r=>r.json().catch(()=>({ok:false,reason:'retry'})),()=>({ok:false,reason:'network'}));
  const slot=STORE+rid;
  let saved=null;try{saved=JSON.parse(storage.getItem(slot)||'null')}catch{}
  const keep=v=>{saved=v;if(v)storage.setItem(slot,JSON.stringify(v));else storage.removeItem(slot)};
  const status=h('p',{class:'status',role:'status','data-reserva-live':''});
  const say=(text,failed)=>{status.textContent=text;if(failed)status.dataset.state='failed';else delete status.dataset.state};

  function form(){
    view=form;ticket?.destroy();ticket=null;
    if(!saved?.key||saved.ref)keep({key:newKey()});            /* una clave por solicitud, guardada antes de enviar */
    const today=madridToday(now());
    const day=h('input',{type:'date',id:'rv-day',required:'',value:draft.day>=today?draft.day:today,min:today});
    const party=h('input',{type:'number',id:'rv-party',min:'1',max:'20',value:draft.party||'2',required:''});
    const slots=h('div',{class:'slots','data-slots':''});
    const guest=h('input',{type:'text',id:'rv-guest',maxlength:'100',required:'',autocomplete:'name',placeholder:t('Nombre o alias'),value:draft.guest});
    const contact=h('input',{type:'text',id:'rv-contact',maxlength:'120',required:'',autocomplete:'off',placeholder:t('600 000 000 o nombre@correo.es'),value:draft.contact});
    const consent=h('input',{type:'checkbox',id:'rv-consent',checked:draft.consent&&''});
    const send=h('button',{class:'btn primary',type:'submit'},t('Pedir mesa'));
    let maxParty=20;
    async function loadSlots(){
      slots.replaceChildren(h('p',{class:'note'},t('Buscando horas…')));
      const r=await api({action:'reservaSlots',day:day.value});
      if(!r.ok){
        if(r.firstDay){day.min=r.firstDay;day.max=r.lastDay}
        slots.replaceChildren(h('p',{class:'note'},t(REASON_TEXT[r.reason]||'No se pudieron cargar las horas. Inténtalo otra vez.')));return}
      day.min=r.firstDay;day.max=r.lastDay;maxParty=r.maxParty;party.max=String(r.maxParty);
      const free=r.slots.filter(s=>s.available).length;
      slots.replaceChildren(...(r.slots.length?r.slots.map(s=>h('label',{class:'slot'},
        h('input',{type:'radio',name:'rv-time',value:s.time,disabled:!s.available,checked:s.available&&draft.time===s.time&&'','aria-label':`${s.time}${s.available?'':t(' (completo)')}`}),h('span',{},s.time))):[]),
        ...(free?[]:[h('p',{class:'note'},t('Este día ya no quedan horas en línea. Prueba otro día o llama al local.'))]));
    }
    day.onchange=loadSlots;
    const f=h('form',{'data-reserva-form':''},
      h('label',{for:'rv-day'},t('Día'),day),h('label',{for:'rv-party'},t('Personas'),party),
      h('fieldset',{},h('legend',{},t('Hora')),slots),
      h('label',{for:'rv-guest'},t('Nombre o alias'),guest),
      h('label',{for:'rv-contact'},t('Teléfono o correo'),contact),
      h('label',{class:'consent',for:'rv-consent'},consent,h('span',{},t('Acepto que el local use este teléfono o correo solo para avisarme de esta reserva.'))),
      send,
      h('p',{class:'note'},t('Tu reserva queda pendiente hasta que el local la confirme. Cada mesa se reserva 90 minutos. Sin pagos por adelantado.')),
      h('p',{class:'note'},t('Por ahora no enviamos avisos: vuelve a esta página para ver si está confirmada.')),
      /* hueco para M16 (información de privacidad): pendiente; la página entera está apagada en Producción */
      h('p',{class:'note','data-m16':'pendiente'},t('Información sobre privacidad: pendiente (M16).')));
    f.addEventListener('input',()=>{draft={day:day.value,party:party.value,guest:guest.value,contact:contact.value,consent:consent.checked,time:f.querySelector('input[name=rv-time]:checked')?.value}});
    let busy=false;
    f.onsubmit=async e=>{e.preventDefault();if(busy)return;
      const time=f.querySelector('input[name=rv-time]:checked')?.value;
      const n=Number(party.value);
      if(!time)return say(t(REASON_TEXT.slot),true);
      if(!Number.isInteger(n)||n<1)return say(t('Indica cuántas personas sois.'),true);
      if(n>maxParty)return say(t('Para grupos de más de {n} personas, llama al local.',{n:maxParty}),true);
      if(!guest.value.trim())return say(t(REASON_TEXT.guest),true);
      if(!consent.checked)return say(t(REASON_TEXT.consent),true);
      busy=true;send.disabled=true;say(t('Enviando…'));
      const r=await api({action:'reservaBook',key:saved.key,day:day.value,time,party:n,guest:guest.value.trim(),contact:contact.value.trim(),consent:true});
      busy=false;send.disabled=false;
      if(r.ok){keep({key:saved.key,ref:r.reservation.ref});draft={};return show(r.reservation,r.status===201?'Solicitud enviada.':'Ya teníamos tu solicitud: no se ha duplicado.')}
      if(r.reason==='network'||r.reason==='retry')return say(t('Sin conexión. Vuelve a pulsar «Pedir mesa»: no se duplicará.'),true);
      if(r.reason==='party')return say(t('Para grupos de más de {n} personas, llama al local.',{n:r.maxParty||maxParty}),true);
      say(t(REASON_TEXT[r.reason]||'No se pudo enviar. Inténtalo otra vez.'),true);
      if(['full','past','slot'].includes(r.reason))loadSlots();
    };
    say('');
    root.replaceChildren(h('h1',{},title()),
      h('p',{},t('Elige día, personas y una hora libre. El local confirma cada reserva.')),f,status);
    return loadSlots();
  }
  /* C7 (30/12): cancelar la propia reserva. Dormido salvo RECORDATORIO_TEST: se pregunta una vez y, sin un sí claro, no sale */
  let canCancel=null;
  function offerCancel(r,choices){
    const key=saved?.key;if(!key||!['pending','confirmed'].includes(r.status))return;
    (canCancel??=api({action:'recordatorio-status'}).then(d=>d?.ok===true&&d.enabled===true?true:(canCancel=null,false))).then(on=>{
      if(!on||!choices.isConnected)return;
      const ask=h('button',{class:'btn ghost',type:'button','data-reserva-cancelar':''},t('Cancelar mi reserva')),
        yes=h('button',{class:'btn primary',type:'button','data-reserva-cancelar-si':''},t('Sí, cancelar la reserva')),no=h('button',{class:'btn ghost',type:'button'},t('No, la mantengo')),
        sure=h('div',{class:'choices',role:'group','aria-label':t('Cancelar mi reserva')},h('p',{},t('¿Cancelar esta reserva? La mesa quedará libre para otros.')),yes,no);
      ask.onclick=()=>{ask.replaceWith(sure);say('');no.focus()};
      no.onclick=()=>{sure.replaceWith(ask);say('');ask.focus()};
      yes.onclick=async()=>{yes.disabled=no.disabled=true;say(t('Cancelando…'));
        const d=await api({action:'reservaCancel',key});if(!choices.isConnected)return;
        if(d.ok&&d.reservation?.status==='cancelled'){show(d.reservation,'Reserva cancelada. Gracias por avisar.');root.querySelector('[data-reserva-status]').textContent=t('Has cancelado la reserva.');return}
        yes.disabled=no.disabled=false;say(t(d.reason==='inactive'?'Esta reserva ya no se puede cancelar aquí. Llama al local.':'No se ha podido cancelar: la reserva sigue en pie. Inténtalo otra vez.'),true)};
      choices.append(ask);
    });
  }
  function show(r,message){
    view=()=>show(r);
    const again=h('button',{class:'btn ghost',type:'button'},t('Comprobar de nuevo'));
    again.onclick=()=>refresh();
    const other=h('button',{class:'btn ghost',type:'button'},t('Pedir otra mesa'));
    other.onclick=()=>{keep(null);form()};
    say(message?t(message):'');
    root.replaceChildren(h('h1',{},title()),
      h('div',{class:'card','data-reserva-estado':r.status},
        h('p',{class:'big','data-reserva-status':''},t(STATUS_TEXT[r.status]||r.status)),
        h('p',{},`${dayLabel(r.day)} · ${r.time} · ${t(r.party===1?'{n} persona':'{n} personas',{n:r.party})} · ${r.guest}`),
        h('p',{class:'note'},t('Referencia: '),h('strong',{'data-reserva-ref':''},r.ref))),
      h('p',{class:'note'},r.status==='pending'?t('Por ahora no enviamos avisos: vuelve a esta página para ver si está confirmada.'):''),
      h('div',{class:'choices'},again,other),status);
    const choices=root.querySelector('.choices'),clave=saved?.key;
    offerCancel(r,choices);
    /* la pieza se guarda entre repintados: cambiar de idioma o «Comprobar de nuevo» no borra lo que se está eligiendo */
    if(clave&&['pending','confirmed'].includes(r.status)){
      if(extra?.clave===clave){choices.before(extra.box);extra.lee()}
      else loadExtras(api).then(async m=>{if(!m||!choices.isConnected)return;const x=await m.extras({api,key:clave});extra={clave,...x};if(choices.isConnected)choices.before(x.box)}).catch(()=>{ /* sin ella, la reserva funciona igual */ });
    }else extra=null;
    ticket?.destroy();ticket=null;const card=root.querySelector('.card');
    const key=saved?.key;
    loadTicket(api).then(async on=>{
      if(!on||!card.isConnected)return;
      const ask=expected=>api({action:'reservaTicket',key,expected});
      const info=key&&['pending','confirmed'].includes(r.status)?await ask(null):null;
      if(!card.isConnected)return;
      const row=info?.ok&&info.ticket?.ref===r.ref?info.ticket:null;
      const pendingNote=card.nextElementSibling;
      const confirmation=row&&{ref:row.ref,mode:row.mode,ack:row.ack,async send(){
        const result=await ask(row.mode),v=result.ticket;
        if(!result.ok||v?.ref!==r.ref||v.ack!==row.mode||!card.isConnected)return {ok:false};
        r.status=v.status;
        if(v.status==='confirmed'){
          card.dataset.reservaEstado='confirmed';
          card.querySelector('[data-reserva-status]').textContent=t(STATUS_TEXT.confirmed);
          pendingNote.textContent='';
        }
        return {ok:true,ref:v.ref,status:v.status==='confirmed'?'confirmed':'attending'};
      }};
      const box=h('div',{});card.after(box);
      ticket=globalThis.RestaurantEntrada.mount(box,{confirmation,reservation:{ref:r.ref,date:r.day,time:r.time,party:r.party,name:r.guest,status:r.status},brand:given,style:row?.look?.style,accent:row?.look?.accent});
    });
  }
  async function refresh(){
    const r=await api({action:'reservaLookup',key:saved.key});
    if(r.ok)return show(r.reservation);
    if(r.status===404||r.reason==='unknown'){keep(null);return form()}
    const retry=h('button',{class:'btn ghost',type:'button'},t('Reintentar'));retry.onclick=()=>refresh();
    say(t('Sin conexión: inténtalo otra vez.'),true);
    if(!root.contains(status))root.replaceChildren(h('h1',{},title()),status,h('div',{class:'choices'},retry));
  }
  /* dormida: solo si el servidor la enciende (RESERVAS_PUBLICAS_TEST, nunca en Producción); ante cualquier duda, apagada */
  const asleep=()=>{view=asleep;root.dataset.reserva='asleep';root.replaceChildren(h('h1',{},t('Reservar mesa')),h('p',{},t('Las reservas en línea no están disponibles ahora. Llama o escribe al local.')));return false};
  /* si se cambia de idioma, se vuelve a escribir lo que hay en pantalla; con un envío en marcha se espera a que acabe */
  I()?.onChange(()=>{document.title=t('Reservar mesa');if(view&&!root.querySelector('button[type=submit]:disabled'))view()});
  const ready=api({action:'reserva-status'}).then(async d=>{
    if(d?.ok!==true||d.enabled!==true)return asleep();
    root.dataset.reserva='on';
    if(saved?.ref)await refresh();else await form();
    return true;
  },asleep);
  return {ready};
}
if(typeof document!=='undefined'&&document.getElementById('app')&&!globalThis.__RESERVAR_TEST__){
  const html=document.documentElement;if(/^en/i.test(new URLSearchParams(location.search).get('lang')||''))html.lang=html.dataset.locale='en';
  document.title=t('Reservar mesa');if(I())document.getElementById('app').before(I().picker());
  start();
}

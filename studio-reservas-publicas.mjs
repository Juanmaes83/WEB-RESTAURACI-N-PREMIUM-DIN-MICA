/* Studio · M17 · Reservas desde la web (26/12/2026, candidata restaurant_reservations_public.sql, en rama).
   El dueño abre la reserva en línea y decide las franjas (horas), el cupo por franja (cuántas reservas pueden coincidir;
   cada una ocupa 90 minutos), el grupo máximo y con cuántos días de antelación. Las solicitudes entran como «Pendiente»
   en el libro de Reservas (studio-reservations.mjs), donde se confirman. Aquí se ve el contacto que dejó el cliente,
   con consentimiento solo para el aviso de esa reserva. Este tramo no manda avisos. Sin cobros. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* los mismos valores por defecto que la candidata: cerrado, cupo prudente de 2 */
export const DEFAULTS={open:false,slots:['13:30','14:00','14:30','20:30','21:00','21:30'],per_slot:2,max_party:6,days_ahead:30};
export function publicUrl(origin,projectId){return `${origin}/reservar.html?r=${encodeURIComponent(projectId)}`}
/* «13:30, 14:00 21:00» → ['13:30','14:00','21:00']; cualquier hora mal escrita invalida la lista */
export function parseSlots(text){
  const parts=String(text||'').split(/[\s,;]+/).filter(Boolean).map(t=>/^\d:\d\d$/.test(t)?'0'+t:t);
  if(!parts.length||parts.length>48||parts.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))return null;
  return [...new Set(parts)].sort();
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Math.round(Number(v)||min)));

/* dormido: solo se monta si el servidor lo enciende (RESERVAS_PUBLICAS_TEST, nunca en Producción); cualquier duda = apagado */
export async function enabled({token,projectId,fetchImpl=fetch}){
  try{
    const r=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},
      body:JSON.stringify({action:'reservas-publicas-status',restaurantId:projectId})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true;
  }catch{return false}
}
export function mount(panel,{request,token=null,projectId,origin=location.origin}){
  if(!panel||panel.querySelector('[data-reservas-web]'))return;
  const box=h('section',{class:'rs-bill','data-reservas-web':'','aria-labelledby':'rs-web-title'});panel.append(box);
  const live=h('p',{class:'rs-bill__note','aria-live':'polite','data-web-live':''});
  const meta=h('p',{class:'rs-bill__lead','data-web-summary':''});
  const toggle=h('button',{type:'button',class:'rs-bill__ghost','data-web-toggle':''});
  const slots=h('input',{name:'slots',maxlength:'400','aria-label':'Franjas','data-web-slots':''});
  const perSlot=h('input',{name:'per_slot',type:'number',min:'1',max:'40','aria-label':'Cupo por franja','data-web-cupo':''});
  const maxParty=h('input',{name:'max_party',type:'number',min:'1',max:'20','aria-label':'Grupo máximo','data-web-max':''});
  const ahead=h('input',{name:'days_ahead',type:'number',min:'1',max:'90','aria-label':'Días de antelación','data-web-ahead':''});
  const en=/^en/i.test(document.documentElement.dataset.locale||document.documentElement.lang);
  const mode=h('select',{'data-ticket-mode':''},
    h('option',{value:'attendance'},en?'Guest attendance only':'Solo asistencia'),
    h('option',{value:'booking'},en?'Confirm the booking':'Confirmar la reserva'));
  const label=h('label',{hidden:true},en?'Tearing the ticket confirms ':'Al cortar la entrada se confirma ',mode);
  const save=h('button',{type:'submit',class:'rs-bill__ghost'},'Guardar franjas');
  const form=h('form',{'data-web-form':''},h('label',{},'Franjas (horas) ',slots),h('label',{},'Cupo por franja ',perSlot),
    h('label',{},'Grupo máximo ',maxParty),h('label',{},'Días de antelación ',ahead),label,save);
  const contacts=h('ul',{class:'rs-bill__list','data-web-contacts':''});
  let settings={...DEFAULTS};
  const T='/rest/v1/restaurant_reservation_settings';
  const store=next=>request(`${T}?on_conflict=project_id`,{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',
    body:{project_id:projectId,open:next.open,slots:next.slots,per_slot:next.per_slot,max_party:next.max_party,days_ahead:next.days_ahead,...(next.ticket_mode?{ticket_mode:next.ticket_mode}:{})}});
  async function load(){
    let rows;
    try{
      const s=await request(`${T}?project_id=eq.${projectId}&select=open,slots,per_slot,max_party,days_ahead`);
      settings=s&&s[0]?s[0]:{...DEFAULTS};
      rows=await request(`/rest/v1/restaurant_reservation_requests?project_id=eq.${projectId}&contact=not.is.null&order=created_at.desc&limit=50`+
        `&select=contact_kind,contact,consent_at,restaurant_reservations(ref,day,at_time,party,guest,status)`)||[];
    }catch(e){
      box.replaceChildren(h('h3',{id:'rs-web-title'},'Reservas desde la web'),h('p',{class:'rs-bill__lead'},
        /\b(401|403)\b/.test(String(e&&e.message))?'No tienes permiso para ver estos ajustes. Entra con la cuenta del dueño del local.':'Las reservas desde la web aún no están activadas en este entorno.'));
      return;
    }
    label.hidden=true;
    if(window.RestaurantEntradaCuerda){
      try{
        const data=await request(T+'?project_id=eq.'+projectId+'&select=ticket_mode');
        mode.value=data?.[0]?.ticket_mode||'attendance';
        label.hidden=false;
      }catch{ /* La base anterior mantiene su panel sin selector. */ }
    }
    toggle.textContent=settings.open?'Cerrar reservas en línea':'Abrir reservas en línea';
    slots.value=settings.slots.join(', ');perSlot.value=String(settings.per_slot);maxParty.value=String(settings.max_party);ahead.value=String(settings.days_ahead);
    meta.textContent=`${settings.open?'Abiertas':'Cerradas'} · ${settings.slots.length} franja${settings.slots.length===1?'':'s'} · hasta ${settings.per_slot} reserva${settings.per_slot===1?'':'s'} a la vez por franja`;
    contacts.replaceChildren(...(rows.length?rows.map(q=>{const r=q.restaurant_reservations||{};
      return h('li',{'data-web-contact':r.ref||''},h('strong',{},`${r.day} ${String(r.at_time||'').slice(0,5)}`),
        ` · ${r.party} pers. · ${r.guest} · ${q.contact_kind==='email'?'Correo':'Teléfono'}: `,h('span',{'data-web-contact-value':''},q.contact),
        h('small',{},' — solo para avisar de esta reserva'))}):[h('li',{},'Sin solicitudes con contacto pendiente.')]));
  }
  toggle.onclick=async()=>{const next={...settings,open:!settings.open};
    try{await store(next);live.textContent=next.open?'Reservas en línea abiertas: la página ya admite solicitudes.':'Reservas en línea cerradas: nadie nuevo puede pedir mesa.'}
    catch{live.textContent='No se pudo cambiar.'}load()};
  form.onsubmit=async e=>{e.preventDefault();
    const list=parseSlots(slots.value);
    if(!list){live.textContent='Escribe las horas como 13:30, 14:00, 21:00.';return}
    const next={...settings,...(label.hidden?{}:{ticket_mode:mode.value}),slots:list,per_slot:clamp(perSlot.value,1,40),max_party:clamp(maxParty.value,1,20),days_ahead:clamp(ahead.value,1,90)};
    try{await store(next);live.textContent='Franjas guardadas.'}catch{live.textContent='No se pudieron guardar las franjas.'}
    load()};
  const page=publicUrl(origin,projectId);
  box.append(h('h3',{id:'rs-web-title'},'Reservas desde la web'),
    h('p',{class:'rs-bill__note'},'El cliente pide mesa en esta página. Cada solicitud entra como «Pendiente» en el libro de Reservas: confírmala allí. Cada reserva ocupa 90 minutos, y el cupo cuenta también las de teléfono. No se envía ningún aviso al cliente: el canal está por decidir. Sin cobros.'),
    h('p',{class:'rs-bill__note'},'Página de reserva: ',h('a',{href:page,target:'_blank',rel:'noopener','data-web-page':''},page),
      ' · Para que el botón «Reservar» de tu web lleve aquí, pon este enlace como enlace de reservas.'),
    toggle,form,meta,h('h4',{},'Contacto de las solicitudes'),contacts,live);
  /* C7 · el recordatorio de la reserva, dentro de esta misma sección: dormido salvo RECORDATORIO_TEST */
  if(token)import('./studio-recordatorio.mjs').then(async m=>{if(await m.enabled({projectId}))await m.mount(box,{token,projectId})}).catch(()=>{/* sin él, las reservas siguen igual */});
  return load();
}

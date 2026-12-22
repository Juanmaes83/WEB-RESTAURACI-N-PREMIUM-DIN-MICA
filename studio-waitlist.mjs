/* Studio · C05 · Lista de espera por QR (candidata restaurant_waitlist.sql, en rama). Lo lleva el equipo en servicio.
   Abrir o cerrar la lista, ver la cola en tiempo casi real (cada 20 s), ofrecer una mesa a UNA persona, «sentado»
   o «no vino» en un toque, y contar las mesas rellenadas desde la lista hoy. Sin contacto del cliente. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const REFRESH_MS=20000;
export const LABEL={waiting:'Esperando',offered:'Mesa ofrecida',coming:'Viene',seated:'Sentado',absent:'No vino',left:'Se fue'};
export const waitedMinutes=(created,now=Date.now())=>Math.max(0,Math.floor((now-Date.parse(created))/60000));
export const graceLeft=(until,now=Date.now())=>Math.max(0,Math.round((Date.parse(until)-now)/1000));
export function doorUrl(origin,projectId){return `${origin}/espera.html?r=${encodeURIComponent(projectId)}`}
const startOfToday=()=>{const d=new Date();d.setHours(0,0,0,0);return d.toISOString()};

/* dormida: el panel solo se monta si el servidor la enciende (WAITLIST_TEST, nunca en Producción) */
export async function enabled({projectId,fetchImpl=fetch}){
  try{
    const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'espera-status',restaurantId:projectId})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true;
  }catch{return false}
}
export function mount(panel,{request,projectId,origin=location.origin,refreshMs=REFRESH_MS}){
  if(!panel||panel.querySelector('[data-waitlist]'))return;
  const box=h('section',{class:'rs-bill','data-waitlist':'','aria-labelledby':'rs-wait-title'});panel.append(box);
  const live=h('p',{class:'rs-bill__note','aria-live':'polite','data-wait-live':''});
  const list=h('ul',{class:'rs-bill__list','data-wait-list':''});
  const meta=h('p',{class:'rs-bill__lead','data-wait-summary':''});
  const toggle=h('button',{type:'button',class:'rs-bill__ghost','data-wait-toggle':''});
  const grace=h('input',{type:'number',min:'2',max:'30','aria-label':'Minutos de gracia','data-wait-grace':''});
  const maxParty=h('input',{type:'number',min:'1',max:'20','aria-label':'Grupo máximo','data-wait-max':''});
  let settings={open:false,grace_minutes:5,max_party:8},timer=null;
  const T=`/rest/v1/restaurant_waitlist`;
  async function saveSettings(patch){
    settings={...settings,...patch};
    await request(`${T}_settings?on_conflict=project_id`,{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',
      body:{project_id:projectId,open:settings.open,grace_minutes:settings.grace_minutes,max_party:settings.max_party}});
  }
  const patch=(id,body)=>request(`${T}?id=eq.${id}`,{method:'PATCH',body});
  function row(e){
    const li=h('li',{'data-wait':String(e.id)},h('strong',{},e.guest),` · ${e.party} pers. · ${waitedMinutes(e.created_at)} min · `,h('span',{'data-wait-status':''},LABEL[e.status]));
    const act=(text,fn)=>{const b=h('button',{type:'button',class:'rs-bill__ghost'},text);b.onclick=async()=>{try{await fn()}catch{live.textContent='No se pudo guardar. Si esa mesa ya está ofrecida a otra persona, elige otra.'}load()};return b};
    if(e.status==='waiting'){
      const table=h('input',{maxlength:'60',placeholder:'Mesa','aria-label':`Mesa para ${e.guest}`});
      li.append(' ',table,act('Ofrecer mesa',async()=>{const t=table.value.trim();if(!t){live.textContent='Escribe qué mesa le ofreces.';throw 0}
        await patch(e.id,{status:'offered',offered_table:t});live.textContent=`${t} ofrecida a ${e.guest}: lo verá en su móvil.`}));
    }else{
      li.append(` · ${e.offered_table} · `,h('span',{'data-wait-grace-left':''},graceLeft(e.offer_until)?`${Math.ceil(graceLeft(e.offer_until)/60)} min de gracia`:'gracia agotada'),
        ' ',act('Sentado',async()=>{await patch(e.id,{status:'seated'});live.textContent=`${e.guest}, sentado.`}),
        ' ',act('No vino',async()=>{await patch(e.id,{status:'absent'});live.textContent=`${e.offered_table} queda libre para el siguiente.`}));
    }
    return li;
  }
  async function load(){
    clearTimeout(timer);
    let rows,seated;
    try{
      const s=await request(`${T}_settings?project_id=eq.${projectId}&select=open,grace_minutes,max_party`);
      if(s&&s[0])settings=s[0];
      rows=await request(`${T}?project_id=eq.${projectId}&status=in.(waiting,offered,coming)&order=created_at.asc,id.asc&select=id,guest,party,status,offered_table,offer_until,created_at`)||[];
      seated=(await request(`${T}?project_id=eq.${projectId}&status=eq.seated&status_at=gte.${encodeURIComponent(startOfToday())}&select=id`)||[]).length;
    }catch(e){
      box.replaceChildren(h('h3',{id:'rs-wait-title'},'Lista de espera'),h('p',{class:'rs-bill__lead'},
        /\b(401|403)\b/.test(String(e&&e.message))?'No tienes permiso para ver esta lista. Entra con la cuenta del dueño del local.':'La lista de espera aún no está activada en este entorno.'));
      return;
    }
    toggle.textContent=settings.open?'Cerrar la lista':'Abrir la lista';
    grace.value=String(settings.grace_minutes);maxParty.value=String(settings.max_party);
    const waiting=rows.filter(r=>r.status==='waiting').length;
    meta.textContent=`${settings.open?'Abierta':'Cerrada'} · ${waiting} esperando · ${seated} ${seated===1?'mesa rellenada':'mesas rellenadas'} hoy desde la lista`;
    list.replaceChildren(...(rows.length?rows.map(row):[h('li',{},'Nadie en la lista.')]));
    if(refreshMs)timer=setTimeout(load,refreshMs);
  }
  toggle.onclick=async()=>{try{await saveSettings({open:!settings.open});live.textContent=settings.open?'Lista abierta: el QR de la puerta ya admite apuntes.':'Lista cerrada: nadie nuevo puede apuntarse.'}catch{live.textContent='No se pudo cambiar.'}load()};
  const rule=(input,key,min,max)=>{input.onchange=async()=>{const v=Math.min(max,Math.max(min,Math.round(Number(input.value)||min)));
    try{await saveSettings({[key]:v});live.textContent='Regla guardada.'}catch{live.textContent='No se pudo guardar la regla.'}load()}};
  rule(grace,'grace_minutes',2,30);rule(maxParty,'max_party',1,20);
  const door=doorUrl(origin,projectId);
  box.append(h('h3',{id:'rs-wait-title'},'Lista de espera'),
    h('p',{class:'rs-bill__note'},'Para cuando el local está completo. El cliente se apunta con el QR de la puerta y ve aquí su aviso en su móvil; no se guarda su teléfono. Orden de llegada, sin horas prometidas.'),
    toggle,h('label',{},'Minutos de gracia ',grace),h('label',{},'Grupo máximo ',maxParty),
    h('p',{class:'rs-bill__note'},'QR de la puerta: ',h('a',{href:door,target:'_blank',rel:'noopener','data-wait-door':''},door)),
    meta,list,live);
  return load();
}

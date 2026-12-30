/* Studio · M17 · Libro de reservas en la base (candidata restaurant_reservations.sql). Lo lleva el equipo del local.
   Web, teléfono, sin reserva y marketplace en un solo libro; una mesa no se reserva dos veces a la misma hora;
   estados solo por caminos válidos (los valida la base). Sin cobros: la señal sigue siendo una simulación. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const CHANNEL={web:'Web propia',phone:'Teléfono',walkin:'Sin reserva',marketplace:'Marketplace'};
export const STATUS={pending:'Pendiente',confirmed:'Confirmada',seated:'Sentados',completed:'Completada',cancelled:'Cancelada','no-show':'No vino'};
export const NEXT={pending:['confirmed','cancelled'],confirmed:['seated','cancelled','no-show'],seated:['completed'],completed:[],cancelled:[],'no-show':[]};
const ACTIVE=['pending','confirmed','seated'];
const hhmm=t=>String(t||'').slice(0,5);
export function summarize(rows){
  const s={total:0,covers:0,pending:0,noShows:0};
  for(const r of rows||[]){s.total++;if(!['cancelled','no-show'].includes(r.status))s.covers+=r.party;if(r.status==='pending')s.pending++;if(r.status==='no-show')s.noShows++}
  return s;
}
/* una mesa se ocupa 90 minutos (decisión de Juan, 21/12); la garantía de verdad es el trigger de la base */
export const TABLE_MINUTES=90;
const mins=t=>{const [h,m]=hhmm(t).split(':').map(Number);return h*60+m};
export const until=t=>{const e=(mins(t)+TABLE_MINUTES)%1440;return String(Math.floor(e/60)).padStart(2,'0')+':'+String(e%60).padStart(2,'0')};
/* aviso antes de guardar, con las reservas del día que se ve (el cruce de medianoche lo vigila la base) */
export function conflict(rows,{table,time}){
  const t=String(table||'').trim();if(!t||!time)return null;
  return (rows||[]).find(r=>ACTIVE.includes(r.status)&&r.table_label===t&&Math.abs(mins(r.at_time)-mins(time))<TABLE_MINUTES)||null;
}
/* sin permiso (401/403) no es lo mismo que «la tabla no existe»: lo vio el ensayo en la Preview del 21/12 */
export function unavailableText(error){
  return /\b(401|403)\b/.test(String(error&&error.message||''))
    ? 'No tienes permiso para ver este libro de reservas. Entra con la cuenta del dueño del local.'
    : 'El libro de reservas aún no está activado en este entorno.';
}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());

/* dormido: solo se monta si el servidor lo enciende (RESERVATIONS_BOOK_TEST, nunca en Producción); cualquier duda = apagado */
export async function enabled({token,projectId,fetchImpl=fetch}){
  try{
    const r=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await token()}`},
      body:JSON.stringify({action:'reservations-status',restaurantId:projectId})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true;
  }catch{return false}
}
export function mount(panel,{request,projectId,date=today()}){
  if(!panel||panel.querySelector('[data-reservations]'))return;
  const box=h('section',{class:'rs-bill','data-reservations':'','aria-labelledby':'rs-res-title'});panel.append(box);
  const live=h('p',{class:'rs-bill__note','aria-live':'polite','data-res-live':''});
  const day=h('input',{type:'date','aria-label':'Día del libro',value:date});
  const sum=h('p',{class:'rs-bill__lead','data-res-summary':''});
  const list=h('ul',{class:'rs-bill__list','data-res-list':''});
  const field=(label,el)=>h('label',{},label,' ',el);
  const f={channel:h('select',{name:'channel'},Object.entries(CHANNEL).map(([v,t])=>h('option',{value:v},t))),
    time:h('input',{name:'time',type:'time',value:'20:30',required:''}),
    party:h('input',{name:'party',type:'number',min:'1',max:'40',value:'2',required:''}),
    table:h('input',{name:'table',maxlength:'60',placeholder:'Mesa 4'}),
    guest:h('input',{name:'guest',maxlength:'100',required:'',placeholder:'Nombre o alias',autocomplete:'off'}),
    notes:h('input',{name:'notes',maxlength:'300',placeholder:'Notas para el equipo (sin datos de salud)'}),
    status:h('select',{name:'status'},h('option',{value:'confirmed'},'Confirmada'),h('option',{value:'pending'},'Pendiente'))};
  const form=h('form',{'data-res-form':''},field('Canal',f.channel),field('Hora',f.time),field('Comensales',f.party),field('Mesa',f.table),
    field('Nombre o alias',f.guest),field('Notas',f.notes),field('Estado',f.status),h('button',{type:'submit',class:'rs-bill__ghost'},'Apuntar reserva'));
  let rows=[];
  async function load(){
    try{rows=await request(`/rest/v1/restaurant_reservations?project_id=eq.${projectId}&day=eq.${day.value}&order=at_time.asc,id.asc&select=id,ref,channel,at_time,party,table_label,guest,notes,status`)||[]}
    catch(e){box.replaceChildren(h('h3',{id:'rs-res-title'},'Reservas'),h('p',{class:'rs-bill__lead'},unavailableText(e)));return}
    const s=summarize(rows);
    sum.textContent=`${s.total} reserva${s.total===1?'':'s'} · ${s.covers} cubiertos · ${s.pending} pendiente${s.pending===1?'':'s'} · ${s.noShows} no vino`;
    list.replaceChildren(...(rows.length?rows.map(r=>h('li',{'data-res':r.ref},
      h('strong',{},hhmm(r.at_time)),' ',`${r.party} pers. · ${r.table_label||'sin mesa'} · ${r.guest} · ${CHANNEL[r.channel]||r.channel}`,
      ' ',h('span',{'data-res-status':''},STATUS[r.status]||r.status),r.notes?h('small',{},' — '+r.notes):null,
      ...NEXT[r.status].map(to=>{const b=h('button',{type:'button',class:'rs-bill__ghost'},STATUS[to]);
        b.onclick=async()=>{try{await request(`/rest/v1/restaurant_reservations?id=eq.${r.id}`,{method:'PATCH',body:{status:to}});live.textContent=`${r.guest}: ${STATUS[to].toLowerCase()}.`;document.dispatchEvent(new Event('reservas:cambio'))}
          catch{live.textContent='Ese cambio de estado no se pudo guardar.'}load()};return b})))
      :[h('li',{},'Sin reservas este día.')]));
  }
  form.onsubmit=async e=>{e.preventDefault();
    const input={table:f.table.value.trim(),time:f.time.value};
    const c=conflict(rows,input);
    if(c){live.textContent=`${input.table} está ocupada de ${hhmm(c.at_time)} a ${until(c.at_time)} (${c.guest}). La mesa se ocupa ${TABLE_MINUTES} minutos.`;return}
    try{await request('/rest/v1/restaurant_reservations',{method:'POST',body:{project_id:projectId,channel:f.channel.value,day:day.value,at_time:f.time.value,
        party:Number(f.party.value),table_label:input.table,guest:f.guest.value.trim(),notes:f.notes.value.trim(),status:f.status.value}});
      live.textContent=`Reserva de ${f.guest.value.trim()} apuntada.`;f.guest.value='';f.notes.value=''}
    catch{live.textContent='No se pudo apuntar. Si la mesa ya estaba ocupada a esa hora, elige otra.'}
    load()};
  day.onchange=load;
  box.append(h('h3',{id:'rs-res-title'},'Reservas'),
    h('p',{class:'rs-bill__note'},'Un solo libro para web, teléfono, sin reserva y marketplace. Cada reserva ocupa la mesa 90 minutos. Sin cobros.'),
    day,sum,list,form,live);
  return load();
}

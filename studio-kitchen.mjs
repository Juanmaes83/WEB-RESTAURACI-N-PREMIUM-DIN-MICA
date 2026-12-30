/* Studio · Bandeja de pedidos y Equipo (FS12 + FS08). Solo con ?cloud=1 y sesión.
   Habla con POST /api/kitchen (apagada salvo COMMERCE_ENABLED=1). La bandeja se refresca cada 15 s y al volver
   a la pestaña; cada botón envía la versión que se ve, así que si otra persona cambió el pedido antes, el
   servidor responde 409 y la tarjeta se recarga con el estado real. El bloque Equipo solo aparece al dueño. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
/* mismo flujo que commerce/kitchen-board.mjs (la prueba comprueba que coinciden) */
export const NEXT={pending:['accepted','cancelled'],accepted:['preparing','cancelled'],preparing:['ready','cancelled'],
  ready:['picked_up','out_for_delivery'],out_for_delivery:['delivered'],picked_up:[],delivered:[],cancelled:[]};
export const LABEL={pending:'Nuevo',accepted:'Aceptado',preparing:'En preparación',ready:'Listo',picked_up:'Recogido',
  out_for_delivery:'En reparto',delivered:'Entregado',cancelled:'Cancelado'};
const estado=(o,s)=>o.mesa&&s==='picked_up'?'Servido':LABEL[s]||s;   /* C9: un pedido de mesa se sirve, no se recoge */
const ACTION={accepted:'Aceptar',preparing:'Empezar',ready:'Marcar listo',picked_up:'Entregado en mostrador',
  out_for_delivery:'Sale a reparto',delivered:'Entregado',cancelled:'Cancelar'};
const ROLE={manager:'Encargado',editor:'Editor',kitchen:'Cocina',attention:'Atención al cliente',owner:'Dueño'};
const time=iso=>{try{return new Date(iso).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}catch{return ''}};
const money=(m,c)=>{try{return (m/100).toLocaleString('es-ES',{style:'currency',currency:c||'EUR'})}catch{return ''}};

export function mount(panel,{token,projectId,fetchImpl=fetch,every=15000}){
  if(!panel||panel.querySelector('[data-kitchen]'))return;
  const call=async body=>{
    const r=await fetchImpl('/api/kitchen',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},
      body:JSON.stringify({restaurantId:projectId,...body})});
    const d=await r.json().catch(()=>({}));return {...d,status:r.status};
  };
  const box=h('section',{class:'rs-bill rs-kitchen','data-kitchen':'1','aria-labelledby':'rs-kitchen-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  let loc='',filter='active',timer=0,rows=[],sites=[];
  const head=(title,id)=>h('header',{class:'rs-bill__head'},h('h4',{id},title));
  const why=d=>d.status===503||d.reason==='compra desactivada'?'Los pedidos online no están activados en este entorno.'
    :d.status===401?'Tu sesión ha caducado. Vuelve a iniciar sesión.':d.status===403?'No tienes acceso a esta sede.'
    :'No se pudo cargar. Se reintentará en unos segundos.';

  async function move(o,to,btn){
    if(to==='cancelled'&&!confirm('¿Cancelar el pedido '+o.ref+'? El cliente recibirá el aviso.'))return;
    btn.disabled=true;
    const d=await call({action:'transition',orderId:o.id,expectedVersion:o.version,to});
    live.textContent=d.ok?o.ref+': '+estado(o,to)+'.':d.status===409?o.ref+' lo cambió otra persona; ya ves su estado actual.':why(d);
    await load();
  }
  const card=o=>h('li',{class:'rs-kitchen__card'+(o.late?' is-late':''),'data-status':o.status},
    h('div',{class:'rs-kitchen__top'},h('strong',{},o.ref),h('span',{class:'rs-kitchen__state'},estado(o,o.status)),
      h('span',{class:'rs-kitchen__time'},(o.mesa?o.mesa+' · ':o.mode==='delivery'?'Reparto · ':'Recogida · ')+time(o.promisedAt)+(o.late?' · '+o.lateMinutes+' min tarde':''))),
    h('ul',{class:'rs-kitchen__lines'},(o.prep||[]).map(p=>h('li',{},h('b',{},p.qty+'×'),' '+p.name,p.note?h('small',{class:'rs-kitchen__note','data-prep-note':''},' · '+p.note):null))),
    o.kitchenNote?h('p',{class:'rs-kitchen__note'},'Nota: '+o.kitchenNote):null,
    o.contact?.name?h('p',{class:'rs-kitchen__who'},o.contact.name+(o.contact.phone?' · '+o.contact.phone:'')+(o.totalMinor!=null?' · '+money(o.totalMinor,o.currency):'')):null,
    h('div',{class:'rs-kitchen__acts'},(NEXT[o.status]||[]).filter(t=>t!=='out_for_delivery'||o.mode==='delivery').filter(t=>t!=='picked_up'||o.mode!=='delivery')
      .map(t=>{const b=h('button',{type:'button',class:t==='cancelled'?'rs-bill__ghost':'rs-bill__cta'},o.mesa&&t==='picked_up'?'Servido en la mesa':ACTION[t]);b.onclick=()=>move(o,t,b);return b})));

  function render(){
    const done=['picked_up','delivered','cancelled'];
    const shown=rows.filter(o=>filter==='all'||!done.includes(o.status));
    const pick=h('select',{'aria-label':'Sede'},sites.map(s=>h('option',{value:s.id,...(s.id===loc?{selected:''}:{})},s.name)));
    pick.onchange=()=>{loc=pick.value;load()};
    const tabs=[['active','En curso'],['all','Todos']].map(([v,l])=>{const b=h('button',{type:'button',class:'rs-kitchen__tab','aria-pressed':String(filter===v)},l);b.onclick=()=>{filter=v;render()};return b});
    box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),
      h('div',{class:'rs-kitchen__bar'},sites.length>1?pick:h('span',{},sites[0]?.name||''),...tabs),
      shown.length?h('ol',{class:'rs-kitchen__list'},shown.map(card)):h('p',{class:'rs-bill__lead'},'No hay pedidos '+(filter==='active'?'en curso':'')+' ahora mismo.'),
      live);
  }
  async function load(){
    clearTimeout(timer);
    try{
      if(!sites.length){
        const s=await call({action:'locations'});
        if(!s.ok){box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),h('p',{class:'rs-bill__lead'},why(s)));return}
        sites=s.locations;loc=sites[0]?.id||'';
        if(!sites.length){box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),h('p',{class:'rs-bill__lead'},'Publica la carta con al menos una sede para recibir pedidos.'));return}
        if(sites.some(x=>x.role==='owner'))team(panel,{call,sites});
      }
      const d=await call({action:'list',locationId:loc});
      if(d.ok){rows=d.rows;render()}else live.textContent=why(d);
    }catch{live.textContent='Sin conexión. Se reintentará.'}
    if(every)timer=setTimeout(load,every);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sites.length)load()});
  box.append(head('Bandeja de pedidos','rs-kitchen-title'),h('p',{class:'rs-bill__lead'},'Cargando pedidos…'));
  return load();
}

/* Equipo: el dueño añade por email a quien ya tenga cuenta, elige sede y rol, y puede retirarlo */
function team(panel,{call,sites}){
  if(panel.querySelector('[data-team]'))return;
  const box=h('section',{class:'rs-bill rs-team','data-team':'1','aria-labelledby':'rs-team-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const siteName=id=>id==='*'?'Todas las sedes':(sites.find(s=>s.id===id)?.name||id);
  const MSG={'no-account':'Esa persona aún no tiene cuenta. Pídele que entre una vez en el Studio con ese email y vuelve a añadirla.',
    'is-owner':'Ese email es el del dueño: ya tiene acceso total.',email:'Revisa el email.',role:'Elige un rol.',location:'Elige una sede.'};
  function render(list){
    const email=h('input',{type:'email',required:'',placeholder:'email@ejemplo.com','aria-label':'Email'});
    const where=h('select',{'aria-label':'Sede'},h('option',{value:'*'},'Todas las sedes'),sites.map(s=>h('option',{value:s.id},s.name)));
    const role=h('select',{'aria-label':'Rol'},['kitchen','attention','manager','editor'].map(r=>h('option',{value:r},ROLE[r])));
    const form=h('form',{class:'rs-team__form'},email,where,role,h('button',{type:'submit',class:'rs-bill__cta'},'Añadir'));
    form.onsubmit=async e=>{e.preventDefault();const d=await call({action:'team',op:'add',email:email.value,locationId:where.value,role:role.value});
      if(d.ok){live.textContent='Añadido. Ya puede entrar con su cuenta.';render(d.team)}else live.textContent=MSG[d.reason]||'No se pudo añadir.'};
    box.replaceChildren(h('header',{class:'rs-bill__head'},h('h4',{id:'rs-team-title'},'Equipo')),
      h('p',{class:'rs-bill__lead'},'Cocina ve los platos pero no los datos del cliente ni el importe, y no puede cancelar. Encargado gestiona su sede.'),
      list.length?h('ul',{class:'rs-team__list'},list.map(m=>{const b=h('button',{type:'button',class:'rs-bill__ghost'},'Quitar');
        b.onclick=async()=>{if(!confirm('¿Quitar el acceso de '+m.email+'?'))return;const d=await call({action:'team',op:'remove',userId:m.userId,locationId:m.locationId});
          if(d.ok){live.textContent='Acceso retirado.';render(d.team)}else live.textContent='No se pudo quitar.'};
        return h('li',{},h('span',{},m.email),h('span',{},ROLE[m.role]+' · '+siteName(m.locationId)),b)}))
        :h('p',{class:'rs-bill__note'},'Todavía no has añadido a nadie.'),
      form,live);
  }
  call({action:'team',op:'list'}).then(d=>d.ok?render(d.team):box.remove()).catch(()=>box.remove());
}

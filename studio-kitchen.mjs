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
const PUESTO={bar:'Barra',kitchen:'Cocina'},PARTE={pending:'En cola',preparing:'En preparación',ready:'Listo'};   /* C39 */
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
  /* C39 (dormido salvo BARRA_COCINA_TEST): la tableta de la barra y la de cocina recuerdan qué puesto son */
  let agota=null,ritmo=null,puestos=null,puesto='',repartoAbierto=false;const KEY='fs-puesto:'+projectId;
  const setPuesto=v=>{puesto=v;try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}render()};
  const deBarra=p=>p.st==='bar',mio=p=>!puesto||(puesto==='bar')===deBarra(p);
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
  async function part(o,p,to,btn){
    btn.disabled=true;
    const d=await call({action:'part',orderId:o.id,station:p.id,from:p.status,to});
    live.textContent=d.ok?`${o.ref}, ${PUESTO[p.id].toLowerCase()}: ${PARTE[to].toLowerCase()}.`:d.status===409?o.ref+' lo cambió otra persona; ya ves su estado actual.':why(d);
    await load();
    /* la bandeja se repinta: el foco sigue en la misma parte */
    const s='[data-pedido="'+o.id+'"]';(box.querySelector(`${s} [data-puesto="${p.id}"] button`)||box.querySelector(s+' button')||box.querySelector('.rs-kitchen__tab[aria-pressed=true]'))?.focus({preventScroll:true});
  }
  const linea=p=>h('li',{},h('b',{},p.qty+'×'),' '+p.name,p.note?h('small',{class:'rs-kitchen__note','data-prep-note':''},' · '+p.note):null);
  /* un pedido con cosas de los dos: cada parte, con lo suyo y su botón. La otra se ve en pequeño, para saber si hay que esperarla */
  const parteDe=(o,p)=>{
    const mia=!puesto||p.id===puesto,act=['accepted','preparing'].includes(o.status)&&mia;
    const b=(t,to,c)=>{const x=h('button',{type:'button',class:c,'data-hace':`${o.id}:${p.id}:${to}`,'aria-label':`${t}: ${PUESTO[p.id].toLowerCase()} de ${o.ref}`},t);x.onclick=()=>part(o,p,to,x);return x};
    return h('div',{class:'rs-puesto'+(mia?'':' es-otra'),'data-puesto':p.id,'data-parte':p.status},
      h('div',{class:'rs-puesto__top'},h('strong',{},PUESTO[p.id]),h('span',{class:'rs-puesto__state'},PARTE[p.status])),
      mia?h('ul',{class:'rs-kitchen__lines'},(o.prep||[]).filter(x=>deBarra(x)===(p.id==='bar')).map(linea)):null,
      act&&p.status!=='ready'?h('div',{class:'rs-kitchen__acts'},b('Listo','ready','rs-bill__cta'),p.status==='pending'?b('Empezar','preparing','rs-bill__ghost'):null):null);
  };
  const card=o=>h('li',{class:'rs-kitchen__card'+(o.late?' is-late':''),'data-status':o.status,'data-pedido':o.id},
    h('div',{class:'rs-kitchen__top'},h('strong',{},o.ref),h('span',{class:'rs-kitchen__state'},estado(o,o.status)),
      h('span',{class:'rs-kitchen__time'},(o.mesa?o.mesa+' · ':o.mode==='delivery'?'Reparto · ':'Recogida · ')+time(o.promisedAt)+(o.late?' · '+o.lateMinutes+' min tarde':''))),
    o.puestos?h('div',{class:'rs-puestos'},[...o.puestos].sort((a,b)=>(b.id===puesto)-(a.id===puesto)).map(p=>parteDe(o,p))):h('ul',{class:'rs-kitchen__lines'},(o.prep||[]).map(linea)),
    o.kitchenNote?h('p',{class:'rs-kitchen__note'},'Nota: '+o.kitchenNote):null,
    o.contact?.name?h('p',{class:'rs-kitchen__who'},o.contact.name+(o.contact.phone?' · '+o.contact.phone:'')+(o.totalMinor!=null?' · '+money(o.totalMinor,o.currency):'')):null,
    h('div',{class:'rs-kitchen__acts'},(NEXT[o.status]||[]).filter(t=>!o.puestos||!['preparing','ready'].includes(t)).filter(t=>t!=='out_for_delivery'||o.mode==='delivery').filter(t=>t!=='picked_up'||o.mode!=='delivery')
      .map(t=>{const b=h('button',{type:'button','data-hace':o.id+':'+t,class:t==='cancelled'?'rs-bill__ghost':'rs-bill__cta'},o.mesa&&t==='picked_up'?'Servido en la mesa':ACTION[t]);b.onclick=()=>move(o,t,b);return b})));

  /* la bandeja se repinta sola cada pocos segundos. Con el dedo puesto en un botón se espera a que lo suelte: si no, el botón se borra debajo y «Aceptar»
     no hace nada. Y quien va con el teclado, o está buscando un plato, sigue donde estaba */
  let pulsado=false,debe=false;
  box.addEventListener('pointerdown',()=>{pulsado=true},true);document.addEventListener('click',()=>{pulsado=false},true);
  for(const x of ['pointerup','pointercancel'])document.addEventListener(x,()=>setTimeout(()=>{pulsado=false;if(debe)render()},0),true);
  function render(){
    if(pulsado){debe=true;return}debe=false;const act=box.contains(document.activeElement)?document.activeElement:null,hace=act?.dataset.hace;
    const done=['picked_up','delivered','cancelled'];
    const shown=rows.filter(o=>filter==='all'||!done.includes(o.status)).filter(o=>!puesto||(o.prep||[]).some(mio));
    const pick=h('select',{'aria-label':'Sede'},sites.map(s=>h('option',{value:s.id,...(s.id===loc?{selected:''}:{})},s.name)));
    pick.onchange=()=>{loc=pick.value;load()};
    const tabs=[['active','En curso'],['all','Todos']].map(([v,l])=>{const b=h('button',{type:'button',class:'rs-kitchen__tab','data-hace':'ver:'+v,'aria-pressed':String(filter===v)},l);b.onclick=()=>{filter=v;render()};return b});
    const sitios=puestos?h('div',{class:'rs-kitchen__bar rs-puestos__tabs',role:'group','aria-label':'Qué quieres ver'},[['','Todo'],['kitchen','Cocina'],['bar','Barra']].map(([v,l])=>{
      const n=rows.filter(o=>!done.includes(o.status)&&(o.puestos?o.puestos.some(p=>(!v||p.id===v)&&p.status!=='ready'):['pending','accepted','preparing'].includes(o.status)&&(!v||(o.prep||[]).some(p=>deBarra(p)===(v==='bar'))))).length;
      const b=h('button',{type:'button',class:'rs-kitchen__tab','aria-pressed':String(puesto===v),'data-ver':v||'todo'},l,n?h('span',{class:'rs-puestos__n'},String(n),h('span',{class:'rs-oculto'},n===1?' pedido por hacer':' pedidos por hacer')):null);b.onclick=()=>{setPuesto(v);box.querySelector(`[data-ver="${v||'todo'}"]`)?.focus()};return b})):null;
    box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),
      h('div',{class:'rs-kitchen__bar'},sites.length>1?pick:h('span',{},sites[0]?.name||''),...tabs),...(sitios?[sitios]:[]),...(ritmo?[ritmo.box]:[]),...(agota?[agota]:[]),
      shown.length?h('ol',{class:'rs-kitchen__list'},shown.map(card)):h('p',{class:'rs-bill__lead'},'No hay pedidos '+(filter==='active'?'en curso':'')+(puesto==='bar'?' para la barra':puesto==='kitchen'?' para la cocina':'')+' ahora mismo.'),
      ...[reparto(),live].filter(Boolean));
    if(act)(act.isConnected?act:hace&&box.querySelector(`[data-hace="${CSS.escape(hace)}"]`))?.focus?.({preventScroll:true});
  }
  /* el dueño dice qué categorías de su carta hace la barra. Solo en el Studio del ordenador, que es donde se guarda la web */
  function reparto(){
    const C=window.RestaurantStudioConfig;if(!puestos?.categories?.length||!C?.set||document.documentElement.dataset.studioMovil||!sites.some(s=>['owner','manager','editor'].includes(s.role)))return null;
    const now=()=>{const v=C.get('modules.barra.categories');return Array.isArray(v)?v:[]},on=new Set(now());
    const d=h('details',{class:'rs-puestos__reparto'},h('summary',{},'Qué prepara la barra'),h('p',{class:'rs-bill__note'},'Marca lo que sale de la barra. Lo demás va a cocina. Cuenta para los pedidos nuevos cuando publiques la web.'),
      h('div',{class:'rs-puestos__cats'},puestos.categories.map(c=>{const i=h('input',{type:'checkbox',...(c.fixed||on.has(c.id)?{checked:''}:{}),...(c.fixed?{disabled:''}:{})});
        i.onchange=()=>{const s=new Set(now());i.checked?s.add(c.id):s.delete(c.id);C.set('modules.barra.categories',[...s]);live.textContent=`${c.label}: ${i.checked?'la prepara la barra':'la prepara la cocina'}. Cuenta al publicar.`};
        return h('label',{},i,h('span',{},c.label,h('small',{},c.fixed?'Las bebidas de tu bodega van siempre a la barra':c.count===1?'1 plato':c.count+' platos')))})));
    d.open=repartoAbierto;d.ontoggle=()=>{repartoAbierto=d.open};return d;
  }
  async function load(){
    clearTimeout(timer);
    try{
      if(!sites.length){
        const s=await call({action:'locations'});
        if(!s.ok){box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),h('p',{class:'rs-bill__lead'},why(s)));return}
        sites=s.locations;loc=sites[0]?.id||'';puestos=s.puestos||null;if(s.ritmo)try{ritmo=await(await import('./studio-ritmo.mjs')).ritmo({call})}catch{}if(s.agotar)try{agota=(await import('./studio-agotado.mjs')).agotado({call})}catch{}if(puestos)try{const v=localStorage.getItem(KEY);puesto=['bar','kitchen'].includes(v)?v:''}catch{}
        if(!sites.length){box.replaceChildren(head('Bandeja de pedidos','rs-kitchen-title'),h('p',{class:'rs-bill__lead'},'Publica la carta con al menos una sede para recibir pedidos.'));return}
        if(sites.some(x=>x.role==='owner'))team(panel,{call,sites});
      }
      const d=await call({action:'list',locationId:loc});
      if(d.ok){rows=d.rows;render();ritmo?.lee(loc)}else live.textContent=why(d);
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

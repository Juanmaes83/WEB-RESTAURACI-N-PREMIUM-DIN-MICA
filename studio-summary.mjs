/* Studio · Resumen del día para el dueño (FS16). POST /api/pos {action:'summary', businessDate}.
   Ventas cobradas (online + TPV, sin doble conteo), devoluciones aparte, neto, órdenes, ticket medio,
   pedidos en preparación y presupuestos (interacciones, no dinero). «Sin datos» no se pinta como 0 €. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());
const SRC={'online:pedidos':'Pedidos online'};
/* M20 · la semana frente a la anterior, solo con lo registrado: cada fila dice de dónde sale */
export function weekRows(d){
  const money=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:d.currency||'EUR'});
  const c=d.current,p=d.previous;
  return [
    ['Pedidos online cobrados',c.orders,p.orders,'Pedidos (cobro confirmado)'],
    ['Neto cobrado',money(c.netMinor),money(p.netMinor),'Pedidos, menos devoluciones'],
    ['Devueltos enteros',c.refunded,p.refunded,'Pedidos'],
    ['Para recoger / a domicilio',c.pickup+' / '+c.delivery,p.pickup+' / '+p.delivery,'Cocina'],
    ['Clientes identificados',c.identified,p.identified,'«Mi cuenta»'],
    ['De ellos, repiten',c.repeat,p.repeat,'Ya habían pedido antes'],
    ['Canjes del club',c.redeems,p.redeems,'Club de puntos'],
    ['Presupuestos pedidos (no son ventas)',c.quotes,p.quotes,'Carta online'],
  ];
}
export function weekEmpty(d){const z=w=>!w.orders&&!w.quotes&&!w.redeems;return z(d.current)&&z(d.previous)}
export function mount(panel,{token,projectId,fetchImpl=fetch,date=today()}){
  if(!panel||panel.querySelector('[data-summary]'))return;
  const call=async body=>{
    const r=await fetchImpl('/api/pos',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,...body})});
    return {...await r.json().catch(()=>({})),status:r.status};
  };
  const box=h('section',{class:'rs-bill rs-summary','data-summary':'1','aria-labelledby':'rs-summary-title'});
  panel.append(box);
  const day=h('input',{type:'date','aria-label':'Día',value:date});
  const body=h('div',{'aria-live':'polite'});
  box.append(h('header',{class:'rs-bill__head'},h('h4',{id:'rs-summary-title'},'Resumen del día')),day,body);
  async function load(){
    body.replaceChildren(h('p',{class:'rs-bill__note'},'Cargando…'));
    const d=await call({action:'summary',businessDate:day.value});
    if(d.status===403||d.status===401){box.remove();return}
    if(d.insights===true)loadAsk();
    if(!d.ok){body.replaceChildren(h('p',{class:'rs-bill__lead'},'No se pudo cargar el resumen.'));return}
    const extra=[d.inPreparation!=null?h('p',{},'En preparación ahora: '+d.inPreparation):null,
      d.interactions?h('p',{class:'rs-bill__note'},'Presupuestos pedidos: '+d.interactions.quotes+' (no son ventas).'):null];
    if(d.state==='no-data'){body.replaceChildren(h('p',{class:'rs-bill__lead'},'Sin ventas registradas este día.'),...extra.filter(Boolean));return}
    body.replaceChildren(
      h('table',{class:'rs-summary__table'},h('caption',{},'Resumen del '+d.businessDate),
        h('thead',{},h('tr',{},d.table.head.map(c=>h('th',{scope:'col'},c)))),
        h('tbody',{},d.table.rows.map(([a,b])=>h('tr',{},h('th',{scope:'row'},a),h('td',{},b))))),
      ...extra.filter(Boolean),
      h('p',{class:'rs-bill__note'},'Fuentes: '+d.sources.map(s=>SRC[s]||s.replace(/^tpv:/,'TPV ')).join(', ')+'. Cuentan los pedidos cobrados; las devoluciones se restan del neto.'));
  }
  day.onchange=load;
  /* M20 · debajo, la semana que termina en el día elegido frente a la anterior */
  const week=h('div',{'data-summary-week':'','aria-live':'polite'});box.append(week);
  async function loadWeek(){
    const d=await call({action:'week',endDate:day.value}).catch(()=>({ok:false}));
    if(!d.ok||!d.current||!d.previous){week.replaceChildren(d.reason==='unavailable'?h('p',{class:'rs-bill__note'},'El resumen de la semana aún no está disponible en este entorno.'):'');return}
    if(weekEmpty(d)){week.replaceChildren(h('h5',{},'Tu semana'),h('p',{class:'rs-bill__lead'},'Sin actividad registrada en estas dos semanas.'));return}
    week.replaceChildren(h('h5',{},'Tu semana'),
      h('table',{class:'rs-summary__table'},h('caption',{},`Del ${d.current.from} al ${d.current.to}, frente a la semana anterior`),
        h('thead',{},h('tr',{},['Concepto','Esta semana','Anterior','De dónde sale'].map(c=>h('th',{scope:'col'},c)))),
        h('tbody',{},weekRows(d).map(([a,x,y,src])=>h('tr',{},h('th',{scope:'row'},a),h('td',{},String(x)),h('td',{},String(y)),h('td',{},src))))),
      h('p',{class:'rs-bill__note'},'Solo lo que Food Studio ha registrado: no se estima ni se añade nada.'));
  }
  day.addEventListener('change',loadWeek);
  /* F1 · debajo, «Pregúntale a tu restaurante» (INSIGHTS_TEST). El resumen del día dice si está despierto; dormido no se pide nada más */
  const ask=h('div',{'data-summary-ask':''});box.append(ask);let asked=null;
  const loadAsk=()=>asked?asked.then(a=>a?.date(day.value)):(asked=import('./studio-insights.mjs').then(m=>m.mountInsights(ask,{call,date:day.value})).catch(()=>{asked=null}));
  return Promise.all([load(),loadWeek()]);
}

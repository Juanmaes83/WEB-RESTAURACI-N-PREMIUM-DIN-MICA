/* Studio · M08 · Avisos de mesa (en rama, sin fusionar). El personal ve los avisos abiertos
   («Llamar al camarero», «Pedir la cuenta»), los reiterados primero y después los más antiguos, y los marca
   «En camino» y «Atendido». Debajo, los tiempos de respuesta de hoy por tipo y por mesa.
   Con la sesión del dueño (RLS en restaurant_table_calls). Se refresca cada 15 s con la pestaña visible. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
export const KIND={camarero:'Llama al camarero',cuenta:'Pide la cuenta'};
export const POLL=15000;
const secs=(a,b)=>Math.max(0,(new Date(b)-new Date(a))/1000);
export function ago(s){const m=Math.floor(s/60);return m<1?'menos de 1 min':`${m} min`}

/* orden: reiterados primero, después los más antiguos */
export function sortOpen(rows){
  return rows.filter(r=>r.status!=='atendido').sort((a,b)=>(!!b.reminded_at-!!a.reminded_at)||(new Date(a.created_at)-new Date(b.created_at)));
}
const median=xs=>{if(!xs.length)return null;const s=[...xs].sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
/* respuesta = del aviso a «en camino» (o a «atendido» si nadie marcó «en camino») */
export function daySummary(rows,labels={}){
  const done=rows.filter(r=>r.status==='atendido'&&r.done_at);
  const resp=r=>secs(r.created_at,r.on_way_at||r.done_at);
  const byKind=Object.keys(KIND).map(k=>{const xs=done.filter(r=>r.kind===k).map(resp);return {kind:k,count:xs.length,median:median(xs)}});
  const tables={};for(const r of done)(tables[r.code]??=[]).push(resp(r));
  const byTable=Object.entries(tables).map(([code,xs])=>({code,label:labels[code]||code,count:xs.length,median:median(xs)}))
    .sort((a,b)=>b.median-a.median);
  return {byKind,byTable,reminded:done.filter(r=>r.reminded_at).length};
}

export function mount(panel,{request,projectId,now=()=>Date.now(),poll=POLL,doc=document}){
  if(!panel||panel.querySelector('[data-table-calls]'))return;
  const box=h('section',{class:'rs-bill rs-calls','data-table-calls':'1','aria-labelledby':'rs-calls-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  const pid=encodeURIComponent(projectId);
  let timer=null;
  async function advance(id,status){
    try{await request(`/rest/v1/restaurant_table_calls?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:{status}});
      live.textContent=status==='atendido'?'Marcado como atendido.':'Marcado en camino.';}
    catch{live.textContent='No se pudo guardar. Vuelve a intentarlo.'}
    render();
  }
  async function render(){
    clearTimeout(timer);
    const since=new Date(now());since.setHours(0,0,0,0);
    let rows=[],codes=[];
    try{
      [rows,codes]=await Promise.all([
        request(`/rest/v1/restaurant_table_calls?select=id,code,kind,status,created_at,reminded_at,on_way_at,done_at&project_id=eq.${pid}&or=(status.neq.atendido,created_at.gte.${since.toISOString()})&order=created_at.asc&limit=2000`),
        request(`/rest/v1/restaurant_qr_codes?select=code,label&project_id=eq.${pid}`)
      ]);
    }catch{box.replaceChildren(h('h3',{id:'rs-calls-title'},'Avisos de mesa'),h('p',{class:'rs-bill__lead'},'Los avisos de mesa aún no están activados en este entorno.'));return}
    const labels=Object.fromEntries(codes.map(c=>[c.code,c.label]));
    const open=sortOpen(rows);
    const list=h('ul',{class:'rs-calls__list'});
    for(const r of open){
      const acts=[];
      if(r.status==='enviado')acts.push(h('button',{type:'button',class:'rs-bill__ghost',onclick:()=>advance(r.id,'en_camino')},'En camino'));
      acts.push(h('button',{type:'button',class:'rs-bill__ghost',onclick:()=>advance(r.id,'atendido')},'Atendido'));
      list.append(h('li',{'data-call':String(r.id),'data-status':r.status},
        h('strong',{},labels[r.code]||'Mesa'),' · ',KIND[r.kind]||r.kind,' · ',
        h('span',{class:'rs-calls__wait'},`hace ${ago(secs(r.created_at,now()))}`),
        r.reminded_at?h('span',{class:'rs-calls__again'},' · Reiterado'):null,
        r.status==='en_camino'?h('span',{},' · En camino'):null,' ',...acts));
    }
    const sum=daySummary(rows,labels);
    const fmt=s=>s==null?'—':ago(s);
    const table=h('table',{class:'rs-calls__day'},
      h('thead',{},h('tr',{},h('th',{},'Hoy'),h('th',{},'Avisos atendidos'),h('th',{},'Respuesta (mediana)'))),
      h('tbody',{},...sum.byKind.map(k=>h('tr',{'data-kind':k.kind},h('td',{},KIND[k.kind]),h('td',{},String(k.count)),h('td',{},fmt(k.median)))),
        ...sum.byTable.map(t=>h('tr',{'data-table':t.code},h('td',{},t.label),h('td',{},String(t.count)),h('td',{},fmt(t.median))))));
    box.replaceChildren(...[h('h3',{id:'rs-calls-title'},'Avisos de mesa'),
      h('p',{class:'rs-bill__lead'},'Cuando un cliente pulsa en su móvil, el aviso aparece aquí una sola vez. Márcalo «En camino» al ir y «Atendido» al llegar.'),
      open.length?list:h('p',{},'No hay avisos abiertos.'),table,
      sum.reminded?h('p',{class:'rs-bill__live'},`${sum.reminded} ${sum.reminded===1?'aviso tuvo':'avisos tuvieron'} que reiterarse hoy.`):null,live].filter(Boolean));
    if(!doc.hidden)timer=setTimeout(render,poll);
  }
  doc.addEventListener?.('visibilitychange',()=>{if(!doc.hidden)render()});
  render();
  return {render};
}

/* Studio · Clientes (FS14). Buscar: dueño, encargado o atención al cliente. Exportar (CSV): solo el dueño con
   segundo factor reciente (FS08). Solo se ve lo necesario; las notas de pedidos no aparecen. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const csvCell=v=>{const s=String(v??'');const t=/^[=+\-@]/.test(s)?"'"+s:s;return /[",\n;]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};   /* evita fórmulas al abrir en Excel */
/* M06 · lo que se enseña al local: clientes que vuelven; las altas solo como denominador */
export function repeatText(r){
  if(!r)return '';
  const part=(w,days)=>w.eligible?`${w.back} de ${w.eligible} (${Math.round(100*w.back/w.eligible)} %) volvieron en ${days} días`:`a ${days} días, aún sin datos`;
  if(!r.withVisit)return `Clientes que vuelven: ${r.members} en el club, todavía ninguno con una visita terminada.`;
  return `Clientes que vuelven: ${r.returning} de ${r.withVisit} con visita han repetido · ${part(r.r30,30)} · ${part(r.r60,60)}.`;
}
/* M18 · borrador para volver a invitar. Lo revisa y envía una persona por su cuenta: desde aquí no sale nada */
export const REACTIVATION_DRAFT='Hola {nombre}: hace tiempo que no te vemos por aquí y nos encantaría volver a verte. Si no quieres más correos nuestros, puedes darte de baja en «Mi cuenta».';
export function reactivationText(tpl,row){return String(tpl||'').split('{nombre}').join(String(row?.name||'').trim()||'hola')}
export function toCsv(rows){return ['nombre;correo;telefono;pedidos;acepta_correo;desde',...rows.map(r=>[r.name,r.email,r.phone,r.orders,r.marketingEmail?'si':'no',String(r.since||'').slice(0,10)].map(csvCell).join(';'))].join('\n')}
export function mount(panel,{token,projectId,fetchImpl=fetch}){
  if(!panel||panel.querySelector('[data-customers]'))return;
  /* sin conexión, o si ya se ha salido de la pantalla, contesta «no» en vez de fallar: cada botón tiene su aviso */
  const call=async body=>{try{const r=await fetchImpl('/api/orders',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,action:'customers',...body})});
    return {...await r.json().catch(()=>({})),status:r.status}}catch{return {ok:false,status:0}}};
  const box=h('section',{class:'rs-bill rs-customers','data-customers':'1','aria-labelledby':'rs-customers-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  const list=h('ul',{class:'rs-team__list'});
  const q=h('input',{type:'search','aria-label':'Buscar cliente',placeholder:'Nombre o correo'});
  const f=h('form',{class:'rs-team__form'},q,h('button',{type:'submit',class:'rs-bill__ghost'},'Buscar'));
  const exp=h('button',{type:'button',class:'rs-bill__ghost','data-customers-export':''},'Exportar CSV');
  panel.append(box);
  const paint=rows=>list.replaceChildren(...(rows.length?rows.map(r=>h('li',{},h('span',{},r.name||'(sin nombre)'),h('span',{},r.email),h('span',{},r.source==='attention'?'Atención 24/7':r.orders+' pedido'+(r.orders===1?'':'s'))))
    :[h('li',{},'Sin clientes con esa búsqueda.')]));
  async function search(){const d=await call({q:q.value});if(d.status===403||d.status===401){box.remove();return}if(d.ok){paint(d.rows);live.textContent=''}else live.textContent='No se pudo buscar.'}
  f.onsubmit=e=>{e.preventDefault();search()};
  exp.onclick=async()=>{const d=await call({full:true});
    if(!d.ok){live.textContent=d.reason==='mfa-required'?'Para exportar, entra con verificación en dos pasos (seguridad de datos de clientes).':d.reason==='role'?'Solo el dueño puede exportar clientes.':'No se pudo exportar.';return}
    const a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+toCsv(d.rows)],{type:'text/csv;charset=utf-8'})),download:'clientes.csv'});document.body.append(a);a.click();a.remove();live.textContent=d.rows.length+' clientes exportados.'};
  box.append(h('header',{class:'rs-bill__head'},h('h4',{id:'rs-customers-title'},'Clientes')),
    h('p',{class:'rs-bill__lead'},'Las promociones requieren permiso. Los perfiles de Atención 24/7 solo se usan para atender al cliente y quedan fuera del CSV.'),f,list,exp,live);
  search();
  /* M18 · propuesta de a quién volver a invitar (solo con permiso de correo; nada se envía desde aquí) */
  const re=h('section',{'data-reactivation':''});
  const reList=h('ul',{class:'rs-bill__list'}),reLive=h('p',{class:'rs-bill__note','aria-live':'polite'});
  const tpl=h('textarea',{rows:'3','aria-label':'Borrador del mensaje','data-reactivation-draft':''});tpl.value=REACTIVATION_DRAFT;
  const reBtn=h('button',{type:'button',class:'rs-bill__ghost','data-reactivation-load':''},'Ver a quién volver a invitar');
  re.append(h('h5',{},'Volver a invitar (propuesta)'),
    h('p',{class:'rs-bill__lead'},'Clientes con permiso de correo que llevan más de 60 días sin venir. Revisa el texto, cópialo y envíalo tú: desde aquí no se envía nada. Quien retiró el permiso no aparece.'),
    reBtn,tpl,reList,reLive);
  reBtn.onclick=async()=>{const d=await call({reactivation:true,days:60});
    if(!d.ok){reLive.textContent=d.reason==='unavailable'?'La propuesta aún no está disponible en este entorno.':'No se pudo preparar la propuesta.';return}
    reList.replaceChildren(...(d.rows.length?d.rows.map(r=>{
      const copy=h('button',{type:'button',class:'rs-bill__ghost'},'Copiar texto');
      copy.onclick=async()=>{const t=reactivationText(tpl.value,r);try{await navigator.clipboard.writeText(t);reLive.textContent='Copiado el texto para '+(r.name||r.email)+'.'}catch{reLive.textContent=t}};
      return h('li',{},h('span',{},r.name||'(sin nombre)'),h('span',{},r.email),h('span',{},`${r.visits} visita${r.visits===1?'':'s'} · hace ${r.daysAway} días`),copy)})
      :[h('li',{},'Nadie con permiso de correo lleva tanto tiempo sin venir.')]));
    reLive.textContent=d.rows.length?d.rows.length+' en la propuesta.':''};
  const club=h('p',{class:'rs-bill__note','data-club-local':''});box.insertBefore(club,live);
  const back=h('p',{class:'rs-bill__note','data-club-repeat':''});box.insertBefore(back,live);
  /* dormida: la propuesta M18 solo aparece si el servidor la ofrece (REACTIVATION_TEST, nunca en Producción) */
  call({club:true}).then(d=>{if(d?.reactivation===true&&!re.isConnected)box.insertBefore(re,live);if(!d.ok)return;club.textContent=`Club de puntos: ${d.club.customers} clientes con saldo · ${d.club.points} puntos vivos · ${d.club.earned} ganados · ${d.club.redeemed} canjeados.`;
    back.textContent=repeatText(d.repeat)}).catch(()=>0);
  /* C5 · tarjeta de sellos: dormida salvo SELLOS_TEST; sin ella no se carga nada más. La primera respuesta sin permiso quita el panel entero */
  fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'sellos-status'})}).then(r=>r.json()).then(async j=>{
    if(j?.enabled===true&&'ready' in j&&box.isConnected)await (await import('./studio-sellos.mjs')).mount(box,{call,before:live});
  }).catch(()=>0)
  /* C6 · juegos del club: dormidos salvo JUEGOS_TEST. Van detrás porque usan el lector de la tarjeta de sellos si está */
  .then(()=>fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({restaurantId:projectId,action:'juegos-status'})})).then(r=>r.json()).then(async j=>{
    if(j?.enabled===true&&'ready' in j&&box.isConnected)await (await import('./studio-juegos.mjs')).mount(box,{call,before:live});
  }).catch(()=>0);
}

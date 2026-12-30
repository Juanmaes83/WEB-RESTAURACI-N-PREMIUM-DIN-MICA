/* Studio · Mensajes del formulario de contacto (FS17). Dueño, encargado o atención al cliente, con ?cloud=1.
   Lista los mensajes recibidos (los más nuevos primero), marca leído/no leído y borra. El texto del cliente se
   pinta siempre como texto (textContent), nunca como HTML. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const SUBJECT={reserva:'Reserva',pedido:'Pedido',alergenos:'Alérgenos e ingredientes',evento:'Grupos y eventos',otro:'Otro'};
const when=iso=>{try{return new Date(iso).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch{return ''}};
const replyLink=r=>/@/.test(r)?h('a',{href:'mailto:'+encodeURIComponent(r).replace(/%40/,'@')},r):/^\+?\d[\d\s]{7,}$/.test(r)?h('a',{href:'tel:'+r.replace(/\s/g,'')},r):r;

export function mount(panel,{token,projectId,fetchImpl=fetch}){
  if(!panel||panel.querySelector('[data-inbox]'))return;
  const call=async body=>{
    const r=await fetchImpl('/api/contact',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,...body})});
    return {...await r.json().catch(()=>({})),status:r.status};
  };
  const box=h('section',{class:'rs-bill rs-inbox','data-inbox':'1','aria-labelledby':'rs-inbox-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  panel.append(box);
  function render(list){
    const unread=list.filter(m=>!m.read).length;
    box.replaceChildren(h('header',{class:'rs-bill__head'},h('h4',{id:'rs-inbox-title'},'Mensajes'),
        h('span',{class:'rs-bill__badge rs-bill__badge--'+(unread?'warn':'none')},unread?unread+' sin leer':'Al día')),
      list.length?h('ul',{class:'rs-inbox__list'},list.map(m=>{
        const toggle=h('button',{type:'button',class:'rs-bill__ghost'},m.read?'Marcar no leído':'Marcar leído');
        toggle.onclick=async()=>{const d=await call({action:m.read?'unread':'read',id:m.id});if(d.ok){m.read=!m.read;render(list)}else live.textContent='No se pudo actualizar.'};
        const del=h('button',{type:'button',class:'rs-bill__ghost'},'Borrar');
        del.onclick=async()=>{if(!confirm('¿Borrar este mensaje? No se puede deshacer.'))return;const d=await call({action:'delete',id:m.id});
          if(d.ok){list.splice(list.indexOf(m),1);live.textContent='Mensaje borrado.';render(list)}else live.textContent='No se pudo borrar.'};
        return h('li',{class:'rs-inbox__item'+(m.read?'':' is-new')},
          h('div',{class:'rs-inbox__top'},h('strong',{},SUBJECT[m.subject]||m.subject),h('span',{},when(m.createdAt))),
          m.accion?h('p',{class:'rs-inbox__who'},'Sobre la acción: '+m.accion):null,
          h('p',{class:'rs-inbox__msg'},m.message),
          h('p',{class:'rs-inbox__who'},(m.name||'Sin nombre')+(m.reply?' · ':''),m.reply?replyLink(m.reply):null),
          h('div',{class:'rs-kitchen__acts'},toggle,del));
      })):h('p',{class:'rs-bill__lead'},'Todavía no has recibido mensajes. Llegan aquí desde el formulario de tu web.'),
      live,h('p',{class:'rs-bill__note'},'Los mensajes se borran solos a los 180 días.'));
  }
  call({action:'inbox'}).then(d=>d.ok?render(d.messages):box.remove()).catch(()=>box.remove());
}

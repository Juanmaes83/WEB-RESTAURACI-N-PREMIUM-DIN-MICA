/* Studio · TPV y reservas externas (ficha 56). Solo el dueño, con ?cloud=1. Habla con POST /api/pos.
   Enlazar crea un secreto que se muestra UNA vez (para configurar el TPV del local) y la dirección a la que
   el TPV envía los avisos firmados. Conciliar compara el cierre Z del día con lo recibido. */
function h(tag,attrs={},...kids){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){if(v==null||v===false)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n[k]=v;else n.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)n.append(k);
  return n;
}
const euros=s=>{const n=Math.round(parseFloat(String(s).replace(',','.'))*100);return Number.isInteger(n)?n:null};
const fmt=m=>(m/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const KIND={importe:'Importe distinto',falta_en_libro:'Ticket del TPV que no llegó',no_esta_en_tpv:'Recibido pero no está en el cierre',
  producto_sin_mapear:'Producto sin traducir',devolucion_sin_venta:'Devolución sin venta'};
const FIELD={sales:'Ventas',refunds:'Devoluciones',tickets:'Tickets',refundTickets:'Tickets de devolución'};

export function mount(panel,{token,projectId,fetchImpl=fetch,origin=location.origin}){
  if(!panel||panel.querySelector('[data-pos]'))return;
  const call=async body=>{
    const r=await fetchImpl('/api/pos',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify({restaurantId:projectId,...body})});
    return {...await r.json().catch(()=>({})),status:r.status};
  };
  const box=h('section',{class:'rs-bill rs-pos','data-pos':'1','aria-labelledby':'rs-pos-title'});
  const live=h('p',{class:'rs-bill__live',role:'status','aria-live':'polite'});
  const head=badge=>h('header',{class:'rs-bill__head'},h('h4',{id:'rs-pos-title'},'TPV del local'),h('span',{class:'rs-bill__badge rs-bill__badge--'+badge[1]},badge[0]));
  panel.append(box);

  function render(st,secret){
    const src=h('input',{'aria-label':'Proveedor del TPV',placeholder:'nombre-del-tpv',value:(st.source||'tpv:').replace(/^tpv:/,'')});
    const link=h('form',{class:'rs-team__form'},src,h('button',{type:'submit',class:st.connected?'rs-bill__ghost':'rs-bill__cta'},st.connected?'Guardar':'Enlazar TPV'));
    link.onsubmit=async e=>{e.preventDefault();
      const d=await call({action:'connect',source:'tpv:'+src.value.trim().toLowerCase().replace(/[^a-z0-9-]+/g,'-')});
      if(d.ok){live.textContent=d.secret?'Enlazado. Copia ahora el secreto: no se volverá a mostrar.':'Guardado.';render({...st,connected:true,source:d.source},d.secret)}
      else live.textContent=d.reason==='source'?'Escribe el nombre del proveedor (letras, números y guiones).':'No se pudo guardar.'};
    const parts=[head(st.connected?['Enlazado','ok']:['Sin enlazar','none']),
      h('p',{class:'rs-bill__lead'},'Recibe las ventas, devoluciones y reservas de tu TPV y compáralas con el cierre del día. Necesitas que tu proveedor de TPV pueda enviar avisos (webhooks).'),
      link];
    if(secret)parts.push(h('div',{class:'rs-pos__secret'},
      h('p',{},'Configura en tu TPV:'),
      h('p',{},'Dirección: ',h('code',{},origin+'/api/pos?restaurant='+projectId)),
      h('p',{},'Firma: HMAC-SHA256 del cuerpo, cabecera ',h('code',{},'X-Signature'),' con el secreto ',h('code',{'data-secret':''},secret))));
    if(st.connected){
      const day=h('input',{type:'date','aria-label':'Día de negocio',required:'',value:new Date(Date.now()-864e5).toISOString().slice(0,10)});
      const sales=h('input',{inputmode:'decimal','aria-label':'Ventas del cierre (€)',placeholder:'Ventas €'});
      const refunds=h('input',{inputmode:'decimal','aria-label':'Devoluciones del cierre (€)',placeholder:'Devoluciones €'});
      const tickets=h('input',{inputmode:'numeric','aria-label':'Tickets del cierre',placeholder:'Tickets'});
      const out=h('div',{class:'rs-pos__out'});
      const f=h('form',{class:'rs-team__form'},day,sales,refunds,tickets,h('button',{type:'submit',class:'rs-bill__cta'},'Conciliar'));
      f.onsubmit=async e=>{e.preventDefault();
        const close={businessDate:day.value};
        for(const [k,el,cv] of [['sales',sales,euros],['refunds',refunds,euros],['tickets',tickets,v=>/^\d+$/.test(v.trim())?+v:null]])if(el.value.trim()){const v=cv(el.value);if(v==null){live.textContent='Revisa el campo «'+el.placeholder+'».';return}close[k]=v}
        const d=await call({action:'reconcile',close});
        if(!d.ok){live.textContent='No se pudo conciliar.';return}
        out.replaceChildren(h('p',{class:'rs-pos__sum'},'Recibido: '+fmt(d.totals.sales)+' en ventas, '+fmt(d.totals.refunds)+' en devoluciones, '+d.totals.tickets+' tickets.'),
          d.match?h('p',{class:'rs-pos__ok'},'El cierre coincide.')
            :h('ul',{class:'rs-pos__diffs'},d.differences.map(x=>h('li',{},KIND[x.kind]+': '+(x.kind==='importe'?FIELD[x.field]+' TPV '+(x.field.includes('ickets')?x.tpv:fmt(x.tpv))+' · recibido '+(x.field.includes('ickets')?x.libro:fmt(x.libro)):(x.externalId||x.eventId))))));
        live.textContent=d.match?'Cierre conciliado.':d.differences.length+' diferencia(s).'};
      parts.push(h('h5',{},'Conciliar el cierre del día'),f,out);
      /* pedidos web → TPV: módulo aparte, solo si el servidor lo tiene encendido */
      if(st.out===true){const out=h('div',{'data-envio':''});parts.push(out);
        import('./studio-tpv-envio.mjs').then(m=>m.mountOut(out,{call})).catch(()=>out.remove())}
      /* parejas TPV ↔ carta: módulo aparte, solo si el servidor lo tiene encendido */
      if(st.pairs===true){const pairs=h('div',{'data-parejas':''});parts.push(pairs);
        import('./studio-tpv-parejas.mjs').then(m=>m.mountPairs(pairs,{call})).catch(()=>pairs.remove())}
    }
    box.replaceChildren(...parts,live,h('p',{class:'rs-bill__note'},'Prueba con datos ficticios hasta enlazar un TPV real.'));
  }
  call({action:'status'}).then(d=>d.ok?render(d):box.remove()).catch(()=>box.remove());
}

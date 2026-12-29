// AR20 · Qué queda pendiente antes de apagar Acciones y cómo entregarlo. Sin nombres: solo referencias.
const idiomas={
  'Acciones en parada':'Actions paused','No se crean acciones nuevas, no se publica nada y las páginas públicas están cerradas. Puedes terminar lo empezado, entregar premios y consultar el historial.':
    'No new actions are created, nothing is published and public pages are closed. You can finish what was started, hand over prizes and check the history.',
  'Pendientes antes de apagar':'Pending before switching off','Actualizar pendientes':'Refresh pending items','No queda nada pendiente. Se puede apagar sin dejar a nadie sin premio.':'Nothing is pending. It can be switched off without leaving anyone without a prize.',
  'Premios por entregar':'Prizes to hand over','Terminadas sin ganador':'Ended without a winner','Todavía abiertas':'Still open','Límite':'Deadline','Fin':'End','Código preparado':'Code prepared','Sin código':'No code','Plazo vencido':'Deadline passed',
  'personas':'people','Anuncios programados que no saldrán':'Scheduled posts that will not go out','Mensajes comerciales en espera que no saldrán':'Waiting marketing messages that will not go out',
  'Copiar lista de premios':'Copy prize list','Lista copiada. No incluye nombres ni códigos.':'List copied. It includes no names or codes.','Selecciona el texto y cópialo.':'Select the text and copy it.','Lista para copiar':'List to copy',
  'Orden recomendado: activa la parada, resuelve las terminadas, entrega o pasa al suplente cada premio y apaga cuando esta lista esté vacía.':'Recommended order: turn on the pause, resolve ended actions, hand over each prize or move it to the alternate, and switch off once this list is empty.',
  'No se pudo consultar. Vuelve a intentarlo.':'Could not check. Try again.'
};
export function avisoParada(I){
  I.add(idiomas);
  const n=(tag,key)=>Object.assign(document.createElement(tag),{langKey:key,textContent:I.t(key)}),main=document.createElement('div');
  main.className='ar-parada';main.style.cssText='border-left:4px solid #a3421a;padding:4px 14px';
  main.append(n('strong','Acciones en parada'),n('p','No se crean acciones nuevas, no se publica nada y las páginas públicas están cerradas. Puedes terminar lo empezado, entregar premios y consultar el historial.'));
  return main;
}
export function pendientesStudio(I,request,sedes,abrir,parada){
  I.add(idiomas);
  const el=(tag,props={},...hijos)=>{const n=Object.assign(document.createElement(tag),props);n.append(...hijos.filter(Boolean));return n};
  const tr=(tag,key,props={})=>el(tag,{...props,langKey:key,textContent:I.t(key)});
  const btn=(key,onclick,className='')=>tr('button',key,{type:'button',onclick,className});
  const sede=id=>sedes.find(s=>s.id===id)?.name||id,fecha=(v,timeZone)=>new Date(v).toLocaleString(I.lang(),{timeZone,dateStyle:'medium',timeStyle:'short'});
  const cuerpo=el('div',{className:'ar-list'}),aviso=el('p',{role:'status',tabIndex:-1});
  const main=el('details',{className:'ar-pendientes'},el('style',{textContent:`#studio .fs-acciones .ar-pendientes h4{margin:14px 0 0;font:650 17px/1.3 system-ui;color:#211e18}
#studio .fs-acciones .ar-pendientes ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#studio .fs-acciones .ar-pendientes li button{display:grid;gap:4px;width:100%;text-align:left;justify-items:start;justify-content:stretch;background:#fff;border-radius:10px;padding:12px 14px;overflow-wrap:anywhere}
#studio .fs-acciones .ar-pendientes small{font-size:14px;font-weight:400;color:#544d42}
#studio .fs-acciones .ar-pendientes .ar-mal{color:#a3421a}`}),tr('summary','Pendientes antes de apagar'),el('div',{className:'ar-list'},aviso,cuerpo));
  const decir=key=>{aviso.replaceChildren(tr('span',key));aviso.focus()};
  async function cargar(){
    cuerpo.inert=true;aviso.replaceChildren();
    const r=await request('obligaciones');
    if(!main.isConnected)return;
    cuerpo.inert=false;
    if(!r.ok){cuerpo.replaceChildren(btn('Actualizar pendientes',cargar));return decir('No se pudo consultar. Vuelve a intentarlo.')}
    const hijos=[tr('p','Orden recomendado: activa la parada, resuelve las terminadas, entrega o pasa al suplente cada premio y apaga cuando esta lista esté vacía.'),btn('Actualizar pendientes',cargar)];
    const grupo=(key,filas,linea)=>{if(filas.length)hijos.push(tr('h4',key),el('ul',{},...filas.map(x=>el('li',{},el('button',{type:'button',onclick:()=>abrir(x.accionId)},el('strong',{textContent:x.titulo}),el('small',{textContent:sede(x.sede)}),...linea(x))))))};
    grupo('Premios por entregar',r.premios,x=>[el('span',{textContent:x.premio+' · '+x.referencia}),el('small',{className:x.vencida?'ar-mal':''},tr('span',x.vencida?'Plazo vencido':'Límite'),' · '+fecha(x.limite,x.zona)+' · ',tr('span',x.codigo?'Código preparado':'Sin código'))]);
    if(r.premios.length){
      const texto=r.premios.map(x=>[x.titulo,sede(x.sede),x.premio,x.referencia,fecha(x.limite,x.zona)].join(' · ')).join('\n'),caja=el('textarea',{readOnly:true,rows:3,value:texto,name:'listaPremios'}),l=el('label',{},tr('span','Lista para copiar'),caja);
      hijos.push(l,btn('Copiar lista de premios',async()=>{try{await navigator.clipboard.writeText(texto);decir('Lista copiada. No incluye nombres ni códigos.')}catch{caja.select();aviso.replaceChildren(tr('span','Selecciona el texto y cópialo.'))}}));
    }
    grupo('Terminadas sin ganador',r.sinResolver,x=>[el('small',{},x.personas+' ',tr('span','personas'))]);
    grupo('Todavía abiertas',r.abiertas,x=>[el('small',{},tr('span','Fin'),' · '+fecha(x.fin,x.zona)+' · '+x.personas+' ',tr('span','personas'))]);
    for(const [k,key] of [['anuncios','Anuncios programados que no saldrán'],['comerciales','Mensajes comerciales en espera que no saldrán']])if(r[k])hijos.push(el('p',{},tr('span',key),' · '+r[k]));
    if(![r.premios,r.sinResolver,r.abiertas].some(x=>x.length)&&!r.anuncios&&!r.comerciales)hijos.push(tr('p','No queda nada pendiente. Se puede apagar sin dejar a nadie sin premio.'));
    cuerpo.replaceChildren(...hijos);
  }
  main.ontoggle=()=>{if(main.open&&!cuerpo.childElementCount)cargar()};
  main.open=!!parada;
  return main;
}
